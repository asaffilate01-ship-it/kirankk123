"""Local workspace boundary. No network or credentials."""
import json
import os
import tempfile
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
MAX_BYTES = 8 * 1024 * 1024
BLANK = {"schema_version": 1, "as_of": None, "opportunities": [], "investors": [],
         "drafts": [], "suppressions": [], "forecasts": [], "observations": []}
INPUTS = {"seed.json": BLANK, "portfolio.json": {"schema_version": 1, "as_of": None, "ventures": []},
          "planning.json": {"schema_version": 1, "as_of": None, "records": [], "candidates": []}}
OUTPUTS = {"dashboard.html", "report.json", "investor-pack.md"}


def root_path(path, create=False):
    raw = Path(path).expanduser().absolute()
    root = raw.resolve()
    if root == REPO or REPO in root.parents or root in REPO.parents:
        raise ValueError("Use a dedicated workspace outside the repository")
    if any((p / ".git").exists() for p in (root, *root.parents)):
        raise ValueError("Workspace cannot be inside a Git checkout")
    if raw != root or raw.is_symlink():
        raise ValueError("Workspace cannot use symbolic links or relative parent traversal")
    if create:
        root.mkdir(mode=0o700, parents=False, exist_ok=False)
    if not root.is_dir():
        raise ValueError("Private workspace directory required")
    if os.name == "posix":
        st = root.stat()
        if st.st_uid != os.getuid() or st.st_mode & 0o077:
            raise ValueError("Workspace must be owned by you and mode 0700")
    return root


def read(root, filename):
    if filename not in INPUTS:
        raise ValueError("Unsupported input")
    path = root / filename
    if path.is_symlink() or not path.is_file() or path.stat().st_size > MAX_BYTES:
        raise ValueError("Missing, unsafe or oversized input: " + filename)
    if os.name == "posix" and (path.stat().st_uid != os.getuid() or path.stat().st_mode & 0o077):
        raise ValueError("Input must be owned by you and mode 0600: " + filename)
    with path.open(encoding="utf-8") as handle:
        return json.load(handle, parse_constant=lambda x: (_ for _ in ()).throw(ValueError("Nonfinite JSON")))


def write(root, filename, value, initializing=False):
    if filename not in (INPUTS if initializing else OUTPUTS):
        raise ValueError("Unsupported output")
    target = root / filename
    if target.is_symlink() or (initializing and target.exists()):
        raise ValueError("Unsafe existing output")
    encoded = value.encode("utf-8")
    if len(encoded) > MAX_BYTES:
        raise ValueError("Output exceeds size limit")
    fd, tmp = tempfile.mkstemp(prefix=".seed-", dir=root)
    try:
        with os.fdopen(fd, "wb") as handle:
            handle.write(encoded)
            handle.flush()
            os.fsync(handle.fileno())
        os.replace(tmp, target)
    finally:
        if os.path.exists(tmp):
            os.unlink(tmp)


def initialize(path):
    root = root_path(path, create=True)
    for filename, value in INPUTS.items():
        write(root, filename, json.dumps(value, indent=2) + "\n", initializing=True)
    return root
