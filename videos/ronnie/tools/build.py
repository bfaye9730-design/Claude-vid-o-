# Build the Ronnie short: Ken Burns on each scene image, colored captions, voice only (no music).
import json, subprocess, os, re
os.chdir(os.path.dirname(os.path.abspath(__file__)) + "/..")
TEMPO = 1.08                       # voice speed-up
W, H, FPS = 1080, 1920, 30
words = []
for w in json.load(open("vo/words.json")):
    if w["w"].startswith("-") and words: words[-1]["w"] += w["w"]; words[-1]["e"] = w["e"]
    else: words.append(w)
for w in words: w["s"] /= TEMPO; w["e"] /= TEMPO
VO_DUR = float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0","vo/vo.mp3"])) / TEMPO
TOTAL = VO_DUR + 1.0
scenes = json.load(open("scenes.json"))
for s in scenes: s["t"] /= TEMPO
os.makedirs("build", exist_ok=True)

# ---------- 1. clips ----------
clips = []
for i, s in enumerate(scenes):
    start = 0 if i == 0 else s["t"] - 0.1
    end = TOTAL if i == len(scenes) - 1 else scenes[i + 1]["t"] - 0.1
    d = end - start; n = int(round(d * FPS))
    zin = i % 2 == 0
    z = f"1.0+0.12*on/{n}" if zin else f"1.12-0.12*on/{n}"
    px = ["iw/2-(iw/zoom/2)", "(iw-iw/zoom)*on/%d" % n, "(iw-iw/zoom)*(1-on/%d)" % n][i % 3]
    out = f"build/c{i:02d}.mp4"
    vf = (f"scale={W*2}:{H*2}:flags=lanczos,zoompan=z='{z}':x='{px}':y='ih/2-(ih/zoom/2)':d={n}:s={W}x{H}:fps={FPS},"
          f"eq=saturation=1.08,format=yuv420p")
    subprocess.run(["ffmpeg","-loglevel","error","-y","-loop","1","-i",f"img/{s['id']}.jpg","-vf",vf,"-frames:v",str(n),
                    "-c:v","libx264","-preset","veryfast","-crf","18","-r",str(FPS),out], check=True)
    clips.append(out)
open("build/list.txt","w").write("".join(f"file '{os.path.basename(c)}'\n" for c in clips))
subprocess.run(["ffmpeg","-loglevel","error","-y","-f","concat","-safe","0","-i","build/list.txt","-c","copy","build/video.mp4"], check=True)

# ---------- 2. captions (ASS) ----------
HL = {  # highlighted phrases -> ASS color (&HBBGGRR&)
 ("on","fire"):"&H00D7FF&", ("alive",):"&H50E36A&", ("save","his","life"):"&H50E36A&", ("survive",):"&H3030FF&",
 ("gone",):"&H3030FF&", ("of","him"):"&H00D7FF&", ("mike",):"&H00D7FF&", ("could","stay"):"&H50E36A&",
 ("the","little","boy"):"&H00D7FF&", ("a","movie"):"&H3030FF&", ("every","day"):"&H00D7FF&",
 ("nobody",):"&H3030FF&", ("alone",):"&H3030FF&", ("five","children"):"&H00D7FF&", ("own","son"):"&H50E36A&",
 ("hospital",):"&H00D7FF&",
}
norm = lambda x: re.sub(r"[^a-z]", "", x.lower())
toks = [norm(w["w"]) for w in words]
color = [None] * len(words); i = 0
while i < len(words):
    hit = False
    for ph, c in HL.items():
        if tuple(toks[i:i+len(ph)]) == ph:
            for k in range(len(ph)): color[i+k] = c
            i += len(ph); hit = True; break
    if not hit: i += 1
for w in words: w["w"] = w["w"].replace("Rani", "Ronnie")
# group: normal words up to 3; a highlighted phrase closes the group as 2nd line
groups, cur = [], []
for k, w in enumerate(words):
    if color[k] and cur and not color[cur[-1]] and k > 0 and color[k-1] is None:
        pass
    cur.append(k)
    end_hl = color[k] and (k + 1 >= len(words) or color[k+1] != color[k] or toks[k+1] in ("and",))
    punct = w["w"][-1] in ".,?!"
    plain = [j for j in cur if not color[j]]
    if end_hl or punct or (len(plain) >= 3 and not color[k] and (k + 1 >= len(words) or not color[k+1])):
        groups.append(cur); cur = []
if cur: groups.append(cur)
def ts(t): t = max(t, 0); return f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"
lines = []
for gi, g in enumerate(groups):
    st = words[g[0]]["s"] - 0.05
    en = words[groups[gi+1][0]]["s"] - 0.05 if gi + 1 < len(groups) else words[g[-1]]["e"] + 0.6
    plain = " ".join(words[j]["w"].strip(",.") for j in g if not color[j])
    hl = " ".join(words[j]["w"].strip(",.").upper() for j in g if color[j])
    c = next((color[j] for j in g if color[j]), None)
    txt = plain
    if hl: txt = (plain + "\\N" if plain else "") + "{\\fs96\\c" + c + "}" + hl
    lines.append(f"Dialogue: 0,{ts(st)},{ts(en)},Cap,,0,0,0,,{{\\fad(40,0)\\t(0,90,\\fscx108\\fscy108)\\t(90,160,\\fscx100\\fscy100)}}{txt}")
ass = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Montserrat ExtraBold,78,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,7,3,2,60,60,560,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" + "\n".join(lines) + "\n"
open("build/caps.ass","w").write(ass)

# ---------- 3. audio ----------
subprocess.run(["ffmpeg","-loglevel","error","-y","-i","vo/vo.mp3","-filter_complex",
  f"[0:a]atempo={TEMPO},aresample=44100,apad=pad_dur=1.5,loudnorm=I=-14:TP=-1.5:LRA=11,atrim=0:{TOTAL}[a]","-map","[a]","-ar","44100","build/mix.wav"], check=True)

# ---------- 4. final ----------
os.makedirs("renders", exist_ok=True)
subprocess.run(["ffmpeg","-loglevel","error","-y","-i","build/video.mp4","-i","build/mix.wav",
  "-vf","ass=build/caps.ass:fontsdir=assets/fonts","-c:v","libx264","-preset","medium","-crf","19","-pix_fmt","yuv420p",
  "-c:a","aac","-b:a","192k","-shortest","-movflags","+faststart","renders/ronnie.mp4"], check=True)
print("done", round(TOTAL, 2), "s,", len(groups), "captions")
