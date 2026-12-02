<div align="center">

<img src="assets/icon-192.png" width="120" alt="250 SOULS">

# 250 SOULS

**What do they think about?**

A vertical (9:16) kinetic-typography film made of the Telegram bios of 250 people, with music, an equalizer and beat-synced motion.

[**▶ Live demo**](https://YOUR-USERNAME.github.io/250-souls/) · [فارسی](README.md) · [t.me/favme](https://t.me/favme)

</div>

## What is it?

A previous video showed the faces behind Telegram profile photos. This one shows what people chose to write about themselves: a line, a poem, a prayer, a joke, or just an emoji. Everything is a single self-contained `index.html` (text + music embedded). No server, no framework, no dependencies. It runs from GitHub Pages, from a local file, or offline.

## Features

- 30-second cinematic intro synced to the beat: a wireframe globe, words orbiting like planets, the "no face, no photo" slam and a 3D title counter.
- Persian RTL centered text, Latin LTR in italic serif, six entrance animations.
- 9 chapters with title cards and a segmented progress bar; every chapter has its own palette.
- Minimal equalizer and bass-kick pulse computed live from the music (Web Audio).
- On-screen timer and channel ID; pause, volume, mute, restart and fullscreen controls.
- Frame-by-frame MP4 export with a Python script (full quality, with audio).

## Run

Open `index.html` in Chrome, Edge or Firefox and press play (browsers only start audio after a click). Fullscreen for the best result.

| Key | Action |
|---|---|
| `Space` | Pause / resume (clicking the stage works too) |
| `M` | Mute |
| `F` | Fullscreen |
| `↑` `↓` | Volume |

## Deploy to GitHub Pages

1. Create a repo (suggested name: `250-souls`) and upload everything.
2. **Settings → Pages → Build and deployment → Deploy from a branch** → `main` / `(root)` → Save.
3. Your site appears at `https://USERNAME.github.io/250-souls/`.
4. For a proper link-preview card, run once and commit the result:

```bash
python tools/set_site_url.py USERNAME 250-souls
```

5. Optional: upload `assets/social-preview.png` under **Settings → General → Social preview**.

## Project layout

```
index.html              final single-file build (this is what gets published)
build.py                builds index.html from the sources
src/head.html           page shell + CSS
src/engine.js           animation engine (intro, texts, equalizer, controls)
data/events.json        texts + timing
assets/music.mp3        soundtrack
tools/export_video.py   MP4 exporter
tools/set_site_url.py   sets the site URL for link previews
```

## Editing the content

Every entry in `data/events.json` is `[start, duration, kind, text, chapter, variant]` (seconds). Kinds: `t` single text (variants `rise zoom fade drift glow words tilt`), `g` group of short lines (text is an array), `e` emoji burst, `.` big dot, `ch` chapter start. The music is 96 BPM, so keep start times on multiples of `0.3125`. Then run `python build.py`.

## Export an MP4

```bash
python tools/export_video.py
```

It installs what it needs (`numpy`, `playwright`, `imageio-ffmpeg`), renders 1080×1920 @ 30 fps with the soundtrack, and takes roughly 15 to 40 minutes. An internet connection is needed for the Vazirmatn font.

## About the content

The texts were written by people in their public profiles; no names are included, but a public repo keeps them in git history forever, so review `data/events.json` first. The soundtrack belongs to its rights holder, so make sure you may publish it. The MIT license covers the code only.

## Built with

Vanilla HTML/CSS/JS · Canvas · Web Audio API · [Vazirmatn](https://github.com/rastikerdar/vazirmatn) and Cormorant Garamond fonts.
