#!/bin/bash
# 从 yyybabc.com 爬取 48 个音标页面的视频 + 音频 URL 映射
# 输出 JSON 到 stdout
# 用法: bash scrape-video-urls.sh > video-map.json

BASE_URL="https://www.yyybabc.com"
DELAY=4  # 请求间隔秒数，避免被封

echo "{"
first=true

for i in $(seq 1 48); do
  url="${BASE_URL}/p/d${i}.html"

  # 获取页面 HTML
  html=$(curl -s --connect-timeout 15 --max-time 20 "$url" 2>/dev/null)
  if [ -z "$html" ]; then
    echo "# WARNING: d${i}.html returned empty" >&2
    sleep "$DELAY"
    continue
  fi

  # 从 <title> 提取音标符号: <title>英语音标/iː/发音-英语音标48个发音</title>
  title=$(echo "$html" | sed -n 's/.*<title>\(.*\)<\/title>.*/\1/p' | head -1)
  symbol=$(echo "$title" | perl -ne 'print $1 if /英语音标(.+?)发音/' | head -1)

  if [ -z "$symbol" ]; then
    echo "# WARNING: d${i}.html — cannot extract phoneme symbol from title: $title" >&2
    sleep "$DELAY"
    continue
  fi

  # 从 HTML 提取视频 src
  video_src=$(echo "$html" | perl -ne 'print $1 if /src="(\.\.\/assets\/(?:vowel_video|consonant_video|video)\/[^"]+\.(?:mp4|webm))"/' | head -1)

  # 从 <audio> 标签提取音标发音 src
  audio_src=$(echo "$html" | perl -ne 'print $1 if /<audio[^>]+src="(\.\.\/assets\/(?:vowel|consonant)\/[^"]+\.(?:aac|mp3))"/' | head -1)

  # 从 <audio> 标签提取单词发音 src
  word_audios=$(echo "$html" | perl -ne 'print "$1\n" while /<audio[^>]+src="(\.\.\/assets\/words\/[^"]+\.(?:aac|mp3))"/g')

  # JSON 转义
  symbol_escaped=$(printf '%s' "$symbol" | sed 's/"/\\"/g')

  if [ "$first" = true ]; then
    first=false
  else
    echo ","
  fi

  printf '  "%s": {\n' "$symbol_escaped"
  printf '    "video": "%s"' "${video_src:-}"

  if [ -n "${audio_src:-}" ]; then
    printf ',\n    "audio": "%s"' "$audio_src"
  else
    printf ',\n    "audio": null'
  fi

  # Word audios
  if [ -n "$word_audios" ]; then
    printf ',\n    "words": {'
    word_first=true
    while IFS= read -r wav; do
      [ -z "$wav" ] && continue
      word_name=$(basename "$wav" | sed 's/\.[^.]*$//')
      wav_escaped=$(printf '%s' "$wav" | sed 's/"/\\"/g')
      word_name_escaped=$(printf '%s' "$word_name" | sed 's/"/\\"/g')
      if [ "$word_first" = true ]; then
        word_first=false
      else
        printf ', '
      fi
      printf '"%s": "%s"' "$word_name_escaped" "$wav_escaped"
    done <<< "$word_audios"
    printf '}'
  else
    printf ',\n    "words": {}'
  fi

  printf '\n  }'

  echo "# d${i}: ${symbol} → v=$(basename "${video_src:-N/A}") a=$(basename "${audio_src:-N/A}")" >&2
  sleep "$DELAY"
done

echo ""
echo "}"
