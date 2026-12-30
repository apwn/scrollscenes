#!/usr/bin/env python3
"""Build scrollscenes-skill.zip for a GitHub release.

Usage: python3 scripts/package-skill.py [output.zip]   (default: dist/scrollscenes-skill.zip)

Takes only the files git tracks in skill/skills/scrollscenes, so logs and caches stay out.
Fixed dates and order: the same files always give the same zip on the same Python and zlib.
"""
import hashlib
import subprocess
import sys
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parent.parent
skill = root / "skill" / "skills" / "scrollscenes"
out = Path(sys.argv[1] if len(sys.argv) > 1 else root / "dist" / "scrollscenes-skill.zip").resolve()

names = subprocess.run(["git", "-C", str(skill), "ls-files", "-z"], check=True, capture_output=True, text=True).stdout
files = sorted(n for n in names.split("\0") if n)

missing = [n for n in ("SKILL.md", "LICENSE") if n not in files]
missing += [f"{d}/" for d in ("references", "styles", "scripts", "assets") if not any(f.startswith(d + "/") for f in files)]
if missing:
    sys.exit("Not in git, so not in the zip: " + ", ".join(missing))
if (root / "LICENSE").read_bytes() != (skill / "LICENSE").read_bytes():
    sys.exit("LICENSE and skill/skills/scrollscenes/LICENSE differ.")
if (root / "skill" / "install.md").read_bytes() != (root / "site-c" / "public" / "install.md").read_bytes():
    sys.exit("skill/install.md and site-c/public/install.md differ. Copy the first over the second.")

out.parent.mkdir(parents=True, exist_ok=True)
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for name in files:
        path = skill / name
        info = zipfile.ZipInfo("scrollscenes/" + name, date_time=(2026, 1, 1, 0, 0, 0))
        info.create_system = 3
        info.external_attr = (0o100755 if path.stat().st_mode & 0o111 else 0o100644) << 16
        info.compress_type = zipfile.ZIP_DEFLATED
        z.writestr(info, path.read_bytes())

print(f"{out}: {len(files)} files, {out.stat().st_size / 1000:.0f} KB")
print("sha256 " + hashlib.sha256(out.read_bytes()).hexdigest())
