#!/usr/bin/env python3
"""Fail on the writing rules a tool can check, on the lines that differ from origin/main."""

import re
import subprocess
import sys
from pathlib import Path

FILLER = (
    "leverage|robust|seamless|crucial|streamline|optimi[sz]e|utili[sz]e|delve|foster|empower|"
    "enhance|holistic|synergy|cutting-edge|in order to|important to note|additionally|furthermore"
)

# ponytail: sentence-case headings are not checked, because DocType names are capitalised too.
# Add the check once there is a list of product terms to exempt.
RULES = [
    (r"—", "em dash: use a full stop"),
    (rf"\b({FILLER})", "filler word: cut it or say the plain thing"),
    (r"\b\w+(n['’]t|['’](ll|re|ve))\b", "contraction: write the words in full"),
    (r"^::: *\w+ +legal basis", "Legal basis box: write the rule in plain words, then a <small> source line"),
    (r"\bchecked \d{1,2} \w+ \d{4}", "checked date: cut it, git has it"),
    (r"!\[[^\]]*\]\([^)]*\.gif\b", "GIF embed: record a video with the capture kit"),
    (r"assets/[^)\s\"']*\.png\b", "PNG still: run node scripts/to_webp.mjs"),
    (r"!\[\s*\]\(", "empty alt text: say what the image proves"),
    (r"!\[[a-z0-9]+([_-][a-z0-9]+)+\]\(", "alt text is a file name: say what the image proves"),
    (r"\[\s*(click here|here)\s*\]\(", "link text names the destination, not 'here'"),
    (r"\]\(https?://docs\.indiacompliance\.app/", "full link to this site: use a relative link"),
]


def git(*args):
    # Only fixed git subcommands reach this, never text from a page.
    return subprocess.run(["git", *args], capture_output=True, text=True, check=True).stdout  # nosec B603


def new_files():
    """Files under pages/ that origin/main does not have."""
    added = git("diff", "--name-only", "--diff-filter=A", "origin/main", "--", "pages").splitlines()
    return added + git("ls-files", "--others", "--exclude-standard", "--", "pages").splitlines()


def png_stills(files):
    """A still in an assets/ folder is a lossless WebP. A PNG outside one stays: public/ files are fetched by name."""
    return [
        f"{name}: a still is WebP: run node scripts/to_webp.mjs"
        for name in files
        if re.search(r"(^|/)assets/.*\.png$", name, re.IGNORECASE) and not name.startswith("pages/.vitepress/")
    ]


def changed():
    """Map each changed page to its new line numbers; None means every line."""
    pages = {name: None for name in git("ls-files", "--others", "--exclude-standard", "--", "pages").splitlines()}
    page = None
    for line in git("diff", "-U0", "--diff-filter=d", "origin/main", "--", "pages").splitlines():
        if line.startswith("+++ b/"):
            page = line[6:]
            pages[page] = set()
        elif hunk := re.match(r"@@ -\S+ \+(\d+)(?:,(\d+))?", line):
            start, count = int(hunk[1]), int(hunk[2] or 1)
            pages[page].update(range(start, start + count))
    return {name: lines for name, lines in pages.items() if name.endswith(".md")}


def body(path):
    """Yield (line number, text) outside frontmatter and code fences."""
    in_frontmatter, fence = False, ""
    for number, line in enumerate(Path(path).read_text(encoding="utf8").splitlines(), 1):
        marks = re.match(r"\s*(`{3,}|~{3,})", line)
        if number == 1 and line.strip() == "---":
            in_frontmatter = True
        elif in_frontmatter:
            in_frontmatter = line.strip() != "---"
        elif fence:
            # Only the same mark, at least as long, closes a fence: a longer one can hold a shorter one.
            if marks and marks[1].startswith(fence) and line.strip() == marks[1]:
                fence = ""
        elif marks:
            fence = marks[1]
        else:
            yield number, line


def main(pages, files=()):
    problems = png_stills(files) + [
        f"{page}:{number}: {message}"
        for page, lines in pages.items()
        for number, line in body(page)
        if lines is None or number in lines
        for pattern, message in RULES
        if re.search(pattern, line, re.IGNORECASE)
    ]
    print("\n".join(problems) or f"{len(pages)} pages checked, no problems")
    return 1 if problems else 0


def demo():
    sample = Path(__file__).with_name("_lint_demo.md")
    sample.write_text(
        "---\ntitle: a — b\n---\n# Ok\n![a_b](x.gif)\n[here](./y) is seamless — really\n"
        "::: info Legal basis\nIt isn't new. Checked 15 Dec 2026.\n:::\n"
        "![x](./assets/a.png)\n"
        "```\n— in code\n```\n````md\n```\n— in a nested fence\n```\n````\n~~~\n— in tildes\n~~~\n"
    )
    try:
        found = [line for _, line in body(sample)]
        assert not [line for line in found if line.startswith(("title", "— in"))], "frontmatter and code are skipped"
        hits = {m for _, line in body(sample) for p, m in RULES if re.search(p, line, re.IGNORECASE)}
        assert len(hits) == 9, hits
        assert png_stills(["pages/docs/a/assets/b.dark.png", "pages/public/blog/cards/c.png"]) == [
            "pages/docs/a/assets/b.dark.png: a still is WebP: run node scripts/to_webp.mjs"
        ]
    finally:
        sample.unlink()
    print("demo ok")


if __name__ == "__main__":
    if sys.argv[1:] == ["--demo"]:
        sys.exit(demo())
    sys.exit(main(dict.fromkeys(sys.argv[1:])) if sys.argv[1:] else main(changed(), new_files()))
