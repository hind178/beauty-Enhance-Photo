# Invesstep Masterclass — EP08

| File | |
|---|---|
| `EP08.mp4` | Final video, 1080×1920, 30 fps, H.264 + AAC, 48.5 s |
| `EP08_voiceover_arabic.mp3` | Male Arabic narration + follow call (ElevenLabs eleven_v4) |
| `EP08_arabic.srt` | Word-timed captions (no Audio Tags) |
| `EP08_cover.jpg` | Shorts / Reels / TikTok cover |
| `EP08_social_caption_arabic.txt` | Social caption |

## Editable source
Remotion project: `videos/masterclass/` — composition `IV08`, cover still `IV08Cover`.

    cd videos/masterclass && npm install
    npx remotion studio src/index.ts      # edit / preview
    npx remotion render src/index.ts IV08 out/iv08.mp4

Scenes: `src/specs.ts (iv08) + src/engine/` · narration timing: `data/iv08.json` · music & SFX synth: `data/synth.py`.
