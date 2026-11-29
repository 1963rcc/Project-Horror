#!/usr/bin/env python3
"""Stamp a new version on every code file before pushing.

Browsers (Safari especially) cache JavaScript files. Adding ?v=<version>
to every import means a new release always loads fresh files, and the
page itself checks version.json on launch and reloads if it's out of date.

Run from the repo root:  python3 tools/release.py
"""
import json, pathlib, re, time

root = pathlib.Path(__file__).resolve().parent.parent
version = time.strftime('%Y%m%d%H%M%S', time.gmtime())

# 1. Every relative import/export in src/ gets ?v=<version>.
imp = re.compile(r"""((?:import|export)[^'"]*?from\s*|import\s*\(\s*|import\s+)(['"])(\.{1,2}/[^'"?]+\.js)(\?v=[^'"]*)?\2""")
count = 0
for f in (root / 'src').rglob('*.js'):
    text = f.read_text()
    new = imp.sub(lambda m: f"{m.group(1)}{m.group(2)}{m.group(3)}?v={version}{m.group(2)}", text)
    if new != text:
        f.write_text(new)
        count += 1

# 2. index.html: the entry script and the build number it checks against.
html_path = root / 'index.html'
html = html_path.read_text()
html = re.sub(r'src="src/main\.js(\?v=[^"]*)?"', f'src="src/main.js?v={version}"', html)
html = re.sub(r"const BUILD = '[^']*';", f"const BUILD = '{version}';", html)
html_path.write_text(html)

# 3. version.json: what the live page compares against.
(root / 'version.json').write_text(json.dumps({'v': version}) + '\n')
print(f'version {version}: stamped {count} files')
