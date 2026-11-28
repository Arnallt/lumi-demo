# Lumi project starter — connected product + pitch kit

This kit is designed to live in `Desktop/lumi` (or your chosen project folder). It asks Claude Opus 5.5 to lead product strategy and coordinate a mobile PWA MVP **and** a complete 3-minute pitch package.

## Start Claude Code

```powershell
cd "$HOME\Desktop\lumi"
claude --model claude-opus-5-5
```

Then paste the contents of `MASTER_PROMPT.md` into the session. Check `/status` if you need to confirm the active model. If your installation does not recognise that model ID, use `/model` and select the available Opus 5.5 option.

## Creative tools

- [apple-motion](https://github.com/IskakovDamir/apple-motion): Claude Code skill for making short Remotion motion clips. It is not a slide-deck generator. Use it for a few embedded video moments, adapted to Lumi's own hand-drawn identity.
- [claude-drawing-skill](https://github.com/cloveric/claude-drawing-skill): Claude Code skill/Python painting library for supporting drawn assets. Use it around the friend's original Lumi character; do not replace that artwork.

The master prompt instructs Claude to inspect whether these tools have already been downloaded and not duplicate installations. Add the friend's original character artwork to `assets/source/` when ready.

## Expected deliverables

- Working mobile-first web app/PWA that opens from a campus NFC/QR URL.
- One demonstrable connected workflow and clear disclosure of any simulated app-lock behaviour.
- Editable PowerPoint pitch with embedded Remotion MP4 clips where feasible.
- Static PDF fallback, timed 3-minute script and live demo run-of-show.

## Important

The web app cannot lock other apps. Only claim verified integrations or actual functionality. The product's centre is Connectivity + Companionship + the Screen as a useful gateway, not a generic timer or blocker. The intended business model is not subscription-first.

In full planning mode Claude should interview you before implementation. If the live competition deadline is imminent, use HACKATHON SPRINT MODE and build the working vertical slice plus the deck first.
