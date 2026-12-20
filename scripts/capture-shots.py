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

# id -> real pages of the submission records, rendered as the flow row
# shots/<id>-f1..fN.jpg. Page choices name the sections shown on the
# project page (labels mirrored in src/site/data.ts FLOW_FRAMES).
PDF_FLOW = {
    "healthcare-omnichannel": [
        (ART / "healthcare-omnichannel" / "healthcare-omnichannel-submission.pdf", 1),
        (ART / "healthcare-omnichannel" / "healthcare-omnichannel-submission.pdf", 2),
        (ART / "healthcare-omnichannel" / "healthcare-omnichannel-submission.pdf", 3),
    ],
    "soundcloud-analysis": [
        (ART / "soundcloud-analysis" / "product-lifecycle-analysis.pdf", 1),
        (ART / "soundcloud-analysis" / "product-lifecycle-analysis.pdf", 6),
        (ART / "soundcloud-analysis" / "product-lifecycle-analysis.pdf", 8),
    ],
    "ntcc-erickshaw": [
        (ART / "ntcc-erickshaw" / "ntcc-erickshaw-report.pdf", 1),
        (ART / "ntcc-erickshaw" / "ntcc-erickshaw-report.pdf", 11),
        (ART / "ntcc-erickshaw" / "ntcc-erickshaw-report.pdf", 21),
    ],
}


def shoot_pdf_page(pdf: Path, page_no: int, dest: Path) -> bool:
    try:
        import fitz  # PyMuPDF
    except ImportError:
        print("  FAIL PyMuPDF not installed (pip install PyMuPDF)")
        return False
    doc = fitz.open(pdf)
    page = doc[page_no - 1]
    zoom = 1280 / page.rect.width
    pix = page.get_pixmap(matrix=fitz.Matrix(zoom, zoom))
    dest.write_bytes(pix.tobytes("jpg", jpg_quality=82))
    return dest.exists() and dest.stat().st_size > 0


def shoot_pdf_flow(pid: str) -> bool:
    frames = PDF_FLOW.get(pid)
    if not frames:
        return False
    ok = True
    for i, (pdf, page_no) in enumerate(frames):
        dest = OUT / f"{pid}-f{i + 1}.jpg"
        print(f"  page {page_no} of {pdf.name} -> {dest.name}")
        if not shoot_pdf_page(pdf, page_no, dest):
            print("  FAIL page render")
            ok = False
    return ok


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


class _CdpSession:
    """Minimal CDP client: one browser tab, sequential commands."""

    def __init__(self, ws, proc):
        self.ws = ws
        self.proc = proc
        self.counter = 0

    async def call(self, method, **params):
        import asyncio

        self.counter += 1
        mid = self.counter
        await self.ws.send(json.dumps({"id": mid, "method": method, "params": params}))
        while True:
            msg = json.loads(await asyncio.wait_for(self.ws.recv(), timeout=30))
            if msg.get("id") == mid:
                return msg

    async def close(self):
        await self.ws.close()
        self.proc.terminate()
        try:
            self.proc.wait(timeout=10)
        except Exception:
            self.proc.kill()


async def _cdp_open(chrome: Path, url: str, wait: float, w: int = 1280, h: int = 800):
    """Launch headless Chrome, navigate, return an open session. The caller
    closes it. Shared by probe() and shoot_flow()."""
    import asyncio
    import websockets

    port = 9346
    profile = tempfile.mkdtemp(prefix="capture-flow-")
    proc = subprocess.Popen(
        [str(chrome), "--headless=new", "--disable-gpu", "--hide-scrollbars",
         f"--remote-debugging-port={port}", f"--user-data-dir={profile}",
         f"--window-size={w},{h}", "about:blank"],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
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
        proc.terminate()
        raise RuntimeError("no page target from Chrome remote debugging")
    ws = await websockets.connect(ws_url, max_size=64 * 1024 * 1024)
    s = _CdpSession(ws, proc)
    await s.call("Page.enable")
    await s.call(
        "Emulation.setDeviceMetricsOverride", width=w, height=h, deviceScaleFactor=1, mobile=False
    )
    await s.call("Page.navigate", url=url)
    await asyncio.sleep(wait)
    return s


# id -> ordered frame steps. Each step: optional goto (full URL, default the
# project's URL_SHOTS entry), optional click (visible text of a button/tab to
# activate), optional find (scroll the first h1-h3/section containing this text
# into view) or frac (scroll to this fraction instead), plus label — the
# caption, mirrored in src/site/data.ts FLOW_FRAMES.
FLOW_SHOTS: dict[str, list[dict]] = {
    "workgraph": [
        {"label": "The entrance", "frac": 0},
        {"label": "Cloud access — choose mode", "click": "Enter Platform", "wait": 3.5},
        {
            "label": "Inside — the student view",
            "open": "Explore in demo mode",
            "openwait": 2.5,
            "fill": [
                {"ph": "Rohan Kapoor", "val": "Rohan Kapoor"},
                {"ph": "A021142924XXX", "val": "A021142924042"},
                {"ph": "Min. 6 characters", "val": "demo1234"},
            ],
            "click": "Enter Platform",
            "wait": 4.0,
        },
    ],
    "projskep": [
        {"label": "Homepage — opener", "frac": 0},
        {"label": "Homepage — method", "frac": 0.5},
        {"label": "Homepage — detail", "frac": 1.0},
    ],
    "lifeos": [
        {"label": "Dashboard — all streams", "click": "ACCESS SYSTEM", "wait": 3.0},
        {"label": "Fitness view", "click": "FITNESS", "wait": 1.2},
        {"label": "Finance view", "click": "FINANCE", "wait": 1.2},
        {"label": "Work view", "click": "WORK", "wait": 1.2},
    ],
    "stars-pines": [
        {"label": "The ridge finds people", "find": "finds"},
        {"label": "Why people come back", "find": "Not the same"},
        {"label": "Three ways to sleep well", "find": "ways to sleep"},
        {"label": "When you're ready", "find": "ready for"},
    ],
    "cognition": [
        {"label": "The architecture", "find": "ARCHITECTURE"},
        {"label": "Each person was a discovery", "find": "EACH PERSON"},
        {"label": "The compression archive", "find": "COMPRESSIONARCHIVE"},
        {"label": "What the chats reveal", "find": "CHATS REVEAL"},
    ],
    "abbys-place": [
        {"label": "A place to talk", "find": "A place"},
        {"label": "Privacy is the luxury", "find": "Privacy"},
        {"label": "The village, at your speed", "find": "village"},
        {"label": "Not a redesign of the cottage", "find": "isn't a redesign"},
    ],
    "thoda-slow": [
        {"label": "Palette off the actual tees", "find": "actual tees"},
        {"label": "Type and logo lockups", "find": "hand-painted"},
        {"label": "The clothesline motif", "find": "clothesline"},
        {"label": "Honest scope of the build", "find": "Honest scope"},
    ],
    "bhaichara-cafe": [
        {"label": "The menu", "frac": 0},
        {"label": "Specials and custom items", "frac": 0.6},
        {"label": "The order handoff", "frac": 1.0},
    ],
    "kasar-digital-twin": [
        {"label": "Map — atlas explorer", "frac": 0},
        {"label": "Stories view", "click": "STORIES", "frac": 0},
        {"label": "Graph view", "click": "GRAPH", "frac": 0},
        {"label": "Water intel view", "click": "WATER INTEL", "frac": 0},
    ],
    "menstrual-hygiene-station": [
        {"label": "The question", "frac": 0},
        {"label": "The two, side by side", "frac": 0.4},
        {"label": "Myths", "frac": 0.7},
        {"label": "Habits and the vote", "frac": 1.0},
    ],
    "elena-tutor": [
        {"label": "The persona", "find": "The user"},
        {"label": "Five tools, no single source", "find": "Problem:"},
        {"label": "Her day, mapped", "find": "Her day"},
        {"label": "The design", "find": "The design:"},
    ],
    "portfolio-quest": [
        {"label": "The entrance", "frac": 0},
        {"label": "Into the dungeon", "click": "ENTER DUNGEON", "wait": 3.0},
    ],
    "semantic": [
        {"label": "Publish your inner system", "frac": 0},
        {"label": "System themes", "find": "System Themes"},
        {"label": "Trending nodes", "find": "Trending Nodes"},
        {"label": "Discovery engine", "find": "Discovery Engine"},
    ],
}

# projects where the flow row ships (labels mirror the FLOW_SHOTS steps);
# src/site/data.ts must stay in sync with this list.
FLOW_IDS = [p for p, fs in FLOW_SHOTS.items() if len(fs) >= 3]


def probe(chrome: Path, pid: str, url: str, wait: float = 3.5) -> None:
    """Dump visible headings/buttons of a live page so FLOW labels can name
    real sections instead of guessing."""
    import asyncio

    async def run() -> None:
        s = await _cdp_open(chrome, url, wait)
        try:
            res = await s.call(
                "Runtime.evaluate",
                expression=(
                    "JSON.stringify({"
                    "h: [...document.querySelectorAll('h1,h2,h3')].map(e=>e.textContent.trim().slice(0,44)).filter(Boolean).slice(0,24),"
                    "b: [...document.querySelectorAll('button,a,[role=tab]')].map(e=>e.textContent.trim().slice(0,30)).filter(Boolean).slice(0,40),"
                    "height: document.documentElement.scrollHeight})"
                ),
                returnByValue=True,
            )
            data = json.loads(res["result"]["result"]["value"])
            print(f"== {pid} ==")
            print("h:", " | ".join(data["h"]))
            print("b:", " | ".join(data["b"]))
            print("scrollHeight:", data["height"])
        finally:
            await s.close()

    asyncio.run(run())


def shoot_flow(chrome: Path, pid: str, frames: list[dict]) -> bool:
    """Capture one frame per step into shots/<id>-fN.jpg."""
    import asyncio
    import io

    base_url = URL_SHOTS.get(pid)
    if not base_url:
        print(f"{pid}: no base URL for flow")
        return False
    dests = [OUT / f"{pid}-f{i + 1}.jpg" for i in range(len(frames))]

    async def step(s, f) -> None:
        if "goto" in f:
            await s.call("Page.navigate", url=f["goto"])
            await asyncio.sleep(f.get("wait", 3.5))
        if "open" in f:
            await s.call(
                "Runtime.evaluate",
                expression=(
                    "(() => {const t=%r; const els=[...document.querySelectorAll('button,a,[role=tab],[class*=tab]')];"
                    "const el=els.find(e=>(e.textContent||'').trim().includes(t)); if(el){el.click(); return 1;} return 0;})()"
                    % f["open"]
                ),
            )
            await asyncio.sleep(f.get("openwait", 2.0))
        if "fill" in f:
            for spec in f["fill"]:
                await s.call(
                    "Runtime.evaluate",
                    expression=(
                        "(() => {const ph=%r, val=%r;"
                        "const inp=[...document.querySelectorAll('input,textarea')].find(i=>(i.placeholder||'').includes(ph));"
                        "if(!inp) return 0;"
                        "const tag=inp.tagName==='TEXTAREA'?'HTMLTextAreaElement':'HTMLInputElement';"
                        "const set=Object.getOwnPropertyDescriptor(window[tag].prototype,'value').set;"
                        "set.call(inp,val); inp.dispatchEvent(new Event('input',{bubbles:true})); return 1;})()"
                        % (spec["ph"], spec["val"])
                    ),
                )
            await asyncio.sleep(0.4)
        if "click" in f:
            await s.call(
                "Runtime.evaluate",
                expression=(
                    "(() => {const t=%r; const els=[...document.querySelectorAll('button,a,[role=tab],[class*=tab]')];"
                    "const el=els.find(e=>(e.textContent||'').trim().includes(t)); if(el){el.click(); return 1;} return 0;})()"
                    % f["click"]
                ),
            )
            await asyncio.sleep(f.get("wait", 1.0))
        if "find" in f:
            pos = await s.call(
                "Runtime.evaluate",
                expression=(
                    "(() => {const t=%r; const els=[...document.querySelectorAll('h1,h2,h3,section')];"
                    "const el=els.find(e=>(e.textContent||'').includes(t)); if(!el) return -1;"
                    "return window.scrollY + el.getBoundingClientRect().top - 72;})()" % f["find"]
                ),
                returnByValue=True,
            )
            y = pos["result"]["result"].get("value", -1)
            if not isinstance(y, (int, float)) or y < 0:
                y = int(f.get("frac", 0) * 2400)
            await s.call("Runtime.evaluate", expression=f"window.scrollTo({{top:{max(0, int(y))}, behavior:'instant'}});")
            await asyncio.sleep(0.8)
        elif "frac" in f:
            h = await s.call(
                "Runtime.evaluate",
                expression="document.documentElement.scrollHeight - innerHeight",
                returnByValue=True,
            )
            px = int(max(0, h["result"]["result"].get("value", 0)) * f["frac"])
            await s.call("Runtime.evaluate", expression=f"window.scrollTo({{top:{px}, behavior:'instant'}});")
            await asyncio.sleep(0.8)

    async def main() -> list[bytes]:
        s = await _cdp_open(chrome, base_url, wait=4.0)
        shots: list[bytes] = []
        try:
            for f in frames:
                await step(s, f)
                res = await s.call("Page.captureScreenshot", format="png", captureBeyondViewport=False)
                shots.append(base64.b64decode(res["result"]["data"]))
        finally:
            await s.close()
        return shots

    try:
        shots = asyncio.run(main())
        from PIL import Image

        for png, dest in zip(shots, dests):
            with Image.open(io.BytesIO(png)) as img:
                img.convert("RGB").save(dest, quality=82, optimize=True)
    except Exception as exc:
        print(f"  FAIL flow: {exc}")
        return False
    ok = all(d.exists() and d.stat().st_size > 0 for d in dests)
    if ok:
        print(f"  -> {', '.join(d.name for d in dests)}")
    return ok


def main() -> int:
    args = sys.argv[1:]
    OUT.mkdir(parents=True, exist_ok=True)

    if args and args[0] == "--probe":
        chrome = find_chrome()
        for pid in args[1:]:
            url = URL_SHOTS.get(pid)
            if url:
                probe(chrome, pid, url)
        return 0

    if args and args[0] == "--flow":
        chrome = find_chrome()
        targets = args[1:] or FLOW_IDS
        failures = []
        for pid in targets:
            if pid not in FLOW_SHOTS:
                continue
            print(f"{pid}: {len(FLOW_SHOTS[pid])} frames")
            if not shoot_flow(chrome, pid, FLOW_SHOTS[pid]):
                failures.append(pid)
        # Print the data.ts sync block (labels must match these captions).
        print("\n// src/site/data.ts FLOW_FRAMES sync:")
        for pid in targets:
            if pid in FLOW_SHOTS and pid not in failures and len(FLOW_SHOTS[pid]) >= 3:
                labels = ", ".join(repr(f["label"]) for f in FLOW_SHOTS[pid])
                print(f'  "{pid}": [{labels}],')
        if failures:
            print(f"\nFAILED: {', '.join(failures)}")
            return 1
        print("\nAll flow shots captured.")
        return 0

    only = set(args)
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

    for pid in FLOW_IDS:
        if only and pid not in only:
            continue
        print(f"{pid}: flow ({len(FLOW_SHOTS[pid])} frames)")
        if not shoot_flow(chrome, pid, FLOW_SHOTS[pid]):
            failures.append(pid)

    for pid, pdf_frames in PDF_FLOW.items():
        if only and pid not in only:
            continue
        print(f"{pid}: pdf flow ({len(pdf_frames)} pages)")
        if not shoot_pdf_flow(pid):
            failures.append(pid)

    if failures:
        print(f"\nFAILED: {', '.join(failures)}")
        return 1
    print("\nAll shots captured.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
