"""Build the public Sprout Together web app (sprout/index.html) from the prototype.

The prototype is a claude.ai artifact; this turns it into a normal web page that
saves on the player's own device, installs like an app and works offline.
Usage: python3 tools/sprout_build.py backups/sprout-together/v7-original-animals.html
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
src = Path(sys.argv[1]).read_text(encoding="utf-8")
s = src


def rep(old, new, count=1):
    global s
    found = s.count(old)
    if found != count:
        sys.exit(f"expected {count} of {old[:70]!r}, found {found}")
    s = s.replace(old, new)


# Head: the artifact viewer adds a skeleton; a normal page needs its own.
rep('<title>Sprout Together</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n', "")
HEAD = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Sprout Together</title>
<meta name="description" content="Raise a little sprout together. Feed it, play games and watch it grow into a duck, bunny, cat, dog or panda.">
<meta name="theme-color" content="#FFE1EB">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Sprout">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<style>
:root { padding-top: env(safe-area-inset-top, 0px); padding-bottom: env(safe-area-inset-bottom, 0px); color-scheme: light; }
body { margin: 0; font: 14px/1.4 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
img { max-width: 100%; }
[hidden] { display: none !important; }
</style>
"""
s = HEAD + s

# three.js ships with the app, so 3D works offline and nothing loads from a CDN.
rep('const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";',
    'const THREE_URL = new URL("lib/three.module.js", document.baseURI).href;')

# Launch species only: Duck, Bunny, Cat, Dog and Panda.
for k in ("goat", "owl", "fox", "bear"):
    s, n = re.subn(rf"\n    {k}: \{{ label: [^\n]*\}},", "", s)
    if n != 1:
        sys.exit(f"could not drop {k}")

# Saved on the device; two-phone couple mode needs the backend, which isn't live yet.
LATER = "two-phone couple mode, which isn't live yet"
rep('local: "Saved in this browser only",', 'local: "Saved on this device",')
rep('local: "This browser only",', 'local: "On this device",')
rep('"This game needs the shared version of Sprout Together."', f'"This game needs {LATER}."', 2)
rep('"Drawing for your partner needs the shared version. Try one phone instead."',
    f'"Drawing for your partner needs {LATER}. Try one phone instead."')
rep('"Share this page so your partner can help"', '"Take turns caring on this phone"')
rep('"Share this page with your partner to send nudges."', f'"Nudges need {LATER}."')
rep('"Share this page with your partner to give each other nicknames."', f'"Nicknames need {LATER}."')
rep('"Needs the shared version, so you can each answer on your own phone."',
    f'"Each of you answers on your own phone, so this needs {LATER}."')

# Offline support and install.
s += """
<script>
if ("serviceWorker" in navigator && window.isSecureContext) {
  addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
</script>
</body>
</html>
"""
s = s.replace("<style>\n/* Layout:", "</head>\n<body>\n<style>\n/* Layout:", 1)
out = ROOT / "sprout" / "index.html"
out.write_text(s, encoding="utf-8")
print(f"wrote {out} ({len(s) // 1024} KB)")
