"""Track one player's box with OpenCV CSRT from a hand-placed box, forward and backward.
usage: python csrt.py episode_dir id t_init x y w h t_start t_end
Writes head (box top-centre) into tracks.json and track_debug_<id>.jpg."""
import sys, os, json, cv2, numpy as np
ep, pid = sys.argv[1], sys.argv[2]
ti, x, y, w, h, ta, tb = map(float, [v for v in sys.argv[3:] if not v.startswith('--')][:7])
cfg = json.load(open(os.path.join(ep, "tracks_in.json"), encoding="utf-8-sig"))
cap = cv2.VideoCapture(cfg["source"]); FPS = cap.get(cv2.CAP_PROP_FPS)
ia, ib, ii = int(round(ta * FPS)), int(round(tb * FPS)), int(round(ti * FPS))
cap.set(cv2.CAP_PROP_POS_FRAMES, ia); F = {}
for i in range(ia, ib + 1): F[i] = cap.read()[1]
def run(order):
    tr = cv2.TrackerCSRT_create(); tr.init(F[order[0]], (int(x), int(y), int(w), int(h)))
    res = {order[0]: (x, y, w, h)}
    for i in order[1:]:
        ok, b = tr.update(F[i]); res[i] = b if ok else res[i - 1 if order[1] > order[0] else i + 1]
    return res
R = run(list(range(ii, ib + 1))); R.update(run(list(range(ii, ia - 1, -1))))
def snap(f, bx, by, bw, bh):
    """head top = first non-grass rows in the central band of the box (grass backgrounds)."""
    cx = bx + bw / 2; x0, x1 = int(cx - bw * 0.28), int(cx + bw * 0.28)
    y0, y1 = int(max(0, by - bh * 0.2)), int(by + bh * 0.45)
    hsv = cv2.cvtColor(f[y0:y1, max(0, x0):x1], cv2.COLOR_BGR2HSV)
    ng = ~((hsv[..., 0] > 28) & (hsv[..., 0] < 95) & (hsv[..., 1] > 45)) & (hsv[..., 2] < 200) & ~((hsv[..., 1] < 50) & (hsv[..., 2] > 100))
    cnt = ng.sum(1)
    ok = np.where(np.convolve(cnt >= max(2, bw * 0.06), np.ones(3), "same") >= 3)[0]
    if not len(ok) or "--nosnap" in sys.argv: return cx, by
    top = ok[0]; xs = np.where(ng[top:top + max(3, int(bh * 0.08))].any(0))[0]
    return (xs.mean() + max(0, x0) if len(xs) else cx), top + y0
rows = []
for i in range(ia, ib + 1):
    bx, by, bw, bh = R[i]; hx, hy = snap(F[i], bx, by, bw, bh)
    rows.append([i / FPS, hx, hy, bh])
a = np.array(rows)
for c in (1, 2, 3): a[:, c] = np.convolve(np.pad(a[:, c], 3, mode="edge"), np.ones(7) / 7, "valid")
p = os.path.join(ep, "tracks.json"); out = json.load(open(p)) if os.path.exists(p) else {}
out[pid] = [[round(r[0], 4), round(r[1], 1), round(r[2], 1), round(r[3], 1)] for r in a]
json.dump(out, open(p, "w"))
tiles = []
for q in np.linspace(0, len(a) - 1, 12).astype(int):
    t, cx, top, hh = a[q]; f = F[ia + q].copy(); cx, top, hh = int(cx), int(top), int(hh)
    cv2.line(f, (cx - 12, top), (cx + 12, top), (0, 255, 255), 1); cv2.circle(f, (cx, top - 8), 3, (0, 0, 255), -1)
    c = f[max(0, top - 60):top + 90, max(0, cx - 75):cx + 75]
    c = cv2.copyMakeBorder(c, 0, 150 - c.shape[0], 0, 150 - c.shape[1], 0)
    c = cv2.resize(c, (300, 300), interpolation=cv2.INTER_CUBIC)
    cv2.putText(c, f"{t:.2f}", (4, 18), 0, 0.55, (0, 255, 255), 2); tiles.append(c)
cv2.imwrite(os.path.join(ep, f"track_debug_{pid}.jpg"), np.vstack([np.hstack(tiles[i:i + 6]) for i in range(0, 12, 6)]))
print(pid, len(a), "frames")
