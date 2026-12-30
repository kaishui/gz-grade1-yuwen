#!/usr/bin/env python3
"""用免费的微软 Edge 神经网络人声预生成游戏语音素材。

运行：python3 scripts/gen_audio.py
素材写入 public/audio/，随 GitHub Pages 一起静态部署，运行时无需任何接口。
"""
import asyncio
import hashlib
import json
import subprocess
import sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public' / 'audio'
VOICE = 'zh-CN-XiaoyiNeural'  # 年轻女声，亲切自然，适合一年级孩子
RATE = '-8%'  # 稍慢一点，方便孩子听清
CONCURRENCY = 6


async def gen_one(sem, text, filename):
    path = OUT / filename
    if path.exists() and path.stat().st_size > 500:
        return True
    for attempt in range(4):
        try:
            async with sem:
                communicate = edge_tts.Communicate(text, VOICE, rate=RATE)
                await communicate.save(str(path))
            if path.exists() and path.stat().st_size > 500:
                return True
        except Exception as exc:  # noqa: BLE001
            if attempt == 3:
                print(f'FAIL {text}: {exc}', file=sys.stderr)
                return False
            await asyncio.sleep(1.5 * (attempt + 1))
    return False


async def main():
    raw = subprocess.check_output(
        ['node', str(ROOT / 'scripts' / 'collect-speech.mjs')], cwd=ROOT
    )
    texts = json.loads(raw)
    OUT.mkdir(parents=True, exist_ok=True)
    manifest = {t: hashlib.md5(t.encode('utf-8')).hexdigest() + '.mp3' for t in texts}

    # 清理不再使用的音频
    keep = set(manifest.values())
    for old in OUT.glob('*.mp3'):
        if old.name not in keep:
            old.unlink()

    sem = asyncio.Semaphore(CONCURRENCY)
    results = await asyncio.gather(*[gen_one(sem, t, manifest[t]) for t in texts])
    ok = sum(1 for r in results if r)
    (OUT / 'manifest.json').write_text(
        json.dumps(manifest, ensure_ascii=False, separators=(',', ':')), encoding='utf-8'
    )
    size = sum(p.stat().st_size for p in OUT.glob('*.mp3'))
    print(f'语音生成完成：{ok}/{len(texts)} 条，总大小 {size / 1024 / 1024:.1f} MB，音色 {VOICE}')
    if ok != len(texts):
        sys.exit(1)


if __name__ == '__main__':
    asyncio.run(main())
