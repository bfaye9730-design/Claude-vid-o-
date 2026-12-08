"""Zoomed crops with a fine grid to place a bounding box by eye.
usage: python probe.py source.mp4 out.jpg "t:x:y,t:x:y,..." [half=100] [scale=3]"""
import sys, cv2, numpy as np
src, out, spec = sys.argv[1:4]
half = int(sys.argv[4]) if len(sys.argv) > 4 else 100
sc = float(sys.argv[5]) if len(sys.argv) > 5 else 3
cap = cv2.VideoCapture(src); fps = cap.get(cv2.CAP_PROP_FPS)
tiles = []
for item in spec.split(","):
    t, x, y = map(float, item.split(":")); x, y = int(x), int(y)
    cap.set(cv2.CAP_PROP_POS_FRAMES, int(round(t * fps))); f = cap.read()[1]
    x0, y0 = x - half, y - half
    f = cv2.copyMakeBorder(f, half, half, half, half, cv2.BORDER_CONSTANT)
    c = f[y0 + half:y0 + 3 * half, x0 + half:x0 + 3 * half]
    c = cv2.resize(c, None, fx=sc, fy=sc, interpolation=cv2.INTER_CUBIC)
    for g in range((x0 // 10 + 1) * 10, x0 + 2 * half, 10):
        X = int((g - x0) * sc); big = g % 50 == 0
        cv2.line(c, (X, 0), (X, c.shape[0]), (0, 255, 255) if big else (0, 120, 120), 1)
        if big: cv2.putText(c, str(g), (X + 2, 14), 0, 0.45, (255, 255, 255), 1)
    for g in range((y0 // 10 + 1) * 10, y0 + 2 * half, 10):
        Y = int((g - y0) * sc); big = g % 50 == 0
        cv2.line(c, (0, Y), (c.shape[1], Y), (0, 255, 255) if big else (0, 120, 120), 1)
        if big: cv2.putText(c, str(g), (2, Y - 2), 0, 0.45, (255, 255, 255), 1)
    cv2.putText(c, f"t={t}", (c.shape[1] - 110, c.shape[0] - 10), 0, 0.7, (0, 0, 255), 2)
    tiles.append(c)
cols = min(3, len(tiles))
while len(tiles) % cols: tiles.append(np.zeros_like(tiles[0]))
cv2.imwrite(out, np.vstack([np.hstack(tiles[i:i + cols]) for i in range(0, len(tiles), cols)]))
