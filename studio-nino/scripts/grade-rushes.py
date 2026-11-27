#!/usr/bin/env python3
"""
Étalonnage « Warm Cinematic Luxury » des rushes Studio Nino — un réglage par plan.

Usage : python3 scripts/grade-rushes.py <IMG_6836.mov> <IMG_5870.mov>
Sortie : public/media/rushes-warm/*.mp4 (1080 × 1920, H.264, sans son).
Les rushes de la version précédente (public/media/rushes/) ne sont pas modifiés.

Analyse des originaux (luminance, balance des médiums, carnations mesurées sur visage / mains) :
  IMG_6836 — sculpt, precision, finish, texture : sous-exposé (médiane 0,37–0,42), fluorescents
    blancs, peau riche (teinte 24–25°, sat. 0,45 ; mains du barbier 13°, un peu rouges).
  IMG_5870 — fade, result : surexposé (médiane 0,62, crêtes 0,97 proches de l'écrêtage),
    blancs froids, peau pâle et jaune (teinte 31–32°, sat. 0,21).
Cible commune (mesurée après étalonnage) : noirs denses non écrasés (p1 0,01–0,04), médiums
0,45–0,56, hautes lumières adoucies (p99 0,82–0,86), balance ambrée / dorée, carnations 21–28°.

Chaîne par plan : balance des blancs (colortemperature) → courbe de tons (pied débouché, épaule
douce) → protection des carnations (selectivecolor) → saturation → piqué des cheveux (unsharp
sur la luminance) → grain argentique très léger (bruit temporel).
"""
import os
import subprocess
import sys


def chain(temp, mix, curve, selective, sat, sharp):
    return ",".join([
        "format=gbrp16le",
        f"colortemperature=temperature={temp}:mix={mix}:pl=0.6",
        f"curves=master='{curve}'",
        "format=gbrp",
        f"selectivecolor={selective}",
        f"eq=saturation={sat}",
        # sortie SDR BT.709 explicite : les sources iPhone sont en HDR (HLG / BT.2020) et ce marquage,
        # s'il était conservé, déclencherait un tone mapping HDR→SDR du navigateur (dérive orangée)
        "scale=out_color_matrix=bt709:out_range=tv",
        "format=yuv420p",
        f"unsharp=5:5:{sharp}:5:5:0",
        "noise=c0s=2:c0f=t",
    ])


A_CURVE = "0/0 0.05/0.05 0.15/0.17 0.25/0.32 0.5/0.6 0.75/0.8 0.9/0.87 1/0.92"
A_SKIN = "reds='0 0.06 0.06 0':yellows='0 0 -0.05 0'"
B_SKIN = "reds='-0.04 0.04 0.06 0':yellows='0 0.02 -0.04 0'"

# id : (source, début s, durée s, recadrage 9:16, étalonnage, fichier)
SHOTS = {
    # IMG_6836 : éclaircir, réchauffer la balance, calmer les rouges déjà présents dans la peau
    "sculpt": ("A", 0.6, 1.9, "1350:2400:520:900", chain(4600, 0.62, A_CURVE, A_SKIN, 0.88, 0.45), "rush-01-sculpt"),
    "precision": ("A", 3.3, 2.0, "1215:2160:930:1250",
                  chain(4700, 0.6, "0/0 0.05/0.05 0.15/0.16 0.25/0.3 0.5/0.57 0.75/0.78 0.9/0.86 1/0.92",
                        "reds='0.05 0.1 0.08 0':yellows='0 0 -0.05 0'", 0.86, 0.5), "rush-02-precision"),
    "finish": ("A", 6.8, 2.7, "1620:2880:180:620",
               chain(4600, 0.62, "0/0 0.05/0.05 0.15/0.165 0.25/0.31 0.5/0.58 0.75/0.79 0.9/0.86 1/0.92", A_SKIN, 0.88, 0.45),
               "rush-03-finish"),
    "texture": ("A", 9.6, 2.3, "1080:1920:560:1050",
                chain(4600, 0.62, "0/0 0.05/0.052 0.15/0.175 0.25/0.33 0.5/0.6 0.75/0.8 0.9/0.87 1/0.92", A_SKIN, 0.88, 0.6),
                "rush-04-texture"),
    # IMG_5870 : baisser les médiums, épaule marquée (blancs ivoire), balance chaude, carnations ravivées
    "fade": ("B", 4.9, 2.8, "720:1280:250:430",
             chain(4700, 0.62, "0/0 0.08/0.07 0.3/0.26 0.55/0.49 0.75/0.69 0.9/0.82 1/0.9", B_SKIN, 1.18, 0.55), "rush-05-fade"),
    "result": ("B", 0.2, 3.9, "1080:1920:0:0",
               chain(4700, 0.62, "0/0 0.08/0.072 0.3/0.27 0.55/0.5 0.75/0.7 0.9/0.83 1/0.9", B_SKIN, 1.24, 0.4), "result"),
}


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    src = {"A": sys.argv[1], "B": sys.argv[2]}
    out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public/media/rushes-warm")
    os.makedirs(out, exist_ok=True)
    procs = []
    for sid, (s, ss, dur, crop, grade, name) in SHOTS.items():
        vf = f"crop={crop},scale=1080:1920:flags=lanczos,{grade}"
        cmd = ["ffmpeg", "-loglevel", "error", "-y", "-ss", str(ss), "-t", str(dur), "-i", src[s], "-vf", vf, "-an",
               "-c:v", "libx264", "-crf", "14", "-preset", "slow", "-g", "12", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
               "-movflags", "+faststart", os.path.join(out, f"{name}.mp4")]
        procs.append((sid, subprocess.Popen(cmd)))
    for sid, p in procs:
        if p.wait() != 0:
            sys.exit(f"échec : {sid}")
        print(f"  ✓ {sid}")


if __name__ == "__main__":
    main()
