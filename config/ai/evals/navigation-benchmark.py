"""Compare top results on explicit trusted checkouts; no sync or model calls."""

import argparse
import json
from pathlib import Path
import subprocess
import sys
import time


ROOT = Path(__file__).resolve().parents[3]
CASES = {
    "dotfiles": {
        "shadcn ai sdk": "skills/local/shadcn-ui/SKILL.md",
        "volum admin": "skills/local/admin-dashboard/SKILL.md",
        "uiux admin": "skills/local/admin-product-ux/SKILL.md",
        "sync dotads": "bin/dot-eco",
        "developmentkit": "skills/local/development-kit/SKILL.md",
    },
    "dotads": {
        "CPAS": "skills/meta-ads-cli/references/cpas-collaborative-ads.md",
        "cohort": "bin/_dotads-analyst.py",
        "learning": "packages/learning/index.mjs",
        "changelog watch": "packages/registry/watch.mjs",
        "BM workspace": "bin/_dotads-workspace.mjs",
    },
    "volum": {
        "dashboard.latest-payments": "src/features/dashboard/components/latest-payments-card.tsx",
        "ecommerce-orders": "src/features/ecommerce/orders-list.tsx",
        "/apps/ai-chat-v2": "src/features/ai-apps/ai-chat-v2.tsx",
        "table-pagination": "src/components/data-table/pagination.tsx",
        "payment-transactions": "src/features/payment/transactions.tsx",
    },
}


def run(root, *args):
    return subprocess.check_output(args, cwd=root, text=True, timeout=30)


def owner_for(repo, term, text):
    if repo != "volum":
        hits = json.loads(text)
        return hits[0]["page"] if hits else None
    lines = text.splitlines()
    if not lines:
        return None
    if lines[0].startswith("surface "):
        return lines[0].partition(": ")[2]
    for line in lines[1:]:
        if not line.startswith(" "):
            break
        if line.strip().startswith(term + ": "):
            return line.partition(": ")[2]
    return lines[1].partition(" -> ")[2] if len(lines) > 1 else None


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dotads", type=Path, required=True)
    parser.add_argument("--volum", type=Path, required=True, help="Trusted checkout: runs its docs/development-map.py")
    args = parser.parse_args()
    total = passed = 0
    for repo, root in (("dotfiles", ROOT), ("dotads", args.dotads.resolve()),
                       ("volum", args.volum.resolve())):
        if repo == "volum":
            command = [sys.executable, "-I", "docs/development-map.py"]
            options = []
        else:
            command = [ROOT / "bin/codemap", "--root", root]
            options = ["--json", "--limit", "1"]
        run(root, *command, "--check")
        print(repo, run(root, "git", "rev-parse", "--short", "HEAD").strip(),
              "dirty" if run(root, "git", "status", "--porcelain") else "clean")
        for query, want in CASES[repo].items():
            start = time.perf_counter()
            text = run(root, *command, "--find", query, *options)
            elapsed = (time.perf_counter() - start) * 1000
            actual = owner_for(repo, query, text)
            ok = actual == want and (root / want).is_file()
            total += 1
            passed += int(ok)
            print("PASS" if ok else "FAIL", query, actual, f"{elapsed:.0f}ms", len(text.encode()), "bytes")
    print(f"{passed}/{total} expected owners; includes process startup, not model tokens")
    return int(passed != total)


if __name__ == "__main__":
    sys.exit(main())
