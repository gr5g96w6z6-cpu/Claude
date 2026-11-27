import { Easing, interpolate } from "remotion";

/** Courbes d'animation « cinéma » partagées. */
export const E = {
  // accélération / décélération longue, typée caméra de pub
  cine: Easing.bezier(0.65, 0, 0.35, 1),
  // départ franc, arrivée très douce (révélations)
  out: Easing.bezier(0.16, 1, 0.3, 1),
  // entrée douce, sortie brusque (whip, recul rapide)
  in: Easing.bezier(0.7, 0, 0.84, 0),
  // UI iOS
  ios: Easing.bezier(0.32, 0.72, 0, 1),
  soft: Easing.bezier(0.45, 0, 0.55, 1),
  linear: Easing.linear,
};

/** interpolate clampé des deux côtés. */
export const ip = (
  f: number,
  input: number[],
  output: number[],
  easing: ((t: number) => number) | ((t: number) => number)[] = E.cine,
) =>
  interpolate(f, input, output, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easing as never,
  });

/** 0→1 entre a et b. */
export const prog = (f: number, a: number, b: number, easing = E.cine) => ip(f, [a, b], [0, 1], easing);

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Bruit 1D lisse et déterministe (flottement d'objets, micro-mouvements). */
export const smoothNoise = (t: number, seed = 0) => {
  const s = (x: number) => {
    const v = Math.sin(x * 127.1 + seed * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const i = Math.floor(t);
  const fr = t - i;
  const u = fr * fr * (3 - 2 * fr);
  return lerp(s(i), s(i + 1), u) * 2 - 1;
};
