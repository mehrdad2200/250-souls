# -*- coding: utf-8 -*-
"""
After you create the GitHub repo, run:

    python tools/set_site_url.py YOUR-GITHUB-USERNAME 250-souls

It replaces the placeholder address inside src/head.html (link preview image, canonical URL)
and rebuilds index.html, so Telegram / X / WhatsApp show a nice preview card for your link.
"""
import subprocess, sys
from pathlib import Path

if len(sys.argv) != 3:
    sys.exit("Usage: python tools/set_site_url.py <github-username> <repo-name>")
user, repo = sys.argv[1], sys.argv[2]
root = Path(__file__).resolve().parent.parent
p = root / "src" / "head.html"
t = p.read_text(encoding="utf8")
t = t.replace("YOUR-USERNAME.github.io/250-souls", f"{user}.github.io/{repo}")
t = t.replace("https://YOUR-USERNAME.github.io", f"https://{user}.github.io")
p.write_text(t, encoding="utf8")
subprocess.check_call([sys.executable, str(root / "build.py")])
print(f"Done. Site address: https://{user}.github.io/{repo}/")
