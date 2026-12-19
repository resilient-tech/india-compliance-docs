#!/usr/bin/env python3
"""Check what a visitor and a crawler get from a website deploy. Usage: check_website.py check <base> [--www]."""
import re
import sys
import urllib.error
import urllib.request
from urllib.parse import urlparse

APEX = "https://indiacompliance.app"
PAGES = ("/legal/terms", "/legal/privacy")
# Words a crawler that runs no JavaScript must find on each page: the header, the footer, and the page's own text.
IN_HTML = {
    "/": (b'class="site-header"', b'href="https://indiacompliance.app/legal/privacy"', b"GST in ERPNext"),
    "/legal/terms": (b'class="site-header"', b'href="https://indiacompliance.app/legal/privacy"', b"Agreement to Terms"),
    "/legal/privacy": (b'class="site-header"', b'href="https://indiacompliance.app/legal/privacy"', b"What information do we collect?"),
}
# Old addresses and where each must send a visitor; a 301 tells search engines the move is for good.
MOVED = {
    "/terms": ("/legal/terms", 301),
    "/terms.html": ("/legal/terms", 301),
    "/termsandconditions": ("/legal/terms", 301),
    "/privacy": ("/legal/privacy", 301),
    "/privacy.html": ("/legal/privacy", 301),
    "/faq": ("https://docs.indiacompliance.app/docs/getting-started/india_compliance_account#credits", 302),
    "/faq.html": ("https://docs.indiacompliance.app/docs/getting-started/india_compliance_account#credits", 302),
}
MISSING = ("/no-such-page-check", "/assets/no-such-file.png")
BUILD_FILES = ("/package.json", "/hashmap.json", "/yarn.lock", "/.vitepress/config.mjs")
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

    # A host that answers every path with the home page must not pass.
    wrong = {}
    for p in PAGES:
        code, _, body = fetch(base + p)
        if code != 200 or body == home:
            wrong[p] = "home page" if code == 200 else code
    add("pages", not wrong, str(wrong))

    off = {}
    for old, (new, code) in MOVED.items():
        status, headers, _ = fetch(base + old, follow=False)
        where = headers.get("location", "")
        if status != code or where.removeprefix(base).removeprefix(APEX) != new.removeprefix(APEX):
            off[old] = f"{status} {where}"
    add("moved", not off, str(off))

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
    add("referral", good >= 1 and cut == 0, f"{good} full, {cut} truncated")
    off = {}
    for p in ("/", *PAGES):
        body = fetch(base + p)[2]
        link = re.search(rb'<link[^>]*rel="canonical"[^>]*href="([^"]*)"', body)
        if not link or link.group(1).decode() != APEX + p or b"https://www.indiacompliance.app" in body:
            off[p] = link.group(1).decode() if link else "no canonical"
    add("canonical", not off, str(off))

    status, headers, _ = fetch(base + "/favicon.svg")
    kind = headers.get("content-type", "")
    image = re.search(rb'<meta[^>]*property="og:image"[^>]*content="([^"]*)"', home)
    shown = image.group(1).decode() if image else "no og:image"
    # The tag names the production host, so the image is fetched from the site being checked.
    share_status, share_headers, _ = fetch(base + urlparse(shown).path) if image else (0, {}, b"")
    share_kind = share_headers.get("content-type", "")
    share_ok = share_status == 200 and share_kind.startswith("image/")
    add("mark", status == 200 and kind.startswith("image/svg+xml") and share_ok, f"favicon {status}, {kind}, og:image {shown}, image {share_status} {share_kind}")

    if www:
        status, headers, _ = fetch("https://www.indiacompliance.app/legal/terms?utm_source=check", follow=False)
        where = headers.get("location")
        add("www_redirect", status == 301 and where == f"{APEX}/legal/terms?utm_source=check", f"status {status}, location {where}")
    return results


def main(argv):
    if len(argv) not in (2, 3) or argv[0] != "check":
        sys.exit(__doc__)
    results = check_site(argv[1], www="--www" in argv[2:])
    for name, ok, detail in results:
        print(f"PASS {name}" if ok else f"FAIL {name}: {detail}")
    return 0 if all(ok for _, ok, _ in results) else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
