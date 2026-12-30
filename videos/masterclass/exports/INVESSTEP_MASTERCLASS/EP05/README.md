# Invesstep Masterclass — EP05

| File | |
|---|---|
| `EP05.mp4` | Final video, 1080×1920, 30 fps, H.264 + AAC, 41.1 s |
| `EP05_voiceover_arabic.mp3` | Male Arabic narration + follow call (ElevenLabs eleven_v4) |
| `EP05_arabic.srt` | Word-timed captions (no Audio Tags) |
| `EP05_cover.jpg` | Shorts / Reels / TikTok cover |
| `EP05_social_caption_arabic.txt` | Social caption |

## Editable source
Remotion project: `videos/masterclass/` — composition `IV05`, cover still `IV05Cover`.

    cd videos/masterclass && npm install
    npx remotion studio src/index.ts      # edit / preview
    npx remotion render src/index.ts IV05 out/iv05.mp4

Scenes: `src/specs.ts (iv05) + src/engine/` · narration timing: `data/iv05.json` · music & SFX synth: `data/synth.py`.
