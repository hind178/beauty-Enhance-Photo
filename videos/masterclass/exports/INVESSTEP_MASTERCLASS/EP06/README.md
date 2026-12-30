# Invesstep Masterclass — EP06

| File | |
|---|---|
| `EP06.mp4` | Final video, 1080×1920, 30 fps, H.264 + AAC, 41.3 s |
| `EP06_voiceover_arabic.mp3` | Male Arabic narration + follow call (ElevenLabs eleven_v4) |
| `EP06_arabic.srt` | Word-timed captions (no Audio Tags) |
| `EP06_cover.jpg` | Shorts / Reels / TikTok cover |
| `EP06_social_caption_arabic.txt` | Social caption |

## Editable source
Remotion project: `videos/masterclass/` — composition `IV06`, cover still `IV06Cover`.

    cd videos/masterclass && npm install
    npx remotion studio src/index.ts      # edit / preview
    npx remotion render src/index.ts IV06 out/iv06.mp4

Scenes: `src/specs.ts (iv06) + src/engine/` · narration timing: `data/iv06.json` · music & SFX synth: `data/synth.py`.
