# tools/fonts.py — picks the M PLUS Rounded 1c (OFL) subset files that cover every character used
# (scripts + ep.js + extra text) -> base/assets/fonts/mr/*.woff2 + mr.css  (font-family "MR", 800/900)
# usage: python3 tools/fonts.py <fontsource package dir>
import re, sys, os, shutil, glob
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PK = sys.argv[1]
txt = "".join(open(f, encoding="utf8").read() for f in [f"{R}/base/assets/{x}.js" for x in ("lib", "fam", "plaza", "kit", "epkit")] + glob.glob(f"{R}/episodes/*.js"))
for f in glob.glob(f"{R}/scripts/*.json"): txt += open(f, encoding="utf8").read()
txt += open(f"{R}/base/src/index.tpl", encoding="utf8").read()
need = {ord(c) for c in txt}
out = f"{R}/base/assets/fonts/mr"; shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
css = []
for wt in (800, 900):
    for blk in re.findall(r"@font-face\s*{[^}]+}", open(f"{PK}/{wt}.css").read()):
        rng = re.search(r"unicode-range:\s*([^;]+);", blk).group(1)
        cps = set()
        for part in rng.split(","):
            part = part.strip()[2:]
            if "-" in part: a, b = part.split("-"); cps.update(range(int(a, 16), int(b, 16) + 1))
            else: cps.add(int(part, 16))
        if not (cps & need): continue
        fn = re.search(r"url\(\./files/([^)]+\.woff2)\)", blk).group(1)
        shutil.copy(f"{PK}/files/{fn}", out)
        css.append(f"@font-face{{font-family:'MR';font-weight:{wt};font-style:normal;src:url('mr/{fn}') format('woff2');unicode-range:{rng};}}")
open(f"{R}/base/assets/fonts/mr.css", "w").write("\n".join(css))
open(f"{R}/base/assets/fonts/chars.js", "w", encoding="utf8").write("export const CHARS = " + __import__("json").dumps("".join(sorted(c for c in set(txt) if ord(c) > 0x2000 and ord(c) < 0xFFFF)), ensure_ascii=False) + ";\n")
print(len(css), "subset files")
