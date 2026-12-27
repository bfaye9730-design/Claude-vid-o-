# tools/assemble.py N — joins renders/eN_p{0,1,2}.mp4 (video) + eN/assets/audio/mix.wav -> renders/jp-kazoku-vN.mp4
import sys, os, subprocess
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); n = sys.argv[1]
parts = [f"{R}/renders/v{n}_p{k}.mp4" for k in range(3)]
lst = f"{R}/renders/v{n}.concat.txt"; open(lst, "w").write("".join(f"file '{p}'\n" for p in parts))
out = f"{R}/renders/jp-kazoku-v{n}.mp4"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-i", f"{R}/v{n}/assets/audio/mix.wav", "-map", "0:v", "-map", "1:a",
  "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], check=True)
os.remove(lst); print(out)
