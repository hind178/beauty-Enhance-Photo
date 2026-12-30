# Invesstep Masterclass — EP07

| File | |
|---|---|
| `EP07.mp4` | Final video, 1080×1920, 30 fps, H.264 + AAC, 39.8 s |
| `EP07_voiceover_arabic.mp3` | Male Arabic narration + follow call (ElevenLabs eleven_v4) |
| `EP07_arabic.srt` | Word-timed captions (no Audio Tags) |
| `EP07_cover.jpg` | Shorts / Reels / TikTok cover |
| `EP07_social_caption_arabic.txt` | Social caption |

## Editable source
Remotion project: `videos/masterclass/` — composition `IV07`, cover still `IV07Cover`.

    cd videos/masterclass && npm install
    npx remotion studio src/index.ts      # edit / preview
    npx remotion render src/index.ts IV07 out/iv07.mp4

Scenes: `src/specs.ts (iv07) + src/engine/` · narration timing: `data/iv07.json` · music & SFX synth: `data/synth.py`.
