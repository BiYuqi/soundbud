#!/usr/bin/env python3
"""
从 yyybabc.com 下载口型视频和音标音频。

用法:
  python3 download-assets.py video-map.json

产出:
  assets/video/mouth/{symbol}.mp4    — 口型视频
  assets/audio/{symbol}.aac          — 音标发音
  assets/audio/words/{word}.aac      — 单词发音
"""

import json
import os
import sys
import time
import urllib.request
from pathlib import Path

BASE_URL = "https://www.yyybabc.com"
# 相对路径 → 绝对 URL
# ../assets/vowel_video/i.mp4 → https://www.yyybabc.com/assets/vowel_video/i.mp4

DELAY = 2  # 下载间隔（秒）
SKIP_WORDS = True  # 跳过单词音频（可选资源）

# 音标符号映射：网站符号 → 标准符号
SYMBOL_MAP = {
    "/∫/": "/ʃ/",
    "/t∫/": "/tʃ/",
}

# 项目根目录（脚本在 server/scripts/ 下）
PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
VIDEO_DIR = PROJECT_ROOT / "assets" / "video" / "mouth"
AUDIO_DIR = PROJECT_ROOT / "assets" / "audio"
WORDS_DIR = PROJECT_ROOT / "assets" / "audio" / "words"

def clean_symbol(symbol: str) -> str:
    """去除音标符号两端的斜杠，用于文件名"""
    s = symbol.strip("/")
    # 映射非标准符号
    return s

def resolve_url(rel_path: str) -> str:
    """将相对路径转为绝对 URL"""
    # ../assets/... → /assets/...
    normalized = rel_path.replace("../", "/")
    return f"{BASE_URL}{normalized}"

def download(url: str, dest: str, label: str) -> bool:
    """下载单个文件，已存在则跳过"""
    if os.path.exists(dest):
        print(f"  ⏭️  SKIP (exists): {label}")
        return True

    os.makedirs(os.path.dirname(dest), exist_ok=True)

    try:
        req = urllib.request.Request(url, headers={
            "User-Agent": "Mozilla/5.0 (compatible; Phonokids/1.0; educational project)"
        })
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = resp.read()
            with open(dest, 'wb') as f:
                f.write(data)
            size_kb = len(data) / 1024
            print(f"  ✅ {label} ({size_kb:.0f} KB)")
            return True
    except Exception as e:
        print(f"  ❌ {label}: {e}")
        return False

def main():
    if len(sys.argv) < 2:
        print(f"用法: python3 {sys.argv[0]} <video-map.json>")
        sys.exit(1)

    map_file = sys.argv[1]

    # 读取 JSON（跳过注释行）
    with open(map_file) as f:
        lines = [l for l in f if not l.strip().startswith("#")]
        data = json.loads("\n".join(lines))

    total = len(data)
    print(f"📦 共 {total} 个音标\n")

    videos_ok = 0
    audios_ok = 0
    words_ok = 0

    for idx, (symbol, info) in enumerate(sorted(data.items()), 1):
        # 映射非标准符号
        mapped_symbol = SYMBOL_MAP.get(symbol, symbol)
        fname = clean_symbol(mapped_symbol)

        print(f"[{idx}/{total}] {symbol} → {mapped_symbol}")

        # 下载视频
        video_rel = info.get("video")
        if video_rel:
            video_url = resolve_url(video_rel)
            video_dest = str(VIDEO_DIR / f"{fname}.mp4")
            if download(video_url, video_dest, f"video: {fname}.mp4"):
                videos_ok += 1
            time.sleep(DELAY)

        # 下载音标音频
        audio_rel = info.get("audio")
        if audio_rel:
            audio_url = resolve_url(audio_rel)
            audio_dest = str(AUDIO_DIR / f"{fname}.aac")
            if download(audio_url, audio_dest, f"audio: {fname}.aac"):
                audios_ok += 1
            time.sleep(DELAY)

        # 下载单词音频（可选）
        if not SKIP_WORDS:
            words = info.get("words", {})
            for word_name, word_rel in words.items():
                if word_rel:
                    word_url = resolve_url(word_rel)
                    word_dest = str(WORDS_DIR / f"{word_name}.aac")
                    if download(word_url, word_dest, f"word: {word_name}.aac"):
                        words_ok += 1
                    time.sleep(1)

        print()

    print("=" * 50)
    print(f"📊 下载完成:")
    print(f"   视频: {videos_ok}/{total}")
    print(f"   音标音频: {audios_ok}/{total}")
    print(f"   单词音频: {words_ok}")
    print(f"\n📁 文件位置:")
    print(f"   视频: {VIDEO_DIR}")
    print(f"   音标: {AUDIO_DIR}")
    print(f"   单词: {WORDS_DIR}")

if __name__ == "__main__":
    main()
