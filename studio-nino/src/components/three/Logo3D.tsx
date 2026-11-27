import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { LOGO } from "../../config/brand";
import { useLogoShapes } from "../../lib/logo";

/**
 * Logo officiel STUDIO NINO extrudé en 3D à partir du SVG (vectorisation fidèle du PNG fourni).
 * Mise à l'échelle uniforme : proportions, typographie et espacements strictement conservés.
 * `width` : largeur monde ; `depth` : épaisseur (unités du SVG, 3840 = largeur totale).
 * `glow` : 0..1, éclairage / présence du chrome ; `opacity` : fondu global.
 */
export const LOGO_ASPECT = LOGO.h / LOGO.w;

export const Logo3D: React.FC<{
  width: number;
  depth?: number;
  glow?: number;
  opacity?: number;
}> = ({ width, depth = 70, glow = 1, opacity = 1 }) => {
  const shapes = useLogoShapes();

  const geometry = useMemo(() => {
    if (!shapes) return null;
    const g = new THREE.ExtrudeGeometry(shapes, {
      depth,
      bevelEnabled: true,
      bevelThickness: 7,
      bevelSize: 3.2,
      bevelSegments: 5,
      curveSegments: 10,
    });
    // repère SVG (y vers le bas) → repère 3D : rotation de 180° autour de X, puis centrage sur le viewBox
    g.translate(-LOGO.w / 2, -LOGO.h / 2, -depth / 2);
    g.rotateX(Math.PI);
    g.computeVertexNormals();
    return g;
  }, [shapes, depth]);

  const mats = useMemo(() => {
    const face = new THREE.MeshPhysicalMaterial({
      color: "#e4e4e8",
      metalness: 1,
      roughness: 0.34,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      transparent: true,
    });
    const side = new THREE.MeshPhysicalMaterial({
      color: "#f2f0ea",
      metalness: 1,
      roughness: 0.08,
      transparent: true,
    });
    return [face, side];
  }, []);

  mats[0].color.setScalar(0.2 + 0.8 * glow);
  mats[1].color.setScalar(0.3 + 0.7 * glow);
  mats.forEach((m) => {
    m.opacity = opacity;
    m.visible = opacity > 0.002;
  });

  // ThreeCanvas ne redessine qu'au changement de frame : forcer un rendu dès que la géométrie est prête
  const advance = useThree((st) => st.advance);
  useEffect(() => {
    if (geometry) advance(performance.now());
  }, [geometry, advance]);

  if (!geometry) return null;
  const s = width / LOGO.w;
  return <mesh geometry={geometry} material={mats} scale={[s, s, s]} />;
};
