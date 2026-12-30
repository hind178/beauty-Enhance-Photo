# Invesstep Masterclass — EP03

| File | |
|---|---|
| `EP03.mp4` | Final video, 1080×1920, 30 fps, H.264 + AAC, 39.2 s |
| `EP03_voiceover_arabic.mp3` | Male Arabic narration + follow call (ElevenLabs eleven_v4) |
| `EP03_arabic.srt` | Word-timed captions (no Audio Tags) |
| `EP03_cover.jpg` | Shorts / Reels / TikTok cover |
| `EP03_social_caption_arabic.txt` | Social caption |

## Editable source
Remotion project: `videos/masterclass/` — composition `IV03`, cover still `IV03Cover`.

    cd videos/masterclass && npm install
    npx remotion studio src/index.ts      # edit / preview
    npx remotion render src/index.ts IV03 out/iv03.mp4

Scenes: `src/specs.ts (iv03) + src/engine/` · narration timing: `data/iv03.json` · music & SFX synth: `data/synth.py`.
