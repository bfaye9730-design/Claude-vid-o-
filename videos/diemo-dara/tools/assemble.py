# tools/assemble.py — trims each narration segment, builds the sky shout (deep + echo), concatenates
# s1 SHOUT s2 SHOUT ... s9, transcribes each segment and writes vo/vo.wav + vo/vo.words.json (shouts = "DIÉMO DARA !" tokens).
import subprocess, json, os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); V = os.path.join(R, "vo"); SR = 44100
def run(*a): subprocess.run(a, check=True)
def dur(f): return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True).stdout)
trim = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=stop_periods=-1:stop_duration=0.35:stop_threshold=-42dB"
for i in range(1, 10): run("ffmpeg", "-v", "error", "-y", "-i", f"{V}/s{i}.mp3", "-af", f"{trim},aresample={SR}", "-ac", "1", f"{V}/t{i}.wav")
# sky voice: lower pitch (~-4 semitones), boost, echo
run("ffmpeg", "-v", "error", "-y", "-i", f"{V}/shout.mp3", "-af", f"{trim},asetrate={SR}*0.8,aresample={SR},atempo=1.12,volume=2.2,aecho=0.8:0.7:90|180:0.35|0.2,alimiter=limit=0.95", "-ac", "1", f"{V}/shout.wav")
GAP = 0.18
seq = []
for i in range(1, 10):
    seq.append(f"t{i}.wav")
    if i < 9: seq.append("shout.wav")
run("ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"anullsrc=r={SR}:cl=mono", "-t", str(GAP), f"{V}/gap.wav")
lst = os.path.join(V, "list.txt"); open(lst, "w").write("".join(f"file '{f}'\nfile 'gap.wav'\n" for f in seq))
run("ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c:a", "pcm_s16le", f"{V}/vo.wav")
# word timings
W, t, SHOUTS = [], 0.0, []
for f in seq:
    d = dur(f"{V}/{f}")
    if f == "shout.wav": W.append({"w": "DIÉMO DARA !", "s": round(t, 3), "e": round(t + d, 3)}); SHOUTS.append(round(t, 3))
    else:
        if "--skip-tx" not in sys.argv: run("python3", os.path.join(R, "tools/tx.py"), "fr", f"{V}/{f}")
        for w in json.load(open(f"{V}/{f[:-4]}.words.json")): W.append({"w": w["w"], "s": round(w["s"] + t, 3), "e": round(w["e"] + t, 3)})
    t += d + GAP
json.dump(W, open(f"{V}/vo.words.json", "w"), ensure_ascii=False)
json.dump(SHOUTS, open(f"{V}/shouts.json", "w"))
print("vo", round(dur(f"{V}/vo.wav"), 2), "words", len(W), "shouts", SHOUTS)
