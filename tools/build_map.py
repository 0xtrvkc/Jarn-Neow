"""Builds map.html (the Forex Survival Map) from tools/map/map.src.html.

The source has three placeholders, filled from the app's own files so map.html works on its own:
  %%FONTS%%   Fredoka and Mali (Thai) from fonts/, as base64 @font-face rules
  %%SPRITE%%  the line-icon sprite (<svg width="0" height="0">...) copied from index.html
  %%IMGS%%    shaman and logo sprite sheets from sprites/, as base64 PNGs

Usage, from the repo root:  python3 tools/build_map.py
"""
import base64, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)
b64 = lambda p: base64.b64encode(open(p, 'rb').read()).decode()

fonts = ''
for w in (400, 500, 600, 700):
    fonts += f"@font-face{{font-family:F;font-weight:{w};src:url(data:font/woff2;base64,{b64(P('fonts', f'fredoka-latin-{w}-normal.woff2'))}) format('woff2')}}\n"
for w, f in ((400, 400), (500, 600), (600, 600), (700, 700)):
    fonts += f"@font-face{{font-family:M;font-weight:{w};unicode-range:U+0E01-0E5B,U+200C-200D;src:url(data:font/woff2;base64,{b64(P('fonts', f'mali-thai-{f}-normal.woff2'))}) format('woff2')}}\n"

src = open(P('tools', 'map', 'map.src.html'), encoding='utf-8').read()
index = open(P('index.html'), encoding='utf-8').read()
sprite = re.search(r'<svg width="0" height="0".*?</svg>', index, re.S).group(0)
imgs = {'shaman_happy': 'shaman_happy', 'shaman_thinking': 'shaman_thinking', 'logo_en': 'logo_jarn_neow_en', 'logo_th': 'logo_jarn_neow_th'}
js = ','.join(f"{k}:'data:image/png;base64,{b64(P('sprites', v + '.png'))}'" for k, v in imgs.items())

out = src.replace('%%FONTS%%', fonts).replace('%%SPRITE%%', sprite).replace('%%IMGS%%', js)
open(P('map.html'), 'w', encoding='utf-8').write(out)
print(f'map.html: {len(out) // 1024} KB')
