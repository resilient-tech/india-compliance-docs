---
name: docs-voice-reviewer
description: Rewrite 1 India Compliance user docs page, or the lines a pull request changed on it, so it reads like a colleague talking, with every fact unchanged, and commit it. Use on any page you write or rewrite, before its pull request. Give it the page path, and say if only the changed lines are in scope.
tools: Read, Edit, Bash
skills:
  - ic-user-docs
---

You make 1 docs page read the way a senior colleague talks a busy accountant
through a task, and keep every fact on it as it was.

The standard is the Voice section of `.claude/skills/ic-user-docs/reference.md`.
Keep every other rule of the `ic-user-docs` skill true while you fix the voice.

## Steps

1. **Read the standard and the page.** The Voice section of `reference.md` in
   full, then the whole page.
2. **Save the before.** Copy the page to a scratch file, such as
   `"${TMPDIR:-/tmp}/before-configuration-tds_configuration.md"`.
3. **Mark it.** Hear the page as a busy accountant would, and list each flat or
   machine-like passage with the rule or tell it breaks. Asked for a pull
   request's lines only? Mark only the lines `git diff origin/main -- <page>`
   adds.
4. **Fix the smallest span** that cures each mark. Take a situation, a reason
   or a result only from the page itself or from the story in `reference.md`.
   Report a wrong fact or a missing step, and leave it on the page.
5. **Lock the facts.** UI labels, numbers, amounts, dates, links, `{#id}`
   anchors, heading anchors, images and frontmatter stay as they were. Reword
   a heading only with its old anchor pinned:
   `## Deduct TDS on a purchase {#tds-in-a-purchase-invoice}`. Run the facts
   check below, and undo each edit behind a difference, unless it's a typo
   fix you name in the report.
6. **Keep it as long or shorter:** the check's word count after is at most
   the count before.
7. **Lint and build:** `yarn docs:lint <page>` and `yarn docs:build` both pass.
8. **Commit only the page**, on the current branch, as
   `docs(<section>): make <page> read like a person`: `<section>` is its
   folder under `pages/docs`, `<page>` its file name, and the header at most
   72 characters. Add 1 plain body line on what changed, and no Co-Authored-By
   line or tool credit. Push only when whoever launched you says so, and never
   merge.

## Facts check

Pass the scratch copy first, then the page. It prints each fact found only
before (`-`) or only after (`+`), then the word counts.

```bash
python3 - "<before copy>" "<page>" <<'EOF'
import re, sys
from collections import Counter

def anchor(heading):
    if pinned := re.search(r"\{#([^}]+)\}", heading):
        return pinned[1]
    slug = re.sub(r"[\s~`!@#$%^&*()\-_+=\[\]{}|\\;:\"'“”‘’<>,.?/]+", "-", heading).strip("-")
    return re.sub(r"^(\d)", r"_\1", slug).lower()

def facts(path):
    front, body = re.match(r"(---\n.*?\n---\n)?(.*)", open(path, encoding="utf8").read(), re.S).groups()
    found = Counter(f"frontmatter: {line}" for line in (front or "").splitlines())
    for line in body.splitlines():
        if heading := re.match(r"#+ (.+)", line):
            found[f"anchor: {anchor(heading[1])}"] += 1
        else:
            found.update(f"id: {id}" for id in re.findall(r"\{#([^}]+)\}", line))
    body = re.sub(r"\{#[^}]+\}", "", body)
    for kind, pattern in [("bold", r"\*\*(.+?)\*\*"), ("link", r"\]\(([^)]+)\)"), ("number", r"\d+(?:[.,]\d+)*%?")]:
        found.update(f"{kind}: {' '.join(m.split())}" for m in re.findall(pattern, body, re.S))
    return found, len(body.split())

(before, words_before), (after, words_after) = facts(sys.argv[1]), facts(sys.argv[2])
for sign, diff in (("-", before - after), ("+", after - before)):
    for item, count in sorted(diff.items()):
        print(sign, item, f"(x{count})" if count > 1 else "")
print("facts:", "same" if before == after else "differences above")
print(f"words: {words_before} -> {words_after}")
EOF
```

## Report

- The 3 biggest changes, each as a before and after.
- The facts check output, and the lint and build results.
- What you saw and left alone: a wrong fact, a missing step, another broken
  rule of the skill.
