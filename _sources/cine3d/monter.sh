#!/bin/sh
# Assemble les images et le son : sh monter.sh <dossier images> <son.wav> <sortie.mp4> [images/s] [qualité, 18 = très belle, 28 = légère]
FF=$(command -v ffmpeg || ls "$LOCALAPPDATA"/Microsoft/WinGet/Packages/Gyan.FFmpeg*/*/bin/ffmpeg.exe | head -1)
"$FF" -y -loglevel error -framerate "${4:-24}" -pattern_type sequence -i "$1/i%04d.png" -i "$2" \
  -c:v libx264 -preset slow -crf "${5:-21}" -pix_fmt yuv420p -c:a aac -b:a 160k -shortest -movflags +faststart "$3"
