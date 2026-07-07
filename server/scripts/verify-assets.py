#!/usr/bin/env python3
"""验证 seed 引用的资源文件都存在"""
import re, os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
AUDIO_DIR = ROOT / "assets" / "audio"
VIDEO_DIR = ROOT / "assets" / "video" / "mouth"
SEED_PATH = ROOT / "server" / "prisma" / "seed.ts"

content = SEED_PATH.read_text()

# Extract all symbols from seed
symbols = re.findall(r'symbol:\s*"([^"]+)"', content)
print(f"Seed 中的音标: {len(symbols)} 个\n")

missing_v = []
missing_a = []
ok = 0

for sym in symbols:
    fname = sym.strip("/")
    video_path = VIDEO_DIR / f"{fname}.mp4"
    audio_path = AUDIO_DIR / f"{fname}.aac"

    v_ok = video_path.exists()
    a_ok = audio_path.exists()

    if v_ok and a_ok:
        ok += 1
    else:
        if not v_ok:
            missing_v.append(fname)
        if not a_ok:
            missing_a.append(fname)
        print(f"  ❌ {sym}: video={'✅' if v_ok else '❌'} audio={'✅' if a_ok else '❌'}")

print(f"\n{'='*50}")
print(f"✅ 完整匹配: {ok}/{len(symbols)}")
if missing_v:
    print(f"❌ 缺少视频: {missing_v}")
if missing_a:
    print(f"❌ 缺少音频: {missing_a}")

# Check for extra files not in seed
seed_files = {s.strip("/") for s in symbols}
video_files = {f.stem for f in VIDEO_DIR.glob("*.mp4")}
audio_files = {f.stem for f in AUDIO_DIR.glob("*.aac")}

extra_v = video_files - seed_files
extra_a = audio_files - seed_files

if extra_v:
    print(f"\n⚠️  多余视频（yyybabc有但seed无）: {sorted(extra_v)}")
if extra_a:
    print(f"⚠️  多余音频（yyybabc有但seed无）: {sorted(extra_a)}")
