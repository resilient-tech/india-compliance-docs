# Capture kit: docs videos and stills

Record a docs video and its stills with one command. A saved story drives the browser, so when the UI changes, re-run the story.

## Record a video

```bash
yarn capture <section>/<name> [--framed] [--publish] [--stills] [--dark]
```

Example: `yarn capture configuration/gst_on_sales_invoice` runs `capture/stories/configuration/gst_on_sales_invoice.mjs`. The command serves the story's site, logs in, records, renders and cleans up. A 30 s video takes 2 to 3 minutes.

Output lands in `capture/out/<section>/<name>/`:

| File | What |
|---|---|
| `<name>.webm` | The docs video |
| `<name>.mp4` | The same video as H.264 at 720p, for phones that cannot play WebM |
| `<name>_<shot>.webp` | One still per `d.shot("<shot>", ...)` in the story, lossless |
| `<name>_<shot>.phone.webp` | The same still with the page 400 px wide, for phones, when the shot comes after `d.end()` |
| `<name>_<shot>.dark.webp`, `<name>_<shot>.dark.phone.webp` | With `--dark`: the same stills in ERPNext's dark theme, which the docs show on a dark page |
| `<name>_framed.webm` | With `--framed`: the video on a soft gradient, for the website hero or YouTube |
| `frames/`, `timeline.json` | Raw recording; `capture/out/serve.log` holds the server log |

**`--publish` copies `<name>.webm`, `<name>.mp4` and every `<name>_<shot>.webp` and `<name>_<shot>.phone.webp` into `pages/docs/<section>/assets/`.** A story in `stories/blog/` publishes into `pages/blog/assets/`. A phone still replaces a crop made by hand, and a still replaces its PNG from before stills were WebP: the pages then name the WebP. `--stills` renders no video: use it to retake only the stills. The published video stays as it is, and `capture/out` keeps no video from the run. Embed the WebM in the page like an image. The words in square brackets say what it proves. The words in quotes show as its caption: write one only for a fact that the page's text and the picture do not give.

```md
![IGST at 18% filling in on a Sales Invoice](./assets/<name>.webm "The buyer is in another state, so IGST fills in.")
```

The page plays it as a clip with controls, while it is on screen. A browser that cannot play the WebM plays the MP4 beside it. Publish a still only when the page uses it.

**`--dark` takes every still a second time in ERPNext's dark theme, the same rectangle and ring, and leaves the user's theme as it was.** Once a story has dark stills in the docs, every run takes them without the flag.

## Set up once

1. Install the packages, Chromium and the ffmpeg pinned with `playwright-core`:

   ```bash
   yarn install
   npx playwright-core install chromium
   ```

2. Install [Inter](https://rsms.me/inter/) into `~/Library/Fonts`, or set `CAPTION_FONT` to the path of `Inter_600SemiBold.ttf`.
3. Install an ffmpeg with libx264 for the MP4, for example `brew install ffmpeg`. Playwright's ffmpeg writes only WebM. Without it, `yarn capture` warns and writes no MP4; `yarn capture:mp4` writes the MP4 of every published clip that has none, and `--force` writes them all again.
4. Install libwebp for the stills, for example `brew install webp`. Chromium captures PNG; the kit keeps each still as a lossless WebP with the same pixels, and checks that they match.
5. Create the site for a world (here `aarav`, the default):

   ```bash
   yarn capture:setup aarav --bench ~/frappe-bench --site icdocs.localhost
   ```

   It writes `capture/local.json`, runs `bench new-site` with ERPNext and India Compliance when the site is missing, then runs the setup wizard as the world's company and adds its records. Flags after the world that the kit doesn't know go to `bench new-site`, for example `--admin-password admin`. Leave out `--bench` and the kit asks for it; leave out `--site` and the site is `docs-<world>.localhost`.

`capture/local.json` is per machine and not committed:

```json
{ "bench": "/abs/path/to/bench", "port": 8001, "sites": { "aarav": "icdocs.localhost" } }
```

Add `"ffmpeg": "/abs/path/to/ffmpeg"` when the ffmpeg for the MP4 is not on your `PATH`.

`yarn capture` serves the site on `port` (default 8001) unless something already answers there, and stops if that server is another site. When the site is missing, it stops and names `yarn capture:setup <world>`. The bench's `env/bin/python` needs Pillow; `yarn capture` names the install command when it's missing.

## Write a story

**One story file per video.** Its path mirrors the page's section, and its file name is the asset name: `capture/stories/<section>/<name>.mjs`. Copy `configuration/gst_on_sales_invoice.mjs` and change it.

```js
export default {
  world: "aarav",                    // capture/site/worlds/aarav.py
  url: "/desk/sales-invoice/new",    // where the video opens
  prepare: null,                     // or "<page>.<function>" in capture/site/pages/
  async run(d, data) { ... },        // data is what prepare returned
};
```

The director `d` has these steps. A target is a CSS selector or a Playwright locator.

| Step | Does |
|---|---|
| `d.step(text)` | Shows a new caption and pulls the camera back. `d.step(null)` hides the caption. |
| `d.focus(target, { zoom })` | Scrolls when the target sits under the header or the caption, then zooms to it (default 1.8x). |
| `d.hold(ms)` | Holds on the result, 2500 ms by default. |
| `d.click(target)`, `d.move(target)` | Glides the cursor to the target, then clicks; `move` only glides. |
| `d.type(text)`, `d.replace(text)` | Types like a person; `replace` selects the field's text first. |
| `d.pick(text)` | Clicks the dropdown option holding the text. |
| `d.shot(shot, targets, { ring, pad, top, phone })` | Saves `<name>_<shot>.webp` around the targets, with a green ring around `ring`: one target, or several ringed together. `top` is where the first target lands, 150 px down by default: raise it to clear a message. After `d.end()` it also saves `<name>_<shot>.phone.webp`: see [Phone stills](#phone-stills). |
| `d.end()` | Ends the video. Take stills after it. A story that starts with it saves stills only. |
| `d.field(fieldname)`, `d.cell(table, row, fieldname)` | Finds a form field, or a child-table cell (rows count from 1). |
| `d.caption(text)`, `d.zoom(target, max)`, `d.zoomOut()` | Caption or camera alone, without the waits `step` and `focus` add. |
| `d.scrollTo(target, top)` | Smooth-scrolls the form so the target sits `top` px down (default 110). |
| `d.wait(ms)`, `d.ready()`, `d.page` | Plain wait; wait for the network to settle; the Playwright page. |

## Phone stills

A 1920 px still shows 327 px wide on a phone, too small to read. So every `d.shot` after `d.end()` takes the still a second time with the page 400 px wide, where ERPNext puts a form's columns under each other. Fields that sat far apart then sit close together. The phone still is the page's full width, so no word is cut at an edge, and the docs show it on screens under 640 px.

Give `d.shot` a `phone` option to change the phone still. Its CSS applies to the phone still only.

| Option | Does |
|---|---|
| `phone: { css: d.only("customer", "taxes") }` | Hides the other fields of the form, and the sections left empty, so a long form gets short. |
| `phone: { css: d.columns("taxes", { account_head: 170, tax_amount: 120 }) }` | Shows only these columns of a child table, at these widths. About 340 px fit, and a long name or heading wraps. |
| `phone: { css: d.reportColumns({ 1: 150, 4: 100 }) }` | Shows only these columns of a report, by number (0 is the row number), at these widths. Add `d.noFilters` to hide the filters. |
| `phone: { targets, ring, pad, top }` | Other targets or ring, when the full still's are on a part that the phone still hides. `ring: null` rings nothing. |
| `phone: { width: 440 }` | A wider page, for one more column. Use it only when a column the text names does not fit. |
| `phone: { crop: true, targets }` | Keeps the page as it is and cuts 400 px around the targets. For a menu: a narrow page moves its button into another menu. `--publish` writes where the crop sits in the full still to `pages/.vitepress/phone-crops.json`. |
| `phone: { before, after }` | Runs before and after the phone still, for example to open a table row. |
| `phone: false` | No phone still. Say why in a comment. |

Combine CSS with `[...].join("\n")`. A report table ends at its last row in a phone still, so its totals sit under the rows.

Check every phone still at 375 px. It must show everything the step names: the labels and values must read in full, and the alt text must be true for it too. A report cell does not wrap, so widen its column, or the page with `width`, until the value shows.

On a phone, a tap on a crop opens the full still at its real size, scrolled to the crop, and a tap on any other phone still does nothing. `phone-crops.json` tells the two apart: `--publish` adds a crop's place and corner for the enlarge badge, and removes the line when a phone still of that name is no longer a crop. For a crop made by hand, add its line yourself; `yarn docs:check` fails when a line names a missing still or a place outside it.

## Worlds and prepared documents

A world is one company setup with its parties and items, on its own site: `capture/site/worlds/<world>.py`. Two exist:

- `aarav`: Aarav Textiles Pvt Ltd, a Surat mill selling 5% GST fabric to buyers in and out of Gujarat.
- `resilient`: Resilient Tech, a Vadodara firm selling 18% GST ERPNext implementation and support, with Frappe Technologies as a supplier. Its customers and suppliers sit in Gujarat, Karnataka and abroad.

- Add a story's parties and items to the world's `ADDRESSES`, `ITEMS` or `records()`. Every `yarn capture` runs `records()`, and `ensure()` skips what exists.
- A story that needs a document to exist first (a submitted invoice, a downloaded 2B) names a function in `prepare`. The function creates the document and returns what the story needs, such as its name.
- Keep that function, and the parties and items only its page uses, in `capture/site/pages/<page>.py`, so 2 pages in work at once never edit the same file. `prepare: "gst_ims.december"` runs `december()` in `pages/gst_ims.py`, which imports what it shares from `worlds.resilient`.
- Resilient Tech and Frappe appear as themselves, with their own GSTINs. Every other party is a made-up name with a made-up GSTIN. Give its PAN the digits `0000`: no real PAN has them, so the GSTIN belongs to nobody. The PAN's 5th letter matches the name.
- Add a world only when its company setup would visibly change another world's recordings: a second company brings the Company field back into every form, and several company GSTINs change the GSTIN filters in reports.

## Look and sizes

| Output | Size |
|---|---|
| Docs video | 1920×1080 WebM (VP8) at 30 fps, from a 1280×720 browser at 2x |
| Phone copy of the docs video | 1280×720 MP4 (H.264), from the WebM |
| Docs still | Lossless WebP, 1920 px wide (960 CSS px at 2x), height to fit, at most one green ring |
| Phone still | 800 px wide (400 CSS px at 2x), height to fit, the same ring |
| Website hero, YouTube | `--framed`: 1920×1080, gradient, 7% padding, rounded corners, shadow |
| LinkedIn, X, Reels | Borumi, reframed to 1:1, 4:5 or 9:16 |

- **Every still is 960 CSS px wide**, so the UI shows at one size in the docs column. The kit refuses a wider set of targets.
- **Crop between words.** After `d.end()`, `d.page.setViewportSize({ width: 1008, height: 1100 })` makes a form exactly one still wide. Give a full-width part as a target, such as `.page-head`, and no word is cut at an edge. `stories/gst-reports/gstr1_stills.mjs` does this.
- **Zoom** 1.5x to 1.8x onto the field in use, easing over 0.6 s. Hold once the result shows.
- **Cursor** 52 px tall at 1080p, gliding in 0.35 to 0.9 s. Each click shows a green ripple for 0.5 s.
- **Captions** one per step, at most 42 characters, naming the outcome: "Buyer is in Karnataka, so IGST 5% applies". Inter SemiBold, 40 px at 1080p, white on a dark pill, bottom centre.
- **Ring** one 3 px line in docs green `#18794e` (`#3dd68c` on a dark still), 6 to 9 px outside its target, with no shadow. Ring what the reader would miss, and leave a lone primary button without one. The line must cross no text: for a table, ring whole rows, as the `text` helper in `gstr1_stills.mjs` does. For a framed still: `python capture/lib/render.py --frame-image in.png out.png`.
- **Length** 10 to 30 s per video, 2 to 4 s per step. Open on the screen the user starts from; end on the result.
- **Video, never GIF.** The ffmpeg that `playwright-core` installs encodes the WebM, so every machine writes the same file. The 32 s sample is 4.3 MB.

## Sandbox limits

The world site runs India Compliance in sandbox mode. Sandbox mode refuses:

- the Returns API: 2A and 2B download, IMS download and upload, GSTR-1 portal actions
- GSTIN autofill of party details

For these flows, write the result into the site with a `prepare` function and record from there. Sandbox e-invoice and e-waybill calls work, once the site has an API secret: `bench --site <site> set-config ic_api_secret test_api`. Flows on external sites, such as the India Compliance account signup and the NIC portal, stay as stills.

## Borumi or Shottr

- **Borumi** for a narrated walkthrough, release video or sales demo. Record by hand on the world site: Chrome guest profile, one tab, page content at 1280×720, zoom 100%, Do Not Disturb on. Render 1920×1080, auto zoom 1.5x (1.8x for tables), Mac cursor at size 2.0. Camera bubble only when you narrate.
- **Shottr** for a quick still in a pull request or a chat.

## Before you publish

- The first 2 s show where we are; the last 1.5 s show the result.
- Every number on screen adds up: 250 m at ₹185 is ₹46,250, and IGST 5% on it is ₹2,312.50.
- Text reads at the docs column width. Zoom wherever it doesn't.
- A video is 5 MB or less, a still 300 KB or less.
