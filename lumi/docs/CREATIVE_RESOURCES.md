# Creative resources and implementation guidance

## apple-motion

Repository: https://github.com/IskakovDamir/apple-motion

What it is: Claude Code skill for producing short Remotion videos with kinetic typography and carefully measured motion timing, inspired by Apple's recap videos. It includes a skill directory, Remotion component library, references, audio tools and a render self-check. It is not a slide authoring tool.

Use in Lumi: build a small number of short motion inserts that can be embedded within PowerPoint slides. Adapt timing/components to the Lumi world: draw-on paths, imperfect marker wipes, sketchbook transitions, character gestures and connected workflow diagrams. Avoid copying Apple's trademarks, exact brand style or imagery.

Install (if not already available):

```bash
git clone https://github.com/IskakovDamir/apple-motion
mkdir -p ~/.claude/skills
cp -R apple-motion/skill/apple-motion ~/.claude/skills/
```

The repository's full forensic extraction pipeline has additional macOS/Linux, Python, ffmpeg and model dependencies. Do not run that pipeline merely to create a few pitch inserts. Read the installed `SKILL.md` and use the skill's intended Remotion workflow.

## claude-drawing-skill

Repository: https://github.com/cloveric/claude-drawing-skill

What it is: Claude Code skill plus a Python painting library. The current README describes 83 code-drawn styles, with NumPy and Pillow on CPU, and a render/inspect/refine loop. The style catalogue includes sketchbook doodle, ballpoint doodle, coloured pencil, children's crayon, hand-drawn cartoon, picture-book, risograph, paper collage and other treatments.

Use in Lumi: create supporting visual assets, poster illustrations, doodles, hand-drawn diagrams, sticker elements, paper textures and asset stages. Start by comparing a small number of compatible treatments. Keep one dominant style and one supporting style at most.

Do not use it to replace or redesign the friend-supplied Lumi character. Treat that artwork as canonical; extend its world around it.

Install (if not already available):

```bash
git clone https://github.com/cloveric/claude-drawing-skill.git ~/.claude/skills/claude-drawing
pip install -r ~/.claude/skills/claude-drawing/requirements.txt
```

## PowerPoint + Remotion media

The intended deliverable is an editable 16:9 PPTX with embedded local MP4 clips, plus a PDF fallback where video becomes a poster frame. PptxGenJS documents `slide.addMedia({ type: "video", path: "..." })`. For best PowerPoint compatibility, Microsoft recommends MP4 with H.264 video and AAC audio. Embedding increases PPTX file size, so keep clips short and test actual playback in the venue's presentation software.

References:
- PptxGenJS media API: https://gitbrent.github.io/PptxGenJS/docs/api-media
- Microsoft PowerPoint video guidance: https://support.microsoft.com/en-us/powerpoint/insert-and-play-a-video-file-from-your-computer
- Remotion Player: https://www.remotion.dev/docs/player
