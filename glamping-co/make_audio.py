"""Mix voice, synthesized SFX and an ambient music bed. Cue times come from cues.json (same source as the visuals)."""
import json, numpy as np, soundfile as sf
SR = 48000; V0 = .12; c = json.load(open('cues.json')); N = int(c['dur'] * SR); R = np.random.default_rng(3)
meta = json.load(open('audio_meta.json')); L = {l['id']: (l['start'] + V0, l['end'] + V0) for l in meta['lines']}
word = lambda l, p: next(w['start'] + V0 for w in meta['words'] if w['line'] == l and w['text'].lower().startswith(p))
tt = lambda d: np.arange(int(d * SR)) / SR
def filt(x, lo=None, hi=None):  # smooth FFT band filter
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); g = np.ones_like(f)
    if hi: g /= 1 + (f / hi) ** 4
    if lo: g *= 1 - 1 / (1 + (f / lo) ** 4)
    return np.fft.irfft(X * g, len(x))
noise = lambda d: R.standard_normal(int(d * SR))
def whoosh(d=.42, lo=300, hi=3800): t = tt(d); return filt(noise(d), lo, hi) * np.sin(np.pi * (t / d) ** .7) ** 2 * .5
def thump(): t = tt(.42); f = 48 + 95 * np.exp(-t * 26); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * .9 + filt(noise(.42), 800, 5000) * np.exp(-t * 60) * .25
def pop(): t = tt(.13); f = 420 + 520 * t / .13; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 34) * np.minimum(1, t * 400) * .55
def tick(): t = tt(.06); return (np.sin(2 * np.pi * 1900 * t) * .4 + filt(noise(.06), 2500, 9000) * .5) * np.exp(-t * 90)
def mark(): t = tt(.3); return filt(noise(.3), 1800, 7000) * np.sin(np.pi * t / .3) * (.6 + .4 * np.sin(2 * np.pi * 34 * t)) * .22
def no(): t = tt(.34); s = np.sign(np.sin(2 * np.pi * 150 * t)) * .22 + np.sin(2 * np.pi * 98 * t) * .4; return filt(s * np.exp(-t * 8) * np.minimum(1, t * 300), None, 1800)
def yes(): t = tt(.7); u = np.maximum(0, t - .1); return (np.sin(2 * np.pi * 659 * t) * np.exp(-t * 7) + (t > .1) * np.sin(2 * np.pi * 988 * u) * np.exp(-u * 6)) * .3
def off(): t = tt(.5); return np.sin(2 * np.pi * np.cumsum(330 * np.exp(-t * 2.4)) / SR) * np.exp(-t * 8) * .4 + filt(noise(.5), 300, 2000) * np.exp(-t * 22) * .3
def riser(d=1.5): t = tt(d); return filt(noise(d), 500, 6000) * (t / d) ** 2.4 * .3 + np.sin(2 * np.pi * np.cumsum(120 + 420 * (t / d) ** 2) / SR) * (t / d) ** 2 * .22
FX = {'cut': lambda: whoosh(.34, 500, 4200) * .5, 'whoosh': whoosh, 'thump': thump, 'pop': pop, 'tick': tick, 'mark': mark, 'no': no, 'yes': yes, 'off': off, 'riser': riser}
fx = np.zeros(N + SR * 3)
for n, t, v in c['sfx']:
    s = FX[n]() * v; i = int(max(0, t - (.12 if n in ('cut', 'whoosh') else .01)) * SR); fx[i:i + len(s)] += s
fx = fx[:N]
# room tone: night wind + crackling coals where the brazier is on screen
T = np.arange(N) / SR; wind = filt(R.standard_normal(N), 90, 520) * (.55 + .45 * np.sin(2 * np.pi * .13 * T + 1) * np.sin(2 * np.pi * .047 * T)); wind /= np.abs(wind).max()
crk = np.zeros(N)
for a, b, d in [(word('h2', 'tungku'), L['h2'][1], 26), (*L['k4'], 14), (L['o1'][0], L['o1'][1], 16), (L['p1'][0], L['p3'][1], 10)]:
    for x in R.uniform(a, b, int((b - a) * d)): k = tt(.018); s = filt(R.standard_normal(len(k)), 1200, 9000) * np.exp(-k * 300) * R.uniform(.1, .5); i = int(x * SR); crk[i:i + len(s)] += s[:max(0, N - i)]
# music: slow A-minor pads with a muted pulse, dropped out for the quiet morning reveal
BPM = 84; beat = 60 / BPM; bar = 4 * beat; ch = [[45, 52, 57, 60, 64], [41, 48, 57, 60, 65], [38, 50, 57, 62, 65], [40, 52, 56, 59, 64]]; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
mus = np.zeros(N + SR * 6)
for b in range(int(c['dur'] / bar) + 1):
    t = tt(bar + 1.2); env = np.minimum(1, t / 1.1) * np.clip((bar + 1.2 - t) / 1.2, 0, 1); s = np.zeros_like(t)
    for m in ch[b % 4]: s += sum(np.sin(2 * np.pi * hz(m) * k * (1 + dt) * t + m) / k ** 1.7 for k in (1, 2, 3) for dt in (-.0012, .0013)) * (.5 if m < 50 else .22)
    i = int(b * bar * SR); mus[i:i + len(s)] += filt(s * env, 45, 1500) * .2
    for q in range(8):
        u = tt(.3); p = np.sin(2 * np.pi * hz(ch[b % 4][0]) * u) * np.exp(-u * 13) * .3 + np.sin(2 * np.pi * hz(ch[b % 4][2 + q % 3] + 12) * u) * np.exp(-u * 18) * .1; j = int((b * bar + q * beat / 2) * SR); mus[j:j + len(p)] += p * (1 if q % 2 == 0 else .55)
mus = mus[:N]
g = np.interp(T, [0, .4, L['h2'][1], L['h3'][0], L['k1'][0] - .1, L['k1'][0] + .5, c['dur'] - 1.0, c['dur']], [.5, 1, 1, 0, 0, 1, 1, 0]); mus *= g
v, _ = sf.read('vo/vo.wav', dtype='float32'); vo = np.zeros(N); i = int(V0 * SR); vo[i:i + len(v)] = v[:N - i]
vo = filt(vo, 75, None); e = np.sqrt(np.convolve(vo ** 2, np.ones(4800) / 4800, 'same')); duck = 1 - .5 * np.clip(e / .06, 0, 1)
bed = mus * .34 * duck + wind * .045 * np.interp(T, [0, L['h3'][0], L['h3'][0] + .3, L['k1'][0], L['k1'][0] + 1, c['dur']], [1, 1, 1.7, 1.7, .5, .4]) + crk * .22
mix = vo * 1.25 + fx * .26 * (1 - .25 * np.clip(e / .06, 0, 1)) + bed
mix = np.tanh(mix * 1.1) / 1.1; mix[-2400:] *= np.linspace(1, 0, 2400); st = np.stack([mix + .012 * np.roll(bed, 400), mix - .012 * np.roll(bed, 400)], 1)
sf.write('out/mix.wav', st / max(1, np.abs(st).max() / .95), SR); db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print('RMS dB  suara', round(db(vo), 1), ' sfx', round(db(fx * .26), 1), ' latar', round(db(bed), 1))
