"""Turn a director.mjs capture into a docs video: camera zoom, cursor, click ripples and captions.

    FFMPEG=... python render.py out/<section>/<name>            -> <name>.webm (docs page: no frame)
    FFMPEG=... python render.py out/<section>/<name> --framed   -> <name>_framed.webm (site hero, social)
    python render.py --frame-image in.png out.png
Needs Pillow and Inter SemiBold (or CAPTION_FONT). FFMPEG is the ffmpeg the repo's playwright-core installs
(VP8 only); capture.mjs passes it.
"""

import json
import os
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT_W, OUT_H, FPS = 1920, 1080, 30
# Cursor height at 1080p: still about 18 px when the docs column shrinks the video to 688 px.
CURSOR_H = 52
ZOOM_SECONDS = 0.6
FONT = os.environ.get("CAPTION_FONT") or os.path.expanduser("~/Library/Fonts/Inter_600SemiBold.ttf")
BRAND = (24, 121, 78)


def ease(p):
    return 4 * p**3 if p < 0.5 else 1 - (-2 * p + 2) ** 3 / 2


def main(src, framed=False):
    tl = json.load(open(os.path.join(src, "timeline.json")))
    vw, vh, dpr = tl["viewport"]["width"], tl["viewport"]["height"], tl["dpr"]
    t0 = tl["start"]
    events = [{**e, "t": e["t"] - t0} for e in tl["events"]]
    end = next((e["t"] for e in events if e["kind"] == "end"), tl["end"] - t0)
    if end < 2:
        print("stills only, no video")
        return
    frames = [(f["t"] - t0, os.path.join(src, "frames", f["f"])) for f in tl["frames"]]

    cameras = camera_track(events, vw, vh)
    cursor = [(e["t"], e["x"], e["y"]) for e in events if e["kind"] in ("cursor", "click")]
    clicks = [e["t"] for e in events if e["kind"] == "click"]
    captions = [(e["t"], e["text"]) for e in events if e["kind"] == "caption"]

    name = os.path.basename(os.path.normpath(src))
    webm = os.path.join(src, f"{name}{'_framed' if framed else ''}.webm")
    ffmpeg = os.environ.get("FFMPEG") or sys.exit("render.py: set FFMPEG to Playwright's ffmpeg; yarn capture does")
    enc = subprocess.Popen(
        [ffmpeg, "-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", str(FPS), "-i", "pipe:0",
         "-c:v", "libvpx", "-crf", "20", "-b:v", "1300k", "-deadline", "good", "-cpu-used", "2",
         "-auto-alt-ref", "1", "-lag-in-frames", "16", webm],
        stdin=subprocess.PIPE,
    )
    cache = {}
    arrow = make_cursor()
    font = ImageFont.truetype(FONT, 40)
    n = int(end * FPS)
    for i in range(n):
        t = i / FPS
        path = latest(frames, t)
        if path not in cache:
            cache.clear()
            cache[path] = Image.open(path).convert("RGB")
        cx, cy, s = camera_at(cameras, t)
        # Clamp float drift at the frame edges.
        cx = min(max(cx, vw / s / 2), vw - vw / s / 2)
        cy = min(max(cy, vh / s / 2), vh - vh / s / 2)
        box = [max(0, (cx - vw / s / 2) * dpr), max(0, (cy - vh / s / 2) * dpr),
               min(vw * dpr, (cx + vw / s / 2) * dpr), min(vh * dpr, (cy + vh / s / 2) * dpr)]
        img = cache[path].resize((OUT_W, OUT_H), Image.LANCZOS, box=box)
        to_out = lambda x, y: (((x - cx) * s + vw / 2) * OUT_W / vw, ((y - cy) * s + vh / 2) * OUT_H / vh)  # noqa: E731
        draw_clicks(img, clicks, t, cursor, to_out)
        pos = cursor_at(cursor, t)
        if pos:
            pressed = any(0 <= t - c < 0.15 for c in clicks)
            draw_cursor(img, arrow, *to_out(*pos), pressed)
        draw_caption(img, font, captions, t)
        if framed:
            img = frame(img)
        img.save(enc.stdin, "JPEG", quality=92)
    enc.stdin.close()
    if enc.wait():
        sys.exit(f"render.py: ffmpeg exited with {enc.returncode}")
    print(webm, f"{os.path.getsize(webm) / 1e6:.2f} MB, {end:.1f}s")


def camera_track(events, vw, vh):
    """Keyframes (t, cx, cy, scale): each zoom eases from the camera's current state."""
    track = [(0.0, vw / 2, vh / 2, 1.0)]
    for e in events:
        if e["kind"] != "zoom":
            continue
        if e["rect"]:
            x, y, w, h = e["rect"]
            s = max(1.0, min(e["max"], vw / (w + 80), vh / (h + 120)))
            cx = min(max(x + w / 2, vw / s / 2), vw - vw / s / 2)
            cy = min(max(y + h / 2 + 30 / s, vh / s / 2), vh - vh / s / 2)  # nudge down: caption sits at the bottom
        else:
            s, cx, cy = 1.0, vw / 2, vh / 2
        track.append((e["t"], cx, cy, s))
    return track


def camera_at(track, t):
    cur = track[0][1:]
    for i in range(1, len(track)):
        start = track[i][0]
        if t < start:
            break
        p = ease(min(1, (t - start) / ZOOM_SECONDS))
        # Interpolate the visible width, not the scale, so zooms feel even.
        prev, nxt = cur, track[i][1:]
        inv = 1 / prev[2] + (1 / nxt[2] - 1 / prev[2]) * p
        cur = (prev[0] + (nxt[0] - prev[0]) * p, prev[1] + (nxt[1] - prev[1]) * p, 1 / inv)
    return cur


def latest(frames, t):
    pick = frames[0][1]
    for ft, f in frames:
        if ft > t:
            break
        pick = f
    return pick


def cursor_at(cursor, t):
    if not cursor or t < cursor[0][0]:
        return cursor[0][1:] if cursor else None
    for (ta, xa, ya), (tb, xb, yb) in zip(cursor, cursor[1:]):
        if ta <= t < tb:
            p = (t - ta) / (tb - ta) if tb > ta else 1
            return xa + (xb - xa) * p, ya + (yb - ya) * p
    return cursor[-1][1:]


def make_cursor(h=CURSOR_H):
    """macOS-style arrow, drawn 4x and scaled down for smooth edges."""
    k = 4 * h / 21
    pts = [(0, 0), (0, 17), (4, 13.2), (6.8, 19.6), (9.4, 18.5), (6.7, 12.3), (12, 12.3)]
    big = Image.new("RGBA", (int(16 * k), int(24 * k)), (0, 0, 0, 0))
    d = ImageDraw.Draw(big)
    shift = 1.5 * k
    poly = [(x * k + shift, y * k + shift) for x, y in pts]
    shadow = Image.new("RGBA", big.size, (0, 0, 0, 0))
    ImageDraw.Draw(shadow).polygon([(x + k * 0.6, y + k * 0.9) for x, y in poly], fill=(0, 0, 0, 90))
    big = Image.alpha_composite(big, shadow.filter(ImageFilter.GaussianBlur(k * 0.8)))
    d = ImageDraw.Draw(big)
    d.polygon(poly, fill=(255, 255, 255, 255))
    inner = [(x * k * 0.82 + shift + 1.3 * k, y * k * 0.82 + shift + 2.4 * k) for x, y in pts]
    d.polygon(inner, fill=(20, 20, 20, 255))
    return big.resize((big.width // 4, big.height // 4), Image.LANCZOS)


def draw_cursor(img, arrow, x, y, pressed):
    a = arrow.resize((int(arrow.width * 0.85), int(arrow.height * 0.85)), Image.LANCZOS) if pressed else arrow
    tip = int(1.5 * CURSOR_H / 21)
    img.paste(a, (int(x - tip), int(y - tip)), a)


def draw_clicks(img, clicks, t, cursor, to_out):
    for c in clicks:
        age = t - c
        if 0 <= age < 0.5:
            x, y = to_out(*cursor_at(cursor, c))
            r = 14 + 46 * ease(age / 0.5)
            alpha = int(150 * (1 - age / 0.5))
            layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
            ImageDraw.Draw(layer).ellipse([x - r, y - r, x + r, y + r], fill=(*BRAND, alpha // 2), outline=(*BRAND, alpha), width=5)
            img.paste(layer, (0, 0), layer)


def draw_caption(img, font, captions, t):
    text, since, until = None, 0, None
    for i, (ct, txt) in enumerate(captions):
        if ct <= t:
            text, since = txt, ct
            until = captions[i + 1][0] if i + 1 < len(captions) else None
    if not text:
        return
    fade = min(1, (t - since) / 0.25, (until - t) / 0.25 if until else 1)
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    l, top, r, b = d.textbbox((0, 0), text, font=font)
    w, h = r - l, b - top
    x, y = (OUT_W - w) // 2, OUT_H - 64 - h
    d.rounded_rectangle([x - 32, y - 22, x + w + 32, y + h + 22], radius=18, fill=(17, 17, 17, int(242 * fade)))
    d.text((x - l, y - top), text, font=font, fill=(255, 255, 255, int(255 * fade)))
    img.paste(layer, (0, 0), layer)


def frame(img, pad=0.07, radius=22):
    """Hero/social look: content on a soft brand gradient, rounded and lifted."""
    bg = Image.linear_gradient("L").rotate(-35, expand=False).resize((OUT_W, OUT_H))
    bg = Image.merge("RGB", [bg.point(lambda v, a=a, b=b: int(a + (b - a) * v / 255)) for a, b in ((214, 168), (236, 214), (224, 190))])
    w, h = int(OUT_W * (1 - 2 * pad)), int(OUT_H * (1 - 2 * pad))
    inner = img.resize((w, h), Image.LANCZOS)
    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, w - 1, h - 1], radius=radius, fill=255)
    x, y = (OUT_W - w) // 2, (OUT_H - h) // 2
    shadow = Image.new("L", (OUT_W, OUT_H), 0)
    ImageDraw.Draw(shadow).rounded_rectangle([x, y + 18, x + w, y + h + 18], radius=radius, fill=110)
    bg.paste((20, 40, 30), (0, 0), shadow.filter(ImageFilter.GaussianBlur(28)))
    bg.paste(inner, (x, y), mask)
    return bg


def frame_image(src, dst, pad=56, radius=14):
    """Framed still for hero/social use; inline docs stills stay unframed."""
    im = Image.open(src).convert("RGB")
    w, h = im.size
    W, H = w + 2 * pad, h + 2 * pad
    bg = Image.new("RGB", (W, H), (236, 244, 239))
    shadow = Image.new("L", (W, H), 0)
    ImageDraw.Draw(shadow).rounded_rectangle([pad, pad + 10, pad + w, pad + h + 10], radius=radius, fill=90)
    bg.paste((20, 40, 30), (0, 0), shadow.filter(ImageFilter.GaussianBlur(18)))
    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, w - 1, h - 1], radius=radius, fill=255)
    bg.paste(im, (pad, pad), mask)
    bg.save(dst, optimize=True)


if __name__ == "__main__":
    args = sys.argv[1:]
    if args[0] == "--frame-image":
        frame_image(args[1], args[2])
    else:
        main(args[0], framed="--framed" in args)
