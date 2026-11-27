import { AbsoluteFill, Easing } from "remotion";
import { BRAND, COLORS, DEMO_BOOKING, K, SERVICES, fmtPrice } from "../../config/brand";
import { E, ip } from "../../lib/anim";
import { SANS } from "../../lib/fonts";
import { StatusBar } from "./Primitives";

const UI = COLORS.ui;
const svc = SERVICES.find((s) => s.id === DEMO_BOOKING.serviceId)!;
const day = DEMO_BOOKING.days[DEMO_BOOKING.selectedDayIndex];
const time = DEMO_BOOKING.times[DEMO_BOOKING.selectedTimeIndex];

/** Confirmation animée : pastille élastique, coche tracée, ondes, récapitulatif. */
export const BookingConfirmation: React.FC<{ f: number }> = ({ f }) => {
  if (f < K.confirmPage - 1) return null;
  const c = K.confirmCheck;
  const page = ip(f, [K.confirmPage, K.confirmPage + 16], [0, 1], E.ios);
  const badge = ip(f, [c - 6, c + 18], [0, 1], Easing.bezier(0.34, 1.56, 0.64, 1));
  const check = ip(f, [c + 4, c + 22], [0, 1], E.out);
  const wave = (d: number) => ip(f, [c + d, c + d + 40], [0, 1], E.out);
  const txt = (d: number) => ({
    opacity: ip(f, [c + d, c + d + 18], [0, 1], E.out),
    translate: `0 ${ip(f, [c + d, c + d + 22], [30, 0], E.out)}px`,
  });
  const cy = 660;
  return (
    <AbsoluteFill style={{ background: UI.bg, opacity: page, scale: `${ip(f, [K.confirmPage, K.confirmPage + 20], [1.04, 1], E.ios)}` }}>
      <StatusBar />
      {[0, 10].map((d) => (
        <div
          key={d}
          style={{
            position: "absolute",
            left: 540 - 130,
            top: cy - 130,
            width: 260,
            height: 260,
            borderRadius: 130,
            border: `3px solid ${UI.selected}`,
            opacity: (1 - wave(d)) * 0.5 * (f > c ? 1 : 0),
            scale: `${1 + wave(d) * 1.1}`,
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          left: 540 - 130,
          top: cy - 130,
          width: 260,
          height: 260,
          borderRadius: 130,
          background: UI.selected,
          scale: `${badge}`,
          boxShadow: "0 30px 70px rgba(105,80,243,0.32)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg width="140" height="140" viewBox="0 0 140 140">
          <path
            d="M34 74 L60 100 L108 44"
            stroke="#fff"
            strokeWidth="14"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={120}
            strokeDashoffset={120 * (1 - check)}
          />
        </svg>
      </div>
      <div style={{ position: "absolute", top: cy + 220, left: 64, right: 64, textAlign: "center", fontFamily: SANS, color: UI.text }}>
        <div style={{ fontSize: 76, fontWeight: 700, letterSpacing: -1.5, ...txt(14) }}>Rendez-vous confirmé</div>
        <div style={{ fontSize: 38, color: UI.textMuted, marginTop: 22, ...txt(20) }}>
          {day.long} {day.day} {DEMO_BOOKING.monthLabel} · {time} – {DEMO_BOOKING.endTime}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: cy + 470,
          left: 64,
          right: 64,
          borderRadius: 32,
          background: UI.card,
          border: `2px solid ${UI.line}`,
          padding: "44px 48px",
          fontFamily: SANS,
          color: UI.text,
          ...txt(26),
        }}
      >
        <div style={{ fontSize: 42, fontWeight: 700 }}>{BRAND.nameDisplay}</div>
        <div style={{ fontSize: 32, color: UI.textMuted, marginTop: 8 }}>{BRAND.address}</div>
        <div style={{ height: 2, background: UI.line, margin: "32px 0" }} />
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 38 }}>
          <span>
            {svc.name} · {svc.duration}
          </span>
          <span style={{ fontWeight: 700 }}>{fmtPrice(svc.price)}</span>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 120,
          left: 64,
          right: 64,
          display: "flex",
          gap: 24,
          fontFamily: SANS,
          fontSize: 36,
          fontWeight: 600,
          ...txt(32),
        }}
      >
        <div style={{ flex: 1, textAlign: "center", padding: "32px 0", borderRadius: 60, border: `2px solid ${UI.line}`, background: UI.card, color: UI.text }}>
          Ajouter au calendrier
        </div>
      </div>
      <div style={{ position: "absolute", bottom: 60, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontSize: 24, color: UI.textMuted, ...txt(36) }}>
        {DEMO_BOOKING.demoNotice}
      </div>
    </AbsoluteFill>
  );
};
