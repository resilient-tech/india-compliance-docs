#!/usr/bin/env python3
"""Serve website/ on localhost the way Cloudflare Pages does, where /faq answers with faq.html. Usage: serve_website.py [port]."""
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "website"


class CleanUrls(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        file = super().translate_path(path)
        html = Path(file + ".html")
        return str(html) if not Path(file).exists() and html.is_file() else file


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    print(f"Serving website/ at http://localhost:{port}")
    ThreadingHTTPServer(("127.0.0.1", port), partial(CleanUrls, directory=str(ROOT))).serve_forever()
