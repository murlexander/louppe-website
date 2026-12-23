#!/bin/zsh
# Builds the 24 photos of the homepage's playable session into media/2026-12-23-try/.
# Sources are public already: five Canada covers in this repository and eleven photos from the
# public Flickr album snapshot in the alex-markin-website repository. Eight frames are altered
# copies (crop, exposure, or blur) of one of those sixteen, so that there is something to decide.
# Needs ffmpeg, cwebp, and exiftool. Usage: scripts/make-try-photos.sh [flickr-photos folder]
set -euo pipefail
root=${0:A:h:h}
flickr=${1:-$root/../alex-markin-website/flickr-photos}
[[ -d $flickr ]] || flickr=~/Documents/code/alex-markin-website/flickr-photos
canada=$root/media/2026-10-22-canada
out=$root/media/2026-12-23-try
work=$(mktemp -d)
trap 'rm -rf $work' EXIT
mkdir -p $out

# number | source | filter applied before scaling ("-" for none) | what the frame is
frames=(
  "01|$canada/streetcar-wires-1600.webp|-|original"
  "02|$canada/streetcar-wires-1600.webp|crop=iw*0.8:ih*0.8:iw*0.2:ih*0.2|copy: tighter crop"
  "03|$canada/streetcar-wires-1600.webp|avgblur=sizeX=9:sizeY=1|copy: sideways blur"
  "04|$flickr/55604470755.jpg|-|original"
  "05|$flickr/55604470755.jpg|avgblur=sizeX=3:sizeY=1|copy: sideways blur"
  "06|$canada/maple-leaves-1600.webp|gblur=sigma=4|copy: out of focus"
  "07|$canada/maple-leaves-1600.webp|-|original"
  "08|$canada/maple-leaves-1600.webp|crop=iw*0.8:ih*0.8:iw*0.2:ih*0.02|copy: tighter crop"
  "09|$canada/morning-glory-1600.webp|-|original"
  "10|$canada/morning-glory-1600.webp|exposure=exposure=1.1|copy: overexposed"
  "11|$flickr/55604062201.jpg|-|original"
  "12|$flickr/55583568793.jpg|-|original"
  "13|$flickr/55583568793.jpg|exposure=exposure=-1.2|copy: underexposed"
  "14|$flickr/55604265159.jpg|-|original"
  "15|$flickr/55604264464.jpg|-|original"
  "16|$flickr/55583867575.jpg|-|original"
  "17|$flickr/55604265154.jpg|-|original"
  "18|$canada/garden-light-1600.webp|exposure=exposure=-1|copy: underexposed"
  "19|$canada/garden-light-1600.webp|-|original"
  "20|$canada/glass-light-1600.webp|-|original"
  "21|$flickr/55604470125.jpg|-|original"
  "22|$flickr/55604190038.jpg|-|original"
  "23|$flickr/55583449601.jpg|-|original"
  "24|$flickr/55220854627.jpg|-|original"
)

print -r -- '[' > $work/manifest.json
for frame in $frames; do
  parts=("${(@s:|:)frame}")
  n=$parts[1]; source=$parts[2]; filter=$parts[3]; kind=$parts[4]
  [[ $filter == - ]] && filter=null
  # Full frame: at most 1280 px wide and 960 px high, never enlarged.
  ffmpeg -loglevel error -y -i $source -vf "$filter,scale='min(1280,iw)':'min(960,ih)':force_original_aspect_ratio=decrease:flags=lanczos" -frames:v 1 $work/$n.png
  cwebp -quiet -q 78 -m 6 -metadata none $work/$n.png -o $out/$n.webp
  size=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=x $work/$n.png)
  width=${size%x*}; height=${size#*x}
  small=false
  if (( width > 960 )); then
    cwebp -quiet -q 72 -m 6 -metadata none -resize 640 0 $work/$n.png -o $out/$n-640.webp
    cwebp -quiet -q 76 -m 6 -metadata none -resize 960 0 $work/$n.png -o $out/$n-960.webp
    small=true
  fi
  # Browser thumbnail: a 168 × 112 centre crop, joined into two sheets below.
  ffmpeg -loglevel error -y -i $work/$n.png -vf "scale=168:112:force_original_aspect_ratio=increase:flags=lanczos,crop=168:112,format=rgb24" -frames:v 1 $work/thumb-$n.png
  [[ $n == 24 ]] && comma='' || comma=','
  print -r -- "  {\"file\": \"$n.webp\", \"width\": $width, \"height\": $height, \"small\": $small, \"source\": \"${source:t}\", \"kind\": \"$kind\"}$comma" >> $work/manifest.json
done
print -r -- ']' >> $work/manifest.json
# The first eight thumbnails are on screen when the page opens; the other sixteen load with the session.
ffmpeg -loglevel error -y -start_number 1 -i $work/thumb-%02d.png -vf tile=8x1 -frames:v 1 $work/thumbs-1.png
ffmpeg -loglevel error -y -start_number 9 -i $work/thumb-%02d.png -vf tile=8x2 -frames:v 1 $work/thumbs-2.png
for sheet in 1 2; do cwebp -quiet -q 62 -m 6 -metadata none $work/thumbs-$sheet.png -o $out/thumbs-$sheet.webp; done
rm -f $out/thumbs.webp
cp $work/manifest.json $out/manifest.json

# No location or camera metadata may reach the public files.
if exiftool -q -q -GPS:all -XMP:all -EXIF:all $out/*.webp | grep -q .; then
  print -u2 "metadata found in $out"; exit 1
fi
du -ch $out/*.webp | tail -1
