import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import * as THREE from "three";
import { StudioEnvironment } from "./StudioEnvironment";

/** Caméra orbitale déterministe (azimut / élévation / rayon autour d'une cible). */
export type Cam = { az: number; el: number; radius: number; target: THREE.Vector3; roll?: number; fov?: number };

export const Rig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    const { az, el, radius, target, roll = 0, fov = 30 } = cam;
    camera.position.set(
      target.x + radius * Math.sin(az) * Math.cos(el),
      target.y + radius * Math.sin(el),
      target.z + radius * Math.cos(az) * Math.cos(el),
    );
    camera.up.set(Math.sin(roll), Math.cos(roll), 0);
    camera.lookAt(target);
    camera.fov = fov;
    camera.updateProjectionMatrix();
  });
  return null;
};

/** Boîte à lumière rectangulaire qui balaie l'objet : reflets chromés qui « traversent » le métal. */
export const SweepLight: React.FC<{
  x: number;
  intensity: number;
  y?: number;
  z?: number;
  w?: number;
  h?: number;
  look?: [number, number, number];
  color?: string;
}> = ({ x, intensity, y = 0.4, z = 2.2, w = 0.35, h = 6, look = [0, 0, 0], color = "#ffffff" }) => {
  const light = useMemo(() => new THREE.RectAreaLight(color, 0, w, h), [color, w, h]);
  light.intensity = intensity;
  light.position.set(x, y, z);
  light.lookAt(...look);
  return <primitive object={light} />;
};

/** Canvas WebGL plein cadre, transparent, synchronisé sur la frame Remotion. */
export const StageCanvas: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; env?: number }> = ({
  children,
  style,
  env = 1,
}) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={style}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ fov: 30, near: 0.05, far: 80, position: [0, 0, 5] }}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping }}
        dpr={1}
      >
        <StudioEnvironment intensity={env} />
        {children}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
