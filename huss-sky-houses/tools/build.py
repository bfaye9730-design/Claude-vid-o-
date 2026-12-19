import json, subprocess, os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = json.load(open(os.path.join(R, "vo/vo.words.json")))
OFF = 0.15
W = [{"w": w["w"], "s": round(w["s"] + OFF, 3), "e": round(w["e"] + OFF, 3)} for w in W]
dur = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",os.path.join(R,"vo/vo.wav")],capture_output=True,text=True).stdout)
DUR = round(dur + OFF + 0.75, 2)
s = open(os.path.join(R, "src.tpl")).read().replace("__WORDS__", json.dumps(W)).replace("__DUR__", str(DUR)).replace("__TITLE__", sys.argv[1] if len(sys.argv) > 1 else "EP")
open(os.path.join(R, "index.html"), "w").write(s)
json.dump({"OFF": OFF, "DUR": DUR}, open(os.path.join(R, "tools/timing.json"), "w"))
print("DUR", DUR, "words", len(W))
