import { useEffect, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { LOGO } from "../config/brand";

/**
 * Chargement unique (mis en cache) des fichiers du logo officiel.
 * Le rendu Remotion attend la fin du chargement (delayRender) : aucune frame sans logo.
 */
let svgPromise: Promise<THREE.Shape[]> | null = null;
let imgPromise: Promise<HTMLImageElement> | null = null;
const cache = new Map<string, unknown>();

const loadShapes = () => {
  if (!svgPromise) {
    svgPromise = fetch(staticFile(LOGO.svg))
      .then((r) => r.text())
      .then((txt) => {
        const data = new SVGLoader().parse(txt);
        return data.paths.flatMap((p) => SVGLoader.createShapes(p));
      });
  }
  return svgPromise;
};

const loadImage = () => {
  if (!imgPromise) {
    imgPromise = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = staticFile(LOGO.png);
    });
  }
  return imgPromise;
};

const useAsset = <T,>(loader: () => Promise<T>, label: string) => {
  // déjà chargé → disponible dès le premier rendu (aucune frame vide)
  const [value, setValue] = useState<T | null>(() => (cache.get(label) as T) ?? null);
  const [handle] = useState(() => (cache.has(label) ? null : delayRender(label)));
  useEffect(() => {
    if (handle === null) return;
    loader()
      .then((v) => {
        cache.set(label, v);
        setValue(v);
        // laisser WebGL dessiner la géométrie avant la capture
        requestAnimationFrame(() => requestAnimationFrame(() => continueRender(handle)));
      })
      .catch((e) => cancelRender(e));
  }, [handle, loader, label]);
  return value;
};

export const useLogoShapes = () => useAsset(loadShapes, "logo-svg");
export const useLogoImage = () => useAsset(loadImage, "logo-png");
