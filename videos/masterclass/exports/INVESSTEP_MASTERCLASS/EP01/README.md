# Invesstep Masterclass — EP01

| File | |
|---|---|
| `EP01.mp4` | Final video, 1080×1920, 30 fps, H.264 + AAC, 41.9 s |
| `EP01_voiceover_arabic.mp3` | Male Arabic narration + follow call (ElevenLabs eleven_v4) |
| `EP01_arabic.srt` | Word-timed captions (no Audio Tags) |
| `EP01_cover.jpg` | Shorts / Reels / TikTok cover |
| `EP01_social_caption_arabic.txt` | Social caption |

## Editable source
Remotion project: `videos/masterclass/` — composition `IV01`, cover still `IV01Cover`.

    cd videos/masterclass && npm install
    npx remotion studio src/index.ts      # edit / preview
    npx remotion render src/index.ts IV01 out/iv01.mp4

Scenes: `src/iv/IV01.tsx` · narration timing: `data/iv01.json` · music & SFX synth: `data/synth.py`.
