# tools/assemble.py N — joins renders/eN_p{0,1,2}.mp4 (video) + eN/assets/audio/mix.wav -> renders/jp-konosekai-eN.mp4
import sys, os, subprocess
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); n = sys.argv[1]
parts = [f"{R}/renders/e{n}_p{k}.mp4" for k in range(int(sys.argv[2]) if len(sys.argv) > 2 else 3)]
lst = f"{R}/renders/e{n}.concat.txt"; open(lst, "w").write("".join(f"file '{p}'\n" for p in parts))
out = f"{R}/renders/uso-machi-e{n}.mp4"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-i", f"{R}/e{n}/assets/audio/mix.wav", "-map", "0:v", "-map", "1:a",
  "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], check=True)
os.remove(lst); print(out)
