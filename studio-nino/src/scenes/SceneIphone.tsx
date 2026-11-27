import { AbsoluteFill, Easing, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { Iphone3D } from "../components/three/Iphone3D";
import { LOGO_SCREEN_W } from "../components/three/screenTexture";
import { Cam, Rig, StageCanvas, SweepLight } from "../components/three/Stage";
import { FreshaBooking } from "../components/ui/FreshaBooking";
import { COLORS, DEMO_BOOKING, K, LOGO, SERVICES, fmtPrice } from "../config/brand";
import { E, ip, smoothNoise } from "../lib/anim";
import { SANS } from "../lib/fonts";
import { useLogoImage } from "../lib/logo";

/**
 * SCÈNE 3 (6,75 → 14 s) — iPhone photoréaliste en suspension, rotation, reflets sur le titane,
 * approche de l'écran, parcours de réservation Fresha réel en 2,5D avec éléments qui sortent
 * de l'écran, impulsion lumineuse à la confirmation, plongée à travers l'écran.
 * `offset` = frame absolue du début de la Sequence parente.
 */

const TAU = Math.PI * 2;
const push = Easing.bezier(0.6, 0, 0.25, 1);

const computePhone = (f: number) => {
  const fl = smoothNoise(f / 90, 3) * 0.02;
  const spin = ip(f, [K.finalSnip - 10, K.phoneSpinEnd], [0, 1], E.out);
  const rot = new THREE.Euler(
    0.32 * (1 - spin) + smoothNoise(f / 140, 11) * 0.02,
    -TAU * 0.92 * (1 - spin) + smoothNoise(f / 120, 7) * 0.02 * (1 - ip(f, [K.pushInStart, K.pushInEnd], [0, 1])),
    0.26 * (1 - spin),
  );
  const cam: Cam = {
    az: ip(f, [K.finalSnip, K.phoneSpinEnd + 10], [0.55, 0], E.cine),
    el: ip(f, [K.finalSnip, K.phoneSpinEnd], [0.16, 0], E.soft),
    radius: ip(f, [K.finalSnip, K.phoneSpinEnd, K.pushInStart, K.pushInEnd], [5.2, 3.75, 3.7, 2.05], [E.out, E.soft, push]),
    target: new THREE.Vector3(0, 0, 0),
  };
  return {
    cam,
    rot,
    pos: new THREE.Vector3(0, fl, 0),
    env: ip(f, [K.finalSnip, K.finalSnip + 30], [0.5, 1.3], E.soft),
    sweepX: ip(f, [K.finalSnip + 8, K.phoneSpinEnd + 10], [-3, 3], E.cine),
    sweepI: ip(f, [K.finalSnip + 8, 440, 490, K.phoneSpinEnd + 14], [0, 26, 26, 0], E.soft),
    sweep2X: ip(f, [K.pushInStart - 20, K.pushInEnd], [3, -3], E.cine),
    sweep2I: ip(f, [K.pushInStart - 20, K.pushInStart, K.pushInEnd - 10, K.pushInEnd], [0, 14, 14, 0], E.soft),
    screenOn: ip(f, [K.screenOn, K.screenOn + 26], [0, 1], E.soft),
    logoProgress: ip(f, [K.screenOn, K.pushInEnd], [0, 1], E.linear),
  };
};

/** Écran logo en DOM (raccord exact avec la texture de l'écran 3D). */
const LogoScreen: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 60% 40% at 50% 50%, rgba(120,116,110,0.22), ${COLORS.black} 70%)`,
      opacity: ip(f, [K.uiHandoff + 14, K.uiHandoff + 24], [1, 0], E.soft),
    }}
  >
    <Img
      src={staticFile(LOGO.png)}
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        width: 1080 * LOGO_SCREEN_W * 1.08,
        aspectRatio: `${LOGO.w} / ${LOGO.h}`,
        translate: "-50% -50%",
        scale: `${ip(f, [K.uiHandoff, K.uiHandoff + 24], [1, 1.12], E.soft)}`,
      }}
    />
  </AbsoluteFill>
);

/** Carte d'interface qui « sort » de l'écran (élévation, ombre portée, parallaxe). */
const PopCard: React.FC<{
  f: number;
  at: number;
  until: number;
  y: number;
  title: string;
  sub: string;
  icon: "check" | "clock";
}> = ({ f, at, until, y, title, sub, icon }) => {
  if (f < at - 1 || f > until + 16) return null;
  const up = ip(f, [at, at + 20], [0, 1], Easing.bezier(0.34, 1.4, 0.64, 1));
  const down = ip(f, [until, until + 14], [0, 1], E.ios);
  const lift = up * (1 - down);
  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        right: 90,
        top: y - 70 - 120 * lift,
        height: 150,
        borderRadius: 34,
        background: "rgba(255,255,255,0.97)",
        boxShadow: `0 ${30 + 60 * lift}px ${60 + 80 * lift}px rgba(20,10,60,${0.28 * lift}), 0 0 0 1.5px rgba(105,80,243,${0.5 * lift})`,
        transform: `perspective(1400px) translateZ(${170 * lift}px) rotateX(${(1 - lift) * 18}deg)`,
        opacity: Math.min(1, lift * 1.6),
        display: "flex",
        alignItems: "center",
        gap: 30,
        padding: "0 40px",
        fontFamily: SANS,
        color: COLORS.ui.text,
      }}
    >
      <div
        style={{
          width: 78,
          height: 78,
          borderRadius: 39,
          background: COLORS.ui.selected,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <svg width="44" height="44" viewBox="0 0 44 44">
          {icon === "check" ? (
            <path d="M11 23 L19 31 L34 14" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          ) : (
            <>
              <circle cx="22" cy="22" r="14" stroke="#fff" strokeWidth="4" fill="none" />
              <path d="M22 14 V22 L28 26" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" />
            </>
          )}
        </svg>
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: -0.5 }}>{title}</div>
        <div style={{ fontSize: 30, color: COLORS.ui.textMuted, marginTop: 4 }}>{sub}</div>
      </div>
    </div>
  );
};

const svc = SERVICES.find((s) => s.id === DEMO_BOOKING.serviceId)!;
const day = DEMO_BOOKING.days[DEMO_BOOKING.selectedDayIndex];
const BADGE = { x: 540, y: 660 }; // centre de la pastille de confirmation

export const SceneIphone: React.FC<{ offset: number }> = ({ offset }) => {
  const f = useCurrentFrame() + offset;
  const img = useLogoImage();
  const s = computePhone(f);
  const showPhone = f < K.uiHandoff + 26;
  const showUI = f >= K.uiHandoff;

  // flou de mouvement : rotation rapide et approche finale
  const phoneBlur =
    ip(f, [K.finalSnip, K.finalSnip + 12, 445], [3, 2, 0], E.soft) +
    ip(f, [K.pushInEnd - 34, K.pushInEnd - 6], [0, 2.4], E.soft);

  // UI en 2,5D : léger roulis de l'écran, sur-cadré pour ne jamais montrer de bord
  const sway = (k: number, sd: number) => smoothNoise(f / k, sd);
  const uiIn = ip(f, [K.uiHandoff, K.uiHandoff + 22], [0, 1], E.soft);
  const dive = ip(f, [K.diveStart, K.diveEnd - 6], [0, 1], Easing.bezier(0.7, 0, 0.9, 0.4));
  const diveScale = Math.pow(24, dive);
  const pulse = ip(f, [K.pulse, K.pulse + 36], [0, 1], E.out);
  const white = ip(f, [K.diveStart + 22, K.diveEnd - 4], [0, 1], E.in);

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.black }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 70% 45% at 50% 50%, rgba(58,55,50,${0.55 * s.env / 1.3}) 0%, rgba(8,8,8,0) 75%)`,
        }}
      />
      {showPhone ? (
        <StageCanvas env={s.env} style={{ filter: phoneBlur > 0.05 ? `blur(${phoneBlur}px)` : undefined }}>
          <Rig cam={s.cam} />
          <ambientLight intensity={0.015} />
          <directionalLight position={[-2, 3, 4]} intensity={0.55} color="#fff6ea" />
          <directionalLight position={[3, -1, -3]} intensity={0.9} />
          <SweepLight x={s.sweepX} intensity={s.sweepI} />
          <SweepLight x={s.sweep2X} intensity={s.sweep2I} y={0.2} z={2.6} />
          <group position={s.pos} rotation={s.rot}>
            <Iphone3D logoImg={img} screenOn={s.screenOn} screenMode="logo" logoProgress={s.logoProgress} />
          </group>
        </StageCanvas>
      ) : null}

      {showUI ? (
        <AbsoluteFill
          style={{
            opacity: uiIn,
            transformOrigin: `${BADGE.x}px ${BADGE.y}px`,
            transform: `perspective(2600px) scale(${1.045 * diveScale}) rotateX(${sway(70, 2) * 2.2 * (1 - dive)}deg) rotateY(${sway(85, 5) * 2.6 * (1 - dive)}deg)`,
            filter: `blur(${dive * 10}px) brightness(${1 + pulse * 0.25 * (1 - pulse) * 4 + dive * 1.5})`,
          }}
        >
          <Sequence from={K.uiHandoff - offset} layout="none">
            <FreshaBooking f={f} base={K.uiHandoff} />
          </Sequence>
          {f < K.uiHandoff + 26 ? <LogoScreen f={f} /> : null}
          {/* impulsion lumineuse de confirmation */}
          {f >= K.pulse ? (
            <div
              style={{
                position: "absolute",
                left: BADGE.x - 160,
                top: BADGE.y - 160,
                width: 320,
                height: 320,
                borderRadius: 160,
                boxShadow: `0 0 ${80 + 200 * pulse}px ${30 + 60 * pulse}px rgba(255,255,255,${0.9 * (1 - pulse)}), inset 0 0 60px rgba(255,255,255,${0.6 * (1 - pulse)})`,
                border: `6px solid rgba(255,255,255,${1 - pulse})`,
                scale: `${1 + pulse * 5}`,
                mixBlendMode: "screen",
              }}
            />
          ) : null}
        </AbsoluteFill>
      ) : null}

      {/* éléments d'interface qui sortent de l'écran */}
      {showUI && f < K.diveStart ? (
        <>
          <PopCard f={f} at={K.tapService + 2} until={K.tapContinue1 - 4} y={760} title={svc.name} sub={`${svc.duration} · ${fmtPrice(svc.price)}`} icon="check" />
          <PopCard
            f={f}
            at={K.tapTime + 2}
            until={K.tapConfirm - 6}
            y={1180}
            title={`${day.long[0].toUpperCase()}${day.long.slice(1)} ${day.day} ${DEMO_BOOKING.monthLabel}`}
            sub={`${DEMO_BOOKING.times[0]} – ${DEMO_BOOKING.endTime} · ${DEMO_BOOKING.staff}`}
            icon="clock"
          />
        </>
      ) : null}

      <AbsoluteFill style={{ background: "#fffdf8", opacity: white, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
