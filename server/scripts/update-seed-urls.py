#!/usr/bin/env python3
"""
更新 seed.ts 中的口型资源路径：SVG → MP4 视频
"""

import re
from pathlib import Path

SEED_PATH = Path(__file__).resolve().parent.parent / "prisma" / "seed.ts"

def clean_symbol(symbol: str) -> str:
    """将音标符号转为文件名: /iː/ → iː"""
    return symbol.strip("/")

def update_seed():
    content = SEED_PATH.read_text(encoding="utf-8")

    # 找到所有 mouthShapes 块（44个）
    ms_pattern = r'mouthShapes:\s*\[.*?\]'
    ms_blocks = list(re.finditer(ms_pattern, content, re.DOTALL))
    print(f"找到 {len(ms_blocks)} 个 mouthShapes 块")

    # 找到所有 symbol 行
    symbol_pattern = r'symbol:\s*"([^"]+)"'
    symbols = re.findall(symbol_pattern, content)
    print(f"找到 {len(symbols)} 个音标符号")

    if len(ms_blocks) != len(symbols):
        print(f"⚠️  数量不匹配！mouthShapes={len(ms_blocks)}, symbols={len(symbols)}")
        return

    # 从后往前替换，避免位置偏移
    result = content
    for i in range(len(ms_blocks) - 1, -1, -1):
        ms_match = ms_blocks[i]
        symbol = symbols[i]
        fname = clean_symbol(symbol)

        # 从原始 mouthShapes 块中提取 front 的 description
        old_block = ms_match.group(0)
        desc_match = re.search(r'"front".*?description:\s*"([^"]+)"', old_block)
        desc = desc_match.group(1) if desc_match else f"{symbol} 口型示范"

        # 构建新的 mouthShapes（单视频条目）
        new_block = f'mouthShapes: [\n        {{ imageUrl: "/assets/video/mouth/{fname}.mp4", view: "front", description: "{desc}" }}\n      ]'

        start, end = ms_match.span()
        result = result[:start] + new_block + result[end:]

    SEED_PATH.write_text(result, encoding="utf-8")
    print(f"✅ 已更新 {len(ms_blocks)} 个 phoneme 的口型 URL")
    print(f"   {SEED_PATH}")

    # 验证
    new_symbols = re.findall(symbol_pattern, result)
    new_blocks = list(re.finditer(ms_pattern, result, re.DOTALL))
    print(f"   验证: {len(new_symbols)} 个符号, {len(new_blocks)} 个 mouthShapes 块")

if __name__ == "__main__":
    update_seed()
