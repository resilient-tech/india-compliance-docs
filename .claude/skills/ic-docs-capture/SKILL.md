---
name: ic-docs-capture
description: Record a docs video or take a docs still with the capture kit, from a saved story on the story's world site. Use when a page needs a new or re-captured video or screenshot, or someone asks for a demo recording.
---

# Docs capture

**A video shows one task as a story an accountant recognises, and every still
looks like it came from the same camera.**

`capture/README.md` has the commands, the story steps and the numbers.

## Rules

1. **Record on the story's world site.** When `yarn capture` reports the site
   missing, ask the person before you run `yarn capture:setup`.
2. **One saved story per video.** The story in `capture/stories/` is the
   video's source: to change the video, change the story and re-run it.
3. **Data lives in `capture/site/`.** What pages share goes in `worlds/`, and
   a page's own parties and documents in `pages/<page>.py`, so 2 pages in work
   never edit the same file. Never use a client or test site.
4. **One task per video.** Each caption names the outcome of its step, so the
   captions alone tell the task.
5. **The camera follows the work.** Focus on the field in use, hold on the
   result, pull back before the next step.
6. **Same size everywhere.** The kit fixes the video and still sizes; keep
   them. Crop a still so that no word is cut at an edge. Stills are lossless
   WebP, a third of a PNG's size: the kit writes them, and
   `node scripts/to_webp.mjs` converts a PNG made another way. `yarn docs:lint`
   fails on a new PNG in an `assets/` folder.
7. **Ring what the reader would miss:** a status, a row among rows, a number to
   compare, a grey button among others. One green line, no shadow, and it
   crosses no text. A lone primary button gets no ring: it is the only black
   button, so the eye is already there. A still with nothing to miss gets none.
8. **Video, never GIF.** WebM from the kit, embedded like an image. The page
   plays it as a clip with controls. Publish the MP4 that the kit writes beside
   it: phones that cannot play WebM play the MP4.
9. **Dark copies stay in step.** `--dark` takes each still again in ERPNext's
   dark theme. Once a story has dark stills, every later run takes them too, so
   a new light still never sits beside an old dark one.
10. **Cut a phone crop, do not publish a new one.** A crop is its full still cut
    at the rectangle in `pages/.vitepress/phone-crops.json`. Cut the light and
    the dark crop there, so a tap opens the full still at the same place.
11. **Publish a retaken still only if it matches the published one,** apart
    from values that change on every run: dates, new document numbers, an IRN,
    "Synced … ago", a 1 px shift. Any other change means the story or the site
    drifted: fix that first, so light, dark and the page text agree.
12. **Skip a still that shows an unreleased feature.** If the capture site has
    a field that the released app does not, keep the published still and name
    it in the pull request, to retake when the feature ships.
13. **Empty a full job queue.** If the site says "Too many queued background
    jobs", run `bench worker --queue default,short,long --burst` in the bench
    from `capture/local.json`, then run the story again.

## Check

Watch the video at the docs column width with the sound off: the captions alone
tell the task, every number adds up, and no test name shows. Open every still:
no word is cut, and the ring crosses no text.
