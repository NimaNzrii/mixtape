#!/bin/bash
set -eo pipefail
node export.mjs | ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgba -s 1080x1920 -r 60 -i - -i track.wav -c:v libx264 -threads 5 -preset veryfast -crf 16 -pix_fmt yuv420p -c:a aac -b:a 224k -movflags +faststart "${1:-Mixtape.mp4}"
