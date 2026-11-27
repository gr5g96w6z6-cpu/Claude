/**
 * STUDIO NINO — configuration centrale.
 *
 * Tout ce qui est « éditorial » se change ici : couleurs, textes, tarifs,
 * médias, logo. Le timing (frames) vit dans ./timeline.json, partagé avec
 * le générateur audio (scripts/generate-audio.py).
 *
 * MÉDIAS : déposez vos fichiers dans /public aux chemins indiqués.
 * Tant qu'un fichier est absent, un plan temporaire clairement identifié
 * s'affiche à sa place (voir components/fx/MediaSlot.tsx).
 */
import timeline from "./timeline.json";

export const TIMELINE = timeline;
export const FPS = timeline.fps;
export const DURATION = timeline.durationInFrames;
export const K = timeline.keys;
export const SCENES = timeline.scenes;

export const COLORS = {
  black: "#080808",
  blackSoft: "#111111",
  ivory: "#F5F2EB",
  ivoryDim: "rgba(245,242,235,0.62)",
  titanium: "#3B3A38",
  titaniumLight: "#8D8A85",
  steel: "#DCDCE0",
  champagne: "#CDB993",
  champagneSoft: "rgba(205,185,147,0.55)",
  // Interface de réservation (esprit Fresha : clair, net, CTA noir)
  ui: {
    bg: "#FFFFFF",
    surface: "#F6F6F6",
    line: "#E9E9EB",
    text: "#0D0D0D",
    textMuted: "#6B6B70",
    accent: "#0D0D0D",
    accentText: "#FFFFFF",
    selected: "#6950F3", // violet Fresha, utilisé avec parcimonie
    success: "#00A36C",
  },
};

export const BRAND = {
  name: "STUDIO NINO",
  nameDisplay: "Studio Nino",
  monogram: "N",
  campaign: "THE NINO EXPERIENCE",
  signature: "BEYOND THE HAIRCUT.",
  cta: "Réservez votre expérience.",
  city: "Saint-Mard.",
  category: "Barbier · Saint-Mard",
  address: "Saint-Mard, France",
  /** Logo image optionnel (PNG/SVG transparent). Si absent → logo typographique. */
  logoFile: "brand/logo.png",
};

export type Service = {
  id: string;
  name: string;
  price: number;
  duration: string;
  description: string;
};

export const SERVICES: Service[] = [
  {
    id: "coupe",
    name: "Coupe",
    price: 22,
    duration: "30 min",
    description: "Coupe aux ciseaux et tondeuse, coiffage",
  },
  {
    id: "degrade",
    name: "Dégradé",
    price: 27,
    duration: "45 min",
    description: "Low, mid ou high fade, finitions au rasoir",
  },
  {
    id: "coupe-barbe",
    name: "Coupe + barbe",
    price: 37,
    duration: "1 h",
    description: "Coupe complète, taille et contours de barbe",
  },
  {
    id: "barbe",
    name: "Barbe",
    price: 15,
    duration: "20 min",
    description: "Taille, contours, serviette chaude",
  },
];

/** Parcours de démonstration — AUCUNE réservation réelle n'est effectuée. */
export const DEMO_BOOKING = {
  serviceId: "degrade",
  days: [
    { dow: "mar.", day: 8, long: "mardi" },
    { dow: "mer.", day: 9, long: "mercredi" },
    { dow: "jeu.", day: 10, long: "jeudi" },
    { dow: "ven.", day: 11, long: "vendredi" },
    { dow: "sam.", day: 12, long: "samedi" },
    { dow: "mar.", day: 15, long: "mardi" },
  ],
  monthLabel: "décembre",
  year: 2026,
  selectedDayIndex: 3,
  times: ["09:30", "10:15", "11:00", "13:45", "14:30", "15:15", "16:00", "17:30", "18:15"],
  endTime: "15:15",
  selectedTimeIndex: 4,
  staff: "Nino",
  demoNotice: "Démonstration — aucune réservation réelle",
};

export const fmtPrice = (n: number) => `${n} €`;

/**
 * Médias de la séquence « The Art of Precision » + révélation finale.
 * Chemins relatifs à /public. Formats : .mp4 / .mov (H.264) ou .jpg / .png.
 * `rate` : vitesse de lecture (0.5 = ralenti si le rush est tourné en 50/60p+).
 * `trimStart` : début du plan dans le rush, en secondes.
 */
export const MEDIA = {
  shots: {
    "rush-01": { file: "media/rush-01.mp4", label: "Gros plan — ciseaux", rate: 0.5, trimStart: 0, caption: "Le geste" },
    "rush-02": { file: "media/rush-02.mp4", label: "Coupe en piquetage", rate: 0.6, trimStart: 0, caption: "Le piquetage" },
    "rush-03": { file: "media/rush-03.mp4", label: "Passage du peigne", rate: 1, trimStart: 0, caption: "Le peigne" },
    "rush-04": { file: "media/rush-04.mp4", label: "Texture naturelle — macro", rate: 0.5, trimStart: 0, caption: "La matière" },
    "rush-05": { file: "media/rush-05.mp4", label: "Contours de précision", rate: 0.75, trimStart: 0, caption: "Les contours" },
    "rush-06": { file: "media/rush-06.mp4", label: "Dégradé progressif", rate: 1, trimStart: 0, caption: "Le dégradé" },
    "rush-07": { file: "media/rush-07.mp4", label: "Coiffage final", rate: 0.6, trimStart: 0, caption: "Le coiffage" },
  } as Record<string, { file: string; label: string; rate: number; trimStart: number; caption: string }>,
  result: {
    file: "media/result.mp4",
    fallbackImage: "media/result.jpg",
    label: "Résultat — low taper fade, texture naturelle",
  },
  /** Bande-son : générée par scripts/generate-audio.py, remplaçable. */
  music: "audio/music.wav",
};

export const TEXTS = {
  precisionTitle: "THE ART OF PRECISION",
  placeholderTag: "PLAN TEMPORAIRE",
  placeholderHint: "Déposez le rush :",
};
