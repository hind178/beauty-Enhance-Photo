# Forex City Masterclass — EP01

| File | |
|---|---|
| `EP01.mp4` | Final video, 1080×1920, 30 fps, H.264 + AAC, 41.8 s |
| `EP01_voiceover_badini.mp3` | Male Badini narration (ElevenLabs eleven_v4, Audio Tags as performance directions) |
| `EP01_badini.srt` | Word-timed captions (no Audio Tags) |
| `EP01_cover.jpg` | Shorts / Reels / TikTok cover |
| `EP01_social_caption_badini.txt` | Social caption |

## Editable source
Remotion project: `videos/masterclass/` — composition `FC01`, cover still `FC01Cover`.

    cd videos/masterclass && npm install
    npx remotion studio src/index.ts      # edit / preview
    npx remotion render src/index.ts FC01 out/fc01.mp4

Scenes: `src/fc/FC01.tsx` · narration timing: `data/fc01.json` · music & SFX synth: `data/synth.py`.
