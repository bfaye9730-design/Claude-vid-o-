"""Gridded frames to read head positions by eye.
usage: python grid.py source.mp4 out.jpg t1,t2,... [x0 y0 w h] [scale]
Grid every 25 src px, labels every 100. Tiles are the crop (default full frame) scaled by `scale`."""
import sys, cv2, numpy as np
src, out, ts = sys.argv[1], sys.argv[2], [float(x) for x in sys.argv[3].split(",")]
cap = cv2.VideoCapture(src); fps = cap.get(cv2.CAP_PROP_FPS)
FW, FH = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)), int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
x0, y0, w, h = map(int, sys.argv[4:8]) if len(sys.argv) >= 8 else (0, 0, FW, FH)
sc = float(sys.argv[8]) if len(sys.argv) >= 9 else 0.5
tiles = []
for t in ts:
    cap.set(cv2.CAP_PROP_POS_FRAMES, int(round(t * fps))); f = cap.read()[1][y0:y0 + h, x0:x0 + w]
    c = cv2.resize(f, (int(f.shape[1] * sc), int(f.shape[0] * sc)), interpolation=cv2.INTER_AREA if sc < 1 else cv2.INTER_CUBIC)
    for g in range(0, max(w, h) + 1, 25):
        gx = (x0 // 25) * 25 + g; gy = (y0 // 25) * 25 + g
        colx = (0, 255, 255) if gx % 100 == 0 else (0, 110, 110)
        coly = (0, 255, 255) if gy % 100 == 0 else (0, 110, 110)
        X = int((gx - x0) * sc); Y = int((gy - y0) * sc)
        if 0 <= X < c.shape[1]: cv2.line(c, (X, 0), (X, c.shape[0]), colx, 1)
        if 0 <= Y < c.shape[0]: cv2.line(c, (0, Y), (c.shape[1], Y), coly, 1)
    for gx in range((x0 // 100 + 1) * 100, x0 + w, 100):
        cv2.putText(c, str(gx), (int((gx - x0) * sc) + 2, 12), 0, 0.38, (255, 255, 255), 1)
    for gy in range((y0 // 100 + 1) * 100, y0 + h, 100):
        cv2.putText(c, str(gy), (2, int((gy - y0) * sc) - 2), 0, 0.38, (255, 255, 255), 1)
    cv2.putText(c, f"t={t}", (c.shape[1] - 90, c.shape[0] - 8), 0, 0.6, (0, 0, 255), 2)
    tiles.append(c)
cols = 3 if len(tiles) > 4 else 2
if len(tiles) == 1: cols = 1
while len(tiles) % cols: tiles.append(np.zeros_like(tiles[0]))
cv2.imwrite(out, np.vstack([np.hstack(tiles[i:i + cols]) for i in range(0, len(tiles), cols)]))
