#!/usr/bin/env python3
"""Fail when a published URL vanishes without a redirect or a redirect is broken. Usage: check_urls.py <base-ref>."""
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

ROOT = "pages"
REDIRECTS = f"{ROOT}/public/_redirects"
SKIP = re.compile(r"^pages/(blog/authors|\.vitepress)/")


def git(*args):
    return subprocess.run(["git", *args], capture_output=True, text=True, check=True).stdout


def url(path):
    u = "/" + path[len(ROOT) + 1 : -3]
    return u[:-6] or "/" if u.endswith("/index") else u


def urls_at(ref):
    files = git("ls-tree", "-r", "--name-only", ref, "--", ROOT).splitlines()
    return {url(f) for f in files if f.endswith(".md") and not SKIP.match(f)}


def slug(s):  # same rules as VitePress (@mdit-vue/shared slugify)
    s = unicodedata.normalize("NFKD", s)
    s = re.sub(r"[\x00-\x1f]", "", s)
    s = re.sub(r"[\s~`!@#$%^&*()\-_+=\[\]{}|\\;:\"'“”‘’<>,.?/]+", "-", s)
    s = re.sub(r"-{2,}", "-", s).strip("-")
    return re.sub(r"^(\d)", r"_\1", s).lower()


def anchors(md):
    out, fence = set(), False
    for line in Path(md).read_text(encoding="utf8").splitlines():
        if line.strip().startswith("```"):
            fence = not fence
        m = None if fence else re.match(r"^\s*(?:[-*]\s+)?#{1,6}\s+(.*?)\s*$", line)
        if not m:
            continue
        text = m.group(1)
        custom = re.search(r"\{#([^}]+)\}\s*$", text)
        if custom:
            out.add(custom.group(1))
            continue
        text = re.sub(r"<[^>]+>|`", "", text)
        out.add(slug(re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", text)))
    return out


def page_file(u):
    for c in (f"{ROOT}{u}.md", f"{ROOT}{u}/index.md"):
        if Path(c).exists():
            return c


def main(base):
    rules = {}
    errors = []
    for n, line in enumerate(Path(REDIRECTS).read_text().splitlines(), 1):
        if not line.strip() or line.startswith("#"):
            continue
        parts = line.split()
        if len(parts) < 2:
            errors.append(f"{REDIRECTS}:{n}: malformed line")
            continue
        if parts[0] in rules:
            errors.append(f"{REDIRECTS}:{n}: duplicate source {parts[0]}")
        rules[parts[0]] = parts[1]
    if len(rules) >= 2000:
        errors.append("redirect file reaches the 2,000 static-rule limit")

    live = {url(str(f)) for f in Path(ROOT).rglob("*.md") if not SKIP.match(str(f))}
    for gone in sorted(urls_at(base) - live):
        if gone not in rules:
            errors.append(f"{gone} existed on {base}, is gone, and has no redirect")
    for src, dst in rules.items():
        if src in live:
            errors.append(f"{src} is a live page but also a redirect source")
        if dst.startswith("http"):
            continue
        path, _, frag = dst.partition("#")
        path = path.rstrip("/") or "/"
        if path in rules:
            errors.append(f"{src} -> {dst} is a chain (target is also a redirect source)")
        f = page_file("/index" if path == "/" else path)
        if not f:
            errors.append(f"{src} -> {dst}: target page does not exist")
        elif frag and frag not in anchors(f):
            errors.append(f"{src} -> {dst}: anchor does not exist")
    for u in sorted(live):
        f = page_file("/index" if u == "/" else u)
        m = re.search(r"^og_url\s*:\s*(\S+)", Path(f).read_text(encoding="utf8"), re.M)
        if m and m.group(1).rstrip("/") != "https://docs.indiacompliance.app" + u.rstrip("/"):
            errors.append(f"{f}: og_url is {m.group(1)}, page is served at {u}")
    print(f"{len(rules)} redirect rules, {len(live)} live pages, base {base}")
    for e in errors:
        print("ERROR", e)
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "origin/main"))
