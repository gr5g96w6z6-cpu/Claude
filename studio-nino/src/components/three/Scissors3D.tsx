import { useMemo } from "react";
import * as THREE from "three";

/**
 * Ciseaux japonais haut de gamme (inspiration Mizutani), 100 % procéduraux.
 * Pivot à l'origine, lames vers +Y, anneaux vers −Y, épaisseur en Z.
 * `open` : angle d'ouverture total en radians.
 */
export const SCISSORS = {
  bladeLength: 0.84,
  pivotOffsetY: 0, // les deux objets (iPhone / ciseaux) partagent le même centre pour le match cut
};

const bladeShape = (side: 1 | -1) => {
  // side = 1 : tranchant vers +x ; -1 : miroir
  const s = new THREE.Shape();
  const X = (x: number) => x * side;
  s.moveTo(X(-0.052), -0.055);
  // dos de lame, légèrement galbé
  s.bezierCurveTo(X(-0.062), 0.2, X(-0.04), 0.62, X(-0.004), 0.84);
  // pointe
  s.quadraticCurveTo(X(0.0), 0.848, X(0.004), 0.838);
  // tranchant convexe (« convex edge »)
  s.bezierCurveTo(X(0.03), 0.6, X(0.052), 0.25, X(0.05), 0.0);
  // talon autour du pivot
  s.bezierCurveTo(X(0.05), -0.06, X(0.0), -0.085, X(-0.052), -0.055);
  return s;
};

const useMaterials = () =>
  useMemo(() => {
    const steel = new THREE.MeshPhysicalMaterial({
      color: "#e4e4e8",
      metalness: 1,
      roughness: 0.075,
      clearcoat: 0.6,
      clearcoatRoughness: 0.05,
    });
    const steelSatin = new THREE.MeshPhysicalMaterial({
      color: "#c9c9ce",
      metalness: 1,
      roughness: 0.22,
    });
    const champagne = new THREE.MeshPhysicalMaterial({
      color: "#d4bd8f",
      metalness: 1,
      roughness: 0.12,
      clearcoat: 1,
    });
    const dark = new THREE.MeshStandardMaterial({ color: "#151515", metalness: 0.6, roughness: 0.3 });
    return { steel, steelSatin, champagne, dark };
  }, []);

const usePieceGeometry = (side: 1 | -1) =>
  useMemo(() => {
    const blade = new THREE.ExtrudeGeometry(bladeShape(side), {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.0035,
      bevelSize: 0.0035,
      bevelSegments: 6,
      curveSegments: 64,
    });
    blade.translate(0, 0, -0.006);
    blade.computeVertexNormals();

    // poignée décalée (offset handle) : l'anneau du pouce est plus court
    const isThumb = side === -1;
    const ringC = isThumb ? new THREE.Vector3(0.155, -0.47, 0) : new THREE.Vector3(-0.14, -0.57, 0);
    const ringR = isThumb ? 0.082 : 0.098;
    const shank = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.04, 0),
      new THREE.Vector3(ringC.x * 0.25, -0.17, 0),
      new THREE.Vector3(ringC.x * 0.7, ringC.y + ringR + 0.09, 0),
      new THREE.Vector3(ringC.x, ringC.y + ringR * 0.86, 0),
    ]);
    const shankGeo = new THREE.TubeGeometry(shank, 64, 0.021, 20, false);
    const ring = new THREE.TorusGeometry(ringR, 0.02, 32, 96);
    // repose-doigt (tang) sur l'anneau de l'annulaire
    const tang = isThumb
      ? null
      : new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(ringC.x - ringR * 0.55, ringC.y - ringR * 0.72, 0),
            new THREE.Vector3(ringC.x - ringR * 0.95, ringC.y - ringR * 1.35, 0),
            new THREE.Vector3(ringC.x - ringR * 0.75, ringC.y - ringR * 1.95, 0),
            new THREE.Vector3(ringC.x - ringR * 0.35, ringC.y - ringR * 2.15, 0),
          ]),
          48,
          0.014,
          16,
          false,
        );
    return { blade, shankGeo, ring, ringC, tang };
  }, [side]);

const Piece: React.FC<{ side: 1 | -1; z: number; rot: number; m: ReturnType<typeof useMaterials> }> = ({
  side,
  z,
  rot,
  m,
}) => {
  const g = usePieceGeometry(side);
  return (
    <group rotation={[0, 0, rot]} position={[0, 0, z]}>
      <mesh geometry={g.blade} material={m.steel} />
      <mesh geometry={g.shankGeo} material={m.steel} scale={[1, 1, 0.7]} />
      <mesh geometry={g.ring} material={m.steel} position={g.ringC} scale={[1, 0.86, 0.85]} />
      {/* bague intérieure satinée : rendu « anneau ergonomique » */}
      <mesh position={g.ringC} scale={[1, 0.86, 0.6]} material={m.steelSatin}>
        <torusGeometry args={[side === -1 ? 0.066 : 0.082, 0.006, 16, 96]} />
      </mesh>
      {g.tang ? <mesh geometry={g.tang} material={m.steel} scale={[1, 1, 0.8]} /> : null}
    </group>
  );
};

export const Scissors3D: React.FC<{ open: number }> = ({ open }) => {
  const m = useMaterials();
  return (
    <group position={[0, SCISSORS.pivotOffsetY, 0]}>
      <Piece side={1} z={0.0085} rot={-open / 2} m={m} />
      <Piece side={-1} z={-0.0085} rot={open / 2} m={m} />
      {/* vis centrale : tête bombée champagne + fente + rondelle */}
      <group rotation={[Math.PI / 2, 0, 0]}>
        <mesh material={m.steelSatin}>
          <cylinderGeometry args={[0.028, 0.028, 0.05, 48]} />
        </mesh>
        <mesh material={m.champagne} position={[0, 0.026, 0]}>
          <cylinderGeometry args={[0.038, 0.04, 0.006, 64]} />
        </mesh>
        <mesh material={m.champagne} position={[0, 0.029, 0]} scale={[1, 0.28, 1]}>
          <sphereGeometry args={[0.034, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        <mesh material={m.dark} position={[0, 0.0385, 0]}>
          <boxGeometry args={[0.05, 0.003, 0.006]} />
        </mesh>
        <mesh material={m.steel} position={[0, -0.026, 0]}>
          <cylinderGeometry args={[0.034, 0.034, 0.006, 48]} />
        </mesh>
      </group>
    </group>
  );
};
