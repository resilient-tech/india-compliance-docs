---
name: ic-user-docs
description: Write, trim or restructure an India Compliance user docs page. Use when a feature people see needs docs, a page is out of date, or someone asks for docs. For a video or a still, use ic-docs-capture.
---

# User docs

**A busy accountant reads 2 lines, sees the result, and finishes the task on
this page.**

`reference.md` has the page templates, the story, the voice and the word list.
`pages/docs/blocks.md` shows every block and how to type it.

## Principles

1. **Answer first.** Line 1 says what the feature does for the reader. Line 2
   says when they need it.
2. **One page, one job.** Pick the page type and start from its template.
   What the reader does and how India Compliance works go on separate pages:
   what the app does on its own gets 1 line and a link. Extend the page that
   owns a topic, and link to it from everywhere else.
3. **Picture first.** Readers look at the image, then read. Open with the
   video or the finished document, and give every step or case that names a
   screen a still of it. The text next to a picture talks about what it shows,
   with the same party and numbers. Steps are numbered, one action each.
4. **Tell it as a story.** One example runs through the page and its video:
   Resilient Tech's own month, with Frappe as a supplier. Every number adds up.
5. **Cases over fields.** Write the 2 or 3 situations a user meets and what
   they do in each. Leave out what the screen already shows.
6. **Sound like a colleague at the reader's desk.** Talk to 1 person about
   their case, warm and exact. Put each error next to the step that raises it,
   with its cause and fix.
7. **Cite the law that drives a feature** in a Legal basis block after line 2:
   the provision, who it applies to, from when, and the date you checked it.
8. **Our own data only.** The repo is public: Resilient Tech and Frappe appear
   as themselves, every other party is a made-up name with a test GSTIN, and
   nothing comes from a client's site.
9. **Versions by feature.** Say only what a version adds or removes: "version
   16 onwards". Skip where a screen sits or how it looks on each version:
   readers find any screen from the search bar (Ctrl+G).

## Check

In 30 seconds, reading only the headings and pictures, you know what to do,
in order. Then: lines 1 and 2 say what and when, the first visual shows the
result, one number adds up, one paragraph read aloud sounds like a person
talking, and `yarn docs:lint` is clean.
