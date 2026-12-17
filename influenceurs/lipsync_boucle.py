#!/usr/bin/env python3
"""Fait parler l'avatar sur toute la voix, gratuitement (Wav2Lip, sur CPU).

Les gestes viennent du court extrait où l'avatar parle vraiment : il est joué
en boucle aller-retour, puis Wav2Lip recale la bouche sur toute la voix.

Usage : python3 lipsync_boucle.py WAV2LIP_DIR EXTRAIT.mp4 VOIX.mp3 DEBUT_EXTRAIT SORTIE.mp4
"""
import subprocess, sys
import numpy as np
import cv2, torch

w2l_dir, clip_path, voice_path, clip_start, out_path = sys.argv[1:6]
clip_start = float(clip_start)
sys.path.insert(0, w2l_dir)
import audio, face_detection
from models import Wav2Lip

FPS, MEL_STEP = 25, 16
torch.set_num_threads(4)

# extrait -> images à 25 i/s
cap = cv2.VideoCapture(clip_path)
src = []
while True:
    ok, f = cap.read()
    if not ok:
        break
    src.append(f)
n_src_fps = cap.get(cv2.CAP_PROP_FPS)
idx = np.round(np.arange(0, len(src) / n_src_fps, 1 / FPS) * n_src_fps).astype(int)
clip = [src[min(i, len(src) - 1)] for i in idx]
N = len(clip)

# visage : détecté une fois par image de l'extrait puis lissé
det = face_detection.FaceAlignment(face_detection.LandmarksType._2D, flip_input=False, device="cpu")
boxes = []
for i in range(0, N, 8):
    for r in det.get_detections_for_batch(np.array(clip[i:i + 8])):
        boxes.append(r)
H, W = clip[0].shape[:2]
bx = []
for r, f in zip(boxes, clip):
    x1, y1, x2, y2 = r
    bx.append([max(0, x1), max(0, y1), min(W, x2), min(H, y2 + 15)])
bx = np.array(bx, float)
k = 5
bx = np.array([bx[max(0, i - k // 2):i + k // 2 + 1].mean(0) for i in range(N)]).astype(int)

# audio -> spectrogramme mel
wav = audio.load_wav(voice_path, 16000)
mel = audio.melspectrogram(wav)
n_frames = int(len(wav) / 16000 * FPS)
mult = 80.0 / FPS

def pingpong(j):
    p = 2 * (N - 1)
    j = abs(j) % p
    return j if j < N else p - j

model = Wav2Lip()
ck = torch.load(f"{w2l_dir}/checkpoints/wav2lip_gan.pth", map_location="cpu")
model.load_state_dict({k.replace("module.", ""): v for k, v in ck["state_dict"].items()})
model.eval()

ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}",
                       "-r", str(FPS), "-i", "-", "-i", voice_path, "-c:v", "libx264", "-crf", "14",
                       "-preset", "fast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", out_path],
                      stdin=subprocess.PIPE)
# masque adouci pour fondre la bouche générée dans l'image
def feather(w, h):
    m = np.zeros((h, w), np.float32)
    cv2.rectangle(m, (int(w * .08), int(h * .45)), (int(w * .92), int(h * .97)), 1, -1)
    m = cv2.GaussianBlur(m, (0, 0), max(2, w * 0.06))
    return m[..., None]

B = 32
off = int(round(clip_start * FPS))
for b0 in range(0, n_frames, B):
    ids = list(range(b0, min(n_frames, b0 + B)))
    frames, faces, mels, cb = [], [], [], []
    for i in ids:
        j = pingpong(i - off)
        f = clip[j].copy()
        x1, y1, x2, y2 = bx[j]
        face = cv2.resize(f[y1:y2, x1:x2], (96, 96))
        s = int(i * mult)
        m = mel[:, s:s + MEL_STEP]
        if m.shape[1] < MEL_STEP:
            m = mel[:, -MEL_STEP:]
        frames.append(f); faces.append(face); mels.append(m); cb.append((x1, y1, x2, y2))
    faces = np.array(faces)
    masked = faces.copy()
    masked[:, 48:] = 0
    img = np.concatenate([masked, faces], 3).transpose(0, 3, 1, 2) / 255.0
    mel_b = np.array(mels)[:, None]
    with torch.no_grad():
        pred = model(torch.FloatTensor(mel_b), torch.FloatTensor(img))
    pred = (pred.numpy().transpose(0, 2, 3, 1) * 255).clip(0, 255).astype(np.uint8)
    for f, p, (x1, y1, x2, y2) in zip(frames, pred, cb):
        w, h = x2 - x1, y2 - y1
        p = cv2.resize(p, (w, h), interpolation=cv2.INTER_CUBIC)
        m = feather(w, h)
        roi = f[y1:y2, x1:x2].astype(np.float32)
        f[y1:y2, x1:x2] = (roi * (1 - m) + p.astype(np.float32) * m).astype(np.uint8)
        ff.stdin.write(f.tobytes())
    print(f"{min(n_frames, b0 + B)}/{n_frames}", flush=True)
ff.stdin.close()
ff.wait()
print("ok", out_path)
