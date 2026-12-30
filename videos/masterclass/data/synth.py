"""Original music beds and sound effects, synthesized from scratch (numpy)."""
import numpy as np, wave, sys
SR = 44100
def save(name, x):
    x = np.clip(x, -1, 1); x = (x * 32767).astype(np.int16)
    st = np.stack([x, x], 1) if x.ndim == 1 else x
    with wave.open(f'public/{name}', 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
def t_(d): return np.arange(int(SR * d)) / SR
def lp(x, a):  # one-pole low-pass
    y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x): s += a * (v - s); y[i] = s
    return y
rng = np.random.default_rng(3)
mid = lambda n: 440 * 2 ** ((n - 69) / 12)

def bed_fc(d):  # dark cinematic pad + soft pulse
    t = t_(d); x = np.zeros_like(t)
    chords = [[45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59], [40, 47, 52, 55]]
    seg = 8.0
    for k, ch in enumerate(chords * 4):
        s0 = k * seg
        if s0 >= d: break
        m = (t >= s0 - 1) & (t < s0 + seg + 1)
        env = np.clip((t[m] - (s0 - 1)) / 1.5, 0, 1) * np.clip((s0 + seg + 1 - t[m]) / 1.5, 0, 1)
        for n in ch:
            f = mid(n)
            x[m] += env * 0.05 * (np.sin(2 * np.pi * f * t[m]) + 0.3 * np.sin(2 * np.pi * f * 2.003 * t[m]))
    pulse = 0.06 * np.sin(2 * np.pi * 55 * t) * np.exp(-((t % 0.5) * 9)) * (t > 3.8)
    x = lp(x + pulse, 0.08)
    x *= np.clip(t / 2, 0, 1) * np.clip((d - t) / 2.5, 0, 1)
    return x * 0.9

def bed_iv(d):  # bright, friendly pluck arpeggio + soft bass
    t = t_(d); x = np.zeros_like(t)
    prog = [[60, 64, 67, 72], [57, 60, 64, 69], [65, 69, 72, 77], [67, 71, 74, 79]]
    step = 0.25
    for i in range(int(d / step)):
        s0 = i * step; ch = prog[(i // 16) % 4]; n = ch[[0, 1, 2, 3, 2, 1, 2, 3][i % 8]]
        m = (t >= s0) & (t < s0 + 1.2); tt = t[m] - s0
        x[m] += 0.07 * np.sin(2 * np.pi * mid(n) * tt) * np.exp(-tt * 6)
        if i % 8 == 0:
            m2 = (t >= s0) & (t < s0 + 2); tt2 = t[m2] - s0
            x[m2] += 0.08 * np.sin(2 * np.pi * mid(ch[0] - 24) * tt2) * np.exp(-tt2 * 1.5)
    x *= np.clip(t / 1.5, 0, 1) * np.clip((d - t) / 2.5, 0, 1)
    return x

def whoosh(d=0.7):
    t = t_(d); n = rng.standard_normal(len(t))
    env = np.sin(np.pi * t / d) ** 2
    a = 0.02 + 0.25 * (t / d)
    y = np.empty_like(n); s = 0.0
    for i, v in enumerate(n): s += a[i] * (v - s); y[i] = s
    return 0.9 * y * env
def pop(f=880, d=0.18):
    t = t_(d); return 0.45 * np.sin(2 * np.pi * f * t * (1 + 0.6 * np.exp(-t * 40))) * np.exp(-t * 22)
def impact(d=1.6):
    t = t_(d)
    return 0.8 * np.sin(2 * np.pi * (45 + 60 * np.exp(-t * 10)) * t) * np.exp(-t * 3) + 0.2 * lp(rng.standard_normal(len(t)), 0.05) * np.exp(-t * 6)
def riser(d=1.5):
    t = t_(d); f = 200 + 900 * (t / d) ** 2
    return 0.18 * np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / d) ** 2
def tick(d=0.05):
    t = t_(d); return 0.4 * np.sin(2 * np.pi * 2200 * t) * np.exp(-t * 120)
def chime():
    t = t_(1.4); return sum(0.12 * np.sin(2 * np.pi * mid(n) * t) * np.exp(-t * 3) for n in (72, 76, 79, 84))

if __name__ == '__main__':
    dfc, div = float(sys.argv[1]), float(sys.argv[2])
    save('bed_fc.wav', bed_fc(dfc)); save('bed_iv.wav', bed_iv(div))
    save('sfx_whoosh.wav', whoosh()); save('sfx_pop.wav', pop()); save('sfx_pop_lo.wav', pop(520))
    save('sfx_impact.wav', impact()); save('sfx_riser.wav', riser()); save('sfx_tick.wav', tick()); save('sfx_chime.wav', chime())
    print('ok')
