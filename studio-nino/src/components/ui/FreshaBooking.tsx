import { AbsoluteFill } from "remotion";
import { COLORS } from "../../config/brand";
import { BookingConfirmation } from "./BookingConfirmation";
import { FreshaRecording } from "./FreshaRecording";

/**
 * Parcours Fresha : enregistrement d'écran réel de la page Studio Nino
 * (segments accélérés) + page de confirmation recréée dans le style Fresha.
 * f = frame absolue ; base = frame absolue du début de la Sequence parente.
 */
export const FreshaBooking: React.FC<{ f: number; base: number }> = ({ f, base }) => (
  <AbsoluteFill style={{ background: COLORS.ui.bg, overflow: "hidden" }}>
    <FreshaRecording f={f} base={base} />
    <BookingConfirmation f={f} />
  </AbsoluteFill>
);
