#!/usr/bin/env python3
"""Run the pinned CodeGraph on a synthetic repository; no user code, no telemetry."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile

PACKAGE = "@colbymchenry/codegraph@1.6.7"
FIXTURES = {
    "src/storage.ts": "export function persist() {\n  return 'saved'\n}\n",
    "src/service.ts": "import { persist as save } from './storage'\nexport function placeOrder() {\n  return save()\n}\n",
    "src/api.ts": "import { placeOrder } from './service'\nexport function submit() {\n  return placeOrder()\n}\n",
    "src/noise.ts": "// persist in a comment\nexport const unrelated = () => 'persist'\n",
    "src/service.test.ts": "import { placeOrder } from './service'\nit('places', () => {\n  placeOrder()\n})\n",
    "deploy": "#!/usr/bin/env bash\nship() { echo ok; }\nship\n",
    "lib.sh": "helper() { echo ok; }\nhelper\n",
}


def require(condition, message):
    if not condition:
        raise RuntimeError(message)


def main():
    for tool in ("npx", "git"):
        require(shutil.which(tool), f"Missing {tool}; no system install attempted")
    cache = subprocess.run(["npm", "config", "get", "cache"], capture_output=True, text=True, check=True).stdout.strip()
    with tempfile.TemporaryDirectory(prefix="codegraph-pilot-") as directory:
        home, repo = Path(directory, "home"), Path(directory, "repo")
        home.mkdir()
        # Throwaway HOME: proves nothing depends on, or writes to, the real agent configs.
        env = {**os.environ, "HOME": str(home), "npm_config_cache": cache,
               "DO_NOT_TRACK": "1", "CODEGRAPH_NO_DAEMON": "1"}

        def run(*args, stdin=None, code=0):
            result = subprocess.run(args, cwd=repo, env=env, input=stdin, capture_output=True, text=True, timeout=300)
            require(result.returncode == code,
                    f"{args} exited {result.returncode}, expected {code}: {result.stdout}{result.stderr}")
            return result.stdout + result.stderr

        def cg(*args, **kwargs):
            return run("npx", "-y", PACKAGE, *args, **kwargs)

        for name, content in FIXTURES.items():
            path = repo / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(content)
        run("git", "init", "-q")
        run("git", "add", ".")
        before = run("git", "status", "--porcelain")

        cg("init", "--yes", "--local-only")
        require(run("git", "status", "--porcelain") == before, "init left changes visible to git")
        languages = json.loads(cg("status", "--json"))["filesByLanguage"]
        require(languages == {"typescript": 5}, f"Indexed languages changed (shell now supported?): {languages}")

        callers = cg("callers", "persist")
        require("placeOrder" in callers, f"Alias call unresolved: {callers}")
        require("noise.ts" not in callers, "Comment or string became a caller")
        require("service.test.ts" in cg("callers", "placeOrder"), "Caller inside a test callback missing")
        require("submit" in cg("impact", "persist", "--depth", "3"), "impact missed the indirect caller")
        require("src/service.test.ts" in cg("affected", "--stdin", "--quiet", stdin="src/storage.ts\n"),
                "affected missed the test")
        require("not found" in cg("callers", "zzzMissing"), "Missing-symbol message changed; update SKILL.md")

        with (repo / "src/service.ts").open("a") as handle:
            handle.write("export const later = () => save()\n")
        require("changed on disk" in cg("callers", "persist"), "No stale-file warning before sync")
        cg("sync")
        require("later" in cg("callers", "persist"), "sync missed the new caller")

        cg("uninit", "--force")
        require(not (repo / ".codegraph").exists(), "uninit left .codegraph/")
        written = sorted(p.name for p in home.iterdir() if p.name not in {".npm", ".cache"})
        require(not written, f"CodeGraph wrote to HOME: {written}")
    print(f"PASS: {PACKAGE}: alias call, test caller, impact, affected, stale warning, sync, uninit")
    print("PASS: missing symbol exits 0, shell scripts skipped, git status unchanged, HOME untouched")


if __name__ == "__main__":
    main()
