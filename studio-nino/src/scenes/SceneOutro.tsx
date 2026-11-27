import { AbsoluteFill, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { Logo3D } from "../components/three/Logo3D";
import { Rig, StageCanvas, SweepLight } from "../components/three/Stage";
import { BRAND, COLORS, K } from "../config/brand";
import { E, ip, smoothNoise } from "../lib/anim";
import { SANS, SERIF } from "../lib/fonts";

/**
 * SCÈNE 5 (21 → 25 s) — retour au noir, logo officiel en chrome sous un éclairage subtil,
 * THE NINO EXPERIENCE, STUDIO NINO · SAINT-MARD, appel à l'action.
 * Le logo se stabilise de face : à l'arrêt, proportions strictement identiques au fichier.
 */
const LOGO_W = 2.05;

const fadeUp = (f: number, at: number, d = 26) => {
  const p = ip(f, [at, at + d], [0, 1], E.out);
  return { opacity: p, translate: `0 ${(1 - p) * 24}px`, filter: p < 1 ? `blur(${(1 - p) * 8}px)` : undefined };
};

export const SceneOutro: React.FC<{ offset: number }> = ({ offset }) => {
  const f = useCurrentFrame() + offset;
  const black = ip(f, [K.finalImpact, K.finalImpact + 30], [0, 1], E.soft);
  const settle = ip(f, [K.logoIn, K.tagline + 40], [0, 1], E.cine);
  const cam = {
    az: 0.42 * (1 - settle) + smoothNoise(f / 160, 3) * 0.006,
    el: 0.1 * (1 - settle),
    radius: 10.2 - 1.7 * settle,
    target: new THREE.Vector3(0, -0.42, 0),
  };
  const glow = ip(f, [K.logoIn, K.logoIn + 60], [0, 1], E.soft);
  const logoBlur = ip(f, [K.logoIn, K.logoIn + 34], [12, 0], E.out);
  const sweepX = ip(f, [K.logoIn + 10, K.tagline + 70], [-3.5, 3.5], E.cine);
  const sweepI = ip(f, [K.logoIn + 10, K.logoIn + 40, K.tagline + 40, K.tagline + 70], [0, 30, 30, 0], E.soft);
  const sweep2X = ip(f, [K.cta + 10, K.cta + 70], [3.5, -3.5], E.cine);
  const sweep2I = ip(f, [K.cta + 10, K.cta + 30, K.cta + 50, K.cta + 70], [0, 16, 16, 0], E.soft);
  const line = ip(f, [K.tagline + 14, K.tagline + 46], [0, 1], E.cine);
  const ctaLine = ip(f, [K.cta + 16, K.cta + 50], [0, 1], E.cine);
  const end = ip(f, [K.cta + 64, 1500], [0, 0.25], E.soft);

  return (
    <AbsoluteFill style={{ backgroundColor: `rgba(8,8,8,${black})` }}>
      <AbsoluteFill
        style={{
          opacity: glow,
          background: "radial-gradient(ellipse 75% 32% at 50% 41%, rgba(70,66,60,0.45) 0%, rgba(8,8,8,0) 75%)",
        }}
      />
      {(
        <StageCanvas env={0.5 + 1.1 * glow} style={{ filter: logoBlur > 0.05 ? `blur(${logoBlur}px)` : undefined, opacity: ip(f, [K.logoIn, K.logoIn + 20], [0, 1], E.soft) }}>
          <Rig cam={cam} />
          <ambientLight intensity={0.03} />
          <directionalLight position={[-3, 4, 6]} intensity={0.9 * glow} color="#fff4e6" />
          <directionalLight position={[3, -2, 5]} intensity={0.35 * glow} />
          <SweepLight x={sweepX} intensity={sweepI} y={0.6} z={1.6} w={0.45} h={5} />
          <SweepLight x={sweep2X} intensity={sweep2I} y={-0.3} z={1.8} w={0.3} h={5} />
          <Logo3D width={LOGO_W} depth={60} glow={glow} />
        </StageCanvas>
      )}

      <div style={{ position: "absolute", left: 0, right: 0, top: 1010, textAlign: "center", fontFamily: SANS, color: COLORS.ivory }}>
        <div
          style={{
            ...fadeUp(f, K.tagline),
            fontSize: 40,
            fontWeight: 300,
            letterSpacing: `${0.62 - 0.14 * ip(f, [K.tagline, K.tagline + 60], [0, 1], E.out)}em`,
            paddingLeft: "0.5em",
          }}
        >
          {BRAND.campaign}
        </div>
        <div style={{ margin: "44px auto 0", width: 240 * line, height: 1.5, background: "rgba(245,242,235,0.55)" }} />
        <div style={{ ...fadeUp(f, K.place), marginTop: 40, fontSize: 25, fontWeight: 500, letterSpacing: "0.55em", paddingLeft: "0.55em", color: COLORS.ivoryDim, lineHeight: 1.9 }}>
          {BRAND.name}
          <br />
          {BRAND.city}
        </div>
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: 1380, textAlign: "center", color: COLORS.ivory }}>
        <div style={{ ...fadeUp(f, K.cta, 30), fontFamily: SERIF, fontStyle: "italic", fontSize: 72, fontWeight: 400 }}>{BRAND.cta}</div>
        <div style={{ margin: "34px auto 0", width: 520, display: "flex", alignItems: "center", gap: 18, opacity: ctaLine }}>
          <div style={{ flex: 1, height: 1.5, background: `linear-gradient(90deg, rgba(245,242,235,0) 0%, rgba(245,242,235,0.7) ${ctaLine * 100}%, rgba(245,242,235,0) 100%)` }} />
          <div style={{ fontFamily: SANS, fontSize: 22, letterSpacing: "0.45em", color: COLORS.ivoryDim }}>FRESHA</div>
          <div style={{ flex: 1, height: 1.5, background: `linear-gradient(270deg, rgba(245,242,235,0) 0%, rgba(245,242,235,0.7) ${ctaLine * 100}%, rgba(245,242,235,0) 100%)` }} />
        </div>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: end, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
