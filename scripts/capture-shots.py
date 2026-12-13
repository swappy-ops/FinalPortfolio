#!/usr/bin/env python3
"""Capture real screenshots of the working builds into public/shots/<id>.jpg.

One 1280x800 shot per project that has something runnable or public:
live demos, the single-file HTML artefacts in public/artefacts/, GitHub
repository pages, SoundCloud pages, and page 1 of the coursework PDFs.
These are the images src/site/data.ts points at (see SHOTS there for what
each capture is labelled as). Re-run after a build changes:

    python scripts/capture-shots.py [project-id ...]

Needs: Chrome (or Chromium), Pillow. PyMuPDF only for the PDF shots.
websockets only for the CDP shots below.

Two shots need a real-time wait, which CLI --screenshot cannot do (it
captures the first frame): stars-pines (CSS fade-up hero, still opacity 0
at load) and projskep (fixed-width app, shot at its native 680px). Those
go through CDP (CDP_SHOTS). The SoundCloud shots use the embed player:
the track/profile pages throw a sign-in modal and cookie wall at headless
browsers, the player does not.
"""

import asyncio
import base64
import json
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "shots"
ART = ROOT / "public" / "artefacts"

CHROME_CANDIDATES = [
    Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe"),
    Path(r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"),
    Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"),
    Path(r"C:\Program Files\Microsoft\Edge\Application\msedge.exe"),
]

# id -> URL to capture (file:// for the shipped single-file artefacts)
URL_SHOTS = {
    "workgraph": "https://amity-workgraph.vercel.app",
    "lifeos": (ART / "lifeos-v2" / "index.html").as_uri(),
    "baton": "https://github.com/swappy-ops/baton",
    "projskep": "https://swappy-ops.github.io/ProjSkep/",  # CDP_SHOTS: native 680px width
    "semantic": (ART / "narrative-system" / "index.html").as_uri(),
    "stars-pines": (ART / "stars-and-pines-site" / "index.html").as_uri(),
    "cott": "https://github.com/swappy-ops/apon",
    "digidhaara": "https://github.com/swappy-ops/digidhaara",
    "stone-age": "https://github.com/swappy-ops/StoneAgeHuts",
    "nid-obs": "https://github.com/swappy-ops/portfolio_obervatory",
    "opencodest": "https://github.com/swappy-ops/opencodest",
    "cognition": (ART / "cognition" / "index.html").as_uri(),
    "portfolio-quest": (ART / "portfolio-quest" / "index.html").as_uri(),
    "abbys-place": (ART / "abbys-place" / "index.html").as_uri(),
    "thoda-slow": (ART / "thoda-slow" / "index.html").as_uri(),
    "bhaichara-cafe": (ART / "bhaichara-cafe" / "index.html").as_uri(),
    "psytrance": (
        "https://w.soundcloud.com/player/?url=https%3A%2F%2Fsoundcloud.com"
        "%2Fswapnil-karki%2Ffallacy-of-belief-in-a-system&color=%23e4572e"
        "&auto_play=false&show_user=true&visual=true"
    ),
    # Non-visual profile player: waveform + tracklist. The visual player's
    # artwork is a tight portrait crop that swamps the frame.
    "musicprod": (
        "https://w.soundcloud.com/player/?url=https%3A%2F%2Fapi.soundcloud.com"
        "%2Fusers%2F799572508&show_artwork=true"
    ),
    "waterintel": "https://github.com/swappy-ops/kasar_commons",
    "kasar-digital-twin": (ART / "kasar-devi-digital-twin" / "index.html").as_uri(),
    "menstrual-hygiene-station": (ART / "menstrual-hygiene-station" / "index.html").as_uri(),
    "elena-tutor": (ART / "elena-tutor" / "index.html").as_uri(),
}

# id -> (width, height, real seconds to wait before capturing)
CDP_SHOTS = {
    "stars-pines": (1280, 800, 4.0),
    "projskep": (680, 425, 4.0),
}

# id -> PDF whose first page is the shot
PDF_SHOTS = {
    "healthcare-omnichannel": ART / "healthcare-omnichannel" / "healthcare-omnichannel-submission.pdf",
    "soundcloud-analysis": ART / "soundcloud-analysis" / "product-lifecycle-analysis.pdf",
    "ntcc-erickshaw": ART / "ntcc-erickshaw" / "ntcc-erickshaw-report.pdf",
}


def find_chrome() -> Path:
    for candidate in CHROME_CANDIDATES:
        if candidate.exists():
            return candidate
    raise SystemExit("No Chrome/Edge found in the usual install paths.")


def shoot_url(chrome: Path, profile: Path, url: str, dest_png: Path) -> bool:
    cmd = [
        str(chrome),
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        "--force-device-scale-factor=1",
        "--window-size=1280,800",
        "--virtual-time-budget=15000",
        f"--user-data-dir={profile}",
        f"--screenshot={dest_png}",
        url,
    ]
    try:
        subprocess.run(cmd, timeout=90, capture_output=True, check=True)
    except (subprocess.TimeoutExpired, subprocess.CalledProcessError) as exc:
        print(f"  FAIL chrome: {exc}")
        return False
    return dest_png.exists() and dest_png.stat().st_size > 0


def shoot_cdp(chrome: Path, url: str, dest_png: Path, w: int, h: int, wait: float) -> bool:
    """Screenshot after a real-time wait via CDP (for CSS-animation or
    canvas-first pages that CLI --screenshot catches on frame one)."""
    import websockets

    port = 9345

    async def run() -> None:
        profile = tempfile.mkdtemp(prefix="capture-shots-")
        proc = subprocess.Popen(
            [str(chrome), "--headless=new", "--disable-gpu", "--hide-scrollbars",
             f"--remote-debugging-port={port}", f"--user-data-dir={profile}",
             f"--window-size={w},{h}", "about:blank"],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        try:
            ws_url = None
            for _ in range(60):
                try:
                    targets = json.loads(
                        urllib.request.urlopen(f"http://127.0.0.1:{port}/json/list", timeout=2).read()
                    )
                    ws_url = next(t["webSocketDebuggerUrl"] for t in targets if t["type"] == "page")
                    break
                except Exception:
                    time.sleep(0.5)
            if not ws_url:
                raise RuntimeError("no page target from Chrome remote debugging")
            async with websockets.connect(ws_url, max_size=64 * 1024 * 1024) as ws:
                counter = [0]

                async def call(method, **params):
                    counter[0] += 1
                    mid = counter[0]
                    await ws.send(json.dumps({"id": mid, "method": method, "params": params}))
                    while True:
                        msg = json.loads(await asyncio.wait_for(ws.recv(), timeout=30))
                        if msg.get("id") == mid:
                            return msg

                await call("Page.enable")
                await call("Emulation.setDeviceMetricsOverride",
                           width=w, height=h, deviceScaleFactor=1, mobile=False)
                await call("Page.navigate", url=url)
                await asyncio.sleep(wait)
                res = await call("Page.captureScreenshot", format="png", captureBeyondViewport=False)
                dest_png.write_bytes(base64.b64decode(res["result"]["data"]))
        finally:
            proc.terminate()
            try:
                proc.wait(timeout=10)
            except Exception:
                proc.kill()

    try:
        asyncio.run(run())
    except Exception as exc:
        print(f"  FAIL cdp: {exc}")
        return False
    return dest_png.exists() and dest_png.stat().st_size > 0


def save_jpg(src_png: Path, dest: Path) -> None:
    from PIL import Image

    with Image.open(src_png) as img:
        img.convert("RGB").save(dest, quality=82, optimize=True)


def shoot_pdf(pdf: Path, dest: Path) -> bool:
    try:
        import fitz  # PyMuPDF
    except ImportError:
        print("  FAIL PyMuPDF not installed (pip install PyMuPDF)")
        return False
    doc = fitz.open(pdf)
    page = doc[0]
    zoom = 1280 / page.rect.width
    pix = page.get_pixmap(matrix=fitz.Matrix(zoom, zoom))
    dest.write_bytes(pix.tobytes("jpg", jpg_quality=82))
    return dest.exists() and dest.stat().st_size > 0


def main() -> int:
    only = set(sys.argv[1:])
    OUT.mkdir(parents=True, exist_ok=True)
    chrome = find_chrome()
    failures = []

    with tempfile.TemporaryDirectory() as tmp:
        tmp_path = Path(tmp)
        for i, (pid, url) in enumerate(URL_SHOTS.items()):
            if only and pid not in only:
                continue
            dest = OUT / f"{pid}.jpg"
            png = tmp_path / f"{pid}.png"
            print(f"{pid}: {url}")
            if pid in CDP_SHOTS:
                shot_ok = shoot_cdp(chrome, url, png, *CDP_SHOTS[pid])
            else:
                shot_ok = shoot_url(chrome, tmp_path / f"profile-{i}", url, png)
            if shot_ok:
                save_jpg(png, dest)
                print(f"  -> {dest.name} ({dest.stat().st_size // 1024} KB)")
            else:
                failures.append(pid)

    for pid, pdf in PDF_SHOTS.items():
        if only and pid not in only:
            continue
        dest = OUT / f"{pid}.jpg"
        print(f"{pid}: {pdf}")
        if shoot_pdf(pdf, dest):
            print(f"  -> {dest.name} ({dest.stat().st_size // 1024} KB)")
        else:
            failures.append(pid)

    if failures:
        print(f"\nFAILED: {', '.join(failures)}")
        return 1
    print("\nAll shots captured.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
