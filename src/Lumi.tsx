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

type ElName = "heart" | "dot" | "diamond" | "lock";
// hand-drawn element from public/el, centred on (x, y); pops with the shared spring, then floats gently
const Sticker: React.FC<{
  name: ElName; x: number; y: number; w: number; at: number; rot?: number; float?: number; ph?: number;
}> = ({ name, x, y, w, at, rot = 0, float = 5, ph = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(frame, fps, at);
  const bob = Math.sin((frame - at) / 15 + ph) * float;
  return (
    <Img
      src={staticFile(`el/${name}.png`)}
      style={{
        position: "absolute", left: x, top: y + bob, width: w, height: "auto", filter: "url(#boil)",
        transform: `translate(-50%,-50%) scale(${Math.max(s, 0)}) rotate(${rot + (1 - s) * 60}deg)`,
      }}
    />
  );
};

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
      {TOOLS.map((t, i) => {
        // quadratic midpoint of each connecting line = a "node" where the line lands
        const cx = (t.x + CENTER.x) / 2 + (i % 2 ? 40 : -40), cy = (t.y + CENTER.y) / 2 - 30;
        const mx = 0.25 * t.x + 0.5 * cx + 0.25 * CENTER.x, my = 0.25 * t.y + 0.5 * cy + 0.25 * CENTER.y;
        return i % 2 ? (
          <Sticker key={t.label} name="diamond" x={mx} y={my} w={34} at={118 + i * 10} rot={14} float={3} ph={i} />
        ) : (
          <Sticker key={t.label} name="dot" x={mx} y={my} w={56} at={118 + i * 10} rot={-8} float={3} ph={i} />
        );
      })}
      <div style={{ position: "absolute", left: CENTER.x, top: CENTER.y, transform: `translate(-50%,-50%) scale(${lumiIn})` }}>
        <LumiArt glow={glow} size={210} />
      </div>
      <Sticker name="heart" x={640} y={190} w={58} at={170} rot={8} />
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
      <Sticker name="diamond" x={110} y={215} w={46} at={22} rot={-12} />
      <Sticker name="heart" x={1180} y={440} w={84} at={62} rot={10} />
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
      <Sticker name="heart" x={80} y={150} w={70} at={62} rot={-14} />
      <Sticker name="heart" x={440} y={105} w={54} at={76} rot={12} ph={2} />
      <Sticker name="heart" x={450} y={600} w={44} at={90} rot={-8} ph={4} />
    </Paper>
  );
};

// ---------- Clip 4: the real Lumi locks the apps (6 s) ----------
const HAND = "255px 15px 225px 15px / 15px 225px 15px 255px";
const APPS = [
  { label: "feed", x: 260, y: 225 },
  { label: "videos", x: 460, y: 225 },
  { label: "games", x: 260, y: 415 },
  { label: "shorts", x: 460, y: 415 },
];
const STAMP_AT = 55; // first lock lands here, then every 20 frames

export const Lock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lumiIn = pop(frame, fps, 22);
  const glow = interpolate(frame, [40, 60], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulse = glow * (0.85 + 0.15 * Math.sin(frame / 8));
  const caption = pop(frame, fps, 132);
  // a small thunk of the phone each time a lock lands
  const shake = APPS.reduce((sum, _, i) => {
    const d = frame - (STAMP_AT + i * 20 + 4);
    return d < 0 ? sum : sum + Math.sin(d * 1.8) * Math.exp(-d / 4) * 5;
  }, 0);

  return (
    <Paper>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${shake}px)` }}>
        <svg width={1280} height={720} style={{ position: "absolute", filter: "url(#boil)" }}>
          <path
            d="M178 52 C260 44 440 48 540 52 Q578 58 580 96 C584 200 578 400 580 520 Q576 560 540 562 C440 568 260 564 180 562 Q142 558 140 520 C136 400 142 200 140 96 Q144 56 178 52 Z"
            fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round"
          />
          <path d="M320 84c40-6 80 4 80 0" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={0.5} />
        </svg>
        {APPS.map((a, i) => {
          const s = pop(frame, fps, i * 5 + 4);
          const locked = frame >= STAMP_AT + i * 20;
          return (
            <div
              key={a.label}
              style={{
                position: "absolute", left: a.x, top: a.y, width: 176, height: 176,
                transform: `translate(-50%,-50%) scale(${s}) rotate(${i % 2 ? 2 : -2}deg)`,
                border: `4px solid ${INK}`, borderRadius: HAND, background: i % 3 ? "#f3e8e2" : "#fff",
                textAlign: "center", fontSize: 46, paddingTop: 12, filter: "url(#boil)",
                opacity: locked ? 0.55 : 1,
              }}
            >
              {a.label}
            </div>
          );
        })}
        {APPS.map((a, i) => {
          const at = STAMP_AT + i * 20;
          const s = pop(frame, fps, at);
          if (frame < at) return null;
          // stamp: lands from large and slightly tilted, settles with the shared spring
          return (
            <Img
              key={a.label}
              src={staticFile("el/lock.png")}
              style={{
                position: "absolute", left: a.x + 14, top: a.y + 44, width: 112, height: "auto",
                opacity: Math.min(1, s * 4), filter: "url(#boil)",
                transform: `translate(-50%,-50%) scale(${2.6 - 1.6 * s}) rotate(${-6 + (1 - s) * 12}deg)`,
              }}
            />
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 930, top: 300, transform: `translate(-50%,-50%) scale(${lumiIn})` }}>
        <LumiArt glow={pulse} size={300} />
      </div>
      <Sticker name="heart" x={1110} y={140} w={64} at={128} rot={12} />
      <Sticker name="dot" x={760} y={125} w={50} at={138} rot={-8} ph={2} />
      <div
        style={{
          position: "absolute", width: "100%", bottom: 38, textAlign: "center", fontSize: 64,
          opacity: caption, transform: `translateY(${(1 - caption) * 30}px)`,
        }}
      >
        The real Lumi locks them for real.
      </div>
    </Paper>
  );
};

// ---------- Clip 5: payoff burst (5 s) ----------
const BURST: { name: ElName; w: number }[] = [
  { name: "heart", w: 78 }, { name: "dot", w: 58 }, { name: "diamond", w: 40 }, { name: "heart", w: 56 },
  { name: "dot", w: 70 }, { name: "diamond", w: 34 }, { name: "heart", w: 66 }, { name: "dot", w: 50 },
  { name: "diamond", w: 44 }, { name: "heart", w: 48 }, { name: "dot", w: 62 }, { name: "diamond", w: 38 },
];
const BC = { x: 640, y: 285 };

export const Done: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lumiIn = pop(frame, fps, 0);
  const glow = interpolate(frame, [12, 38], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const text = pop(frame, fps, 62);
  const hop = Math.sin(Math.max(0, frame - 38) / 12) * 5;

  return (
    <Paper>
      {BURST.map((b, k) => {
        const a = (k / BURST.length) * Math.PI * 2 + (k % 2) * 0.2 + 0.3;
        const rx = 400 + (k % 3) * 60, ry = 215 + (k % 2) * 25;
        const s = pop(frame, fps, 40 + (k % 6) * 2);
        const drift = Math.sin(frame / 18 + k) * 8;
        const x = BC.x + Math.cos(a) * rx * s;
        const y = BC.y + Math.sin(a) * ry * s + drift;
        return (
          <Img
            key={k}
            src={staticFile(`el/${b.name}.png`)}
            style={{
              position: "absolute", left: x, top: y, width: b.w, height: "auto", filter: "url(#boil)",
              opacity: Math.min(1, s * 3),
              transform: `translate(-50%,-50%) rotate(${(k * 47) % 40 - 20 + (1 - s) * 200}deg)`,
            }}
          />
        );
      })}
      <div style={{ position: "absolute", left: BC.x, top: BC.y + hop, transform: `translate(-50%,-50%) scale(${lumiIn})` }}>
        <LumiArt glow={glow} size={300} />
      </div>
      <div
        style={{
          position: "absolute", width: "100%", bottom: 42, textAlign: "center", fontSize: 84,
          opacity: text, transform: `translateY(${(1 - text) * 30}px)`,
        }}
      >
        25 minutes. <span style={{ color: BLUSH }}>Phone down.</span>
      </div>
    </Paper>
  );
};
