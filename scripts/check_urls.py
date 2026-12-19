#!/usr/bin/env python3
"""Fail when a published URL vanishes without a redirect, a redirect is broken, or a phone crop names a missing still. Usage: check_urls.py <base-ref>."""
import json
import re
import struct
import subprocess
import sys
import unicodedata
from pathlib import Path

ROOT = "pages"
REDIRECTS = f"{ROOT}/public/_redirects"
CROPS = f"{ROOT}/.vitepress/phone-crops.json"
# Generated blog pages come from [slug].md; the blog notes for writers are never pages.
SKIP = re.compile(r"^pages/(blog/authors/|blog/topics/|blog/_template\.md|blog/README\.md|\.vitepress/)")


def git(*args):
    # Fixed git subcommands; main() refuses a base that could pass as an option.
    return subprocess.run(["git", *args], capture_output=True, text=True, check=True).stdout  # nosec B603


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
    # A blog topic or author page exists while a post names that key; posts list keys inline, as topics: [a, b].
    m = re.fullmatch(r"/blog/(topics|authors)/([a-z0-9-]+)", u)
    named = m and any(
        re.search(rf"^{m.group(1)}:\s*\[[^\]]*\b{m.group(2)}\b", post.read_text(encoding="utf8"), re.M)
        for post in Path(f"{ROOT}/blog/posts").glob("*.md")
    )
    if named:
        return f"{ROOT}/blog/{m.group(1)}/[slug].md"


def read_rules():
    """Return ({old path: new path}, problems) from the redirects file."""
    rules, errors = {}, []
    for n, line in enumerate(Path(REDIRECTS).read_text().splitlines(), 1):
        if not line.strip() or line.startswith("#"):
            continue
        parts = line.split()
        if len(parts) < 2:
            errors.append(f"{REDIRECTS}:{n}: malformed line")
        elif parts[0] in rules:
            errors.append(f"{REDIRECTS}:{n}: duplicate source {parts[0]}")
        else:
            rules[parts[0]] = parts[1]
    if len(rules) >= 2000:
        errors.append("redirect file reaches the 2,000 static-rule limit")
    return rules, errors


def base_sources(base):
    """The old paths redirected on the base ref; none before the file existed."""
    shown = subprocess.run(["git", "show", f"{base}:{REDIRECTS}"], capture_output=True, text=True)  # nosec B603
    return {line.split()[0] for line in shown.stdout.splitlines() if line.strip() and not line.startswith("#")}


def rule_errors(src, dst, rules, live):
    """Yield what is wrong with one redirect rule."""
    if src in live:
        yield f"{src} is a live page but also a redirect source"
    if dst.startswith("http"):
        return
    path, _, frag = dst.partition("#")
    path = path.rstrip("/") or "/"
    if path in rules:
        yield f"{src} -> {dst} is a chain (target is also a redirect source)"
    f = page_file("/index" if path == "/" else path)
    if not f:
        yield f"{src} -> {dst}: target page does not exist"
    elif frag and frag not in anchors(f):
        yield f"{src} -> {dst}: anchor does not exist"


def og_url_error(u):
    """A moved file keeps its old og_url unless someone updates it."""
    f = page_file("/index" if u == "/" else u)
    m = re.search(r"^og_url\s*:\s*(\S+)", Path(f).read_text(encoding="utf8"), re.M)
    if m and m.group(1).rstrip("/") != "https://docs.indiacompliance.app" + u.rstrip("/"):
        return f"{f}: og_url is {m.group(1)}, page is served at {u}"


def image_size(path):
    """Width and height of a PNG, or of a WebP from its first chunk: VP8X, VP8L (lossless) or VP8 (lossy)."""
    head = Path(path).read_bytes()[:30]
    if head[:4] != b"RIFF":
        return struct.unpack(">II", head[16:24])
    chunk = head[12:16]
    if chunk == b"VP8X":
        return 1 + int.from_bytes(head[24:27], "little"), 1 + int.from_bytes(head[27:30], "little")
    if chunk == b"VP8L":
        bits = int.from_bytes(head[21:25], "little")
        return 1 + (bits & 0x3FFF), 1 + ((bits >> 14) & 0x3FFF)
    return tuple(n & 0x3FFF for n in struct.unpack("<HH", head[26:30]))


def crop_errors():
    """Each phone crop has its still and phone still, a badge corner, and a rectangle inside the still."""
    errors = []
    for still, cut in json.loads(Path(CROPS).read_text(encoding="utf8")).items():
        full = Path(ROOT, still)
        phone = full.with_suffix(".phone" + full.suffix)
        missing = [str(f) for f in (full, phone) if not f.is_file()]
        if missing:
            errors.append(f"{CROPS}: {still} has no {' or '.join(missing)}")
            continue
        width, height = image_size(full)
        x, y, w, h = (cut.get(k) for k in "xywh")
        if not all(isinstance(n, int) for n in (x, y, w, h)) or x < 0 or y < 0 or w < 1 or h < 1 or x + w > width or y + h > height:
            errors.append(f"{CROPS}: {still} crop {[x, y, w, h]} is not inside its {width}x{height} still")
        if cut.get("badge") not in ("tl", "tr", "bl", "br"):
            errors.append(f"{CROPS}: {still} badge must be tl, tr, bl or br")
    return errors


def main(base):
    if base.startswith("-"):
        sys.exit("base must be a branch or a commit")
    rules, errors = read_rules()
    live = {url(str(f)) for f in Path(ROOT).rglob("*.md") if not SKIP.match(str(f))}
    errors += [
        f"{gone} existed on {base}, is gone, and has no redirect"
        for gone in sorted(urls_at(base) - live)
        if gone not in rules
    ]
    errors += [
        f"{src} was redirected on {base} and its line is gone"
        for src in sorted(base_sources(base) - rules.keys() - live)
    ]
    errors += [e for src, dst in rules.items() for e in rule_errors(src, dst, rules, live)]
    errors += filter(None, map(og_url_error, sorted(live)))
    errors += crop_errors()
    print(f"{len(rules)} redirect rules, {len(live)} live pages, base {base}")
    for e in errors:
        print("ERROR", e)
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "origin/main"))
