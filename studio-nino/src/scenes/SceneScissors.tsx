import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { GlintStreak } from "../components/fx/GlintStreak";
import { Logo3D } from "../components/three/Logo3D";
import { Scissors3D } from "../components/three/Scissors3D";
import { Cam, Rig, StageCanvas, SweepLight } from "../components/three/Stage";
import { BRAND, COLORS, K } from "../config/brand";
import { E, ip, smoothNoise } from "../lib/anim";
import { SANS } from "../lib/fonts";

/**
 * SCÈNES 1 + 2 (0 → 6,75 s)
 * 1 · Ciseaux chromés en suspension, lumière qui les traverse, travelling orbital,
 *     logo officiel monumental en 3D derrière, les ciseaux passent devant les lettres.
 * 2 · Macro : ouvertures / fermetures au ralenti, chaque fermeture révèle un mot.
 * Deux couches WebGL (logo / ciseaux) partagent la même caméra : la couche arrière
 * reçoit un flou optique variable → vraie profondeur de champ.
 */

const LOGO_Z = -0.85;
const LOGO_W = 2.05;
const SNIPS = [K.snip1, K.snip2, K.snip3, K.finalSnip];
const OPENS = [K.open1, K.open2, K.open3, K.open4];

/** Angle d'ouverture : ouverture lente (ralenti), fermeture sèche calée sur le son. */
export const scissorsOpen = (f: number) => {
  for (let i = 0; i < SNIPS.length; i++) {
    const o = OPENS[i];
    const s = SNIPS[i];
    if (f >= o - 2 && f <= s + 1) {
      const max = i === 3 ? 0.78 : 0.62;
      const close = i === 3 ? 9 : 12;
      const opening = ip(f, [o, s - close - 4], [0, max], E.out);
      const closing = ip(f, [s - close, s], [0, 1], Easing.bezier(0.7, 0, 0.95, 0.5));
      return opening * (1 - closing);
    }
  }
  return f < K.open1 ? ip(f, [0, 120, 170], [0.1, 0.22, 0.0], E.soft) : 0;
};

/** Impulsion de chaque fermeture (0..1, décroissance rapide). */
export const snipKick = (f: number) =>
  SNIPS.reduce((acc, s) => Math.max(acc, f >= s ? Math.exp(-(f - s) / 7) : 0), 0);

type Shot = {
  cam: Cam;
  pos: THREE.Vector3;
  rot: THREE.Euler;
  open: number;
  env: number;
  sweepX: number;
  sweepI: number;
  logoGlow: number;
  logoEnv: number;
  logoSweepX: number;
  logoSweepI: number;
  logoBlur: number;
  blur: number;
};

const whipIn = Easing.bezier(0.75, 0, 0.15, 1);

export const computeScissors = (f: number): Shot => {
  const fl = smoothNoise(f / 80, 2) * 0.02;
  // trajectoire des ciseaux : traversent le logo de droite à gauche, devant les lettres
  const px = ip(f, [0, K.pullBackEnd], [0.62, -0.42], E.soft);
  const pos = new THREE.Vector3(px, -0.02 + fl, 0.18);
  const spin = ip(f, [0, K.pullBackEnd], [-0.9, 0.35], E.soft);
  const rot = new THREE.Euler(
    0.12 + smoothNoise(f / 120, 4) * 0.05,
    spin,
    ip(f, [0, K.pullBackEnd], [-1.05, -0.62], E.soft),
  );

  // ----- SCÈNE 1 : macro → recul révélant le logo -----
  const back = ip(f, [K.pullBackStart, K.pullBackEnd], [0, 1], E.cine);
  const near = pos.clone().add(new THREE.Vector3(0.12, 0.16, 0));
  const target = near.clone().lerp(new THREE.Vector3(0, 0.0, LOGO_Z + 0.3), back);
  let cam: Cam = {
    az: ip(f, [0, K.pullBackStart, K.pullBackEnd], [-1.05, -0.4, 0.04], [E.soft, E.cine]),
    el: ip(f, [0, K.pullBackEnd], [0.3, 0.03], E.soft),
    radius: ip(f, [0, K.pullBackStart, K.pullBackEnd], [1.15, 1.55, 7.2], [E.soft, E.cine]),
    target,
    roll: ip(f, [0, K.pullBackEnd], [-0.08, 0], E.soft),
  };

  let open = scissorsOpen(f);
  let env = ip(f, [0, 30, 90], [0.05, 0.35, 1.25], E.soft);
  let sweepX = ip(f, [K.lightSweep, 95], [-1.6, 1.8], E.cine);
  let sweepI = ip(f, [K.lightSweep, 30, 80, 105], [0, 26, 26, 0], E.soft);
  let logoGlow = ip(f, [K.logoWake, 140], [0, 1], E.soft);
  let logoEnv = ip(f, [K.logoWake, 140], [0.02, 1.6], E.soft);
  let logoSweepX = ip(f, [70, 176], [-3.2, 3.4], E.cine);
  let logoSweepI = ip(f, [70, 100, 150, 176], [0, 34, 34, 0], E.soft);
  let logoBlur = ip(f, [0, K.pullBackStart, 150], [7, 6, 0], E.soft);
  let blur = 0;

  // ----- SCÈNE 2 : plongée macro, cycles d'ouverture / fermeture -----
  if (f >= K.pullBackEnd) {
    const p = ip(f, [K.pullBackEnd, K.open1 + 6], [0, 1], whipIn);
    const settle = ip(f, [K.open1, K.finalSnip], [0, 1], E.linear);
    const kick = snipKick(f);
    rot.set(
      0.1 + smoothNoise(f / 120, 4) * 0.04,
      0.35 - 0.3 * settle,
      -0.62 + 0.2 * ip(f, [K.pullBackEnd, K.open2], [0, 1], E.soft),
    );
    const m = new THREE.Matrix4().makeRotationFromEuler(rot);
    const pivot = pos.clone().add(new THREE.Vector3(0, 0.12, 0).applyMatrix4(m));
    const macro: Cam = {
      az: 0.32 - 0.62 * settle + smoothNoise(f / 70, 8) * 0.02,
      el: 0.06 + smoothNoise(f / 90, 3) * 0.015,
      radius: ip(f, [K.open1, K.open4, K.finalSnip], [3.1, 2.7, 2.0], [E.soft, E.in]) * (1 - 0.025 * kick),
      target: pivot.clone().add(new THREE.Vector3(0, -0.42, 0)),
      roll: 0.02 * kick * Math.sin(f * 1.7),
    };
    cam = {
      az: cam.az + (macro.az - cam.az) * p,
      el: cam.el + (macro.el - cam.el) * p,
      radius: cam.radius + (macro.radius - cam.radius) * p,
      target: cam.target.clone().lerp(macro.target, p),
      roll: macro.roll,
    };
    open = scissorsOpen(f);
    env = 1.0 + 0.35 * kick;
    // le reflet glisse le long des lames à chaque ouverture
    const cyc = OPENS.findIndex((o, i) => f >= o - 10 && f <= SNIPS[i] + 10);
    if (cyc >= 0) {
      sweepX = pivot.x + ip(f, [OPENS[cyc] - 10, SNIPS[cyc]], [-1.1, 1.0], E.soft);
      sweepI = 16 + 14 * kick;
    } else {
      sweepX = pivot.x + 1;
      sweepI = 16;
    }
    logoGlow = 0.55;
    logoEnv = 0.7;
    logoSweepX = ip(f, [K.pullBackEnd, K.finalSnip], [-2, 2.5], E.linear);
    logoSweepI = 10;
    logoBlur = ip(f, [K.pullBackEnd, K.open1], [0, 12], E.soft);
    blur = ip(f, [K.pullBackEnd + 2, K.pullBackEnd + 14, K.open1 + 2], [0, 3.2, 0], E.soft);
  }

  return { cam, pos, rot, open, env, sweepX, sweepI, logoGlow, logoEnv, logoSweepX, logoSweepI, logoBlur, blur };
};

/** Mot révélé par une fermeture : « PRECISION. », « TEXTURE. », « IDENTITY. » */
const Word: React.FC<{ f: number; text: string; at: number; until: number }> = ({ f, text, at, until }) => {
  if (f < at - 1 || f > until + 14) return null;
  const inP = ip(f, [at, at + 22], [0, 1], E.out);
  const outP = ip(f, [until - 2, until + 12], [0, 1], E.in);
  const sheen = ip(f, [at, at + 50], [-30, 130], E.cine);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1560,
        textAlign: "center",
        fontFamily: SANS,
        fontWeight: 300,
        fontSize: 104,
        letterSpacing: `${0.34 - 0.12 * inP}em`,
        paddingLeft: `${0.34 - 0.12 * inP}em`,
        opacity: inP * (1 - outP),
        filter: `blur(${(1 - inP) * 14 + outP * 18}px)`,
        translate: `0 ${(1 - inP) * 26 - outP * 40}px`,
        backgroundImage: `linear-gradient(100deg, ${COLORS.ivory} 0%, #9c9aa0 ${sheen - 20}%, #ffffff ${sheen}%, #8e8c92 ${sheen + 20}%, ${COLORS.ivory} 100%)`,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
      }}
    >
      {text}
    </div>
  );
};

export const SceneScissors: React.FC = () => {
  const f = useCurrentFrame();
  const s = computeScissors(f);
  const kick = snipKick(f);
  const words = BRAND.words;
  return (
    <AbsoluteFill style={{ filter: s.blur > 0.05 ? `blur(${s.blur}px)` : undefined }}>
      {/* couche arrière : logo monumental (profondeur de champ par flou optique) */}
      <StageCanvas env={s.logoEnv} style={{ filter: s.logoBlur > 0.05 ? `blur(${s.logoBlur}px)` : undefined }}>
        <Rig cam={s.cam} />
        <ambientLight intensity={0.02} />
        <directionalLight position={[-3, 4, 5]} intensity={0.85 * s.logoGlow} color="#fff4e6" />
        <SweepLight x={s.logoSweepX} intensity={s.logoSweepI} y={0.3} z={1.2} w={0.5} h={5} look={[0, 0, LOGO_Z]} />
        <group position={[0, 0.0, LOGO_Z]}>
          <Logo3D width={LOGO_W} depth={80} glow={s.logoGlow} />
        </group>
      </StageCanvas>
      {/* couche avant : ciseaux */}
      <StageCanvas env={s.env}>
        <Rig cam={s.cam} />
        <ambientLight intensity={0.01} />
        <directionalLight position={[-2, 3, 4]} intensity={0.45 * Math.min(1, s.env)} color="#fff6ea" />
        <directionalLight position={[3, -1, -3]} intensity={0.9 * Math.min(1, s.env)} />
        <SweepLight x={s.sweepX} intensity={s.sweepI} y={0.5} z={s.pos.z + 1.6} look={[s.pos.x, s.pos.y, s.pos.z]} />
        <group position={s.pos} rotation={s.rot}>
          <Scissors3D open={s.open} />
        </group>
      </StageCanvas>

      {/* éclat à chaque fermeture */}
      <GlintStreak intensity={kick * 0.85} angleDeg={-28} pos={0.5} />
      <AbsoluteFill style={{ background: `rgba(255,250,240,${kick * 0.06})`, mixBlendMode: "screen" }} />

      <Word f={f} text={words[0]} at={K.snip1} until={K.snip2} />
      <Word f={f} text={words[1]} at={K.snip2} until={K.snip3} />
      <Word f={f} text={words[2]} at={K.snip3} until={K.finalSnip + 30} />
    </AbsoluteFill>
  );
};
