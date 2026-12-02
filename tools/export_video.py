# -*- coding: utf-8 -*-
"""
SOULS video exporter
--------------------
Drag index.html onto this script (or just double-click it from the tools folder)  ->  MP4 (1080x1920, 30fps) with music.
The animation is rendered frame by frame (not screen-recorded), so quality is perfect
and it does not matter how slow the PC is. It just takes a while (about 15-40 minutes).
"""
import sys, os, re, base64, subprocess, shutil, time, tempfile
from pathlib import Path

FPS = 30          # 30 or 60 (60 takes twice as long)
CRF = 18          # lower = better quality / bigger file (16-23)
W, H = 1080, 1920

def ensure_packages():
    need = []
    for mod, pkg in (("numpy", "numpy"), ("playwright", "playwright"), ("imageio_ffmpeg", "imageio-ffmpeg")):
        try:
            __import__(mod)
        except ImportError:
            need.append(pkg)
    if need:
        print("Installing packages:", ", ".join(need))
        subprocess.check_call([sys.executable, "-m", "pip", "install", *need])

ensure_packages()
import numpy as np
import imageio_ffmpeg
from playwright.sync_api import sync_playwright

FF = shutil.which("ffmpeg") or imageio_ffmpeg.get_ffmpeg_exe()

# Virtual clock: the page believes time only moves when we tell it to.
SHIM = r"""
(() => {
  let vt = 0, rid = 1, tid = 1, rafs = [], timers = [];
  const seen = new WeakMap();
  window.__OFFLINE = true;
  performance.now = () => vt;
  window.requestAnimationFrame = cb => { rafs.push([rid, cb]); return rid++; };
  window.cancelAnimationFrame = id => { rafs = rafs.filter(r => r[0] !== id); };
  window.setTimeout = (f, ms, ...a) => { timers.push({id: tid, t: vt + (ms || 0), f, a}); return tid++; };
  window.clearTimeout = id => { timers = timers.filter(x => x.id !== id); };
  const sync = () => {
    for (const a of document.getAnimations()) {
      if (!seen.has(a)) { seen.set(a, vt); try { a.pause(); } catch (e) {} }
      try { a.currentTime = vt - seen.get(a); } catch (e) {}
    }
  };
  window.__tick = (fd, dt) => {
    window.__fd = fd;
    vt += dt;
    for (;;) {
      timers.sort((x, y) => x.t - y.t);
      if (!timers.length || timers[0].t > vt) break;
      const x = timers.shift();
      try { x.f(...x.a); } catch (e) {}
    }
    const cbs = rafs; rafs = [];
    for (const [, cb] of cbs) { try { cb(vt); } catch (e) { console.error(e); } }
    sync();
    return vt;
  };
})();
"""

FONTS_JS = """async () => {
  const t = 'فارسی ابجد سلام Hello 123';
  const jobs = ['200','300','500','800'].map(w => document.fonts.load(w + ' 40px Vazirmatn', t));
  jobs.push(document.fonts.load('italic 400 40px "Cormorant Garamond"', 'Hello'));
  jobs.push(document.fonts.load('italic 500 40px "Cormorant Garamond"', 'Hello'));
  await Promise.all(jobs); await document.fonts.ready; return true;
}"""

def get_input():
    if len(sys.argv) > 1:
        return Path(sys.argv[1].strip('"'))
    here = Path(__file__).resolve().parent
    guess = here.parent / "index.html"
    if not guess.exists():
        guess = next(iter(sorted(here.glob("*SOULS*.html"))), None)
    if guess:
        print("Using:", guess)
        return guess
    p = input("Drag the HTML file here and press Enter: ").strip().strip('"')
    return Path(p)

def decode_audio(path):
    raw = subprocess.run([FF, "-v", "error", "-i", str(path), "-ac", "1", "-ar", "44100", "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32), 44100

def spectra(x, sr, fps, n):
    """Same numbers the browser's AnalyserNode (fftSize 256) would give -> equalizer + beat kicks."""
    N = 256
    win = np.blackman(N).astype(np.float32)
    pad = np.concatenate([np.zeros(N, np.float32), x, np.zeros(N, np.float32)])
    ends = (np.arange(n) / fps * sr).astype(np.int64) + N
    tau = 0.78 ** (60.0 / fps)
    out = np.zeros((n, 128), np.uint8)
    prev = np.zeros(128)
    for a in range(0, n, 1500):
        b = min(n, a + 1500)
        idx = ends[a:b, None] - N + np.arange(N)[None, :]
        mag = np.abs(np.fft.rfft(pad[idx] * win, axis=1))[:, :128] / N
        for i in range(b - a):
            prev = tau * prev + (1 - tau) * mag[i]
            db = 20 * np.log10(np.maximum(prev, 1e-12))
            out[a + i] = np.clip((db + 100) * 255 / 70, 0, 255).astype(np.uint8)
    return out

def launch(p):
    args = ["--autoplay-policy=no-user-gesture-required", "--hide-scrollbars",
            "--force-device-scale-factor=1", "--disable-background-timer-throttling"]
    for ch in ("msedge", "chrome", None):
        try:
            return p.chromium.launch(channel=ch, headless=True, args=args) if ch else p.chromium.launch(headless=True, args=args)
        except Exception as ex:
            last = ex
    print("No browser found. Installing Chromium (one time)...")
    subprocess.check_call([sys.executable, "-m", "playwright", "install", "chromium"])
    return p.chromium.launch(headless=True, args=args)

def main():
    src = get_input()
    if not src.exists():
        print("File not found:", src); return
    out_path = src.with_name("250_SOULS.mp4") if src.name == "index.html" else src.with_suffix(".mp4")
    html = src.read_text(encoding="utf8", errors="ignore")
    m = re.search(r'MUSIC="([A-Za-z0-9+/=]+)"', html)
    if not m:
        print("No music found inside this HTML (is it index.html built by build.py?)"); return
    tmp = Path(tempfile.mkdtemp())
    audio_file = tmp / "music.bin"
    audio_file.write_bytes(base64.b64decode(m.group(1)))
    del html

    print("Analyzing music...")
    x, sr = decode_audio(audio_file)

    with sync_playwright() as p:
        browser = launch(p)
        ctx = browser.new_context(viewport={"width": W, "height": H}, device_scale_factor=1)
        ctx.add_init_script(SHIM)
        page = ctx.new_page()
        page.goto(src.resolve().as_uri(), wait_until="load")
        page.add_style_tag(content="#ui,#ctl,#pg{display:none!important}")
        try:
            page.evaluate(FONTS_JS)
        except Exception:
            print("(fonts could not be loaded - internet needed for Vazirmatn; continuing)")
        total = float(page.evaluate("TOT"))
        n = int(total * FPS)
        print(f"Duration {total:.1f}s -> {n} frames. Preparing...")
        spec = spectra(x, sr, FPS, n)

        page.evaluate("play()")
        cdp = ctx.new_cdp_session(page)

        cmd = [FF, "-y", "-v", "error", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "mjpeg", "-i", "-",
               "-i", str(audio_file), "-map", "0:v", "-map", "1:a",
               "-c:v", "libx264", "-preset", "medium", "-crf", str(CRF), "-pix_fmt", "yuv420p", "-r", str(FPS),
               "-c:a", "aac", "-b:a", "192k", "-t", f"{n / FPS:.3f}", "-movflags", "+faststart", str(out_path)]
        ff = subprocess.Popen(cmd, stdin=subprocess.PIPE)
        t0 = time.time()
        try:
            for k in range(n):
                dt = 150.0 if k == 0 else 1000.0 / FPS       # app starts its clock 150 ms after play()
                page.evaluate("([fd, dt]) => window.__tick(fd, dt)", [spec[k].tolist(), dt])
                shot = cdp.send("Page.captureScreenshot", {"format": "jpeg", "quality": 92, "optimizeForSpeed": True})
                ff.stdin.write(base64.b64decode(shot["data"]))
                if k % 30 == 0 or k == n - 1:
                    el = time.time() - t0
                    sp = (k + 1) / max(el, 1e-6)
                    eta = (n - k - 1) / max(sp, 1e-6)
                    print(f"\r{(k + 1) * 100 // n:3d}%  frame {k + 1}/{n}  {sp:4.1f} fps  ETA {int(eta // 60)}m{int(eta % 60):02d}s   ", end="", flush=True)
        except (KeyboardInterrupt, BrokenPipeError):
            print("\nStopped.")
        finally:
            try: ff.stdin.close()
            except Exception: pass
            ff.wait()
            browser.close()
    shutil.rmtree(tmp, ignore_errors=True)
    print(f"\nDone: {out_path}")
    try:
        if os.name == "nt":
            os.startfile(out_path.parent)
    except Exception:
        pass

if __name__ == "__main__":
    try:
        main()
    except Exception as ex:
        import traceback; traceback.print_exc()
        print("\nError:", ex)
    input("\nPress Enter to close...")
