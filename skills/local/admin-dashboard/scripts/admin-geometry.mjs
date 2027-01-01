#!/usr/bin/env node
// admin-geometry — measure an admin page against a numeric size and surface contract.
//
// Admin screens drift "too small / too big / not precise" and pick up AI-template
// ornament (colored rounded icon tiles, gradients, soft shadows on every card,
// random radii, a rainbow of tinted chips) when sizes and surfaces are chosen per
// screen and judged from screenshots. This reads computed geometry and styles at
// fixed CSS viewports and fails when a visible element breaks the contract.
// No dependencies: reuses shared bin/_ui-cdp.mjs DevTools client and any installed
// Chrome/Chromium ($CHROME_BIN overrides).
//
//   node admin-geometry.mjs URL [--contract FILE] [--viewports 390,1366,1536] [--out DIR]
//
// Exit 0 within contract, 1 drift, 2 usage, 3 no working browser.
// Read-only: it only loads pages. A size check that matches no element is
// reported NOT CHECKED, never passed.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { withBrowser, sleep, within } from "../../../../bin/_ui-cdp.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const DEFAULT_CONTRACT = join(HERE, "..", "assets", "size-contracts", "volum-default.json");
// A check applies to "desktop" (>= 1024), "mobile" (< 768), or "all" widths.
export const applies = (scope = "all", w) =>
  scope === "all" || (scope === "desktop" && w >= 1024) || (scope === "mobile" && w < 768);

// Pure: judge the measured values of one check.
//   allowed     exact set (± tol): sizes, radii          — no elements = not checked
//   min         lower bound: smallest text               — no elements = not checked
//   max         upper bound: shadow blur                 — no elements = pass
//   forbid      any match is a defect: gradients, tiles  — no elements = pass
//   distinctMax how many different values may appear: accent surfaces
//   warnBelow   advisory minimum, never fails: touch targets
export function judge(check, values) {
  const tol = check.tol ?? 1;
  if (check.forbid) return { status: values.length ? "fail" : "pass", offenders: values };
  if (check.min != null) {
    const offenders = values.filter((v) => v.v < check.min - (check.tol ?? 0)); // text sizes are exact: 11.5 < 12 fails
    return { status: offenders.length ? "fail" : values.length ? "pass" : "not-checked", offenders };
  }
  if (check.max != null) {
    const offenders = values.filter((v) => v.v > check.max + tol);
    return { status: offenders.length ? "fail" : "pass", offenders };
  }
  if (check.distinctMax != null) {
    const seen = new Map(); for (const v of values) if (!seen.has(v.v)) seen.set(v.v, v);
    return { status: seen.size > check.distinctMax ? "fail" : "pass", offenders: seen.size > check.distinctMax ? [...seen.values()] : [] };
  }
  if (!values.length) return { status: "not-checked", offenders: [] };
  if (check.allowed) {
    const offenders = values.filter((v) => !check.allowed.some((a) => Math.abs(v.v - a) <= tol));
    return { status: offenders.length ? "fail" : "pass", offenders };
  }
  if (check.warnBelow != null) {
    const offenders = values.filter((v) => v.v < check.warnBelow - tol);
    return { status: offenders.length ? "warn" : "pass", offenders };
  }
  return { status: "not-checked", offenders: [] };
}

// Runs inside the page: geometry and computed styles only, plus a short label
// per element so a finding can be located. No cookies, storage, or form values.
// A probe returns a value, or null when the element is not relevant to the check.
const measure = (checks) => String.raw`(() => {
  const checks = ${JSON.stringify(checks)};
  // Visually hidden (sr-only: 1px box, clip rect(0 0 0 0) or clip-path inset(50%)) and opacity-0 ancestors are not seen.
  const hiddenClip = (s) => /rect\(0(px)?,? 0(px)?,? 0(px)?,? 0(px)?\)/.test(s.clip) || s.clipPath === 'inset(50%)';
  const faded = new Map(); // DOM is static during measure(): memoize the opacity-0 ancestor walk
  // The layer an element lies in: its nearest dialog, pinned bar or scroller.
  const layer = (n) => { for (let p = n.parentElement; p; p = p.parentElement) { const c = getComputedStyle(p); if (/fixed|sticky/.test(c.position) || /auto|scroll/.test(c.overflowY)) return p; } return null; };
  const fadedUp = (a) => { if (!a || a.nodeType !== 1) return false; if (faded.has(a)) return faded.get(a);
    const v = +getComputedStyle(a).opacity === 0 || fadedUp(a.parentElement); faded.set(a, v); return v; };
  const visible = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el);
    if (!(r.width >= 2 && r.height >= 2) || s.visibility === 'hidden' || s.display === 'none' || hiddenClip(s)) return false;
    return !fadedUp(el); };
  const label = (el) => (el.tagName.toLowerCase() + (el.dataset.slot ? '[' + el.dataset.slot + ']' : '') + ' "' +
    ((el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30)) + '"');
  // Saturated colour test across rgb()/oklch()/oklab() computed forms; transparent is never colourful.
  // Pastel tints (violet-100, blue-50) count — they are the usual icon-tile fill; neutral greys
  // and slate-tinted greys (slate-100) do not.
  const colourful = (c) => { const n = (c.match(/-?[\d.]+/g) || []).map(Number);
    if (c.startsWith('rgb')) { if ((n[3] ?? 1) <= 0.1) return false;
      const mx = Math.max(n[0], n[1], n[2]) / 255, mn = Math.min(n[0], n[1], n[2]) / 255, l = (mx + mn) / 2;
      const sat = mx === mn ? 0 : (mx - mn) / (1 - Math.abs(2 * l - 1));
      return (mx - mn) * 255 > 12 && sat > 0.5; }
    const alpha = c.includes('/') ? n[n.length - 1] : 1; if (alpha <= 0.1) return false;
    if (c.startsWith('oklch')) return n[1] > 0.02;
    if (c.startsWith('oklab')) return Math.hypot(n[1], n[2]) > 0.02;
    return false; };
  const painted = (s) => (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && !/\/ 0\)|, 0\)$/.test(s.backgroundColor)) || parseFloat(s.borderTopWidth) > 0;
  const blur = (s) => s === 'none' ? 0 : Math.max(0, ...s.split(/,(?![^(]*\))/).map((p) =>
    parseFloat(p.replace(/[a-z]+\([^)]*\)|inset/g, '').trim().split(/\s+/)[2]) || 0));
  const interactive = (el) => !!el.closest('button, a[href], input, select, textarea, [role=button], [role=tab], [role=menuitem], [role=option]');
  const probes = {
    height: (el, r) => r.height, width: (el, r) => r.width,
    minSide: (el, r) => Math.min(r.width, r.height),
    // Effective tap target of a checkbox/switch: the control itself, or the <label> that activates it when that
    // label is the control's own ancestor or its for= target and the control is labelable (native input, or an
    // ARIA widget that keeps a hidden native input inside the label). Reports min(width, height) of the larger box.
    labelTarget: (el, r) => { const lab = el.closest('label') || (el.id && document.querySelector('label[for="' + CSS.escape(el.id) + '"]'));
      const native = el.matches('input') || !!(lab && lab.querySelector('input[type=checkbox], input[type=radio]'));
      const own = Math.min(r.width, r.height); if (!lab || !native) return own;
      const lr = lab.getBoundingClientRect(); return Math.max(own, Math.min(lr.width, lr.height)); },
    fontSize: (el, r, s) => parseFloat(s.fontSize),
    // Unitless line height of a title; 'normal' is the font's own and is not judged.
    lineRatio: (el, r, s) => { const k = parseFloat(s.lineHeight) / parseFloat(s.fontSize); return k ? { exact: Math.round(k * 100) / 100 } : null; },
    // 1 when a label above its field is not nearer to it than to the field above; beside-the-field and wrapping labels and fields of another layer (the page under a dialog) are skipped.
    labelDrift: (el, r) => { const c = el.control || document.getElementById(el.htmlFor); if (!c || el.contains(c) || !visible(c)) return null;
      const own = c.getBoundingClientRect().top - r.bottom; if (own < -2) return null;
      const above = [...document.querySelectorAll('input, select, textarea, [role=combobox]')].filter((o) => o !== c && visible(o) && layer(o) === layer(el)).map((o) => o.getBoundingClientRect())
        .filter((o) => o.right > r.left && o.left < r.right && o.bottom <= r.top + 1).map((o) => r.top - o.bottom);
      return above.length && own >= Math.min(...above) ? 1 : null; },
    // 1 when the text of a title lies over a control or another title of the same layer (dialog, pinned bar or scroller); other layers may cover it on purpose.
    titleOverlap: (el) => { const g = document.createRange(); g.selectNodeContents(el); const lines = [...g.getClientRects()], own = layer(el);
      return [...document.querySelectorAll('button, a[href], input, select, textarea, h1, h2, h3')].some((o) => o !== el && !el.contains(o) && !o.contains(el) && visible(o) && layer(o) === own
        && (() => { const b = o.getBoundingClientRect(); return lines.some((t) => Math.min(t.right, b.right) - Math.max(t.left, b.left) > 1 && Math.min(t.bottom, b.bottom) - Math.max(t.top, b.top) > 1); })()) ? 1 : null; },
    // Text the reader sees: only elements with their own non-empty text node (not inherited wrappers).
    // Text-bearing inputs count by value or placeholder; SVG text is scaled to rendered px. Pseudo-element text is not measured.
    textSize: (el, r, s) => {
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
        || (el.matches('input:not([type=checkbox]):not([type=radio]):not([type=hidden]):not([type=range]):not([type=color]), textarea') && (el.value || el.placeholder));
      if (!own) return null;
      // Glyph height scale = norm of the transformed vertical basis (rotation-safe); 1e-4 absorbs float32 CTM noise.
      const m = el instanceof SVGElement && el.getScreenCTM ? el.getScreenCTM() : null;
      const px = parseFloat(s.fontSize), k = m ? Math.hypot(m.c, m.d) || 1 : 1;
      return { exact: Math.floor(px * k * 100 + 1e-4) / 100 }; },
    // Full radius is allowed for avatars, dots, switches, and status badges, but a
    // wide pill-shaped button is an ornament and is measured like any other radius.
    borderRadius: (el, r, s, c) => { const v = parseFloat(s.borderTopLeftRadius); if (!v || !painted(s)) return null;
      const pill = v >= Math.min(r.width, r.height) / 2 - 1;
      const pillButton = r.width > r.height * 1.5 && el.matches('button:not([role=switch]), a[href], [role=button]');
      return c.allowPill && pill && !pillButton ? null : v; },
    // Surfaces only: a glow on a thin progress bar (route loading indicator) is not a card shadow.
    shadowBlur: (el, r, s) => r.height < 6 ? null : blur(s.boxShadow) || null,
    gradient: (el, r, s) => s.backgroundImage.includes('gradient') ? 1 : null,
    // The generated-admin tell: a small, square, colour-filled, rounded box holding only an icon.
    iconTile: (el, r, s) => r.width >= 20 && r.width <= 64 && Math.abs(r.width - r.height) <= 4 &&
      parseFloat(s.borderTopLeftRadius) > 0 && colourful(s.backgroundColor) && el.querySelector('svg') &&
      !(el.textContent || '').trim() && !interactive(el) ? r.width : null,
    accentSurface: (el, r, s) => !interactive(el) && colourful(s.backgroundColor) ? s.backgroundColor : null,
  };
  const out = {};
  for (const c of checks) {
    const ignore = c.ignore ? [...document.querySelectorAll(c.ignore)] : [];
    const vals = [];
    // Scan every element; keep at most 400 passing values but never drop an offender or a new distinct value.
    for (const el of document.querySelectorAll(c.selector)) {
      if (!visible(el) || ignore.some((i) => i === el || i.contains(el))) continue;
      const r = el.getBoundingClientRect(); const raw = probes[c.prop](el, r, getComputedStyle(el), c);
      if (raw == null) continue;
      const v = raw && raw.exact != null ? raw.exact : typeof raw === 'number' ? Math.round(raw * 2) / 2 : raw;
      const tol = c.tol ?? 1;
      const bad = (c.min != null && v < c.min - (c.tol ?? 0)) || (c.max != null && v > c.max + tol)
        || (c.allowed && typeof v === 'number' && !c.allowed.some((a) => Math.abs(v - a) <= tol))
        || (c.warnBelow != null && v < c.warnBelow - tol) || (c.distinctMax != null && !vals.some((x) => x.v === v))
        || c.forbid;
      if (vals.length < 400 || bad) vals.push({ v, el: label(el) });
    }
    out[c.id] = vals;
  }
  return out;
})()`;

async function runInBrowser({ send, once }, url, contract, widths) {
  const results = [];
  for (const w of widths) {
    const touch = w < 768;
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: touch ? 844 : 900, deviceScaleFactor: 1, mobile: touch });
    // Makes (pointer: coarse) match on narrow widths, so touch sizing rules apply.
    await send("Emulation.setTouchEmulationEnabled", touch ? { enabled: true, maxTouchPoints: 5 } : { enabled: false });
    const loaded = once("Page.loadEventFired", 30000);
    await within(send("Page.navigate", { url }), 30000);
    if (!(await loaded)) process.stderr.write(`admin-geometry: ${w}px load event not seen in 30s; measuring what rendered\n`);
    await sleep(contract.settleMs ?? 1200);
    const checks = contract.checks.filter((c) => applies(c.viewports, w));
    const { result, exceptionDetails } = await send("Runtime.evaluate", { expression: measure(checks), returnByValue: true });
    if (exceptionDetails) throw new Error(`measurement failed at ${w}px: ${exceptionDetails.exception?.description ?? exceptionDetails.text}`);
    for (const c of checks) results.push({ width: w, check: c, values: result.value[c.id], ...judge(c, result.value[c.id]) });
  }
  return results;
}

export async function run(url, contract, widths, { browser } = {}) {
  if (browser) return runInBrowser(browser, url, contract, widths);
  return withBrowser((b) => runInBrowser(b, url, contract, widths));
}

const rule = (c) => c.allowed ? `allowed ${c.allowed.join("/")}` : c.min != null ? `min ${c.min}` : c.max != null ? `max ${c.max}` : c.forbid ? "forbidden"
  : c.distinctMax != null ? `≤ ${c.distinctMax} distinct` : `advisory ≥ ${c.warnBelow}`;

export function report(url, contract, results) {
  const lines = [`# admin-geometry: ${contract.name}`, "", `URL: ${url}`, ""];
  const seen = (vs) => { const u = [...new Set(vs.map((x) => x.v))]; return (u.every((x) => typeof x === "number") ? u.sort((a, b) => a - b) : u).slice(0, 8).join(", "); };
  for (const r of results) {
    lines.push(`- ${r.status.toUpperCase()} ${r.width}px ${r.check.id} (${r.check.prop}; ${rule(r.check)}; seen ${seen(r.values) || "none"})`);
    for (const o of r.offenders.slice(0, 5)) lines.push(`  - ${o.v} ${o.el}`);
    if (r.offenders.length > 5) lines.push(`  - … ${r.offenders.length - 5} more`);
  }
  return lines.join("\n") + "\n";
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const args = process.argv.slice(2);
  const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : d; };
  const contractPath = opt("--contract", DEFAULT_CONTRACT);
  const widths = opt("--viewports", "390,1366,1536").split(",").map(Number);
  const out = opt("--out");
  const [url] = args;
  if (!url || widths.some((w) => !w)) { console.error("usage: admin-geometry.mjs URL [--contract FILE] [--viewports 390,1366,1536] [--out DIR]"); process.exit(2); }
  const contract = JSON.parse(readFileSync(contractPath, "utf8"));
  const results = await run(url, contract, widths);
  const md = report(url, contract, results);
  process.stdout.write(md);
  if (out) { mkdirSync(out, { recursive: true }); writeFileSync(join(out, "geometry.md"), md);
    writeFileSync(join(out, "geometry.json"), JSON.stringify(results.map(({ check, ...r }) => ({ id: check.id, ...r })), null, 2)); }
  process.exit(results.some((r) => r.status === "fail") ? 1 : 0);
}
