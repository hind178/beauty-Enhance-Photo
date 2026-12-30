#!/bin/bash
# Render one episode: 2 video halves in parallel (concurrency 1 each), audio as wav, then mux at 48 kHz.
# usage: bash data/render.sh fc02     (run from videos/masterclass)
set -e
e=$1; C=${e^^}
B=--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
N=$(npx remotion compositions src/index.ts $B 2>/dev/null | awk -v c=$C '$1==c{print $4}')
H=$((N/2))
npx remotion render src/index.ts $C out/${e}_a.mp4 $B --concurrency=1 --frames=0-$((H-1)) --muted --log=error > out/${e}_a.log 2>&1 &
npx remotion render src/index.ts $C out/${e}_b.mp4 $B --concurrency=1 --frames=$H-$((N-1)) --muted --log=error > out/${e}_b.log 2>&1 &
npx remotion render src/index.ts $C out/${e}_audio.wav $B --codec=wav --log=error > out/${e}_aud.log 2>&1
wait
printf "file '%s_a.mp4'\nfile '%s_b.mp4'\n" $e $e > out/$e.txt
ffmpeg -v error -y -f concat -safe 0 -i out/$e.txt -c copy out/${e}_v.mp4
ffmpeg -v error -y -i out/${e}_v.mp4 -i out/${e}_audio.wav -map 0:v -map 1:a -c:v copy -af "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000" -c:a aac -b:a 192k -ar 48000 -movflags +faststart out/${e}_final.mp4
npx remotion still src/index.ts ${C}Cover out/${e}_cover.png $B --log=error
echo "$e done $N frames"
