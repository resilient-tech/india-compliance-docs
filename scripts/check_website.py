#!/usr/bin/env python3
"""Check what a visitor and a crawler get from a website deploy. Usage: check_website.py check <base> [--www] | compare <old> <new>."""
import re
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path
from urllib.parse import quote, urlparse

APEX = "https://indiacompliance.app"
PAGES = ("/faq", "/privacy", "/terms")
# Words a crawler that runs no JavaScript must find on each page: the nav, the footer, and the page's own text.
IN_HTML = {
    "/": (b'class="navbar-brand"', b'href="/privacy"'),
    "/faq": (b'class="navbar-brand"', b'href="/privacy"', b"Is the app free?"),
    "/terms": (b'class="navbar-brand"', b'href="/privacy"', b"Agreement to Terms"),
    "/privacy": (b'class="navbar-brand"', b'href="/privacy"', b"What information do we collect?"),
}
MISSING = ("/no-such-page-check", "/assets/no-such-file.png")
BUILD_FILES = ("/package.json", "/package-lock.json", "/yarn.lock", "/gulpfile.js", "/.gitignore")
REFERRAL = b"referrer=99df7a8f"


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


class Follow308(urllib.request.HTTPRedirectHandler):
    # Python follows 308 only from 3.11, and Cloudflare Pages answers .html addresses with 308.
    http_error_308 = urllib.request.HTTPRedirectHandler.http_error_302

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return super().redirect_request(req, fp, 307 if code == 308 else code, msg, headers, newurl)


def fetch(url, follow=True):
    if not url.startswith(("https://", "http://")):
        raise ValueError(f"not an http(s) URL: {url}")
    opener = urllib.request.build_opener(Follow308 if follow else NoRedirect)
    request = urllib.request.Request(url, headers={"User-Agent": "check-website"})
    try:
        with opener.open(request, timeout=30) as r:  # nosec B310: the scheme is checked above
            return r.status, {k.lower(): v for k, v in r.headers.items()}, r.read()
    except urllib.error.HTTPError as e:
        return e.code, {k.lower(): v for k, v in e.headers.items()}, e.read()


def check_site(base, www=False):
    base = base.rstrip("/")
    results = []

    def add(name, ok, detail=""):
        results.append((name, ok, detail))

    def status_of(paths):
        return {p: fetch(base + p)[0] for p in paths}

    status, _, home = fetch(base + "/")
    add("home", status == 200 and b"India Compliance" in home, f"status {status}")

    def own_pages(paths):
        # A host that answers every path with the home page must not pass.
        wrong = {}
        for p in paths:
            code, _, body = fetch(base + p)
            if code != 200 or body == home:
                wrong[p] = "home page" if code == 200 else code
        return wrong

    wrong = own_pages(PAGES)
    add("pages", not wrong, str(wrong))
    wrong = own_pages(p + ".html" for p in PAGES)
    add("old_html_urls", not wrong, str(wrong))
    missing = {}
    for p, words in IN_HTML.items():
        body = fetch(base + p)[2]
        lost = [w.decode() for w in words if w not in body]
        if lost:
            missing[p] = lost
    add("in_html", not missing, str(missing))
    codes = status_of(MISSING)
    add("not_found", all(c == 404 for c in codes.values()), str(codes))

    status, headers, body = fetch(base + "/robots.txt")
    kind = headers.get("content-type", "")
    has_sitemap = f"Sitemap: {APEX}/sitemap.xml".encode() in body
    add("robots", status == 200 and kind.startswith("text/plain") and has_sitemap, f"status {status}, {kind}")
    status, _, body = fetch(base + "/sitemap.xml")
    absent = [u for u in ("/", *PAGES) if f"<loc>{APEX}{u}</loc>".encode() not in body]
    add("sitemap", status == 200 and not absent, f"status {status}, missing {absent}")

    codes = status_of(BUILD_FILES)
    add("build_files_hidden", all(c == 404 for c in codes.values()), str(codes))
    good, cut = home.count(REFERRAL), home.count(b'referrer=99df7a8"')
    add("referral", good == 2 and cut == 0, f"{good} full, {cut} truncated")
    off = {}
    for p in ("/", *PAGES):
        body = fetch(base + p)[2]
        link = re.search(rb'<link[^>]*rel="canonical"[^>]*href="([^"]*)"', body)
        if not link or link.group(1).decode() != APEX + p or b"https://www.indiacompliance.app" in body:
            off[p] = link.group(1).decode() if link else "no canonical"
    add("canonical", not off, str(off))

    status, _, faq = fetch(base + "/faq")
    stale = [w for w in ("ifetime", "unlimited validity") if w.encode() in faq]
    has_docs_line = b"Credits are valid for 12 months." in faq
    add("credit_validity", status == 200 and not stale and has_docs_line, f"status {status}, stale {stale}, docs line {has_docs_line}")

    status, headers, _ = fetch(base + "/favicon.svg")
    kind = headers.get("content-type", "")
    image = re.search(rb'<meta[^>]*property="og:image"[^>]*content="([^"]*)"', home)
    shown = image.group(1).decode() if image else "no og:image"
    # The tag names the production host, so the image is fetched from the site being checked.
    share_status, share_headers, _ = fetch(base + urlparse(shown).path) if image else (0, {}, b"")
    share_kind = share_headers.get("content-type", "")
    share_ok = share_status == 200 and share_kind.startswith("image/")
    add(
        "mark",
        status == 200 and kind.startswith("image/svg+xml") and shown.endswith("/social.png") and share_ok,
        f"favicon {status}, {kind}, og:image {shown}, image {share_status} {share_kind}",
    )

    if www:
        status, headers, _ = fetch("https://www.indiacompliance.app/faq?utm_source=check", follow=False)
        where = headers.get("location")
        add("www_redirect", status == 301 and where == f"{APEX}/faq?utm_source=check", f"status {status}, location {where}")
    return results


def site_paths():
    root = Path(__file__).resolve().parent.parent
    # Fixed git subcommand with no user input.
    files = subprocess.run(["git", "-C", str(root), "ls-files", "website"], capture_output=True, text=True, check=True).stdout  # nosec B603 B607
    return ["/" + quote(f.removeprefix("website/")) for f in files.splitlines()]


def compare_sites(old, new, paths):
    old, new = old.rstrip("/"), new.rstrip("/")
    differ = []
    for p in paths:
        a, b = fetch(old + p), fetch(new + p)
        if a[0] != 200 or b[0] != 200 or a[2] != b[2]:
            differ.append(p)
    return differ


def main(argv):
    if len(argv) in (2, 3) and argv[0] == "check":
        results = check_site(argv[1], www="--www" in argv[2:])
    elif len(argv) == 3 and argv[0] == "compare":
        paths = site_paths()
        differ = compare_sites(argv[1], argv[2], paths)
        results = [(f"compare {p}", False, "differs, or not 200 on both") for p in differ] or [("compare", bool(paths), "no website files to compare")]
    else:
        sys.exit(__doc__)
    for name, ok, detail in results:
        print(f"PASS {name}" if ok else f"FAIL {name}: {detail}")
    return 0 if all(ok for _, ok, _ in results) else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
