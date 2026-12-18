#!/usr/bin/env python3
"""Check what a visitor and a crawler get from a website deploy. Usage: check_website.py check <base> [--www] | compare <old> <new>."""
import subprocess
import sys
import urllib.error
import urllib.request
from urllib.parse import quote

APEX = "https://indiacompliance.app"
PAGES = ("/faq", "/privacy", "/terms")
TEMPLATES = ("/assets/templates/header.html", "/assets/templates/footer.html")
MISSING = ("/no-such-page-check", "/assets/no-such-file.png")
BUILD_FILES = ("/package.json", "/package-lock.json", "/yarn.lock", "/gulpfile.js", "/.gitignore")
REFERRAL = b"referrer=99df7a8f"


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def fetch(url, follow=True):
    if not url.startswith(("https://", "http://")):
        raise ValueError(f"not an http(s) URL: {url}")
    opener = urllib.request.build_opener(*(() if follow else (NoRedirect,)))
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
    codes = status_of(PAGES)
    add("pages", all(c == 200 for c in codes.values()), str(codes))
    codes = status_of(p + ".html" for p in PAGES)
    add("old_html_urls", all(c == 200 for c in codes.values()), str(codes))
    codes = status_of(TEMPLATES)
    add("templates", all(c == 200 for c in codes.values()), str(codes))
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
    on_www = [p for p in ("/", *PAGES) if b"https://www.indiacompliance.app" in fetch(base + p)[2]]
    add("canonical", not on_www, f"www links on {on_www}")

    if www:
        status, headers, _ = fetch("https://www.indiacompliance.app/faq?utm_source=check", follow=False)
        where = headers.get("location")
        add("www_redirect", status == 301 and where == f"{APEX}/faq?utm_source=check", f"status {status}, location {where}")
    return results


def site_paths():
    # Fixed git subcommand with no user input.
    files = subprocess.run(["git", "ls-files", "website"], capture_output=True, text=True, check=True).stdout  # nosec B603 B607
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
        differ = compare_sites(argv[1], argv[2], site_paths())
        results = [(f"compare {p}", False, "differs, or not 200 on both") for p in differ] or [("compare", True, "")]
    else:
        sys.exit(__doc__)
    for name, ok, detail in results:
        print(f"PASS {name}" if ok else f"FAIL {name}: {detail}")
    return 0 if all(ok for _, ok, _ in results) else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
