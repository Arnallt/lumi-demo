# Lumi

The little light that gets you off your phone. Built at the Lumi Marketing Hackathon, 28 Nov 2026.

**The idea:** hand-drawn Lumi stickers (NFC + QR) in the places students already study. Tap one and, in 60 seconds, Lumi turns what you meant to do into a calendar block and a focus session, then hands you to [get-lumi.com](https://get-lumi.com/?utm_source=luma) and [@lumidevice](https://instagram.com/lumidevice).

- **Try the app:** https://arnallt.github.io/lumi-demo/?loc=library
- **Pitch deck:** https://arnallt.github.io/lumi-demo/deck/ (press `f` for fullscreen, arrows to move)
- **Speaker script:** [lumi/SPEAKER_SCRIPT.md](lumi/SPEAKER_SCRIPT.md)

The web app can't lock other apps; the physical Lumi does that. The app says so on screen.

## What's where

| Folder | What |
|---|---|
| `docs/` | The phone web app (`index.html`) and the deck (`deck/`). GitHub Pages serves this folder. |
| `src/`, `public/` | Remotion source for the deck's motion clips. |
| `lumi/` | Brief, planning docs, speaker script and the original drawings (`lumi/assets/source/`). |

Each sticker gets its own link, e.g. `?loc=library`, so Lumi greets people by place and we can compare spots.

## Edit the clips

```console
npm i
npm run dev                                                      # preview in Remotion Studio
npx remotion render Lock docs/deck/media/lock.mp4 --codec h264   # clips: Hello, Words, Connect, Lock, Done
```

Character and element artwork is hand-drawn by the team; please don't redraw it.
