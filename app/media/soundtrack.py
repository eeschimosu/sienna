#!/usr/bin/env python3
"""Original 15 s score for the playground film, synthesised from sine waves and noise. No samples.

Same grid as film.tsx: 96 BPM, 24 beats. Usage: soundtrack.py out.wav
"""
import math
import random
import sys
import wave
from array import array

RATE = 48000
BEAT = 0.625
LENGTH = 15.0
N = int(RATE * LENGTH)
left = [0.0] * N
right = [0.0] * N
random.seed(7)


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def add(start, dur, fn, gain, pan=0.0):
    a, b = gain * math.sqrt((1 - pan) / 2), gain * math.sqrt((1 + pan) / 2)
    i0 = int(start * RATE)
    for i in range(min(int(dur * RATE), N - i0)):
        v = fn(i / RATE)
        left[i0 + i] += a * v
        right[i0 + i] += b * v


def marimba(at, midi, gain=0.3, pan=0.0):
    w = 2 * math.pi * hz(midi)

    def tone(t):
        attack = min(1.0, t / 0.003)
        return attack * (
            math.sin(w * t) * math.exp(-t * 4.2)
            + 0.28 * math.sin(3.93 * w * t) * math.exp(-t * 15)
            + 0.08 * math.sin(9.2 * w * t) * math.exp(-t * 40)
        )

    add(at * BEAT, 1.5, tone, gain, pan)


def pad(at, beats, notes, gain=0.05):
    dur = beats * BEAT + 0.5
    for n, midi in enumerate(notes):
        w = 2 * math.pi * hz(midi)

        def tone(t, w=w):
            env = min(1.0, t / 0.45) * min(1.0, max(0.0, dur - t) / 0.5)
            return env * (math.sin(w * t) + math.sin(w * 1.003 * t) + 0.25 * math.sin(2 * w * t))

        add(at * BEAT, dur, tone, gain, (-0.5, 0.0, 0.5, 0.2)[n % 4])


def thud(at, gain=0.42):
    add(at * BEAT, 0.45, lambda t: math.sin(2 * math.pi * (52 * t + 3.2 * (1 - math.exp(-t * 28)))) * math.exp(-t * 9), gain)


def noise(start, dur, env, gain, smooth, pan=0.0):
    last = [0.0]

    def tone(t):
        last[0] += smooth * (random.uniform(-1, 1) - last[0])
        return last[0] * env(t)

    add(start, dur, tone, gain, pan)


def tick(at, gain=0.05):
    noise(at * BEAT, 0.06, lambda t: math.exp(-t * 80), gain, 0.8, 0.3)


def swell(centre, half, gain):
    noise(centre - half, 2 * half, lambda t: math.sin(math.pi * t / (2 * half)) ** 2, gain, 0.09)


# Harmony: D, Bm, a suspended bar for the failing contrast, home, then G A Bm A D
pad(0, 4, (50, 57, 66, 69))
pad(4, 4, (47, 54, 62, 69))
pad(8, 2, (46, 53, 62, 64))
pad(10, 2, (50, 57, 66, 69))
pad(12, 2, (43, 55, 62, 71))
pad(14, 2.5, (45, 57, 61, 69))
pad(16.5, 3.5, (47, 54, 62, 66), 0.06)
pad(20, 4, (38, 50, 57, 66), 0.075)

# The dot, then the words
marimba(0, 62, 0.34)
for at, midi in ((0.5, 69), (1, 74), (1.5, 78), (3.2, 69), (3.7, 74)):
    marimba(at, midi, 0.24, 0.25)
# Accent tokens change on 5, 6 and 7 with a small walking figure
for at, midi in ((4, 66), (4.5, 71), (5, 74), (5.5, 71), (6, 78), (6.5, 74), (7, 81), (7.5, 78)):
    marimba(at, midi, 0.26, 0.3 if at % 1 else -0.3)
# Contrast fails: B flat against the key. The click resolves it
marimba(8, 70, 0.32)
marimba(8.5, 64, 0.26)
marimba(9.25, 70, 0.2)
noise(10 * BEAT, 0.03, lambda t: math.exp(-t * 200), 0.32, 0.6)
for n, midi in enumerate((62, 69, 74, 78)):
    marimba(10 + n * 0.12, midi, 0.28, -0.3 + n * 0.2)
# One phrase per component
for at, midi in (
    (12, 67), (12.5, 74), (12.75, 79), (13, 71), (13.5, 74), (13.75, 83),
    (14, 69), (14.5, 76), (14.75, 81), (15, 73), (15.5, 76), (15.75, 85),
):
    marimba(at, midi, 0.27, 0.35 if at % 1 else -0.2)
# Both lights: low and sparse
for at, midi in ((16.6, 59), (17.5, 66), (18.2, 74), (19, 73), (19.5, 69)):
    marimba(at, midi, 0.3, 0.2)
# Name, then the full stop
for n, midi in enumerate((50, 62, 69, 74)):
    marimba(20 + n * 0.08, midi, 0.3, -0.3 + n * 0.2)
marimba(21, 86, 0.3)
marimba(22, 81, 0.13, 0.4)

for at in (4, 6, 10, 12, 13, 14, 15, 16.5, 20):
    thud(at)
for n in range(16):
    tick(12 + n * 0.25, 0.09 if n % 2 else 0.05)
swell(2.35, 0.35, 0.35)
swell(10.75, 0.45, 0.55)
swell(12.75, 0.4, 0.5)

out = array("h")
for i in range(N):
    t = i / RATE
    fade = min(1.0, max(0.0, (LENGTH - t) / 0.9))
    for v in (left[i], right[i]):
        out.append(int(32000 * math.tanh(v * 0.9) * fade))
with wave.open(sys.argv[1], "wb") as f:
    f.setnchannels(2)
    f.setsampwidth(2)
    f.setframerate(RATE)
    f.writeframes(out.tobytes())
