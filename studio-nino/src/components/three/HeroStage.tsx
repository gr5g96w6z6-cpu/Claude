import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { K } from "../../config/brand";
import { E, ip, smoothNoise } from "../../lib/anim";
import { Iphone3D } from "./Iphone3D";
import { Scissors3D } from "./Scissors3D";
import { StudioEnvironment } from "./StudioEnvironment";

/**
 * Plateau 3D unique pour les scènes 1 → 3 : iPhone, recul, pivot,
 * match cut tranche → lame, ciseaux, macro, ouverture / fermeture.
 * Tout est calculé à partir de la frame ABSOLUE de la vidéo (déterministe).
 */

const TAU = Math.PI * 2;
const whip = Easing.bezier(0.55, 0, 0.1, 1);

type Shot = {
  az: number;
  el: number;
  radius: number;
  target: THREE.Vector3;
  phoneRot: THREE.Euler;
  phonePos: THREE.Vector3;
  showPhone: boolean;
  scissorsRot: THREE.Euler;
  scissorsPos: THREE.Vector3;
  open: number;
  env: number;
  screenOn: number;
  screenMode: "logo" | "confirm";
  logoProgress: number;
  confirmDim: number;
  edgeGlow: number;
  sweepX: number;
  sweepI: number;
};

export const computeShot = (f: number): Shot => {
  const float = smoothNoise(f / 90, 3) * 0.018;
  const floatR = smoothNoise(f / 120, 7) * 0.025;

  // ---------- SCÈNE 1 : iPhone ----------
  const turn = ip(f, [K.turnStart, K.turnEnd], [0, 1], E.cine);
  let phoneRy = Math.PI + turn * Math.PI + floatR;
  let phoneRx = 0.06 * Math.sin(turn * Math.PI) + smoothNoise(f / 140, 11) * 0.02;
  let phoneRz = ip(f, [0, K.turnEnd], [0.05, 0], E.soft);

  let az = ip(f, [0, K.orbitEnd, K.turnEnd + 10], [0.95, -0.38, 0], [E.soft, E.cine]);
  let el = ip(f, [0, K.orbitEnd, K.turnEnd], [0.3, 0.05, 0.0], E.soft);
  let radius = ip(
    f,
    [0, 70, K.orbitEnd, K.turnEnd, K.pushInStart, K.pushInEnd],
    [1.25, 1.55, 3.9, 3.7, 3.65, 2.05],
    [E.soft, E.cine, E.soft, E.soft, Easing.bezier(0.6, 0, 0.25, 1)],
  );
  const tA = ip(f, [0, 70, K.orbitEnd], [0, 0.35, 1], E.soft);
  const target = new THREE.Vector3(-0.16, 0.54, 0).lerp(new THREE.Vector3(0, 0, 0), tA);

  let env = ip(f, [0, 26, 140], [0, 0.18, 1.35], E.soft);
  const screenOn = ip(f, [K.screenOn, K.screenOn + 36], [0, 1], E.soft);
  const logoProgress = ip(f, [K.screenOn + 6, K.pushInStart + 20], [0, 1], E.linear);
  let screenMode: Shot["screenMode"] = f < 500 ? "logo" : "confirm";
  let confirmDim = 0;
  let edgeGlow = 0;

  // balayage lumineux (rect area light) sur les contours
  let sweepX = ip(f, [K.lightSweep, 130], [-3.2, 3.2], E.soft);
  let sweepI = ip(f, [K.lightSweep, 40, 110, 140], [0, 9, 9, 0], E.soft);
  const sweep2 = ip(f, [K.turnStart, K.turnEnd + 10], [3, -3], E.cine);
  if (f > 150 && f < 270) {
    sweepX = sweep2;
    sweepI = ip(f, [150, 185, 240, 270], [0, 18, 18, 0], E.soft);
  }

  let showPhone = true;
  const scissorsRot = new THREE.Euler(0, Math.PI / 2, -0.42);
  const scissorsPos = new THREE.Vector3(0, 0, 0);
  let open = 0;

  // ---------- SCÈNE 3 : recul, pivot, match cut ----------
  if (f >= 600) {
    screenMode = "confirm";
    radius = ip(f, [K.uiExit, K.pullBackEnd, K.pivotEnd, K.matchCut], [2.05, 4.5, 3.35, 3.2], [whip, E.cine, E.soft]);
    az = ip(f, [K.uiExit, K.pullBackEnd], [0, 0.12], whip);
    el = ip(f, [K.uiExit, K.pullBackEnd], [0, 0.04], whip);
    target.set(0, 0, 0);
    const piv = ip(f, [K.pivotStart, K.pivotEnd], [0, 1], E.cine);
    phoneRy = TAU + piv * (Math.PI / 2) + floatR * 0.3;
    phoneRx = 0;
    phoneRz = -0.42 * piv;
    confirmDim = ip(f, [K.pivotStart, K.pivotEnd - 10], [0, 1], E.soft);
    env = 1;
    edgeGlow = ip(f, [K.glint - 16, K.matchCut, K.matchCut + 4], [0, 1, 0], E.soft);
    sweepX = ip(f, [K.glint - 22, K.matchCut + 8], [-2.6, 2.6], E.cine);
    sweepI = ip(f, [K.glint - 22, K.glint, K.matchCut + 2, K.matchCut + 14], [0, 40, 40, 0], E.soft);

    if (f >= K.matchCut) {
      showPhone = false;
      // les ciseaux héritent exactement de l'orientation de la tranche
      const rev = ip(f, [K.matchCut, K.scissorsSettle + 20], [0, 1], E.out);
      scissorsRot.set(
        0.18 * rev + smoothNoise(f / 100, 5) * 0.03,
        Math.PI / 2 - rev * (Math.PI / 2 - 0.32) + smoothNoise(f / 110, 9) * 0.04,
        -0.42 - 0.2 * rev,
      );
      scissorsPos.set(0, float * 0.6, 0);
      const mac = ip(f, [K.scissorsSettle - 10, K.snip], [0, 1], E.cine);
      radius = ip(f, [K.matchCut, K.scissorsSettle - 10, K.snip], [3.2, 4.3, 1.32], [E.out, E.cine]);
      az = ip(f, [K.matchCut, K.snip], [0.12, -0.18], E.soft);
      el = ip(f, [K.matchCut, K.snip], [0.04, 0.12], E.soft);
      // cible : milieu des lames en macro
      const m = new THREE.Matrix4().makeRotationFromEuler(scissorsRot);
      const bladeMid = new THREE.Vector3(0, 0.42, 0.01).applyMatrix4(m);
      target.copy(new THREE.Vector3(0, 0.02, 0).applyMatrix4(m).lerp(bladeMid, mac));
      open =
        ip(f, [K.bladesOpen, K.bladesOpenEnd], [0, 0.6], E.out) *
        (1 - ip(f, [K.bladesClose, K.snip], [0, 1], Easing.bezier(0.8, 0, 0.9, 0.6)));
      sweepX = ip(f, [K.scissorsSettle - 30, K.snip], [-2.5, 2.5], E.soft);
      sweepI = ip(f, [K.matchCut, K.matchCut + 10, K.snip - 20, K.snip], [40, 14, 14, 30], E.soft);
      env = ip(f, [K.matchCut, K.matchCut + 30], [1, 1.25], E.soft);
    }
  }

  return {
    az,
    el,
    radius,
    target,
    phoneRot: new THREE.Euler(phoneRx, phoneRy, phoneRz),
    phonePos: new THREE.Vector3(0, float, 0),
    showPhone,
    scissorsRot,
    scissorsPos,
    open,
    env,
    screenOn,
    screenMode,
    logoProgress,
    confirmDim,
    edgeGlow,
    sweepX,
    sweepI,
  };
};

const Rig: React.FC<{ shot: Shot }> = ({ shot }) => {
  const camera = useThree((s) => s.camera);
  const { az, el, radius, target } = shot;
  useLayoutEffect(() => {
    camera.position.set(
      target.x + radius * Math.sin(az) * Math.cos(el),
      target.y + radius * Math.sin(el),
      target.z + radius * Math.cos(az) * Math.cos(el),
    );
    camera.lookAt(target);
    camera.updateProjectionMatrix();
  });
  return null;
};

const SweepLight: React.FC<{ x: number; intensity: number }> = ({ x, intensity }) => {
  const light = useMemo(() => {
    const l = new THREE.RectAreaLight("#ffffff", 0, 0.35, 6);
    return l;
  }, []);
  light.intensity = intensity;
  light.position.set(x, 0.4, 2.2);
  light.lookAt(0, 0, 0);
  return <primitive object={light} />;
};

const Scene: React.FC<{ frame: number }> = ({ frame }) => {
  const shot = computeShot(frame);
  return (
    <>
      <Rig shot={shot} />
      <StudioEnvironment intensity={shot.env} />
      <ambientLight intensity={0.015} />
      <directionalLight position={[-2, 3, 4]} intensity={0.55 * shot.env} color="#fff6ea" />
      <directionalLight position={[3, -1, -3]} intensity={0.9 * shot.env} color="#ffffff" />
      <SweepLight x={shot.sweepX} intensity={shot.sweepI} />
      {shot.showPhone ? (
        <group position={shot.phonePos} rotation={shot.phoneRot}>
          <Iphone3D
            screenOn={shot.screenOn}
            screenMode={shot.screenMode}
            logoProgress={shot.logoProgress}
            confirmDim={shot.confirmDim}
            edgeGlow={shot.edgeGlow}
          />
        </group>
      ) : (
        <group position={shot.scissorsPos} rotation={shot.scissorsRot}>
          <Scissors3D open={shot.open} />
        </group>
      )}
    </>
  );
};

/** offset : frame absolue correspondant au début de la Sequence parente. */
export const HeroStage: React.FC<{ offset: number }> = ({ offset }) => {
  const local = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const f = local + offset;

  // flou de vitesse (approximation du motion blur sur les mouvements rapides)
  const blur =
    ip(f, [K.uiExit, K.uiExit + 10, K.pullBackEnd - 8, K.pullBackEnd], [0, 5, 1.2, 0], E.soft) +
    ip(f, [K.turnStart + 25, K.turnStart + 45, K.turnEnd - 15], [0, 1.6, 0], E.soft) +
    ip(f, [K.pushInEnd - 30, K.pushInEnd - 8, K.pushInEnd], [0, 2.5, 3], E.soft);

  return (
    <AbsoluteFill style={{ filter: blur > 0.05 ? `blur(${blur}px)` : undefined }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ fov: 30, near: 0.05, far: 60, position: [0, 0, 4] }}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
        dpr={1}
      >
        <Scene frame={f} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
