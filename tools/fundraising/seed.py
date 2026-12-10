"""Private Seed CLI; local-only reports and human review records."""
import argparse
import json
from pathlib import Path

from operations import compare_opportunities, summary, validate
from render import dashboard, pack
from workspace import initialize, root_path, write, MAX_BYTES


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--workspace", required=True, type=Path)
    sub = p.add_subparsers(dest="action", required=True)
    sub.add_parser("init")
    sub.add_parser("check")
    sub.add_parser("report")
    diff = sub.add_parser("compare")
    diff.add_argument("--previous", required=True, help="Basename of a prior private JSON report in the same workspace")
    args = p.parse_args()
    if args.action == "init":
        initialize(args.workspace)
        print("Blank private workspace created.")
        return
    root = root_path(args.workspace)
    report = validate(root)
    if args.action == "report":
        write(root, "report.json", json.dumps(report, indent=2, allow_nan=False) + "\n")
        write(root, "dashboard.html", dashboard(report))
        write(root, "investor-pack.md", pack(report))
        print("Private dashboard, JSON report and draft investor-pack outline generated.")
    elif args.action == "compare":
        name = args.previous
        if Path(name).name != name or not name.endswith(".json") or name in ("seed.json", "planning.json", "portfolio.json"):
            p.error("Use a prior report filename, not a path")
        previous = root / name
        if previous.is_symlink() or not previous.is_file() or previous.stat().st_size > MAX_BYTES:
            p.error("Unsafe prior report")
        if __import__("os").name == "posix" and (previous.stat().st_uid != __import__("os").getuid() or previous.stat().st_mode & 0o077):
            p.error("Prior report must be private")
        print(json.dumps(compare_opportunities(json.loads(previous.read_text(encoding="utf-8")), report), indent=2))
    else:
        print(json.dumps(summary(report), indent=2))


if __name__ == "__main__":
    main()
