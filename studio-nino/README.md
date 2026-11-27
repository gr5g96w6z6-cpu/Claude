# STUDIO NINO — THE NINO EXPERIENCE

Publicité verticale **1080 × 1920 · 60 fps · 25 s · MP4 H.264**, réalisée avec Remotion, React, TypeScript, Three.js et React Three Fiber.
Tout est original et gratuit : modèles 3D procéduraux, interface, typographies OFL embarquées, musique et sound design synthétisés.

## Commandes

```bash
npm i
npm run dev        # Remotion Studio (prévisualisation, chaque scène est aussi une composition)
npm run audio      # régénère public/audio/* depuis src/config/timeline.json
npm run render     # exporte out/studio-nino.mp4 (H.264, CRF 16, AAC 320k + limiteur audio)
```

Sans accès à Internet pour télécharger Chrome Headless Shell, indiquez un navigateur local :
`REMOTION_BROWSER=/chemin/vers/chrome-headless-shell npm run render`.

## Personnalisation — un seul endroit

| Fichier | Contenu |
|---|---|
| `src/config/brand.ts` | couleurs, textes de campagne, tarifs, prestations, parcours de réservation démo, médias, logo |
| `src/config/timeline.json` | toutes les frames clés (scènes, taps, match cut, snip, révélation). Partagé avec l'audio → relancer `npm run audio` |

### Médias (remplacement automatique)

Déposez les fichiers dans `public/` : dès qu'un fichier existe, il remplace le **plan temporaire** correspondant (aucun code à toucher).

| Chemin | Plan |
|---|---|
| `media/rush-01.mp4` | Gros plan ciseaux |
| `media/rush-02.mp4` | Coupe en piquetage |
| `media/rush-03.mp4` | Passage du peigne |
| `media/rush-04.mp4` | Texture naturelle (macro) |
| `media/rush-05.mp4` | Contours de précision |
| `media/rush-06.mp4` | Dégradé progressif |
| `media/rush-07.mp4` | Coiffage final |
| `media/result.mp4` ou `media/result.jpg` | Résultat final (low taper fade) |
| `media/fresha/booking-recording.mp4` | **Scène 2 — enregistrement d'écran Fresha réel** (fourni). Segments, vitesses, cadrage et positions des taps : `MEDIA.booking` dans `brand.ts`. Supprimez-le pour revenir à l'interface recréée en code. |
| `media/fresha/fresha-splash.mp4` | Écran de lancement Fresha (fourni), joué à l'entrée dans l'écran — `MEDIA.freshaSplash.show` |
| `media/fresha/capture-*.png` | Captures de référence Fresha (couleurs et textes mesurés dessus) |
| `brand/logo.png` | Logo (sinon logo typographique) |
| `audio/music.wav` | Bande-son (sinon celle générée) |

Vitesse (`rate` : 0.5 = ralenti pour des rushes 120 fps), point d'entrée (`trimStart`) et légendes se règlent dans `MEDIA.shots`.

## Architecture

```
src/
  config/        brand.ts, timeline.json
  components/
    three/       Iphone3D, Scissors3D, StudioEnvironment (studio PBR/PMREM), HeroStage (caméra + chorégraphie 3D)
    ui/          FreshaBooking, BookingConfirmation, Primitives (barre d'état, tap, boutons)
    fx/          MediaSlot, FilmGrain/Vignette, BokehDust, GlintStreak
  scenes/        SceneIphone, IphoneToScissorsTransition, HaircutSequence (+ BladeCutMask),
                 FinalReveal, BrandOutro, SoundDesign, Main
scripts/         generate-audio.py (numpy), contact.sh (planche-contact)
```

## Limites connues
- **Fresha** : la scène 2 utilise l'enregistrement d'écran réel (Coupe et Barbe · jeudi 3 décembre · 10:00), accéléré et recadré pour masquer la barre du navigateur Instagram. L'enregistrement s'arrête sur l'écran de connexion : la page « Rendez-vous confirmé » est recréée dans le style Fresha (couleurs mesurées sur les captures). Aucune réservation réelle (mention démo affichée).
- **Rushes de coiffure** : aucun fourni → plans temporaires identifiés « PLAN TEMPORAIRE » avec le chemin attendu. Aucune fausse vidéo de coupe n'est générée.
- **Motion blur** : le flou de mouvement multi-échantillons sur WebGL multiplierait le temps de rendu ; il est approximé par un flou de vitesse sur les mouvements rapides (recul, rotation, plongée). Profondeur de champ simulée (particules bokeh hors-focus).
- **Speed ramps** : `@remotion/media` lit à vitesse constante par plan ; les rampes sont réalisées par la caméra numérique (zoom/dérive accélérés) et le `rate` par plan.
