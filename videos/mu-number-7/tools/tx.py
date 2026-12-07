# tx.py — transcription mot à mot de la voix off (faster-whisper) -> vo/words.json [{"w","s","e"}]
# usage : python tools/tx.py vo/vo.wav vo/words.json <code langue: en|fr|es|pt|it|de...> "Nom1, Nom2, Nom3"
# Le 4e argument (noms propres du script) aide whisper à bien les écrire.
import json, os, subprocess, sys
import numpy as np
os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
from faster_whisper import WhisperModel

wav, out, lang = sys.argv[1], sys.argv[2], sys.argv[3]
names = sys.argv[4] if len(sys.argv) > 4 else ""
model = "small.en" if lang == "en" else "small"
m = WhisperModel(model, device="cpu", compute_type="int8", cpu_threads=2)
raw = subprocess.run([os.environ.get("FFMPEG", "ffmpeg"), "-v", "error", "-i", wav, "-ac", "1", "-ar", "16000",
                      "-f", "s16le", "-"], capture_output=True).stdout
audio = np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0
segs, _ = m.transcribe(audio, language=lang, word_timestamps=True, beam_size=5, initial_prompt=names or None)
words = [{"w": w.word.strip(), "s": round(w.start, 2), "e": round(w.end, 2)} for s in segs for w in s.words]
json.dump(words, open(out, "w", encoding="utf8"), ensure_ascii=False, indent=0)
print(" ".join(f"{x['w']}@{x['s']}" for x in words))
