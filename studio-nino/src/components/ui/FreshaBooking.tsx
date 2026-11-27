import { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, getStaticFiles, useCurrentFrame } from "remotion";
import { BRAND, COLORS, DEMO_BOOKING, K, MEDIA, SERVICES, fmtPrice } from "../../config/brand";
import { E, ip } from "../../lib/anim";
import { SANS, SERIF } from "../../lib/fonts";
import { SCREEN_TEX_H, SCREEN_TEX_W, drawLogoScreen } from "../three/screenTexture";
import { BookingConfirmation } from "./BookingConfirmation";
import { FreshaRecording } from "./FreshaRecording";

/** true si l'enregistrement d'écran Fresha réel est présent dans public/. */
export const USE_RECORDING = getStaticFiles().some((s) => s.name === MEDIA.booking.file);
import { PrimaryButton, StatusBar, Touch, pressScale } from "./Primitives";

/**
 * Interface de réservation provisoire, fidèle à l'esprit Fresha (clair, net,
 * CTA noir), en français. Remplaçable : si de vraies captures Fresha sont
 * fournies, on peut les substituer page par page.
 * Toutes les positions sont en pixels 1080 × 1920 (l'écran remplit le cadre).
 */

const UI = COLORS.ui;
const svc = SERVICES.find((s) => s.id === DEMO_BOOKING.serviceId)!;
const svcIndex = SERVICES.indexOf(svc);
const day = DEMO_BOOKING.days[DEMO_BOOKING.selectedDayIndex];
const time = DEMO_BOOKING.times[DEMO_BOOKING.selectedTimeIndex];

// géométrie partagée (permet de placer les doigts exactement sur les cibles)
const ROWS_TOP = 1290;
const ROW_H = 220;
const VENUE_SCROLL = 360;
const DAY_X0 = 75;
const DAY_STEP = 155;
const DAY_Y = 560;
const TIMES_TOP = 820;
const TIME_STEP = 150;
const TIMES_SCROLL = 330;

/** Transition « push » iOS entre pages. */
const pushStyle = (f: number, enter: number, exit: number | null): React.CSSProperties => {
  const pin = ip(f, [enter, enter + 20], [0, 1], E.ios);
  const pout = exit === null ? 0 : ip(f, [exit, exit + 20], [0, 1], E.ios);
  return {
    translate: `${(1 - pin) * 1080 - pout * 320}px 0px`,
    boxShadow: pin < 1 ? `-30px 0 60px rgba(0,0,0,${0.18 * (1 - pin)})` : undefined,
    filter: pout > 0 ? `brightness(${1 - 0.25 * pout})` : undefined,
    background: UI.bg,
    display: f < enter - 1 || (exit !== null && f > exit + 22) ? "none" : undefined,
  };
};

const Splash: React.FC<{ f: number }> = ({ f }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (ctx) drawLogoScreen(ctx, 1);
  });
  return (
    <AbsoluteFill
      style={{
        background: COLORS.black,
        opacity: ip(f, [K.venueIn, K.venueIn + 9], [1, 0], E.soft),
        scale: `${ip(f, [K.uiHandoff, K.venueIn + 16], [1.12, 1.3], E.soft)}`,
      }}
    >
      <canvas
        ref={ref}
        width={SCREEN_TEX_W}
        height={SCREEN_TEX_H}
        style={{ position: "absolute", left: 0, top: -210, width: 1080, height: 2340 }}
      />
    </AbsoluteFill>
  );
};

const AddButton: React.FC<{ selected: number; scale: number }> = ({ selected, scale }) => (
  <div
    style={{
      width: 96,
      height: 96,
      borderRadius: 48,
      border: `3px solid ${selected > 0.5 ? UI.accent : UI.line}`,
      background: selected > 0.5 ? UI.accent : "#fff",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      scale: `${scale}`,
    }}
  >
    <svg width="44" height="44" viewBox="0 0 44 44">
      {selected > 0.5 ? (
        <path
          d="M10 23 L19 32 L35 13"
          stroke="#fff"
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={40}
          strokeDashoffset={40 * (1 - Math.min(1, (selected - 0.5) * 2))}
        />
      ) : (
        <path d="M22 9 V35 M9 22 H35" stroke={UI.text} strokeWidth="4.5" strokeLinecap="round" />
      )}
    </svg>
  </div>
);

const VenuePage: React.FC<{ f: number }> = ({ f }) => {
  const scroll = ip(f, [K.scrollStart, K.scrollStart + 24], [0, VENUE_SCROLL], E.ios);
  const sel = ip(f, [K.tapService + 1, K.tapService + 14], [0, 1], E.out);
  const bar = ip(f, [K.tapService + 6, K.tapService + 24], [0, 1], E.ios);
  return (
    <AbsoluteFill
      style={{
        ...pushStyle(f, -100, K.datePage),
        opacity: ip(f, [K.venueIn + 3, K.venueIn + 14], [0, 1], E.soft),
        scale: `${ip(f, [K.venueIn, K.venueIn + 22], [1.04, 1], E.ios)}`,
      }}
    >
      <StatusBar dark={scroll < 300} />
      <div style={{ translate: `0 ${-scroll}px` }}>
        {/* visuel d'en-tête — remplaçable par une photo du salon */}
        <div
          style={{
            height: 720,
            background: `radial-gradient(ellipse 80% 70% at 50% 60%, #2a2622 0%, ${COLORS.black} 75%)`,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 330,
              textAlign: "center",
              color: COLORS.ivory,
              fontFamily: SERIF,
              fontSize: 92,
              letterSpacing: 26,
              paddingLeft: 26,
            }}
          >
            {BRAND.name}
          </div>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 450,
              textAlign: "center",
              color: COLORS.champagne,
              fontFamily: SANS,
              fontSize: 24,
              letterSpacing: 10,
            }}
          >
            {BRAND.campaign}
          </div>
          {/* boutons flottants */}
          {[{ x: 64 }, { x: 1080 - 64 - 100 }].map((b, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: b.x,
                top: 170,
                width: 100,
                height: 100,
                borderRadius: 50,
                background: "rgba(255,255,255,0.92)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="40" height="40" viewBox="0 0 40 40">
                {i === 0 ? (
                  <path d="M25 8 L13 20 L25 32" stroke={UI.text} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                ) : (
                  <path
                    d="M20 33 C8 25 5 18 8 12 C11 7 17 7 20 12 C23 7 29 7 32 12 C35 18 32 25 20 33 Z"
                    stroke={UI.text}
                    strokeWidth="3.5"
                    fill="none"
                    strokeLinejoin="round"
                  />
                )}
              </svg>
            </div>
          ))}
        </div>
        {/* fiche établissement */}
        <div style={{ padding: "56px 64px 0", fontFamily: SANS, color: UI.text }}>
          <div style={{ fontSize: 76, fontWeight: 700, letterSpacing: -1.5 }}>{BRAND.nameDisplay}</div>
          <div style={{ fontSize: 36, color: UI.textMuted, marginTop: 14 }}>{BRAND.category}</div>
          <div style={{ fontSize: 34, color: UI.success, marginTop: 10, fontWeight: 500 }}>Ouvert aujourd'hui</div>
          <div style={{ display: "flex", gap: 56, marginTop: 50, borderBottom: `2px solid ${UI.line}`, fontSize: 36 }}>
            {["Prestations", "Équipe", "À propos"].map((t, i) => (
              <div
                key={t}
                style={{
                  paddingBottom: 24,
                  fontWeight: i === 0 ? 600 : 400,
                  color: i === 0 ? UI.text : UI.textMuted,
                  borderBottom: i === 0 ? `5px solid ${UI.text}` : "5px solid transparent",
                  marginBottom: -2,
                }}
              >
                {t}
              </div>
            ))}
          </div>
        </div>
        <div style={{ position: "absolute", top: ROWS_TOP - 96, left: 64, fontFamily: SANS, fontSize: 46, fontWeight: 700, color: UI.text }}>
          Prestations
        </div>
        {SERVICES.map((s, i) => {
          const isSel = i === svcIndex;
          return (
            <div
              key={s.id}
              style={{
                position: "absolute",
                top: ROWS_TOP + i * ROW_H,
                left: 64,
                right: 64,
                height: ROW_H - 24,
                borderRadius: 28,
                border: `2px solid ${isSel && sel > 0.5 ? UI.selected : UI.line}`,
                background: isSel ? `rgba(105,80,243,${0.05 * sel})` : "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 44px",
                fontFamily: SANS,
                scale: isSel ? `${pressScale(f, K.tapService)}` : undefined,
              }}
            >
              <div>
                <div style={{ fontSize: 42, fontWeight: 600, color: UI.text }}>{s.name}</div>
                <div style={{ fontSize: 30, color: UI.textMuted, marginTop: 8 }}>{s.duration}</div>
                <div style={{ fontSize: 36, fontWeight: 600, color: UI.text, marginTop: 10 }}>{fmtPrice(s.price)}</div>
              </div>
              <AddButton selected={isSel ? sel : 0} scale={isSel ? pressScale(f, K.tapService) : 1} />
            </div>
          );
        })}
      </div>
      <PrimaryButton label="Continuer" sub={`1 prestation · ${fmtPrice(svc.price)}`} f={f} at={K.tapContinue1} visible={bar} />
      <Touch f={f} at={K.tapService} x={1080 - 64 - 44 - 48} y={ROWS_TOP + svcIndex * ROW_H + (ROW_H - 24) / 2 - VENUE_SCROLL} />
      <Touch f={f} at={K.tapContinue1} x={835} y={1774} />
    </AbsoluteFill>
  );
};

const PageHeader: React.FC<{ title: string; step: string }> = ({ title, step }) => (
  <div style={{ position: "absolute", top: 150, left: 64, right: 64, fontFamily: SANS, color: UI.text }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 90 }}>
      <svg width="44" height="44" viewBox="0 0 40 40">
        <path d="M25 8 L13 20 L25 32" stroke={UI.text} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ fontSize: 30, color: UI.textMuted }}>{step}</div>
      <svg width="40" height="40" viewBox="0 0 40 40">
        <path d="M10 10 L30 30 M30 10 L10 30" stroke={UI.text} strokeWidth="4" strokeLinecap="round" />
      </svg>
    </div>
    <div style={{ fontSize: 72, fontWeight: 700, letterSpacing: -1.5, marginTop: 30 }}>{title}</div>
  </div>
);

const DateTimePage: React.FC<{ f: number }> = ({ f }) => {
  const daySel = ip(f, [K.tapDate + 1, K.tapDate + 10], [0, 1], E.out);
  const scroll = ip(f, [K.tapDate + 14, K.tapDate + 30], [0, TIMES_SCROLL], E.ios);
  const timeSel = ip(f, [K.tapTime + 1, K.tapTime + 10], [0, 1], E.out);
  const bar = ip(f, [K.tapTime + 6, K.tapTime + 22], [0, 1], E.ios);
  return (
    <AbsoluteFill style={pushStyle(f, K.datePage, K.reviewPage)}>
      <StatusBar />
      <PageHeader title="Choisir un créneau" step="Étape 2 sur 3" />
      {/* praticien */}
      <div style={{ position: "absolute", top: 400, left: 64, display: "flex", alignItems: "center", gap: 18, fontFamily: SANS }}>
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: 32,
            background: COLORS.black,
            color: COLORS.champagne,
            fontFamily: SERIF,
            fontSize: 38,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {BRAND.monogram}
        </div>
        <div style={{ fontSize: 34, fontWeight: 600, color: UI.text }}>{DEMO_BOOKING.staff}</div>
        <div style={{ fontSize: 30, color: UI.textMuted, marginLeft: 10 }}>
          {DEMO_BOOKING.monthLabel} {DEMO_BOOKING.year}
        </div>
      </div>
      {/* jours */}
      {DEMO_BOOKING.days.map((d, i) => {
        const isSel = i === DEMO_BOOKING.selectedDayIndex;
        const on = isSel ? daySel : 0;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: DAY_X0 + i * DAY_STEP,
              top: DAY_Y - 70,
              width: 140,
              textAlign: "center",
              fontFamily: SANS,
              opacity: ip(f, [K.datePage + 6 + i * 2, K.datePage + 22 + i * 2], [0, 1], E.out),
              translate: `0 ${ip(f, [K.datePage + 6 + i * 2, K.datePage + 26 + i * 2], [30, 0], E.out)}px`,
            }}
          >
            <div
              style={{
                width: 140,
                height: 140,
                borderRadius: 70,
                border: `2px solid ${on > 0.5 ? UI.accent : UI.line}`,
                background: on > 0.5 ? UI.accent : "#fff",
                color: on > 0.5 ? "#fff" : UI.text,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 48,
                fontWeight: 600,
                scale: isSel ? `${pressScale(f, K.tapDate) * (1 + 0.06 * Math.sin(on * Math.PI))}` : undefined,
              }}
            >
              {d.day}
            </div>
            <div style={{ fontSize: 30, color: on > 0.5 ? UI.text : UI.textMuted, marginTop: 16, fontWeight: on > 0.5 ? 600 : 400 }}>
              {d.dow}
            </div>
          </div>
        );
      })}
      {/* créneaux */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          translate: `0 ${-scroll}px`,
          clipPath: `inset(${770 + scroll}px 0 0 0)`,
        }}
      >
        {DEMO_BOOKING.times.map((t, i) => {
          const isSel = i === DEMO_BOOKING.selectedTimeIndex;
          const on = isSel ? timeSel : 0;
          const appear = ip(f, [K.tapDate + 4 + i * 2, K.tapDate + 20 + i * 2], [0, 1], E.out);
          return (
            <div
              key={t}
              style={{
                position: "absolute",
                top: TIMES_TOP + i * TIME_STEP,
                left: 64,
                right: 64,
                height: TIME_STEP - 22,
                borderRadius: 24,
                border: `2px solid ${on > 0.5 ? UI.selected : UI.line}`,
                background: on > 0.5 ? "rgba(105,80,243,0.07)" : "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 44px",
                fontFamily: SANS,
                fontSize: 40,
                fontWeight: 600,
                color: UI.text,
                opacity: appear,
                translate: `0 ${(1 - appear) * 40}px`,
                scale: isSel ? `${pressScale(f, K.tapTime)}` : undefined,
              }}
            >
              <span>{t}</span>
              <span style={{ fontSize: 30, fontWeight: 400, color: on > 0.5 ? UI.selected : UI.textMuted }}>
                {on > 0.5 ? "Sélectionné" : fmtPrice(svc.price)}
              </span>
            </div>
          );
        })}
      </div>
      <PrimaryButton label="Continuer" sub={`${day.dow} ${day.day} déc. · ${time}`} f={f} at={K.tapContinue2} visible={bar} />
      <Touch f={f} at={K.tapDate} x={DAY_X0 + DEMO_BOOKING.selectedDayIndex * DAY_STEP + 70} y={DAY_Y} />
      <Touch
        f={f}
        at={K.tapTime}
        x={540}
        y={TIMES_TOP + DEMO_BOOKING.selectedTimeIndex * TIME_STEP + (TIME_STEP - 22) / 2 - TIMES_SCROLL}
      />
      <Touch f={f} at={K.tapContinue2} x={835} y={1774} />
    </AbsoluteFill>
  );
};

const Line: React.FC<{ l: string; r?: string; bold?: boolean; muted?: boolean }> = ({ l, r, bold, muted }) => (
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      fontSize: bold ? 42 : 36,
      fontWeight: bold ? 700 : 400,
      color: muted ? UI.textMuted : UI.text,
      padding: "14px 0",
    }}
  >
    <span>{l}</span>
    {r ? <span style={{ fontWeight: bold ? 700 : 600 }}>{r}</span> : null}
  </div>
);

const ReviewPage: React.FC<{ f: number }> = ({ f }) => {
  const a = (d: number) => ({
    opacity: ip(f, [K.reviewPage + d, K.reviewPage + d + 16], [0, 1], E.out),
    translate: `0 ${ip(f, [K.reviewPage + d, K.reviewPage + d + 20], [24, 0], E.out)}px`,
  });
  return (
    <AbsoluteFill style={pushStyle(f, K.reviewPage, null)}>
      <StatusBar />
      <PageHeader title="Vérifier et confirmer" step="Étape 3 sur 3" />
      <div style={{ position: "absolute", top: 420, left: 64, right: 64, fontFamily: SANS, color: UI.text }}>
        <div style={{ display: "flex", gap: 30, alignItems: "center", ...a(4) }}>
          <div
            style={{
              width: 130,
              height: 130,
              borderRadius: 22,
              background: COLORS.black,
              color: COLORS.ivory,
              fontFamily: SERIF,
              fontSize: 64,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {BRAND.monogram}
          </div>
          <div>
            <div style={{ fontSize: 44, fontWeight: 700 }}>{BRAND.nameDisplay}</div>
            <div style={{ fontSize: 32, color: UI.textMuted, marginTop: 6 }}>{BRAND.address}</div>
          </div>
        </div>
        <div style={{ marginTop: 56, ...a(8) }}>
          <div style={{ fontSize: 38, fontWeight: 600, display: "flex", alignItems: "center", gap: 18 }}>
            <svg width="40" height="40" viewBox="0 0 40 40">
              <rect x="5" y="8" width="30" height="27" rx="5" stroke={UI.text} strokeWidth="3.5" fill="none" />
              <path d="M5 16 H35 M13 4 V11 M27 4 V11" stroke={UI.text} strokeWidth="3.5" strokeLinecap="round" />
            </svg>
            {day.long} {day.day} {DEMO_BOOKING.monthLabel} {DEMO_BOOKING.year}
          </div>
          <div style={{ fontSize: 34, color: UI.textMuted, marginTop: 14, display: "flex", alignItems: "center", gap: 18 }}>
            <svg width="40" height="40" viewBox="0 0 40 40">
              <circle cx="20" cy="20" r="15" stroke={UI.textMuted} strokeWidth="3.5" fill="none" />
              <path d="M20 11 V20 L26 24" stroke={UI.textMuted} strokeWidth="3.5" fill="none" strokeLinecap="round" />
            </svg>
            {time} – {DEMO_BOOKING.endTime} · {svc.duration} avec {DEMO_BOOKING.staff}
          </div>
        </div>
        <div style={{ height: 2, background: UI.line, margin: "50px 0 24px" }} />
        <div style={a(12)}>
          <Line l={svc.name} r={fmtPrice(svc.price)} />
          <Line l={svc.duration} muted />
        </div>
        <div style={{ height: 2, background: UI.line, margin: "24px 0" }} />
        <div style={a(16)}>
          <Line l="Total" r={fmtPrice(svc.price)} bold />
          <Line l="Paiement sur place" muted />
        </div>
        <div style={{ marginTop: 60, fontSize: 28, color: UI.textMuted, textAlign: "center", ...a(20) }}>
          {DEMO_BOOKING.demoNotice}
        </div>
      </div>
      <PrimaryButton label="Confirmer" sub={`Total ${fmtPrice(svc.price)}`} f={f} at={K.tapConfirm} visible={ip(f, [K.reviewPage + 10, K.reviewPage + 28], [0, 1], E.ios)} />
      <Touch f={f} at={K.tapConfirm} x={845} y={1774} />
    </AbsoluteFill>
  );
};

/** f = frame absolue. */
export const FreshaBooking: React.FC<{ offset: number }> = ({ offset }) => {
  const f = useCurrentFrame() + offset;
  return (
    <AbsoluteFill
      style={{
        opacity: ip(f, [K.uiHandoff, K.uiHandoff + 22, K.uiExit, K.uiExit + 10], [0, 1, 1, 0], E.soft),
        background: UI.bg,
        overflow: "hidden",
      }}
    >
      {USE_RECORDING ? (
        <FreshaRecording f={f} base={offset} />
      ) : (
        <>
          <VenuePage f={f} />
          <DateTimePage f={f} />
          <ReviewPage f={f} />
        </>
      )}
      <BookingConfirmation f={f} />
      {f < K.venueIn + 18 ? <Splash f={f} /> : null}
    </AbsoluteFill>
  );
};
