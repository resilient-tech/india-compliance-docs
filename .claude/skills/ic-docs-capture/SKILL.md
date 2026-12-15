---
name: ic-docs-capture
description: Record a docs video or take a docs still with the capture kit, on the recording site with story data. Use when a page needs a new or re-captured video or screenshot, or someone asks for a demo recording.
---

# Docs capture

**A video shows one task as a story an accountant recognises, and every still
looks like it came from the same camera.**

`capture/README.md` has the setup, the commands and the story steps.

## Rules

1. **Record on the recording site.** `icdocs.localhost` holds Aarav Textiles
   and its story data only. Add what a story needs to `story_data.py`, never to
   a client or test site.
2. **Script it.** Write the story in `capture/stories/`, so the next UI change
   is a re-run, not a re-shoot.
3. **One task per video.** Captions name the user's job and its outcome, one per
   step, 42 characters at most.
4. **The camera follows the work.** Zoom to the field in use, hold on the
   result, zoom out before scrolling.
5. **Same size everywhere.** Video from the 1280×720 browser at 2x, stills at
   the kit's fixed width, with one green ring on the part the text names.
6. **Video, never GIF.** WebM in a `<video>` tag with controls.

## Check

Watch the video at the docs column width with the sound off: the captions alone
tell the task, every number adds up, and no test name shows.
