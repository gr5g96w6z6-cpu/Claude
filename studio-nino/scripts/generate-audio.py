#!/usr/bin/env python3
"""
STUDIO NINO — bande-son et sound design 100 % originaux, synthétisés.

Aucune banque de sons, aucune API : uniquement numpy.
Lit src/config/timeline.json pour caler la musique sur les moments clés.

Sorties :
  public/audio/music.wav          bande-son 25 s (électro cinématographique minimaliste)
  public/audio/sfx/*.wav          effets individuels, placés par SoundDesign.tsx

Usage : python3 scripts/generate-audio.py   (ou npm run audio)
"""
import json
import os
import wave

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TL = json.load(open(os.path.join(ROOT, "src/config/timeline.json")))
SR = 48000
FPS = TL["fps"]
DUR = TL["durationInFrames"] / FPS
BPM = TL["bpm"]
BEAT = 60.0 / BPM
KEYS = {k: v / FPS for k, v in TL["keys"].items()}
rng = np.random.default_rng(20251)

OUT = os.path.join(ROOT, "public/audio")
os.makedirs(os.path.join(OUT, "sfx"), exist_ok=True)


# ---------------------------------------------------------------- utilitaires
def t_axis(d):
    return np.arange(int(d * SR)) / SR


def noise(d):
    return rng.standard_normal(int(d * SR))


def fft_filter(x, lo=None, hi=None, slope=1.0):
    """Filtre passe-bande doux dans le domaine fréquentiel (pentes ~12 dB/oct)."""
    n = len(x)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1 / SR) + 1e-6
    g = np.ones_like(f)
    if lo:
        g *= 1 / np.sqrt(1 + (lo / f) ** (4 * slope))
    if hi:
        g *= 1 / np.sqrt(1 + (f / hi) ** (4 * slope))
    return np.fft.irfft(X * g, n)


def env_adsr(n, a, d, s, r, sustain_time):
    """Enveloppe en secondes → tableau de longueur n."""
    t = np.arange(n) / SR
    e = np.zeros(n)
    e = np.where(t < a, t / max(a, 1e-6), e)
    m = (t >= a) & (t < a + d)
    e = np.where(m, 1 - (1 - s) * (t - a) / max(d, 1e-6), e)
    m = (t >= a + d) & (t < a + d + sustain_time)
    e = np.where(m, s, e)
    m = t >= a + d + sustain_time
    e = np.where(m, s * np.exp(-(t - a - d - sustain_time) / max(r, 1e-6)), e)
    return e


def exp_dec(d, tau):
    return np.exp(-t_axis(d) / tau)


def reverb(x, seconds=2.4, mix=0.3, damp=4000, pre=0.012):
    """Réverbération par convolution avec une réponse impulsionnelle synthétique."""
    n_ir = int(seconds * SR)
    ir = rng.standard_normal(n_ir) * np.exp(-np.arange(n_ir) / SR * (6.9 / seconds))
    ir = fft_filter(ir, lo=180, hi=damp)
    ir[: int(pre * SR)] = 0
    ir /= np.sqrt(np.sum(ir**2)) + 1e-9
    n = len(x) + n_ir
    nfft = 1 << (n - 1).bit_length()
    wet = np.fft.irfft(np.fft.rfft(x, nfft) * np.fft.rfft(ir, nfft), nfft)[: len(x) + n_ir]
    out = np.zeros(len(x) + n_ir)
    out[: len(x)] += x * (1 - mix)
    out += wet * mix * 0.9
    return out


def stereo(mono, pan=0.0, width=0.0):
    """pan −1..1 ; width : micro-décalage (Haas) pour élargir."""
    l = mono * np.sqrt(0.5 * (1 - pan))
    r = mono * np.sqrt(0.5 * (1 + pan))
    if width > 0:
        s = int(width * SR)
        r = np.concatenate([np.zeros(s), r[:-s]]) if s > 0 else r
    return np.stack([l, r], axis=1)


def stereo_reverb(mono, **kw):
    a = reverb(mono, **kw)
    b = reverb(mono, **kw)  # IR différente → largeur naturelle
    n = max(len(a), len(b))
    return np.stack([np.pad(a, (0, n - len(a))), np.pad(b, (0, n - len(b)))], axis=1)


def place(buf, sig, at):
    i = int(at * SR)
    if sig.ndim == 1:
        sig = stereo(sig)
    end = min(len(buf), i + len(sig))
    if end > i:
        buf[i:end] += sig[: end - i]


def normalize(x, peak_db=-1.0):
    p = np.max(np.abs(x)) + 1e-9
    return x * (10 ** (peak_db / 20) / p)


def soft_clip(x, drive=1.0):
    return np.tanh(x * drive) / np.tanh(drive)


def write(path, x):
    if x.ndim == 1:
        x = stereo(x)
    x = np.clip(x, -1, 1)
    data = (x * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())
    print("  ✓", os.path.relpath(path, ROOT), f"{len(x) / SR:.2f}s")


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def glide_sine(f0, f1, d, curve=3.0):
    t = t_axis(d)
    k = (t / d) ** (1 / curve)
    f = f0 * (f1 / f0) ** k
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


# ---------------------------------------------------------------- SFX
def sfx_sub_boom():
    d = 3.0
    body = glide_sine(70, 31, d, curve=0.35) * exp_dec(d, 0.9)
    click = fft_filter(noise(d) * exp_dec(d, 0.004), lo=800, hi=6000) * 0.25
    x = soft_clip(body * 1.4 + click, 1.6)
    return normalize(stereo_reverb(x, seconds=2.8, mix=0.18, damp=1500), -1)


def sfx_shimmer():
    d = 2.6
    t = t_axis(d)
    x = np.zeros_like(t)
    for i, f in enumerate([2093, 2637, 3136, 3951, 4699, 6272]):
        ph = rng.uniform(0, 2 * np.pi)
        am = 0.6 + 0.4 * np.sin(2 * np.pi * (3 + i * 1.7) * t + ph)
        x += np.sin(2 * np.pi * f * t + ph) * am / (1 + i * 0.4)
    e = env_adsr(len(t), 0.6, 0.4, 0.6, 0.6, 0.4)
    air = fft_filter(noise(d), lo=6000, hi=14000) * 0.05
    x = (x * 0.12 + air) * e
    return normalize(stereo_reverb(x, seconds=3.0, mix=0.55, damp=9000), -6)


def band_sweep_noise(d, f_from, f_to, q=0.55, bands=16):
    """Bruit dont la bande passante glisse de f_from à f_to (whoosh)."""
    base = noise(d)
    t = t_axis(d)
    centers = np.geomspace(150, 12000, bands)
    pos = np.log(f_from) + (np.log(f_to) - np.log(f_from)) * (t / d)
    out = np.zeros_like(t)
    for c in centers:
        b = fft_filter(base, lo=c / 1.35, hi=c * 1.35)
        w = np.exp(-((np.log(c) - pos) ** 2) / (2 * q**2))
        out += b * w
    return out


def sfx_whoosh(d=1.3, f_from=300, f_to=5000, peak=0.6, pan_from=-0.7, pan_to=0.7):
    t = t_axis(d)
    x = band_sweep_noise(d, f_from, f_to)
    e = np.exp(-((t / d - peak) ** 2) / (2 * 0.17**2))
    x = x * e
    # panoramique en mouvement
    p = pan_from + (pan_to - pan_from) * (t / d)
    st = np.stack([x * np.sqrt(0.5 * (1 - p)), x * np.sqrt(0.5 * (1 + p))], axis=1)
    rv = stereo_reverb(x, seconds=1.6, mix=1.0, damp=6000) * 0.25
    out = np.zeros((len(rv), 2))
    out[: len(st)] += st
    out += rv
    return normalize(out, -3)


def sfx_screen_on():
    d = 1.4
    t = t_axis(d)
    x = sum(np.sin(2 * np.pi * f * t) * a for f, a in [(587.3, 0.5), (880, 0.35), (1318.5, 0.2), (1760, 0.1)])
    e = env_adsr(len(t), 0.25, 0.3, 0.5, 0.35, 0.2)
    x = x * e * 0.4 + fft_filter(noise(d), lo=4000, hi=12000) * e * 0.02
    return normalize(stereo_reverb(x, seconds=2.2, mix=0.45, damp=7000), -9)


def sfx_tap():
    d = 0.12
    t = t_axis(d)
    click = fft_filter(noise(d) * exp_dec(d, 0.0015), lo=1500, hi=9000)
    body = np.sin(2 * np.pi * 1150 * t) * exp_dec(d, 0.012) * 0.5
    thump = np.sin(2 * np.pi * 180 * t) * exp_dec(d, 0.01) * 0.4
    x = click * 0.6 + body + thump
    return normalize(stereo_reverb(x, seconds=0.5, mix=0.15, damp=8000), -10)


def sfx_swipe():
    d = 0.35
    t = t_axis(d)
    x = band_sweep_noise(d, 2500, 6500, q=0.5, bands=10)
    e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
    return normalize(stereo(x * e, width=0.004), -18)


def bell(f, d, tau=0.6):
    t = t_axis(d)
    parts = [(1, 1), (2.76, 0.35), (5.4, 0.16), (8.93, 0.06)]
    return sum(np.sin(2 * np.pi * f * r * t) * a * np.exp(-t / (tau / r**0.5)) for r, a in parts)


def sfx_confirm():
    d = 2.4
    x = np.zeros(int(d * SR))
    a = bell(midi(76), 1.8, 0.7)  # E5
    b = bell(midi(81), 2.0, 0.9)  # A5
    x[: len(a)] += a * 0.6
    i = int(0.11 * SR)
    x[i : i + len(b)] += b[: len(x) - i] * 0.7
    return normalize(stereo_reverb(x, seconds=2.6, mix=0.4, damp=8000), -5)


def metallic(d, freqs, taus, amps):
    t = t_axis(d)
    return sum(a * np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28)) * np.exp(-t / tau) for f, tau, a in zip(freqs, taus, amps))


def sfx_metal_shing():
    d = 2.6
    t = t_axis(d)
    # lame qu'on « tire » : friction qui gonfle puis résonance inharmonique
    scrape = fft_filter(noise(d), lo=3500, hi=11000) * np.exp(-((t - 0.32) ** 2) / (2 * 0.12**2))
    ring = metallic(d, [1873, 2961, 4412, 6118, 8290, 10750], [1.1, 0.9, 0.7, 0.55, 0.4, 0.3], [0.5, 0.45, 0.35, 0.3, 0.2, 0.12])
    ring *= np.clip((t - 0.3) / 0.05, 0, 1)
    sweep = glide_sine(3000, 6200, d, curve=1.2) * np.exp(-t / 0.5) * np.clip((t - 0.2) / 0.2, 0, 1) * 0.08
    x = scrape * 0.5 + ring * 0.35 + sweep
    return normalize(stereo_reverb(x, seconds=3.2, mix=0.45, damp=10000), -2)


def sfx_scissor_open():
    d = 0.6
    t = t_axis(d)
    fr = fft_filter(noise(d), lo=2500, hi=9000)
    rough = 0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 37 * t + 3 * np.sin(2 * np.pi * 5 * t)))
    e = np.sin(np.pi * np.clip(t / 0.42, 0, 1)) ** 1.5
    tick = metallic(d, [3400, 5600, 8100], [0.05, 0.035, 0.02], [0.6, 0.4, 0.3]) * (t > 0.43)
    x = fr * rough * e * 0.35 + np.roll(tick, 0) * 0.5
    return normalize(stereo_reverb(x, seconds=1.2, mix=0.2, damp=10000), -6)


def sfx_scissor_snip():
    """Fermeture de lames professionnelles : glissement court puis double « tchk » métallique."""
    d = 1.2
    t = t_axis(d)
    slide = fft_filter(noise(d), lo=3000, hi=12000) * np.clip(t / 0.05, 0, 1) * (t < 0.07) * 0.5
    x = slide.copy()
    for at, amp in [(0.068, 1.0), (0.083, 0.55)]:
        n = int(at * SR)
        dd = d - at
        trans = fft_filter(noise(dd) * exp_dec(dd, 0.0012), lo=2000, hi=16000) * 1.2
        ring = metallic(dd, [3120, 4870, 6340, 7930, 9800], [0.09, 0.07, 0.05, 0.04, 0.03], [0.7, 0.55, 0.5, 0.35, 0.25])
        seg = (trans + ring * 0.6) * amp
        m = min(len(seg), len(x) - n)
        x[n : n + m] += seg[:m]
    return normalize(stereo_reverb(x, seconds=1.4, mix=0.22, damp=12000), -1)


def sfx_impact():
    d = 4.0
    t = t_axis(d)
    sub = glide_sine(90, 28, d, curve=0.3) * exp_dec(d, 1.2)
    crack = fft_filter(noise(d) * exp_dec(d, 0.03), lo=300, hi=7000) * 0.6
    body = fft_filter(noise(d) * exp_dec(d, 0.25), lo=60, hi=500) * 0.4
    x = soft_clip(sub * 1.3 + crack + body, 1.8)
    return normalize(stereo_reverb(x, seconds=3.6, mix=0.3, damp=3000), -1)


def sfx_cut_tick():
    d = 0.6
    t = t_axis(d)
    thump = glide_sine(120, 45, d, curve=0.4) * exp_dec(d, 0.08)
    air = band_sweep_noise(d, 6000, 1500, q=0.6, bands=10) * np.exp(-t / 0.08)
    x = thump * 0.8 + air * 0.4
    return normalize(stereo_reverb(x, seconds=0.9, mix=0.2, damp=6000), -6)


# ---------------------------------------------------------------- MUSIQUE
def pad_chord(notes, d, detune=0.12, bright=1400):
    t = t_axis(d)
    x = np.zeros_like(t)
    for n in notes:
        f = midi(n)
        for k, dt in enumerate([-detune, 0, detune]):
            ff = f * 2 ** (dt / 12)
            ph = rng.uniform(0, 6.28)
            # dent de scie à bande limitée (8 harmoniques) → filtrée
            for h in range(1, 9):
                x += np.sin(2 * np.pi * ff * h * t + ph * h) / h * (0.92**h)
    x = fft_filter(x, lo=90, hi=bright)
    return x / (len(notes) * 3)


def kick(d=0.5):
    t = t_axis(d)
    body = glide_sine(140, 42, d, curve=0.25) * exp_dec(d, 0.18)
    click = fft_filter(noise(d) * exp_dec(d, 0.002), lo=1500, hi=8000) * 0.15
    return soft_clip(body + click, 1.5)


def hat(d=0.08, tau=0.012):
    return fft_filter(noise(d) * exp_dec(d, tau), lo=7000, hi=15000)


def pluck(n, d=0.9):
    t = t_axis(d)
    f = midi(n)
    x = sum(np.sin(2 * np.pi * f * h * t) * np.exp(-t * (3 + h * 2.5)) / h for h in range(1, 6))
    return x * np.clip(t / 0.003, 0, 1)


def sfx_dive():
    """Aspiration dans l'écran : souffle montant + glissando, coupé net à l'entrée dans la lumière."""
    d = 1.05
    t = t_axis(d)
    air = band_sweep_noise(d, 300, 12000, q=0.6, bands=16) * (t / d) ** 2.4
    tone = glide_sine(110, 880, d, curve=2.2) * (t / d) ** 2 * 0.25
    x = (air * 0.8 + tone) * np.clip((d - t) / 0.02, 0, 1)
    return normalize(stereo(x, width=0.01), -2)


def sfx_signature():
    """Signature sonore minimaliste : tintement d'acier + quinte grave, longue queue de réverbération."""
    d = 4.0
    t = t_axis(d)
    ping = metallic(d, [1568, 2349, 3136, 4699], [1.6, 1.1, 0.8, 0.5], [0.5, 0.3, 0.2, 0.1])
    low = (np.sin(2 * np.pi * midi(38) * t) + 0.5 * np.sin(2 * np.pi * midi(45) * t)) * np.exp(-t / 1.4) * np.clip(t / 0.08, 0, 1)
    x = ping * 0.45 + low * 0.35
    return normalize(stereo_reverb(x, seconds=4.5, mix=0.45, damp=6000), -2)


def music():
    n = int((DUR + 0.5) * SR)
    L = np.zeros((n, 2))
    t = np.arange(n) / SR
    S = {k: v["from"] / FPS for k, v in TL["scenes"].items()}
    words, phone, cut, final = S["words"], S["iphone"], S["haircut"], S["final"]
    result = KEYS["resultStart"]
    dive = KEYS["diveStart"]

    # 1. drone grave continu (D), respire avec les scènes
    drone = np.sin(2 * np.pi * midi(26) * t) * 0.5 + np.sin(2 * np.pi * midi(38) * t + 0.3) * 0.25
    denv = np.interp(t, [0, 0.4, words, phone - 0.05, phone, cut - 0.3, cut, result, final, final + 0.2, DUR - 0.6, DUR],
                     [0, 0.7, 0.85, 1, 0.35, 0.8, 1, 1, 0.9, 0.6, 0.4, 0])
    L += stereo(drone * denv * 0.34)

    # 2. nappes : Dm9 sombre → tension → groove → drop → révélation (accord ouvert) → résolution
    chords = [
        (0.0, [38, 50, 53, 57, 64]),
        (words, [43, 50, 55, 58, 62]),
        (phone, [46, 50, 53, 57, 62]),
        (KEYS["tapTime"], [43, 50, 53, 57, 58]),
        (cut, [50, 53, 57, 60, 64]),
        (cut + 2.0, [46, 50, 53, 57, 60]),
        (result, [50, 57, 62, 64, 69]),
        (final, [50, 57, 60, 64, 69]),
    ]
    for i, (st, notes) in enumerate(chords):
        en = chords[i + 1][0] if i + 1 < len(chords) else DUR
        d = en - st + 1.5
        p = pad_chord(notes, d, bright=700 if st < phone else (1200 if st < cut else 2000))
        e = env_adsr(len(p), 0.9 if st > 0 else 2.0, 0.5, 0.85, 0.9, max(0.1, en - st - 1.0))
        g = 0.2 if st < cut else 0.24
        L[int(st * SR) : int(st * SR) + len(p)] += stereo(p * e * g, width=0.011)[: n - int(st * SR)]

    # 3. pulsation feutrée pendant les mots (battement de cœur grave entre les coupes)
    for b in np.arange(words + BEAT, phone - 0.1, BEAT * 2):
        place(L, stereo(kick(0.45) * 0.14), b)

    # 4. groove léger pendant la réservation
    beats = np.arange(phone + BEAT, dive, BEAT / 2)
    arp = [69, 65, 74, 72, 69, 65, 77, 76]
    for i, b in enumerate(beats):
        place(L, stereo(pluck(arp[i % len(arp)], 0.8) * 0.075, pan=0.35 * (1 if i % 2 else -1)), b)
        if i % 2 == 0:
            place(L, stereo(kick(0.4) * 0.17), b)
        place(L, stereo(hat() * 0.03, pan=0.2), b + BEAT / 4)

    # 5. montée vers la plongée (dive) : riser + aspiration, coupure nette à l'entrée dans la lumière
    rs, rd = dive - 1.6, cut - (dive - 1.6)
    rt = t_axis(rd)
    riser = band_sweep_noise(rd, 400, 9000, q=0.7, bands=14) * (rt / rd) ** 2.2 * 0.16
    riser += glide_sine(midi(50), midi(74), rd, curve=1.0) * (rt / rd) ** 2 * 0.05
    place(L, stereo(riser, width=0.008), rs)

    # 6. DROP (14 → 21 s) : intensité croissante jusqu'à la révélation (19 s), puis plein régime
    bass_notes = [38, 38, 34, 36]
    t_bar = BEAT * 4
    b, i = cut, 0
    while b < final - 0.01:
        build = np.clip((b - cut) / (result - cut), 0, 1)
        full = 1.0 if b >= result else 0.0
        place(L, stereo(kick() * (0.45 + 0.15 * build)), b)
        note = bass_notes[int((b - cut) // t_bar) % 4]
        bt = t_axis(BEAT)
        bass = (np.sin(2 * np.pi * midi(note) * bt) + 0.3 * np.sin(2 * np.pi * midi(note) * 2 * bt)) * np.clip((bt - 0.05) / 0.12, 0, 1) * np.exp(-bt / 0.6)
        place(L, stereo(soft_clip(bass, 1.3) * (0.22 + 0.08 * build)), b)
        for s_ in range(4):
            amp = (0.03 + 0.03 * build) if s_ % 2 else 0.025 + 0.015 * build
            place(L, stereo(hat(0.06, 0.008 if s_ % 2 else 0.02) * amp, pan=0.25), b + s_ * BEAT / 4)
        if i % 2 == 1:
            snap = fft_filter(noise(0.25) * exp_dec(0.25, 0.03), lo=1200, hi=7000) * (0.08 + 0.06 * build + 0.04 * full)
            place(L, stereo_reverb(snap, seconds=1.2, mix=0.35, damp=7000) * 0.9, b)
        b += BEAT
        i += 1
    # riser de révélation juste avant le résultat final
    rd2 = 1.4
    rt2 = t_axis(rd2)
    place(L, stereo(band_sweep_noise(rd2, 600, 10000, q=0.7, bands=12) * (rt2 / rd2) ** 2.5 * 0.13), result - rd2)
    arp2 = [74, 77, 81, 79, 74, 72, 77, 76]
    for j, bb in enumerate(np.arange(cut, final - 0.01, BEAT / 2)):
        lvl = 0.035 + 0.035 * np.clip((bb - cut) / (result - cut), 0, 1)
        place(L, stereo(pluck(arp2[j % 8], 0.6) * lvl, pan=0.5 * np.sin(j)), bb)

    # 7. final : note tenue sur le logo, extinction douce
    lt = t_axis(DUR - KEYS["logoIn"])
    tone = np.sin(2 * np.pi * midi(62) * lt) + 0.5 * np.sin(2 * np.pi * midi(69) * lt) + 0.25 * np.sin(2 * np.pi * midi(74) * lt)
    tone *= np.clip(lt / 1.2, 0, 1) * np.clip((DUR - KEYS["logoIn"] - lt) / 1.5, 0, 1) * 0.05
    place(L, stereo(tone, width=0.012), KEYS["logoIn"])

    wet = np.stack([reverb(L[:, 0], 3.0, 1.0, 5000)[:n], reverb(L[:, 1], 3.0, 1.0, 5000)[:n]], axis=1)
    mix = L * 0.82 + wet * 0.3
    mix = mix[: int(DUR * SR)]
    fade = np.clip((DUR - np.arange(len(mix)) / SR) / 0.6, 0, 1)
    mix *= fade[:, None]
    return normalize(soft_clip(mix * 1.1, 1.2), -3)


def main():
    print("Génération du sound design STUDIO NINO…")
    S = os.path.join(OUT, "sfx")
    write(os.path.join(S, "sub-boom.wav"), sfx_sub_boom())
    write(os.path.join(S, "shimmer.wav"), sfx_shimmer())
    write(os.path.join(S, "whoosh-long.wav"), sfx_whoosh(1.4, 250, 5500, 0.6, -0.6, 0.6))
    write(os.path.join(S, "whoosh-in.wav"), sfx_whoosh(1.0, 200, 7000, 0.82, 0.0, 0.0))
    write(os.path.join(S, "whoosh-out.wav"), sfx_whoosh(0.9, 7000, 300, 0.18, 0.0, 0.0))
    write(os.path.join(S, "screen-on.wav"), sfx_screen_on())
    write(os.path.join(S, "tap.wav"), sfx_tap())
    write(os.path.join(S, "swipe.wav"), sfx_swipe())
    write(os.path.join(S, "confirm.wav"), sfx_confirm())
    write(os.path.join(S, "metal-shing.wav"), sfx_metal_shing())
    write(os.path.join(S, "scissor-open.wav"), sfx_scissor_open())
    write(os.path.join(S, "scissor-snip.wav"), sfx_scissor_snip())
    write(os.path.join(S, "impact.wav"), sfx_impact())
    write(os.path.join(S, "cut-tick.wav"), sfx_cut_tick())
    write(os.path.join(S, "dive.wav"), sfx_dive())
    write(os.path.join(S, "signature.wav"), sfx_signature())
    write(os.path.join(OUT, "music.wav"), music())


if __name__ == "__main__":
    main()
