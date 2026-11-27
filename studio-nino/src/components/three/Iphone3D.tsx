import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { extrudedRoundedRect, normalizedShapeGeometry, roundedRectShape } from "./geometry";
import { SCREEN_TEX_H, SCREEN_TEX_W, drawConfirmScreen, drawLogoScreen } from "./screenTexture";

/**
 * iPhone Pro « titane noir » entièrement procédural (aucun modèle tiers).
 * Échelle : 1 unité = 10 cm  →  71,5 × 149,6 × 8,25 mm.
 * Repère local : écran vers +Z, dos vers −Z.
 */
export const PHONE = {
  W: 0.715,
  H: 1.496,
  D: 0.0825,
  R: 0.112,
  bezel: 0.018,
};

export type ScreenMode = "logo" | "confirm";

type Props = {
  logoImg?: HTMLImageElement | null;
  screenOn: number; // 0..1 luminosité
  screenMode: ScreenMode;
  logoProgress: number; // 0..1
  confirmDim?: number;
  edgeGlow?: number; // renfort de brillance du cadre pour le match cut
};

const useMaterials = () =>
  useMemo(() => {
    const titanium = new THREE.MeshPhysicalMaterial({
      color: "#3a3936",
      metalness: 1,
      roughness: 0.26,
      clearcoat: 0.35,
      clearcoatRoughness: 0.2,
    });
    const titaniumPolished = new THREE.MeshPhysicalMaterial({
      color: "#4a4844",
      metalness: 1,
      roughness: 0.14,
    });
    const blackGlass = new THREE.MeshPhysicalMaterial({
      color: "#020202",
      metalness: 0,
      roughness: 0.04,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
    });
    const glassCoat = new THREE.MeshPhysicalMaterial({
      color: "#000000",
      metalness: 0,
      roughness: 0.02,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      clearcoat: 1,
      clearcoatRoughness: 0,
    });
    const backGlass = new THREE.MeshPhysicalMaterial({
      color: "#1d1d1e",
      metalness: 0.2,
      roughness: 0.5,
      clearcoat: 0.25,
      clearcoatRoughness: 0.6,
    });
    const plateau = new THREE.MeshPhysicalMaterial({
      color: "#161616",
      metalness: 0.1,
      roughness: 0.28,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
    });
    const lensRing = new THREE.MeshPhysicalMaterial({
      color: "#56534e",
      metalness: 1,
      roughness: 0.1,
    });
    const lensBlack = new THREE.MeshStandardMaterial({ color: "#070707", roughness: 0.35 });
    const lensGlass = new THREE.MeshPhysicalMaterial({
      color: "#0a0e18",
      metalness: 0,
      roughness: 0.02,
      clearcoat: 1,
      clearcoatRoughness: 0,
      iridescence: 0.45,
      iridescenceIOR: 1.8,
      iridescenceThicknessRange: [250, 520],
    });
    const lensCore = new THREE.MeshPhysicalMaterial({
      color: "#1a2236",
      metalness: 0.4,
      roughness: 0.1,
      clearcoat: 1,
    });
    const flash = new THREE.MeshPhysicalMaterial({
      color: "#8f897c",
      roughness: 0.45,
      metalness: 0,
      clearcoat: 1,
    });
    const matteBlack = new THREE.MeshStandardMaterial({ color: "#050505", roughness: 0.6 });
    const antenna = new THREE.MeshStandardMaterial({ color: "#1b1b1b", roughness: 0.55 });
    return {
      titanium,
      titaniumPolished,
      blackGlass,
      glassCoat,
      backGlass,
      plateau,
      lensRing,
      lensBlack,
      lensGlass,
      lensCore,
      flash,
      matteBlack,
      antenna,
    };
  }, []);

const Lens: React.FC<{ x: number; y: number; z: number; m: ReturnType<typeof useMaterials> }> = ({
  x,
  y,
  z,
  m,
}) => {
  // axes des cylindres alignés sur −Z (vers l'arrière)
  return (
    <group position={[x, y, z]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh material={m.lensRing} position={[0, 0.012, 0]}>
        <cylinderGeometry args={[0.07, 0.072, 0.026, 64]} />
      </mesh>
      <mesh material={m.lensBlack} position={[0, 0.0255, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.002, 64]} />
      </mesh>
      <mesh material={m.lensGlass} position={[0, 0.026 - 0.09 * Math.cos(0.589), 0]}>
        <sphereGeometry args={[0.09, 48, 16, 0, Math.PI * 2, 0, 0.589]} />
      </mesh>
      <mesh material={m.lensCore} position={[0, 0.0415, 0]}>
        <cylinderGeometry args={[0.019, 0.019, 0.001, 48]} />
      </mesh>
    </group>
  );
};

export const Iphone3D: React.FC<Props> = ({ logoImg = null, screenOn, screenMode, logoProgress, confirmDim = 0, edgeGlow = 0 }) => {
  const m = useMaterials();
  const { W, H, D, R, bezel } = PHONE;

  const geo = useMemo(() => {
    const body = extrudedRoundedRect(W, H, R, D, 0.016, 10);
    const front = normalizedShapeGeometry(roundedRectShape(W - 0.006, H - 0.006, R - 0.003), 48);
    const screen = normalizedShapeGeometry(
      roundedRectShape(W - bezel * 2, H - bezel * 2, R - bezel * 0.9),
      48,
    );
    const island = new THREE.ShapeGeometry(roundedRectShape(0.19, 0.054, 0.027), 24);
    const plateau = extrudedRoundedRect(0.39, 0.39, 0.085, 0.016, 0.006, 6);
    const back = new THREE.ShapeGeometry(roundedRectShape(W - 0.006, H - 0.006, R - 0.003), 48);
    return { body, front, screen, island, plateau, back };
  }, [W, H, R, D, bezel]);

  const { canvas, texture } = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = SCREEN_TEX_W;
    c.height = SCREEN_TEX_H;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return { canvas: c, texture: t };
  }, []);

  const screenMat = useMemo(
    () => new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }),
    [texture],
  );

  // dessin déterministe de l'écran pour la frame courante
  const ctx = canvas.getContext("2d")!;
  if (screenMode === "logo") drawLogoScreen(ctx, logoProgress, logoImg);
  else drawConfirmScreen(ctx, confirmDim);
  texture.needsUpdate = true;
  screenMat.color.setScalar(screenOn);

  const advance = useThree((st) => st.advance);
  useEffect(() => {
    if (logoImg) advance(performance.now());
  }, [logoImg, advance]);

  m.titanium.roughness = 0.26 - 0.12 * edgeGlow;
  m.titanium.color.set(edgeGlow > 0 ? new THREE.Color("#3a3936").lerp(new THREE.Color("#8a8780"), edgeGlow) : "#3a3936");

  const zF = D / 2;
  const zB = -D / 2;
  const camCx = W / 2 - 0.028 - 0.195;
  const camCy = H / 2 - 0.028 - 0.195;

  // boutons : capsules dans l'axe Y, aplaties en Z
  const button = (x: number, y: number, len: number, key: string) => (
    <mesh key={key} material={m.titaniumPolished} position={[x, y, 0]} scale={[1, 1, 1.25]}>
      <capsuleGeometry args={[0.0125, len, 8, 24]} />
    </mesh>
  );

  return (
    <group>
      {/* châssis titane */}
      <mesh geometry={geo.body} material={m.titanium} />

      {/* bandes d'antennes */}
      {[
        [W / 2 - 0.001, H / 2 - 0.2],
        [-W / 2 + 0.001, H / 2 - 0.2],
        [W / 2 - 0.001, -H / 2 + 0.2],
        [-W / 2 + 0.001, -H / 2 + 0.2],
      ].map(([x, y], i) => (
        <mesh key={i} material={m.antenna} position={[x, y, 0]}>
          <boxGeometry args={[0.004, 0.006, D * 0.62]} />
        </mesh>
      ))}

      {/* face avant */}
      <mesh geometry={geo.front} material={m.blackGlass} position={[0, 0, zF + 0.0004]} />
      <mesh geometry={geo.screen} material={screenMat} position={[0, 0, zF + 0.0008]} />
      <mesh geometry={geo.island} material={m.matteBlack} position={[0, H / 2 - bezel - 0.062, zF + 0.0011]} />
      <mesh geometry={geo.front} material={m.glassCoat} position={[0, 0, zF + 0.0016]} renderOrder={2} />

      {/* dos verre dépoli */}
      <mesh geometry={geo.back} material={m.backGlass} position={[0, 0, zB - 0.0004]} rotation={[0, Math.PI, 0]} />

      {/* plateau photo */}
      <group position={[camCx, camCy, zB - 0.008]}>
        <mesh geometry={geo.plateau} material={m.plateau} />
        <Lens x={0.088} y={0.088} z={-0.008} m={m} />
        <Lens x={0.088} y={-0.088} z={-0.008} m={m} />
        <Lens x={-0.088} y={0} z={-0.008} m={m} />
        {/* flash */}
        <mesh material={m.flash} position={[-0.098, 0.115, -0.0085]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.024, 0.024, 0.002, 40]} />
        </mesh>
        {/* LiDAR */}
        <mesh material={m.lensBlack} position={[-0.098, -0.115, -0.0085]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.002, 40]} />
        </mesh>
        {/* micro */}
        <mesh material={m.matteBlack} position={[-0.03, 0.16, -0.0085]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.006, 0.006, 0.002, 16]} />
        </mesh>
      </group>

      {/* boutons latéraux — gauche : Action + volume ; droite : latéral + Camera Control */}
      {button(-W / 2 - 0.002, H / 2 - 0.28, 0.05, "action")}
      {button(-W / 2 - 0.002, H / 2 - 0.44, 0.1, "volup")}
      {button(-W / 2 - 0.002, H / 2 - 0.6, 0.1, "voldn")}
      {button(W / 2 + 0.002, H / 2 - 0.5, 0.16, "power")}
      <mesh material={m.blackGlass} position={[W / 2 + 0.001, -H / 2 + 0.46, 0]} scale={[1, 1, 1.4]}>
        <capsuleGeometry args={[0.012, 0.08, 8, 24]} />
      </mesh>

      {/* port USB-C + grilles */}
      <mesh material={m.matteBlack} position={[0, -H / 2 + 0.0015, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.55]}>
        <capsuleGeometry args={[0.012, 0.06, 6, 16]} />
      </mesh>
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={i} material={m.matteBlack} position={[0.1 + i * 0.022, -H / 2 + 0.001, 0]}>
          <cylinderGeometry args={[0.005, 0.005, 0.006, 12]} />
        </mesh>
      ))}
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={`l${i}`} material={m.matteBlack} position={[-0.1 - i * 0.022, -H / 2 + 0.001, 0]}>
          <cylinderGeometry args={[0.005, 0.005, 0.006, 12]} />
        </mesh>
      ))}
    </group>
  );
};
