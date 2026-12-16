/**
 * Code map orientation for Pi (TASK-245). In a repository that keeps a
 * CODEMAP.md, the session's first run gets `codemap --brief` as a `codemap`
 * system prompt section: find code before scanning the tree, the map's Quick
 * find, whether it is current, and what changed since HEAD. It is computed once
 * per session, so later turns do not re-patch the prompt. Claude Code and Codex
 * get the same brief from the codemap-brief SessionStart hook.
 *
 * Read-only and fail-open: silent outside a mapped repository, at $HOME, when
 * CODEMAP.md is a symlink, when codemap is missing, slow, or failing, and on any
 * error. DOTFILES_DIR overrides where bin/codemap is found.
 */
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { execFile } from "node:child_process";
import { lstatSync, realpathSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);
const CAP = 2500;

export async function codemapBrief(cwd: string, dotfiles = process.env.DOTFILES_DIR ?? join(homedir(), "dotfiles")): Promise<string> {
	try {
		const { stdout: top } = await run("git", ["-C", cwd, "rev-parse", "--show-toplevel"], { timeout: 3000, killSignal: "SIGKILL" });
		// Only Git's newline goes: a root ending in a space must not become its sibling.
		const root = top.replace(/\n$/, "");
		if (!root || realpathSync(root) === realpathSync(homedir())) return "";
		// lstat: a symlinked map is not followed; a missing one returns undefined.
		if (!lstatSync(join(root, "CODEMAP.md"), { throwIfNoEntry: false })?.isFile()) return "";
		// SIGKILL: the deadline must hold even for a child that ignores SIGTERM.
		const { stdout } = await run("python3", [join(dotfiles, "bin", "codemap"), "--root", root, "--brief"], { timeout: 6000, killSignal: "SIGKILL" });
		return stdout.trim().slice(0, CAP);
	} catch {
		return "";
	}
}

export default function (pi: ExtensionAPI) {
	let brief: Promise<string> | undefined;
	pi.on("session_start", async () => {
		brief = undefined;
	});
	pi.on("before_agent_start", async (event) => {
		brief ??= codemapBrief(event.systemPromptOptions.cwd);
		const text = await brief;
		if (text) event.systemPromptOptions.sections.codemap = text;
	});
}
