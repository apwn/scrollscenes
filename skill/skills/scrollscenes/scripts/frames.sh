#!/usr/bin/env bash
# frames.sh - turn a clip into a frame sequence for a scroll scrub, after a trial that estimates its weight. (Step 7)
# Needs: ffmpeg with libwebp (libsvtav1 or libaom for avif). FFMPEG_PATH is used if set.
#
#   frames.sh trial  IN.mp4         --width 1280 --count 72    5 frames only: average, largest, estimate for all
#   frames.sh encode IN.mp4 OUTDIR  --width 1280 --count 72    writes OUTDIR/000.webp, 001.webp ...
#
# Options: --quality N (webp 0-100, default 62)   --format webp|avif (default webp)   --max-kb N (stop above this total;
#          encode runs the trial first and refuses if the estimate is higher. Default 3072)
# How to use it, and the budgets: references/frame-sequence-scrub.md
# Exit code 0 = done, 1 = over --max-kb, 2 = error.
set -euo pipefail
die() { echo "ERROR: $*" >&2; exit 2; }
case "${1:-}" in -h|--help|"") sed -n '2,/^set /p' "$0" | sed '$d; s/^# \{0,1\}//'; exit 0;; esac
MODE="$1"; IN="${2:-}"; shift; shift || true
OUT=""; [ "$MODE" = encode ] && { OUT="${1:-}"; [ -n "$OUT" ] && [ "${OUT#--}" = "$OUT" ] || die "encode needs an output folder"; shift; }
W=1280; N=72; Q=62; F=webp; MAX=3072
while [ $# -gt 0 ]; do
  [ $# -ge 2 ] || die "$1 needs a value"
  case "$1" in --width) W="$2";; --count) N="$2";; --quality) Q="$2";; --format) F="$2";; --max-kb) MAX="$2";; *) die "unknown option $1";; esac; shift 2
done
for v in "$W" "$N" "$Q" "$MAX"; do case "$v" in ''|*[!0-9]*) die "not a number: $v";; esac; done
FF="${FFMPEG_PATH:-ffmpeg}"
command -v "$FF" >/dev/null || die "ffmpeg not found"
[ -f "$IN" ] || die "not found: $IN"
[ "$MODE" = trial ] || [ "$MODE" = encode ] || die "first argument must be trial or encode"
[ "$N" -ge 5 ] || die "--count must be 5 or more"
case "$F" in
  webp) ENC=(-c:v libwebp -quality "$Q" -compression_level 6);;
  avif) if "$FF" -hide_banner -encoders 2>/dev/null | grep -q libsvtav1; then ENC=(-c:v libsvtav1 -crf $((63 - Q / 2)) -preset 6 -pix_fmt yuv420p); else ENC=(-c:v libaom-av1 -crf $((63 - Q / 2)) -cpu-used 6 -still-picture 1 -pix_fmt yuv420p); fi;;
  *) die "--format is webp or avif";;
esac
# Counted by decoding: a trimmed clip can hold packets that are never shown.
TOTAL=$("$FF" -nostdin -v error -i "$IN" -map 0:v:0 -fps_mode passthrough -f framecrc - 2>/dev/null | grep -vc '^#' || true)
[ "${TOTAL:-0}" -ge 5 ] || die "no usable video in $IN"
[ "$TOTAL" -ge "$N" ] || die "the clip has $TOTAL frames, fewer than --count $N"
SRC_W=$( ("$FF" -nostdin -hide_banner -i "$IN" 2>&1 || true) | grep -m1 "Video:" | grep -oE "[0-9]{2,5}x[0-9]{2,5}" | tail -1 | cut -dx -f1)
[ "${SRC_W:-99999}" -ge "$W" ] || echo "NOTE: the clip is ${SRC_W}px wide. It is not scaled up to $W"
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
# The source frame for step i of n, first and last frame included.
pick() { local n=$1 e="" i; for ((i = 0; i < n; i++)); do e+="${e:++}eq(n\\,$((i * (TOTAL - 1) / (n - 1))))"; done; echo "$e"; }
run() { "$FF" -nostdin -v error -y -i "$IN" -vf "select='$(pick "$1")',scale='min($W,iw)':-2:flags=lanczos" -fps_mode passthrough -start_number 0 "${ENC[@]}" -f image2 "$2/%03d.$F"; }
made() { local n; n=$(ls "$2" | grep -c "\.$F$" || true); [ "$n" = "$1" ] || die "expected $1 frames, got $n in $2"; }
size() { cat "$1"/*."$F" | wc -c; }
mkdir "$TMP/trial"
if [ "$F" = avif ]; then # ffmpeg writes one AVIF per call: pull the frames out once, then encode them two at a time
  run() {
    local p; rm -rf "$TMP/png"; mkdir "$TMP/png"
    "$FF" -nostdin -v error -y -i "$IN" -vf "select='$(pick "$1")',scale='min($W,iw)':-2:flags=lanczos" -fps_mode passthrough -start_number 0 "$TMP/png/%03d.png"
    for p in "$TMP/png"/*.png; do echo "$p"; done | xargs -P 2 -I{} sh -c 'out=$1; f=$2; shift 2; "$@" "$out/$(basename "$f" .png).avif"' _ "$2" {} "$FF" -nostdin -v error -y -i {} -frames:v 1 "${ENC[@]}"
  }
fi
run 5 "$TMP/trial"; made 5 "$TMP/trial"
SUM=$(size "$TMP/trial"); BIG=$(wc -c "$TMP/trial"/*."$F" | grep -v total | sort -n | tail -1 | awk '{print $1}')
EST=$((SUM * N / 5 / 1024))
echo "Trial: 5 of $N frames, ${W}px $F, quality $Q: average $((SUM / 5 / 1024)) KB, largest $((BIG / 1024)) KB. Estimate for $N: $EST KB"
if [ "$EST" -gt "$MAX" ]; then echo "Over --max-kb $MAX. Use fewer frames, a smaller width or a lower quality"; exit 1; fi
[ "$MODE" = trial ] && exit 0
mkdir -p "$OUT"
if ls "$OUT" | grep -qE '^[0-9]{3}\.(webp|avif)$'; then die "$OUT already holds frames. Move them away first, or old ones stay in between"; fi
run "$N" "$OUT"; made "$N" "$OUT"
echo "Wrote $N frames to $OUT, $(($(size "$OUT") / 1024)) KB"
