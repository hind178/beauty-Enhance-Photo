# Invesstep Masterclass — EP10

| File | |
|---|---|
| `EP10.mp4` | Final video, 1080×1920, 30 fps, H.264 + AAC, 44.4 s |
| `EP10_voiceover_arabic.mp3` | Male Arabic narration + follow call (ElevenLabs eleven_v4) |
| `EP10_arabic.srt` | Word-timed captions (no Audio Tags) |
| `EP10_cover.jpg` | Shorts / Reels / TikTok cover |
| `EP10_social_caption_arabic.txt` | Social caption |

## Editable source
Remotion project: `videos/masterclass/` — composition `IV10`, cover still `IV10Cover`.

    cd videos/masterclass && npm install
    npx remotion studio src/index.ts      # edit / preview
    npx remotion render src/index.ts IV10 out/iv10.mp4

Scenes: `src/specs.ts (iv10) + src/engine/` · narration timing: `data/iv10.json` · music & SFX synth: `data/synth.py`.
