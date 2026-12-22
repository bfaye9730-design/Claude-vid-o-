# vo_join.py — colle les parties de voix off (vo/p1.mp3, p2.mp3...) et supprime les blancs > 0,12 s.
# usage : python tools/vo_join.py vo/p1.mp3 vo/p2.mp3 vo/p3.mp3 vo/p4.mp3    -> vo/vo.wav (48 kHz mono)
import os, subprocess, sys
FF = os.environ.get("FFMPEG", "ffmpeg")
parts = sys.argv[1:]
inp = sum([["-i", p] for p in parts], [])
fc = "".join(f"[{i}:a]" for i in range(len(parts))) + (
    f"concat=n={len(parts)}:v=0:a=1,aresample=48000,"
    "silenceremove=start_periods=1:start_threshold=-45dB:stop_periods=-1:stop_duration=0.12:stop_threshold=-45dB[a]")
subprocess.run([FF, "-v", "error", "-y", *inp, "-filter_complex", fc, "-map", "[a]", "-ac", "1", "vo/vo.wav"], check=True)
d = subprocess.run([os.environ.get("FFPROBE", "ffprobe"), "-v", "error", "-show_entries", "format=duration",
                     "-of", "csv=p=0", "vo/vo.wav"], capture_output=True, text=True).stdout.strip()
print("vo/vo.wav", d, "s")
