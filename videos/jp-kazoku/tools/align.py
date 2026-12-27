# tools/align.py — whisper (ja) word timings aligned onto the exact script text -> vo/vN.lines.json
# matching is done on hiragana readings (pykakasi) so kanji/kana differences do not matter.
# usage: python3 tools/align.py N   (reads vo/vN.mp3 + scripts/vN.json; a line's "say" = what the voice reads)
import json, sys, subprocess, os, difflib, re, numpy as np
os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
from faster_whisper import WhisperModel
import pykakasi
K = pykakasi.kakasi()
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); n = sys.argv[1]
L = json.load(open(f"{R}/scripts/v{n}.json", encoding="utf8"))
wav = f"{R}/vo/v{n}.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{R}/vo/v{n}.mp3", "-af", "silenceremove=start_periods=1:start_threshold=-45dB,aresample=44100", wav], check=True)
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", wav, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
a = np.frombuffer(raw, dtype="float32")
m = WhisperModel(os.environ.get("WMODEL", "small"), device="cpu", compute_type="int8", cpu_threads=4)
segs, _ = m.transcribe(a, language="ja", word_timestamps=True)
P = re.compile(r"[\s、。！？!?…,.「」ー]")
def hira(s): return "".join(x["hira"] for x in K.convert(s)).lower()
src, st = [], []
for s in segs:
    for w in s.words:
        cs = [ch for ch in hira(w.word) if not P.match(ch)]
        for i, ch in enumerate(cs): src.append(ch); st.append(w.start + (w.end - w.start) * i / max(1, len(cs)))
# target: hiragana of each line's spoken text, each hira char remembers (line, char index in the spoken text)
tgt, owner = [], []
for li, x in enumerate(L):
    say = x.get("say", x["t"]); pos = 0
    for it in K.convert(say):
        o = it["orig"]; i0 = say.find(o, pos); i0 = pos if i0 < 0 else i0; pos = i0 + len(o)
        for ch in it["hira"].lower():
            if not P.match(ch): tgt.append(ch); owner.append((li, i0))
T = [None] * len(tgt)
for b in difflib.SequenceMatcher(None, tgt, src, autojunk=False).get_matching_blocks():
    for k in range(b.size): T[b.a + k] = st[b.b + k]
print(f"matched {sum(t is not None for t in T)}/{len(T)}")
idx = [i for i, t in enumerate(T) if t is not None]
for i in range(len(T)):
    if T[i] is None:
        lo = max([j for j in idx if j < i], default=None); hi = min([j for j in idx if j > i], default=None)
        T[i] = T[hi] if lo is None else T[lo] + 0.08 * (i - lo) if hi is None else T[lo] + (T[hi] - T[lo]) * (i - lo) / (hi - lo)
def remap(disp, say, tt):
    sp = lambda s: [mm.span() for mm in re.finditer(r"[^、。！？…]+", s)]
    res = [None] * len(disp)
    for (a0, a1), (b0, b1) in zip(sp(disp), sp(say)):
        for i in range(a0, a1): res[i] = tt[b0 + int((i - a0) * (b1 - b0) / (a1 - a0))]
    for i in range(len(res)):
        if res[i] is None: res[i] = res[i - 1] if i else tt[0]
    return res
out = []
for li, x in enumerate(L):
    say = x.get("say", x["t"]); ch = [None] * len(say)
    for k, (l2, ci) in enumerate(owner):
        if l2 == li and ch[ci] is None: ch[ci] = round(T[k], 3)
    first = next((c for c in ch if c is not None), out[-1]["c"][-1] if out else 0)
    for ci in range(len(ch)):
        if ch[ci] is None: ch[ci] = ch[ci - 1] if ci else first
    if say != x["t"]: ch = remap(x["t"], say, ch)
    out.append({"k": x["k"], "t": x["t"], "c": ch})
for i, o in enumerate(out): o["s"] = o["c"][0]; o["e"] = out[i + 1]["c"][0] if i + 1 < len(out) else o["c"][-1] + 0.6
json.dump(out, open(f"{R}/vo/v{n}.lines.json", "w", encoding="utf8"), ensure_ascii=False)
for o in out: print(f'{o["s"]:6.2f} {o["k"]:7s} {o["t"]}')
