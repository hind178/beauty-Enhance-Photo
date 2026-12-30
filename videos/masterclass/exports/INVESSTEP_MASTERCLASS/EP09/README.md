# Invesstep Masterclass — EP09

| File | |
|---|---|
| `EP09.mp4` | Final video, 1080×1920, 30 fps, H.264 + AAC, 45.1 s |
| `EP09_voiceover_arabic.mp3` | Male Arabic narration + follow call (ElevenLabs eleven_v4) |
| `EP09_arabic.srt` | Word-timed captions (no Audio Tags) |
| `EP09_cover.jpg` | Shorts / Reels / TikTok cover |
| `EP09_social_caption_arabic.txt` | Social caption |

## Editable source
Remotion project: `videos/masterclass/` — composition `IV09`, cover still `IV09Cover`.

    cd videos/masterclass && npm install
    npx remotion studio src/index.ts      # edit / preview
    npx remotion render src/index.ts IV09 out/iv09.mp4

Scenes: `src/specs.ts (iv09) + src/engine/` · narration timing: `data/iv09.json` · music & SFX synth: `data/synth.py`.
