import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";

/**
 * Studio photo « produit de luxe » construit procéduralement :
 * fond noir + boîtes à lumière (strips) blanches et un rebond champagne.
 * Converti en environnement PBR (PMREM) → reflets réalistes sur titane / acier.
 */
const buildStudioScene = () => {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#050505");

  const box = (
    w: number,
    h: number,
    pos: [number, number, number],
    color: string,
    intensity: number,
  ) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    scene.add(m);
  };

  // grand softbox zénithal
  box(9, 3, [0, 9, 1], "#ffffff", 2.2);
  // strips verticaux latéraux : longues lignes de reflet sur les tranches
  box(0.9, 12, [-8, 1, 3], "#ffffff", 5.5);
  box(0.7, 12, [8, 0, 2], "#ffffff", 4.2);
  // contre-jour fin
  box(14, 0.5, [0, -2, -9], "#ffffff", 3.0);
  // rebond champagne très subtil
  box(6, 6, [5, -6, 6], "#e6dcc8", 0.35);
  // kicker frontal doux
  box(3, 1.2, [-3, 3, 9], "#ffffff", 1.2);
  // grande toile frontale très douce (lecture des faces planes chromées)
  box(14, 7, [1, 2, 12], "#f4f1ea", 0.55);
  return scene;
};

export const StudioEnvironment: React.FC<{ intensity: number }> = ({ intensity }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);

  const envMap = useMemo(() => {
    RectAreaLightUniformsLib.init();
    const pmrem = new THREE.PMREMGenerator(gl);
    const tex = pmrem.fromScene(buildStudioScene(), 0.035).texture;
    pmrem.dispose();
    return tex;
  }, [gl]);

  // synchronement, avant le rendu de la frame
  scene.environment = envMap;
  scene.environmentIntensity = intensity;

  useLayoutEffect(() => {
    return () => {
      envMap.dispose();
    };
  }, [envMap]);

  return null;
};
