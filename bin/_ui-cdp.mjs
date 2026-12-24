#!/usr/bin/env node
/**
 * _ui-cdp.mjs — Shared zero-dependency Chrome/Chromium DevTools Protocol client.
 *
 * Used by bin/ui-audit, skills/local/design-taste/scripts/ui-ref.mjs, and
 * skills/local/admin-dashboard/scripts/admin-geometry.mjs so every dotfiles UI
 * inspection tool shares one probe-cached, process-group-isolated browser engine.
 *
 * Read-only: only launches headless Chrome against local/target pages and kills
 * its own process group + temp profile on exit/SIGINT/SIGTERM.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir, homedir } from "node:os";
import { createServer } from "node:http";
import { join } from "node:path";

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Page.navigate only answers once the request commits, so a browser whose
// network stalls would wait forever; every navigation is raced against a clock.
export const within = async (p, ms) => {
  let t;
  try {
    return await Promise.race([
      p,
      new Promise((r) => {
        t = setTimeout(() => r(null), ms);
        t.unref?.();
      }),
    ]);
  } finally {
    clearTimeout(t);
  }
};

export function chromeCandidates() {
  const c = [
    process.env.CHROME_BIN,
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/snap/bin/chromium",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
  ];
  const pw = process.platform === "darwin" ? join(homedir(), "Library", "Caches", "ms-playwright") : join(homedir(), ".cache", "ms-playwright");
  if (existsSync(pw)) {
    for (const d of readdirSync(pw).filter((x) => x.startsWith("chromium-")).sort().reverse()) {
      c.push(
        join(pw, d, "chrome-linux64", "chrome"),
        join(pw, d, "chrome-linux-arm64", "chrome"),
        join(pw, d, "chrome-mac", "Chromium.app", "Contents", "MacOS", "Chromium"),
        ...["chrome-mac-arm64", "chrome-mac-x64"].map((m) => join(pw, d, m, "Google Chrome for Testing.app", "Contents", "MacOS", "Google Chrome for Testing")),
      );
    }
  }
  return [...new Set(c.filter((p) => p && existsSync(p)))];
}

// Browsers still running when the process is interrupted are killed on exit.
const live = new Set();
for (const sig of ["SIGINT", "SIGTERM"]) {
  process.on(sig, async () => {
    for (const c of [...live]) await c();
    process.exit(130);
  });
}

// Start one browser and return a minimal CDP client. A snap browser has a
// private /tmp, so its profile must live under ~/snap/<name>/common.
async function launch(bin) {
  const base = bin.includes("/snap/") ? join(homedir(), "snap", "chromium", "common") : tmpdir();
  mkdirSync(base, { recursive: true });
  const profile = mkdtempSync(join(base, "ui-cdp-"));
  const proc = spawn(
    bin,
    [
      "--headless=new",
      "--remote-debugging-port=0",
      `--user-data-dir=${profile}`,
      // --password-store=basic: Chrome 157 headless on Linux never loads http(s) pages without it.
      "--no-first-run",
      "--no-default-browser-check",
      "--hide-scrollbars",
      "--mute-audio",
      "--password-store=basic",
      "--disable-extensions",
      // Chrome refuses to start as root without --no-sandbox. Only an explicit opt-in lifts it:
      // UI_CDP_NO_SANDBOX=1, which ci-local's container image sets (the container is the sandbox). A root
      // caller without it keeps refusing, since these commands also open caller-supplied URLs; a normal
      // user keeps the sandbox.
      ...(process.getuid?.() === 0 && process.env.UI_CDP_NO_SANDBOX === "1" ? ["--no-sandbox"] : []),
      "about:blank",
    ],
    { stdio: "ignore", detached: true },
  );
  // Own process group, so renderer and GPU children die with the browser.
  const close = async () => {
    try { process.kill(-proc.pid, "SIGKILL"); } catch { try { proc.kill("SIGKILL"); } catch {} }
    await sleep(200);
    rmSync(profile, { recursive: true, force: true });
    live.delete(close);
  };
  live.add(close);
  try {
    let port;
    for (let i = 0; i < 100 && !port; i++) {
      await sleep(100);
      const f = join(profile, "DevToolsActivePort");
      if (existsSync(f)) port = readFileSync(f, "utf8").split("\n")[0];
    }
    if (!port) throw new Error("no DevTools port");
    const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
    const opened = await within(new Promise((res, rej) => { ws.onopen = () => res(true); ws.onerror = rej; }), 10000);
    if (!opened) throw new Error("DevTools WebSocket did not open");
    let id = 0;
    const pending = new Map();
    const waiters = [];
    const listeners = new Set();
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && pending.has(m.id)) {
        const p = pending.get(m.id);
        pending.delete(m.id);
        m.error ? p.rej(new Error(m.error.message)) : p.res(m.result);
      } else if (m.method) {
        for (const listener of listeners) listener(m);
        for (const w of waiters.splice(0)) w(m);
      }
    };
    const send = (method, params = {}) => new Promise((res, rej) => {
      pending.set(++id, { res, rej });
      ws.send(JSON.stringify({ id, method, params }));
    });
    const once = (method, ms) => new Promise((res) => {
      const t = setTimeout(() => res(null), ms);
      t.unref?.();
      const check = (m) => { if (m.method === method) { clearTimeout(t); res(m); } else waiters.push(check); };
      waiters.push(check);
    });
    await send("Page.enable");
    return {
      send,
      once,
      close,
      on(listener) {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
    };
  } catch (e) {
    await close();
    throw e;
  }
}

// Probe each candidate against a local HTTP server and keep the first that loads it.
export async function withBrowser(fn, { throwOnUnavailable = false } = {}) {
  const server = createServer((_, res) => res.end("<title>ok</title>")).listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  const probeUrl = `http://127.0.0.1:${server.address().port}/`;
  let browser;
  const tried = [];
  const cacheDir = join(homedir(), ".cache", "ui-audit");
  const cache = join(cacheDir, "browser");
  const legacyCache = join(homedir(), ".cache", "ui-ref", "browser");
  const cached = existsSync(cache)
    ? readFileSync(cache, "utf8").trim()
    : existsSync(legacyCache)
      ? readFileSync(legacyCache, "utf8").trim()
      : "";
  const order = [...new Set([process.env.CHROME_BIN, cached, ...chromeCandidates()].filter((p) => p && existsSync(p)))];
  try {
    for (const bin of order) {
      try {
        const b = await launch(bin);
        const loaded = b.once("Page.loadEventFired", 8000);
        await within(b.send("Page.navigate", { url: probeUrl }), 8000);
        if (await loaded) {
          browser = b;
          if (!existsSync(cache) || bin !== cached) {
            mkdirSync(cacheDir, { recursive: true });
            writeFileSync(cache, bin);
          }
          break;
        }
        await b.close();
        tried.push(`${bin} (no network load)`);
      } catch (e) {
        tried.push(`${bin} (${e.message})`);
        for (const c of [...live]) await c();
      }
    }
  } finally {
    server.close();
  }
  if (!browser) {
    const message = `no working Chrome/Chromium; tried: ${tried.join("; ") || "none found"}. Set CHROME_BIN.`;
    if (throwOnUnavailable) {
      const error = new Error(message);
      error.code = "BROWSER_UNAVAILABLE";
      throw error;
    }
    console.error(`ui-cdp: ${message}`);
    process.exit(3);
  }
  try {
    return await fn(browser);
  } finally {
    await browser.close();
  }
}
