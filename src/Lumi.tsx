import { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Img,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// palette sampled from the hand-drawn Lumi
const INK = "#13203a";
const PAPER = "#faf5ef";
const BLUSH = "#d9607a";
const GLOW = "#f6e39a";
// apple-motion's calibrated text spring
const SPRING = { damping: 15.35, stiffness: 115, mass: 1 };

const useHandFont = () => {
  const [handle] = useState(() => delayRender("Patrick Hand"));
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Patrick+Hand&display=block";
    document.head.appendChild(link);
    link.onload = () => document.fonts.load('40px "Patrick Hand"').then(() => continueRender(handle));
    link.onerror = () => continueRender(handle); // fall back to cursive rather than hang the render
  }, [handle]);
};

// "line boil": a new turbulence seed every 4 frames makes strokes wobble like hand-drawn animation
const Boil: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <svg width="0" height="0" style={{ position: "absolute" }}>
      <filter id="boil">
        <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={2} seed={Math.floor(frame / 4)} />
        <feDisplacementMap in="SourceGraphic" scale={4} />
      </filter>
    </svg>
  );
};

const Paper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useHandFont();
  return (
    <AbsoluteFill
      style={{
        background: PAPER,
        backgroundImage: "radial-gradient(rgba(19,32,58,.06) 1.5px, transparent 2px)",
        backgroundSize: "12px 12px",
        fontFamily: '"Patrick Hand", cursive',
        color: INK,
      }}
    >
      <Boil />
      {children}
    </AbsoluteFill>
  );
};

const pop = (frame: number, fps: number, at: number) => spring({ frame: frame - at, fps, config: SPRING });

const LumiArt: React.FC<{ glow: number; size: number }> = ({ glow, size }) => (
  <div style={{ position: "relative", width: size }}>
    <Img src={staticFile("lumi.png")} style={{ width: "100%", display: "block" }} />
    <div
      style={{
        position: "absolute", left: "50%", top: "70.3%", width: "26%", aspectRatio: "1",
        transform: "translate(-50%,-50%)", borderRadius: "50%",
        background: `rgba(246,227,154,${0.5 * glow})`,
        boxShadow: `0 0 ${40 * glow}px ${20 * glow}px ${GLOW}`,
      }}
    />
  </div>
);

// ---------- Clip 1: scattered tools get connected by Lumi (8 s) ----------
const TOOLS = [
  { label: "calendar", x: 230, y: 190 },
  { label: "to-do list", x: 1050, y: 170 },
  { label: "group chat", x: 220, y: 480 },
  { label: "the library", x: 1060, y: 490 },
];
const CENTER = { x: 640, y: 370 };

export const Connect: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lumiIn = pop(frame, fps, 60);
  const glow = interpolate(frame, [150, 175], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lineDraw = (i: number) =>
    interpolate(frame, [95 + i * 10, 125 + i * 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const caption = pop(frame, fps, 185);
  // before Lumi arrives the tools jitter apart; then they settle
  const drift = (i: number) => interpolate(frame, [0, 60, 110], [0, 18, 0]) * Math.sin(frame / 7 + i * 2);

  return (
    <Paper>
      <svg width={1280} height={720} style={{ position: "absolute", filter: "url(#boil)" }}>
        {TOOLS.map((t, i) => (
          <path
            key={t.label}
            d={`M${t.x} ${t.y} Q ${(t.x + CENTER.x) / 2 + (i % 2 ? 40 : -40)} ${(t.y + CENTER.y) / 2 - 30} ${CENTER.x} ${CENTER.y}`}
            fill="none" stroke={BLUSH} strokeWidth={5} strokeLinecap="round"
            pathLength={1} style={{ strokeDasharray: 1, strokeDashoffset: 1 - lineDraw(i) }}
          />
        ))}
      </svg>
      {TOOLS.map((t, i) => {
        const s = pop(frame, fps, i * 8);
        return (
          <div
            key={t.label}
            style={{
              position: "absolute", left: t.x, top: t.y + drift(i),
              transform: `translate(-50%,-50%) scale(${s}) rotate(${(i % 2 ? 3 : -4)}deg)`,
              border: `4px solid ${INK}`, borderRadius: "255px 15px 225px 15px / 15px 225px 15px 255px",
              background: "#fff", padding: "14px 30px", fontSize: 46, whiteSpace: "nowrap", filter: "url(#boil)",
            }}
          >
            {t.label}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: CENTER.x, top: CENTER.y, transform: `translate(-50%,-50%) scale(${lumiIn})` }}>
        <LumiArt glow={glow} size={210} />
      </div>
      <div
        style={{
          position: "absolute", width: "100%", bottom: 40, textAlign: "center", fontSize: 64,
          opacity: caption, transform: `translateY(${(1 - caption) * 30}px)`,
        }}
      >
        Lumi connects what you meant to do.
      </div>
    </Paper>
  );
};

// ---------- Clip 3: just the two words (5 s) ----------
const WORDS = [
  { text: "Connectivity", color: BLUSH, at: 0 },
  { text: "Companionship", color: GLOW, at: 40 },
];

export const Words: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const plus = pop(frame, fps, 25);
  return (
    <Paper>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        {WORDS.map((w, i) => {
          const s = pop(frame, fps, w.at);
          const line = interpolate(frame, [w.at + 10, w.at + 35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <div key={w.text} style={{ textAlign: "center" }}>
              {i === 1 && <div style={{ fontSize: 90, lineHeight: 1, opacity: plus, transform: `scale(${plus})` }}>+</div>}
              <div style={{ fontSize: 170, lineHeight: 1, filter: "url(#boil)", opacity: s, transform: `translateY(${(1 - s) * 40}px) rotate(${i ? 1.5 : -1.5}deg)` }}>
                {w.text}
              </div>
              <svg width={760} height={34} style={{ filter: "url(#boil)", display: "block", margin: "0 auto" }}>
                <path d="M8 20c120-16 240 10 380-2s240-12 364 2" fill="none" stroke={w.color} strokeWidth={12}
                  strokeLinecap="round" pathLength={1} style={{ strokeDasharray: 1, strokeDashoffset: 1 - line }} />
              </svg>
            </div>
          );
        })}
      </AbsoluteFill>
    </Paper>
  );
};

// ---------- Clip 2: Lumi says hello and lights up (5 s) ----------
export const Hello: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lumiIn = pop(frame, fps, 0);
  const title = pop(frame, fps, 30);
  const sub = pop(frame, fps, 55);
  const glow = 0.6 + 0.4 * Math.sin(Math.max(0, frame - 70) / 9);
  const underline = interpolate(frame, [45, 75], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bob = Math.sin(frame / 14) * 6;

  return (
    <Paper>
      <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 90 }}>
        <div style={{ transform: `translateY(${bob}px) scale(${lumiIn}) rotate(${(1 - lumiIn) * -20}deg)` }}>
          <LumiArt glow={frame > 70 ? glow : 0} size={360} />
        </div>
        <div>
          <div style={{ fontSize: 150, lineHeight: 1, opacity: title, transform: `translateX(${(1 - title) * 40}px)` }}>
            Hi, I'm Lumi.
          </div>
          <svg width={620} height={30} style={{ filter: "url(#boil)" }}>
            <path d="M5 18c80-14 160 8 250-2s200-12 360 0" fill="none" stroke={BLUSH} strokeWidth={8}
              strokeLinecap="round" pathLength={1} style={{ strokeDasharray: 1, strokeDashoffset: 1 - underline }} />
          </svg>
          <div style={{ fontSize: 60, marginTop: 10, opacity: sub, transform: `translateY(${(1 - sub) * 20}px)` }}>
            your little focus buddy
          </div>
        </div>
      </AbsoluteFill>
    </Paper>
  );
};
