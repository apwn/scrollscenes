#!/usr/bin/env bash
# compress-media.sh - make web-ready loops, posters, stills and audio for an immersive page.
# Needs: python3, ffmpeg + ffprobe (with libx264 and libwebp). Optional: libvpx-vp9 for --webm.
#
# Usage:
#   compress-media.sh video IN.mp4 OUT_BASE [--desktop-width 1920] [--mobile-width 960]
#                     [--crf 34] [--mobile-crf 35] [--loop-fade 0.6] [--webm] [--keep-audio]
#   compress-media.sh poster IN.(mp4|png|jpg) OUT_BASE [--time 0.5] [--desktop-width 1920] [--mobile-width 800] [--quality 60]
#   compress-media.sh image IN.(png|jpg) OUT_BASE [--widths 720,1200] [--quality 78]
#   compress-media.sh audio IN.(mp3|wav) OUT_BASE [--kbps 64]
#
# video : writes OUT_BASE-d.mp4 and OUT_BASE-m.mp4 (H.264, no audio unless --keep-audio,
#         +faststart, 24 fps). --loop-fade crossfades the tail into the head so the loop
#         point is invisible (0 disables). --webm also writes VP9 .webm files.
# poster: writes OUT_BASE-d.webp and OUT_BASE-m.webp from a frame (video) or a still.
# image : writes OUT_BASE-<width>.webp for each width (alpha is kept).
# audio : writes OUT_BASE.mp3 and OUT_BASE.ogg (Opus). Ambient loops only; never autoplay.
set -euo pipefail

case "${1:-}" in -h|--help) sed -n '2,/^set /{/^#/s/^# \{0,1\}//p;}' "$0"; exit 0;; esac

die() { echo "compress-media.sh: $*" >&2; exit 1; }
command -v ffmpeg >/dev/null || die "ffmpeg not found"
command -v ffprobe >/dev/null || die "ffprobe not found"

MODE=${1:-}; IN=${2:-}; OUT=${3:-}
[ -n "$MODE" ] && [ -n "$IN" ] && [ -n "$OUT" ] || die "usage: compress-media.sh video|poster|image|audio IN OUT_BASE [options]"
[ -f "$IN" ] || die "input not found: $IN"
shift 3

DW=1920; MW=960; CRF=34; MCRF=35; FADE=0.6; WEBM=0; KEEP_AUDIO=0; TIME=0.5; Q=60; WIDTHS=720,1200; KBPS=64
while [ $# -gt 0 ]; do
  case "$1" in
    --desktop-width) DW=$2; shift 2;;
    --mobile-width) MW=$2; shift 2;;
    --crf) CRF=$2; shift 2;;
    --mobile-crf) MCRF=$2; shift 2;;
    --loop-fade) FADE=$2; shift 2;;
    --webm) WEBM=1; shift;;
    --keep-audio) KEEP_AUDIO=1; shift;;
    --time) TIME=$2; shift 2;;
    --quality) Q=$2; shift 2;;
    --widths) WIDTHS=$2; shift 2;;
    --kbps) KBPS=$2; shift 2;;
    *) die "unknown option $1";;
  esac
done
mkdir -p "$(dirname "$OUT")"

size_kb() { echo "  $(basename "$1")  $(( $(wc -c < "$1") / 1024 )) KB"; }

case "$MODE" in
  video)
    DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
    USE_FADE=$(python3 -c 'import sys; f, d = map(float, sys.argv[1:]); print(f if f > 0 and d > 3*f else 0)' "$FADE" "$DUR")
    if [ "$USE_FADE" != "0" ]; then
      OFF=$(python3 -c 'import sys; d, f = map(float, sys.argv[1:]); print(round(d - 2*f, 3))' "$DUR" "$USE_FADE")
      FC_PRE="[0:v]split[a][b];[a]trim=start=$USE_FADE,setpts=PTS-STARTPTS,fps=24[body];[b]trim=end=$USE_FADE,setpts=PTS-STARTPTS,fps=24[head];[body][head]xfade=transition=fade:duration=$USE_FADE:offset=$OFF,"
    else
      FC_PRE="[0:v]fps=24,"
    fi
    AUDIO_ARGS="-an"; [ "$KEEP_AUDIO" = 1 ] && AUDIO_ARGS="-c:a aac -b:a 96k"
    for v in d m; do
      if [ $v = d ]; then W=$DW; C=$CRF; else W=$MW; C=$MCRF; fi
      ffmpeg -v error -y -i "$IN" -filter_complex "${FC_PRE}scale='min($W,iw)':-2:flags=lanczos,format=yuv420p[v]" \
        -map "[v]" $([ "$KEEP_AUDIO" = 1 ] && echo "-map 0:a?") $AUDIO_ARGS \
        -c:v libx264 -preset slow -crf "$C" -profile:v high -movflags +faststart -g 72 "$OUT-$v.mp4"
      size_kb "$OUT-$v.mp4"
      if [ $WEBM = 1 ]; then
        ffmpeg -v error -y -i "$IN" -filter_complex "${FC_PRE}scale='min($W,iw)':-2:flags=lanczos,format=yuv420p[v]" \
          -map "[v]" -an -c:v libvpx-vp9 -b:v 0 -crf $((C + 8)) -row-mt 1 -deadline good -cpu-used 2 "$OUT-$v.webm"
        size_kb "$OUT-$v.webm"
      fi
    done
    ;;
  poster)
    IS_VIDEO=$(ffprobe -v error -select_streams v:0 -show_entries stream=codec_type -of csv=p=0 "$IN" || true)
    SEEK=(); case "$IN" in *.mp4|*.mov|*.webm|*.mkv|*.m4v) SEEK=(-ss "$TIME");; esac
    ffmpeg -v error -y ${SEEK[@]+"${SEEK[@]}"} -i "$IN" -frames:v 1 -vf "scale='min($DW,iw)':-2:flags=lanczos" -c:v libwebp -quality "$Q" "$OUT-d.webp"
    ffmpeg -v error -y ${SEEK[@]+"${SEEK[@]}"} -i "$IN" -frames:v 1 -vf "scale='min($MW,iw)':-2:flags=lanczos" -c:v libwebp -quality "$Q" "$OUT-m.webp"
    size_kb "$OUT-d.webp"; size_kb "$OUT-m.webp"
    ;;
  image)
    IFS=, read -ra WS <<< "$WIDTHS"
    for W in "${WS[@]}"; do
      ffmpeg -v error -y -i "$IN" -vf "scale='min($W,iw)':-2:flags=lanczos" -c:v libwebp -quality "$Q" "$OUT-$W.webp"
      size_kb "$OUT-$W.webp"
    done
    ;;
  audio)
    ffmpeg -v error -y -i "$IN" -vn -c:a libmp3lame -b:a "${KBPS}k" "$OUT.mp3"
    ffmpeg -v error -y -i "$IN" -vn -c:a libopus -b:a "${KBPS}k" "$OUT.ogg"
    size_kb "$OUT.mp3"; size_kb "$OUT.ogg"
    ;;
  *) die "unknown mode $MODE (video|poster|image|audio)";;
esac
