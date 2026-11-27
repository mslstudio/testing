"""Synthesise the sound-design layer (transition whooshes + hits) to public/audio/sfx.wav.
Music and voiceover are separate tracks; this sits quietly underneath them.

Times match src/script.ts. Run: python3 scripts/make_audio.py
"""
import wave
from pathlib import Path

import numpy as np

SR = 48000
DUR = 39.0
N = int(SR * DUR)
rng = np.random.default_rng(400)
t = np.arange(N) / SR
L = np.zeros(N)
R = np.zeros(N)

SCENE_STARTS = [2.9, 5.95, 9.95, 12.7, 16.15, 18.8, 21.4, 23.8, 27.15, 30.2, 32.85]
# local scene-start helper
S = dict(zip(['bike', 'piston', 'cams', 'tacho', 'torque', 'gears', 'forks', 'brakes', 'tech', 'road', 'finale'], SCENE_STARTS))
OVERLAP = 0.45


def bandpass(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x))


def place(sig, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    j = min(N, i + len(sig))
    if i >= N or j <= 0:
        return
    s = sig[: j - i] * gain
    L[i:j] += s * np.sqrt(0.5 * (1 - pan))
    R[i:j] += s * np.sqrt(0.5 * (1 + pan))


def env(n, attack, release):
    e = np.ones(n)
    a = int(attack * SR)
    r = int(release * SR)
    if a:
        e[:a] = np.linspace(0, 1, a)
    if r:
        e[-r:] *= np.exp(-np.linspace(0, 6, r))
    return e


# --- Whooshes on every scene change ---
for k, b in enumerate(SCENE_STARTS):
    n = int(0.9 * SR)
    noise = bandpass(rng.standard_normal(n), 250, 4500)
    x = np.linspace(0, 1, n)
    e = np.exp(-((x - 0.42) / 0.16) ** 2)
    w = noise * e / np.abs(noise).max()
    place(w, b - 0.32 + OVERLAP / 2, 0.22, pan=0.5 if k % 2 else -0.5)

# --- Intro dot "ping" and final ping (loop point) ---
for at, g in [(0.2, 0.16), (S['finale'] + 4.6, 0.14)]:
    n = int(1.2 * SR)
    x = np.arange(n) / SR
    s = (np.sin(2 * np.pi * 1760 * x) + 0.4 * np.sin(2 * np.pi * 2640 * x)) * np.exp(-x * 5)
    place(s, at, g)

# --- Piston: firing thumps ---
for at in [S['piston'] + 0.05, S['piston'] + 1.87, S['piston'] + 3.69]:
    n = int(0.35 * SR)
    x = np.arange(n) / SR
    s = np.sin(2 * np.pi * (70 - 30 * x) * x) * np.exp(-x * 14) + bandpass(rng.standard_normal(n), 100, 900) * 0.15 * np.exp(-x * 30)
    place(s, at, 0.5)

# --- Tacho: single-cylinder rev up and settle ---
start = S['tacho'] + 0.4
n = int(2.4 * SR)
x = np.arange(n) / SR
f = np.where(x < 1.1, 22 + 48 * (x / 1.1) ** 1.6, 70 - 40 * (1 - np.exp(-(x - 1.1) * 2.5)))
ph = 2 * np.pi * np.cumsum(f) / SR
rev = sum(np.sin(k * ph) / k ** 1.1 for k in range(1, 14))
pulse = 0.6 + 0.4 * np.maximum(0, np.cos(ph)) ** 6
rev = rev * pulse
rev += bandpass(rng.standard_normal(n), 200, 2500) * 0.25 * pulse
rev *= np.clip(x / 0.08, 0, 1) * np.clip((2.4 - x) / 0.9, 0, 1)
place(rev / np.abs(rev).max(), start, 0.26)

# --- Torque: ratchet clicks as the wrench turns ---
for k in range(7):
    m = int(0.03 * SR)
    s = bandpass(rng.standard_normal(m), 1500, 7000) * np.exp(-np.arange(m) / SR * 160)
    place(s / np.abs(s).max(), S['torque'] + 0.35 + k * 0.14, 0.12, pan=-0.2)

# --- Gearbox: six shift clicks ---
for g in range(1, 6):
    at = S['gears'] + 0.3 + g * 0.34
    m = int(0.06 * SR)
    xx = np.arange(m) / SR
    s = bandpass(rng.standard_normal(m), 800, 5000) * np.exp(-xx * 90) + 0.6 * np.sin(2 * np.pi * 180 * xx) * np.exp(-xx * 50)
    place(s / np.abs(s).max(), at, 0.22, pan=0.25)

# --- Forks: bump thuds ---
for at in [S['forks'] + 0.55, S['forks'] + 1.6]:
    m = int(0.4 * SR)
    xx = np.arange(m) / SR
    s = np.sin(2 * np.pi * (85 - 40 * xx) * xx) * np.exp(-xx * 11)
    place(s, at, 0.45)

# --- Brakes: pad bite + ABS ticks ---
m = int(0.5 * SR)
xx = np.arange(m) / SR
s = bandpass(rng.standard_normal(m), 1800, 7000) * np.exp(-xx * 7)
place(s / np.abs(s).max(), S['brakes'] + 0.3, 0.12)
for k in range(6):
    mm = int(0.05 * SR)
    xx = np.arange(mm) / SR
    place(np.sin(2 * np.pi * 900 * xx) * np.exp(-xx * 80), S['brakes'] + 0.4 + k * 0.28, 0.08)

# --- Ride-by-wire: soft data blips ---
for k in range(7):
    mm = int(0.05 * SR)
    xx = np.arange(mm) / SR
    place(np.sin(2 * np.pi * 2400 * xx) * np.exp(-xx * 70), S['tech'] + 0.3 + k * 0.33, 0.06, pan=(-1) ** k * 0.4)

# --- Finale: swell into a sub boom on "Big character." ---
m = int(1.0 * SR)
xx = np.linspace(0, 1, m)
sw = bandpass(rng.standard_normal(m), 300, 6000) * xx ** 3
place(sw / np.abs(sw).max(), S['finale'] + 1.25 - 1.0, 0.16)
m = int(2.2 * SR)
xx = np.arange(m) / SR
boom = np.sin(2 * np.pi * np.cumsum(80 * np.exp(-xx * 1.3) + 32) / SR) * np.exp(-xx * 1.6)
boom += bandpass(rng.standard_normal(m), 60, 400) * 0.3 * np.exp(-xx * 8)
place(boom / np.abs(boom).max(), S['finale'] + 1.25, 0.55)
# camera dive whoosh
m = int(1.6 * SR)
xx = np.linspace(0, 1, m)
dive = bandpass(rng.standard_normal(m), 400, 8000) * np.sin(np.pi * xx) ** 2
place(dive / np.abs(dive).max(), S['finale'] + 2.2, 0.2)

# --- Master ---
mix = np.stack([L, R], axis=1)
mix /= np.abs(mix).max() / 0.89
out = Path(__file__).resolve().parent.parent / 'public' / 'audio' / 'sfx.wav'
out.parent.mkdir(parents=True, exist_ok=True)
with wave.open(str(out), 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype('<i2').tobytes())
print('wrote', out)
