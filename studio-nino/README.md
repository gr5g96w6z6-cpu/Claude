# STUDIO NINO — THE NINO EXPERIENCE

Publicité verticale **1080 × 1920 · 60 ips · 25 s · MP4 H.264 + AAC**, pour Instagram Reels, TikTok, Facebook et Meta Ads.
Moteur : Remotion, React, Three.js et React Three Fiber. Export : `../Studio_Nino_Campaign.mp4`.

## Commandes

```bash
npm ci
npm run dev        # Remotion Studio (chaque scène est aussi une composition)
npm run audio      # régénère public/audio/* depuis src/config/timeline.json
REMOTION_BROWSER=/chemin/vers/chrome-headless-shell npm run render
```

## Storyboard

| Temps | Scène | Fichier |
|---|---|---|
| 0 → 3 s | Ciseaux chromés en suspension, lumière qui les traverse, travelling orbital ; logo officiel extrudé en 3D derrière, les ciseaux passent devant les lettres (profondeur de champ optique sur la couche du logo) | `scenes/SceneScissors.tsx` |
| 3 → 6,75 s | Macro : ouvertures au ralenti et fermetures sèches synchronisées avec le son. Mots révélés : PRECISION. / TEXTURE. / IDENTITY. La dernière fermeture tranche l'image le long des lames | `SceneScissors.tsx`, `Main.tsx` (`BladeSplit`) |
| 6,75 → 14 s | iPhone en titane : rotation, reflets sur les contours, logo à l'écran, approche ; parcours Fresha réel en 2,5D (cartes qui sortent de l'écran), confirmation, impulsion lumineuse, plongée dans l'écran | `scenes/SceneIphone.tsx` |
| 14 → 21 s | Vraie coupe Studio Nino : le geste, la précision, la finition, la texture, le dégradé, puis le résultat au ralenti à 60 ips. Signature « MORE than a HAIRCUT. » | `scenes/HaircutSequence.tsx` |
| 21 → 25 s | Retour au noir, logo chrome, THE NINO EXPERIENCE, STUDIO NINO · SAINT-MARD, « Réservez votre expérience. » | `scenes/SceneOutro.tsx` |

## Ressources

| Ressource | Origine |
|---|---|
| `public/assets/studio-nino-logo-white.png` | Logo officiel fourni (3840 × 1097, blanc sur transparent) |
| `public/assets/studio-nino-logo-white.svg` | Vectorisation fidèle de ce PNG (potrace), utilisée pour l'extrusion 3D. Mise à l'échelle uniforme uniquement |
| `public/media/rushes/*.mp4` | Extraits des rushes fournis, recadrés en 9:16 et étalonnés (noirs denses, désaturation, vignettage) : IMG_6836 (0,6 s · 3,3 s · 6,8 s · 9,6 s) et IMG_5870 (4,9 s pour le dégradé ; 0,2 s pour le résultat) |
| `public/media/fresha/booking-recording.mp4` | Enregistrement d'écran Fresha réel (page Studio Nino) |
| Modèles 3D (ciseaux, iPhone) | Procéduraux (`components/three/`) : géométries PBR originales, sans licence tierce |
| Musique et effets sonores | Synthétisés par `scripts/generate-audio.py` (numpy) : 100 % originaux |
| Polices | Inter et Cormorant Garamond (SIL OFL), embarquées |

Réglages par plan (vitesse, zoom, point de zoom) : `MEDIA.shots` dans `src/config/brand.ts`. Toutes les frames clés : `src/config/timeline.json`, partagé avec l'audio.

## Limites connues
- **Modèles 3D** : aucune banque de modèles gratuits n'est accessible depuis l'environnement de rendu (Poly Haven et équivalents sont bloqués). Les ciseaux et l'iPhone sont donc modélisés en code.
- **Motion blur et profondeur de champ** : approximés par un flou de vitesse sur les mouvements rapides et par un flou optique sur une couche 3D séparée (logo derrière les ciseaux). Un vrai motion blur multi-échantillons multiplierait le temps de rendu.
- **Rushes** : IMG_6836 est tourné à 24 ips. Les ralentis y restent donc modérés (0,8×), et le vrai ralenti est réservé au résultat (IMG_5870, 60 ips).
- **Réservation** : démonstration uniquement, aucun rendez-vous n'est réellement pris.
