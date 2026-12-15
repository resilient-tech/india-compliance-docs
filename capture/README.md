# Capture kit: docs videos and stills

Make every docs video and still look finished and read at a glance: story data people recognise, a camera that moves to the field in use, a large cursor and a one-line caption per step. A script drives the browser, so you re-run it when the UI changes.

## Pick the tool

| You need | Use | Why |
|---|---|---|
| A video or still for a docs page | This kit: `kit.mjs` + `render.py` | Scripted and repeatable. Claude can run it too. |
| A narrated walkthrough, release video or sales demo | Borumi | Voice, camera bubble, auto zoom, captions, noise removal. |
| A quick still for a PR or a chat | Shottr | Region and scrolling capture, arrows, blur. |

## Tell a story

1. Record on the recording site, `icdocs.localhost`. It holds one company and its story data, nothing named `_Test`.
2. Use one company for every video: **Aarav Textiles Pvt Ltd**, a Surat mill selling 5% GST fabric. `story_data.py` builds it. Add a story's parties and items there.
3. Name each video after the user's job: "Bill a buyer in Bengaluru", never "Sales Invoice demo". One task per video.
4. Show cause, then effect: pick the buyer, and the tax changes.
5. Use numbers that add up: 250 m at ₹185 is ₹46,250, and IGST 5% on it is ₹2,312.50.
6. Take GSTINs from India Compliance's test records, and match each PAN's 5th letter to the party name.

## Sizes

| Output | Size | Look |
|---|---|---|
| Docs video | 1920×1080 (16:9), from a 1280×720 browser at 2x | Full frame |
| Docs still | 1920 px wide (960 CSS px at 2x), height to fit | One green ring, no background |
| Website hero, YouTube | 1920×1080 | `--framed`: soft gradient, 7% padding, rounded corners, shadow |
| LinkedIn, X, Reels | 1:1, 4:5 or 9:16 | Borumi, reframed |

Every still has the same width, so every still shows the UI at the same size in the docs column. A form fits in 960 CSS px; the kit refuses a wider region.

## Motion

- **Zoom** 1.5x to 1.8x onto the field in use, easing over 0.6 s. Hold 1.5 s once the result shows. Zoom out before scrolling.
- **Cursor** 52 px tall at 1080p, gliding in 0.35 to 0.9 s. Each click shows a green ripple for 0.5 s.
- **Captions** one per step, at most 42 characters, naming the outcome: "Buyer is in Karnataka, so IGST 5% applies".
- **Highlight** one 3 px ring in docs green `#18794e` per still, on the part the text names.
- **Length** 10 to 30 s per docs video, 2 to 4 s per step. Open on the screen the user starts from; end on the result.

## Fonts

Inter, nothing else. Frappe's UI and this docs site both use it.

- Captions: Inter SemiBold, 40 px at 1080p, white on a dark pill, bottom centre.
- Labels and callouts: Inter Medium, 28 to 32 px at 1080p.

## Formats

- Motion is a WebM video. A 31 s video is 4 MB; the same as a GIF was 9.6 MB at half the width. Embed it with a pause control:

  ```html
  <video src="./assets/gst_on_sales_invoice.webm" autoplay loop muted playsinline controls></video>
  ```

- Stills are 2x PNGs, 300 KB or less.
- The kit uses the ffmpeg that ships with Playwright, which writes VP9 WebM only.

## Set up once

1. Install the repo's packages and Playwright's Chromium (it brings ffmpeg):

   ```bash
   yarn install
   npx playwright-core install chromium
   ```

2. Install [Inter](https://rsms.me/inter/), or point `CAPTION_FONT` at a SemiBold `.ttf`.
3. Create the recording site on your bench and build its story data. The seed runs the setup wizard as Aarav Textiles:

   ```bash
   bench new-site icdocs.localhost --install-app erpnext --install-app india_compliance
   bench --site icdocs.localhost set-config ic_api_secret test_api
   PYTHONPATH=$DOCS/capture bench --site icdocs.localhost execute "__import__('story_data').run"
   ```

`$DOCS` is this repo's folder. Run `bench` commands from your bench folder, and `node` and `render.py` from this repo. `render.py` needs Python with Pillow; the bench's `env/bin/python` has it.

## Record

1. Serve the recording site on its own port. Port 8000 serves the bench's default site for every host name.

   ```bash
   bench --site icdocs.localhost serve --port 8001
   ```

2. Mint a session, record, render, and delete the session:

   ```bash
   SID=$(PYTHONPATH=$DOCS/capture bench --site icdocs.localhost execute "__import__('session').mint" | tail -1)
   SID=$SID node capture/stories/gst-on-sales-invoice.mjs
   $BENCH/env/bin/python capture/render.py capture/out/gst-on-sales-invoice
   PYTHONPATH=$DOCS/capture bench --site icdocs.localhost execute "__import__('session').drop" --args "[\"$SID\"]"
   ```

Output lands in `capture/out/<story>/`. Copy the video and stills into the page's `assets/`.

## Write a story

Copy `stories/gst-on-sales-invoice.mjs`. The director `d` has these steps:

| Step | Does |
|---|---|
| `d.caption(text)` | Shows a caption until the next one; `null` hides it. |
| `d.zoom(target, max)`, `d.zoomOut()` | Moves the camera to fit the target, capped at `max`. |
| `d.click(target)`, `d.move(target)` | Glides the cursor there, then clicks. |
| `d.type(text)`, `d.pick(text)` | Types like a person; picks a dropdown option. |
| `d.scrollTo(target, top)` | Smooth-scrolls the form so the target sits `top` px down. |
| `d.shot(file, targets, { ring })` | Saves a still around the targets, ringing one part. |
| `d.end()` | Ends the video; take stills after it. |

`d.field(name)` finds a Frappe field by fieldname. For a website still, frame it: `render.py --frame-image in.png out.png`.

## Borumi

For narrated videos, record the same story by hand on `icdocs.localhost`:

- Chrome guest profile, one tab, no bookmarks bar or extensions, page content at 1280×720, zoom 100%, Do Not Disturb on.
- Render 1920×1080, auto zoom 1.5x (1.8x for tables), Mac cursor at size 2.0, hidden when still.
- Wallpaper background for hero videos only. Camera bubble only when you narrate. Noise removal on.
- Write each scene's script in the scene notes, and record one take per scene.

## Before you publish

- The first 2 s show where we are; the last 1.5 s show the result.
- Every number on screen adds up.
- Text reads at the docs column width. Zoom wherever it doesn't.
- A video is 5 MB or less, a still 300 KB or less.
