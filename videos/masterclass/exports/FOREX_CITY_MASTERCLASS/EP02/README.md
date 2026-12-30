# Forex City Masterclass — EP02

| File | |
|---|---|
| `EP02.mp4` | Final video, 1080×1920, 30 fps, H.264 + AAC, 40.5 s |
| `EP02_voiceover_badini.mp3` | Male Badini Kurdish narration + follow call (ElevenLabs eleven_v4) |
| `EP02_badini.srt` | Word-timed captions (no Audio Tags) |
| `EP02_cover.jpg` | Shorts / Reels / TikTok cover |
| `EP02_social_caption_badini.txt` | Social caption |

## Editable source
Remotion project: `videos/masterclass/` — composition `FC02`, cover still `FC02Cover`.

    cd videos/masterclass && npm install
    npx remotion studio src/index.ts      # edit / preview
    npx remotion render src/index.ts FC02 out/fc02.mp4

Scenes: `src/specs.ts (fc02) + src/engine/` · narration timing: `data/fc02.json` · music & SFX synth: `data/synth.py`.
