import json, sys, subprocess, numpy as np
from faster_whisper import WhisperModel
path = sys.argv[1]
m = WhisperModel("small", device="cpu", compute_type="int8")
raw = subprocess.run(["ffmpeg","-v","error","-i",path,"-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout
a = np.frombuffer(raw, dtype="float32")
segs,_ = m.transcribe(a, language="en", word_timestamps=True)
W = [{"w": w.word.strip(), "s": round(w.start,2), "e": round(w.end,2)} for s in segs for w in s.words]
json.dump(W, open("vo/vo.words.json","w"), ensure_ascii=False)
print(len(W), "words", len(W)/(W[-1]["e"]-W[0]["s"])*60, "wpm")
print(" ".join(f'{x["w"]}@{x["s"]}' for x in W))
