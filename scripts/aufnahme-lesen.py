#!/usr/bin/env python3
"""Wertet eine Aufnahme aus dem Spiel aus: Notizen als Text, je Notiz ein Bildbogen, Bildrate je Ansicht.

Aufruf:  python3 scripts/aufnahme-lesen.py aufnahme.zip [weitere Teile.zip] [--aus ordner]
Braucht ffmpeg. Für die Stimme einmalig:  pip install sherpa-onnx numpy  und das deutsche Modell (610 MB) entpackt in ~/asr:
  https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-small.tar.bz2
Zuerst den Text lesen, dann nur die Bildbögen der Notizen öffnen, um die es geht. stand.json je Notiz ist ein ladbarer Spielstand.
"""
import json, os, subprocess, sys, zipfile
from collections import defaultdict

args = sys.argv[1:]
out = args.pop(args.index("--aus") + 1) if "--aus" in args else "/tmp/aufnahme"
zips = [a for a in args if a != "--aus"]
if not zips:
    sys.exit(__doc__)
os.makedirs(out, exist_ok=True)
for z in zips:
    zipfile.ZipFile(z).extractall(out)  # extractall lässt keine Pfade nach außen zu


def inside(name):
    path = os.path.realpath(os.path.join(out, name))
    return path if path.startswith(os.path.realpath(out) + os.sep) else None


def listen():
    base = os.path.expanduser("~/asr/sherpa-onnx-whisper-small/small-")
    try:
        import numpy as np, sherpa_onnx
        rec = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=base + "encoder.int8.onnx", decoder=base + "decoder.int8.onnx", tokens=base + "tokens.txt", language="de", num_threads=4)
    except Exception as e:
        print("Stimme nicht ausgewertet:", e)
        return None

    def run(path):
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
        x, text = np.frombuffer(raw, np.float32), []
        for i in range(0, len(x), 16000 * 28):
            s = rec.create_stream()
            s.accept_waveform(16000, x[i:i + 16000 * 28])
            rec.decode_stream(s)
            text.append(s.result.text.strip())
        return " ".join(text)
    return run


clock = lambda ms: f"{ms // 60000}:{ms // 1000 % 60:02d}"
rows = [json.loads(l) for l in open(os.path.join(out, "protokoll.jsonl"), encoding="utf-8") if l.strip()]
start = rows[0]
print(f"{start['start']} · {start['w']}x{start['h']} (x{start['dpr']}) · {start['browser']}")
rate = defaultdict(list)
for r in rows:
    if "fps" in r and "view" in r:
        rate[r["view"], r["video"]].append(r)
    for k in ("video", "probe"):
        if k in r and "view" not in r:
            print(clock(r["t"]), k, json.dumps({a: b for a, b in r.items() if a != "t"}, ensure_ascii=False))
for (view, video), rs in sorted(rate.items()):
    f = sorted(r["fps"] for r in rs)
    print(f"Bildrate {view}{'' if video else ' (ohne Video)'}: Mitte {f[len(f) // 2]}, tiefste {f[0]}, längstes Bild {max(r['worst'] for r in rs)} ms, {len(rs) * 5} s")

hear = None
for n in json.load(open(os.path.join(out, "notizen.json"), encoding="utf-8")):
    near = [r["fps"] for r in rows if "fps" in r and "view" in r and n["t"] - 15000 <= r["t"] <= n["end"] + 5000]
    print(f"\nNotiz {n['n']} · {clock(n['t'])} · Tag {n['day']} · {n['view']}{' · ' + n['link'] if n.get('link') else ''} · Bilder/s {near}")
    if n.get("text"):
        print("  geschrieben:", n["text"])
    voice = inside(n["voice"]) if n.get("voice") else None
    if voice and os.path.exists(voice):
        hear = hear if hear is not None else (listen() or False)
        if hear:
            print("  gesagt:", hear(voice))
    for c in n.get("clips", []):
        clip = inside(c["file"])
        if not clip or not os.path.exists(clip):
            print("  Video liegt in einem anderen Teil:", c["file"])
            continue
        sheet = clip[:-5] + ".jpg"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", clip, "-vf", "setpts=PTS-STARTPTS,fps=1/2,scale=480:-2,tile=3x4", "-frames:v", "1", sheet])
        print("  Bildbogen, alle 2 Sekunden:", sheet)
