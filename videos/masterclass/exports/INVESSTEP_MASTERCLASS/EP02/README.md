# Invesstep Masterclass — EP02

| File | |
|---|---|
| `EP02.mp4` | Final video, 1080×1920, 30 fps, H.264 + AAC, 38.8 s |
| `EP02_voiceover_arabic.mp3` | Male Arabic narration + follow call (ElevenLabs eleven_v4) |
| `EP02_arabic.srt` | Word-timed captions (no Audio Tags) |
| `EP02_cover.jpg` | Shorts / Reels / TikTok cover |
| `EP02_social_caption_arabic.txt` | Social caption |

## Editable source
Remotion project: `videos/masterclass/` — composition `IV02`, cover still `IV02Cover`.

    cd videos/masterclass && npm install
    npx remotion studio src/index.ts      # edit / preview
    npx remotion render src/index.ts IV02 out/iv02.mp4

Scenes: `src/specs.ts (iv02) + src/engine/` · narration timing: `data/iv02.json` · music & SFX synth: `data/synth.py`.
