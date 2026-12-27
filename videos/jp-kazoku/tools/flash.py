# tools/flash.py MP4... — finds one-frame flashes (a frame unlike both neighbours, which look alike)
import subprocess, sys, numpy as np
for f in sys.argv[1:]:
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-vf", "scale=54:96,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
    a = np.frombuffer(r, "u1").reshape(-1, 96 * 54).astype(int); d = lambda i, j: abs(a[i] - a[j]).mean()
    print(f, len(a), "frames; flashes:", [i for i in range(1, len(a) - 1) if d(i - 1, i) > 8 and d(i, i + 1) > 8 and d(i - 1, i + 1) < 6])
