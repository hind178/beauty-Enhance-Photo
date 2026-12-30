# Invesstep Masterclass — EP04

| File | |
|---|---|
| `EP04.mp4` | Final video, 1080×1920, 30 fps, H.264 + AAC, 43.2 s |
| `EP04_voiceover_arabic.mp3` | Male Arabic narration + follow call (ElevenLabs eleven_v4) |
| `EP04_arabic.srt` | Word-timed captions (no Audio Tags) |
| `EP04_cover.jpg` | Shorts / Reels / TikTok cover |
| `EP04_social_caption_arabic.txt` | Social caption |

## Editable source
Remotion project: `videos/masterclass/` — composition `IV04`, cover still `IV04Cover`.

    cd videos/masterclass && npm install
    npx remotion studio src/index.ts      # edit / preview
    npx remotion render src/index.ts IV04 out/iv04.mp4

Scenes: `src/specs.ts (iv04) + src/engine/` · narration timing: `data/iv04.json` · music & SFX synth: `data/synth.py`.
