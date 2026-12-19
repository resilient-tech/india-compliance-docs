#!/usr/bin/env python3
"""Serve the website build on localhost the way Cloudflare Pages does, where /legal/terms answers with legal/terms.html. Usage: serve_website.py [port]."""
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

# Run yarn website:build first. Unlike vitepress preview, this serves files a rebuild adds without a restart.
ROOT = Path(__file__).resolve().parent.parent / "website" / ".vitepress" / "dist"


class CleanUrls(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        file = super().translate_path(path)
        html = Path(file + ".html")
        return str(html) if not Path(file).exists() and html.is_file() else file


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    print(f"Serving website/.vitepress/dist at http://localhost:{port}")
    ThreadingHTTPServer(("127.0.0.1", port), partial(CleanUrls, directory=str(ROOT))).serve_forever()
