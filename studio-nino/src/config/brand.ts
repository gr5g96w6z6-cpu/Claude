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
    bg: "#F5F5F5", // fond mesuré sur les captures Fresha
    card: "#FFFFFF",
    surface: "#FFFFFF",
    line: "#E6E6E8",
    text: "#0D0D0D",
    textMuted: "#6B6B70",
    accent: "#0D0D0D",
    accentText: "#FFFFFF",
    selected: "#6950F3", // violet Fresha (mesuré sur les captures)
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

/** Prestations telles qu'affichées sur la page Fresha de Studio Nino. */
export const SERVICES: Service[] = [
  {
    id: "coupe-barbe",
    name: "Coupe et Barbe",
    price: 37,
    duration: "1h",
    description: "Une coupe classique et un soin de barbe raffiné",
  },
  {
    id: "coupe",
    name: "Coupe classique",
    price: 22,
    duration: "30 min",
    description: "Une expérience de coiffure intemporelle",
  },
  {
    id: "degrade",
    name: "Coupe dégradé à blanc",
    price: 27,
    duration: "45 min",
    description: "Une coupe tendance pour les hommes en quête de sophistication",
  },
  {
    id: "barbe",
    name: "Barbe",
    price: 15,
    duration: "30 min",
    description: "Taille et soin de la barbe",
  },
];

/**
 * Parcours de démonstration — AUCUNE réservation réelle n'est effectuée.
 * Calé sur l'enregistrement d'écran fourni : Coupe et Barbe, jeudi 3 décembre, 10:00.
 */
export const DEMO_BOOKING = {
  serviceId: "coupe-barbe",
  days: [
    { dow: "jeu.", day: 3, long: "jeudi" },
    { dow: "ven.", day: 4, long: "vendredi" },
    { dow: "sam.", day: 5, long: "samedi" },
    { dow: "dim.", day: 6, long: "dimanche" },
    { dow: "lun.", day: 7, long: "lundi" },
    { dow: "mar.", day: 8, long: "mardi" },
  ],
  monthLabel: "décembre",
  year: 2026,
  selectedDayIndex: 0,
  times: ["10:00", "10:15", "10:30", "10:45", "11:00", "11:15", "11:30", "14:00", "14:15"],
  endTime: "11:00",
  selectedTimeIndex: 0,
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
  /**
   * Scène 2 — enregistrement d'écran Fresha réel (prioritaire sur l'interface recréée).
   * Le rush (1080 × 2346) est découpé en segments accélérés ; `pan` = décalage
   * vertical (px) en fonction du temps source (s), pour masquer la barre du
   * navigateur et suivre le bouton « Continuez ». Supprimez le fichier pour
   * revenir à l'interface recréée en code.
   */
  booking: {
    file: "media/fresha/booking-recording.mp4",
    segments: [
      { from: 362, srcStart: 6.25, srcEnd: 9.2, rate: 2.0, pan: [[6.25, -160], [7.45, -160], [7.85, -426]] },
      // `mask` : masque le message « aucun créneau » (27 nov.) le temps que les créneaux du 3 déc. se chargent
      { from: 451, srcStart: 12.45, srcEnd: 13.95, rate: 1.6, pan: [[12.45, -160]], mask: { srcTo: 13.14, top: 900 } },
      { from: 507, srcStart: 14.65, srcEnd: 16.72, rate: 1.8, pan: [[14.65, -160], [15.75, -160], [16.1, -426]] },
    ] as {
      from: number;
      srcStart: number;
      srcEnd: number;
      rate: number;
      pan: number[][];
      mask?: { srcTo: number; top: number };
    }[],
    // positions des doigts dans le cadre 1080 × 1920
    taps: [
      { key: "tapService", x: 944, y: 898 },
      { key: "tapContinue1", x: 857, y: 1816 },
      { key: "tapDate", x: 475, y: 772 },
      { key: "tapTime", x: 540, y: 931 },
      { key: "tapConfirm", x: 857, y: 1816 },
    ],
  },
  /** Écran de lancement Fresha (fourni), joué à l'entrée dans l'écran. `show: false` pour le retirer. */
  freshaSplash: { show: true, file: "media/fresha/fresha-splash.mp4", from: 326, to: 370, srcStart: 0.4, panY: -213 },
  /** Bande-son : générée par scripts/generate-audio.py, remplaçable. */
  music: "audio/music.wav",
};

export const TEXTS = {
  precisionTitle: "THE ART OF PRECISION",
  placeholderTag: "PLAN TEMPORAIRE",
  placeholderHint: "Déposez le rush :",
};
