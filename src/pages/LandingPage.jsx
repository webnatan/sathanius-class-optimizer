import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import FanContentNotice from "../components/FanContentNotice.jsx";
import { ThemeToggle, useTheme } from "../theme.jsx";

// Landing page for "Sathanius' Class Optimizer"
// Style: Arcane Library (warm candlelit ambience), left-aligned, mystical + modern
// Tech: React + TailwindCSS + Framer Motion + React Router (Link)
// Usage: place in src/pages/LandingPage.jsx and route it at "/".

// Titles listed under Sathanius Heller's name after the lore quote.
const SATHANIUS_TITLES = [
  "Champion of the Summer Court",
  "Advisor to the Fairy Monarch",
  "Protector of the Fey Realm",
  "Honorary Archivist of the Draconian Empire",
  "Warrior of Light",
];

export default function LandingPage() {
  return (
    // `isolate` keeps the -z layers below in front of this element's own background.
    <div className="relative isolate min-h-screen bg-page text-ink overflow-hidden">
      {/* --- Background layers: warm library ambience using layered gradients --- */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20">
        <div className="app-bg absolute inset-0" />
        {/* soft vignette (dark only) */}
        <div className="absolute inset-0 hidden dark:block bg-[radial-gradient(ellipse_at_center,transparent_60%,rgba(0,0,0,0.55))]" />
      </div>

      {/* --- Floating whisper sigils (very subtle) --- */}
      <WhisperSigils />

      {/* --- HERO --- */}
      <main className="relative z-10">
        <section className="relative mx-auto max-w-5xl px-6 sm:px-8 md:px-10 lg:px-12 pt-32 pb-20">
          <ThemeToggle className="absolute top-6 right-6 sm:right-8 md:right-10 lg:right-12" />
          <div className="md:max-w-3xl">
            {/* left margin illuminated line */}
            <div className="mb-6 h-10 w-[2px] bg-gradient-to-b from-accent to-transparent opacity-70" />

            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="font-[500] tracking-[0.01em] text-3xl sm:text-5xl leading-tight text-ink-strong font-['Cormorant_Garamond',serif]"
            >
              Sathanius' Class Optimizer
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: "easeOut", delay: 0.1 }}
              className="mt-4 text-lg sm:text-xl text-ink/90 font-['Inter',system-ui,sans-serif]"
            >
              A quiet revelation for those who seek their true form.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: "easeOut", delay: 0.2 }}
              className="mt-8"
            >
              <ArcaneButton to="/optimizer" variant="ring">
                Let us begin
                <span aria-hidden>→</span>
              </ArcaneButton>
            </motion.div>
          </div>
        </section>

        {/* --- FEATURES: two-column grid, all aligned the same way --- */}
        <section className="relative border-t border-line dark:border-white/5 bg-surface/60 dark:bg-[#100d14]/60">
          <div className="mx-auto max-w-5xl px-6 sm:px-8 md:px-10 lg:px-12 py-16 grid grid-cols-1 md:grid-cols-2 gap-x-14 gap-y-12">
            <Feature
              title="Class Resonance Analysis"
              body="Every class and subclass asks for something different. Choose one, and your scores settle where they serve it best. Then try another, until one feels like home."
              Icon={AbilityChartIcon}
            />

            <Feature
              title="Ability Score Tools"
              body="Roll the bones, take the standard array, or weave your destiny with precise point buy. It all happens in one calm interface."
              Icon={D20Icon}
            />

            <Feature
              title="Build Suggestions"
              body="Guidance for your first levels on point buy, weapon styles, and background bonuses. Think of it as gentle counsel, never a command."
              Icon={BookIcon}
            />

            <Feature
              title="Built for D&D 2024 (5.5e)"
              body="Follows the 2024 rules and SRD 5.2, with their backgrounds, ability bonuses, all twelve classes, and the Artificer. Open to every seeker, now and always."
              Icon={ShieldCheckIcon}
            />
          </div>
        </section>

        {/* --- HOW IT WORKS: Arcane Rite --- */}
        <section className="relative border-t border-line dark:border-white/5">
          <div className="mx-auto max-w-5xl px-6 sm:px-8 md:px-10 lg:px-12 py-16">
            <h2 className="font-['Cormorant_Garamond',serif] text-2xl sm:text-3xl text-ink-strong mb-8">How it works</h2>
            <ol className="space-y-6 text-ink/90 font-['Inter',system-ui,sans-serif]">
              <li>
                <StepTitle>Attune to Your Essence</StepTitle>
                <StepBody>
                  Speak your ability scores into the tome, whether rolled by chance, chosen with care, or shaped through point buy.
                </StepBody>
              </li>
              <li>
                <StepTitle>Let the Resonance Stir</StepTitle>
                <StepBody>
                  The optimizer measures your strengths and threads them through the ancient patterns of class archetypes.
                </StepBody>
              </li>
              <li>
                <StepTitle>Witness the Unveiling</StepTitle>
                <StepBody>
                  Look at each class in turn and see who you could become. One of them may call to you. Not as a command, but as something you recognize.
                </StepBody>
              </li>
              <li>
                <StepTitle>Choose to Accept or Defy</StepTitle>
                <StepBody>
                  Follow the suggested path… or write a new verse of your own legend. Either choice is true to who you are.
                </StepBody>
              </li>
            </ol>
            <Link
              to="/how-it-works"
              className="mt-10 ml-9 inline-block text-accent underline underline-offset-4 decoration-accent/40 hover:decoration-accent transition font-['Inter',system-ui,sans-serif]"
            >
              See the math behind it
            </Link>
          </div>
        </section>

        {/* --- LORE NOTE: Fey Charm --- */}
        <section className="relative border-t border-line dark:border-white/5 bg-surface/60 dark:bg-[#100d14]/60">
          <div className="mx-auto max-w-4xl px-6 sm:px-8 md:px-10 lg:px-12 py-16">
            <blockquote className="font-['Cormorant_Garamond',serif] text-xl sm:text-2xl text-ink-strong/95 leading-relaxed">
              <p>
                “Names have power. Choices even more so. Do not fret. Your path has never been hidden from you; it has only been waiting for you to look.
                Come, let us turn these pages together. I will neither lead nor follow. We will simply walk. And in the quiet between breaths… you will recognize yourself.”
              </p>
            </blockquote>
            <footer className="mt-6 text-right">
              <p className="font-['Cormorant_Garamond',serif] text-xl text-accent">— Sathanius Heller</p>
              <ul className="mt-1 space-y-0.5 text-sm italic text-ink/70 font-['Inter',system-ui,sans-serif]">
                {SATHANIUS_TITLES.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </footer>
          </div>
        </section>

        {/* --- FINAL CALL --- */}
        <section className="relative border-t border-line dark:border-white/5">
          <div className="mx-auto max-w-3xl px-6 sm:px-8 md:px-10 lg:px-12 py-16 text-center">
            <p className="font-['Cormorant_Garamond',serif] text-2xl sm:text-3xl text-ink-strong/95 mb-8">“I already know you're ready.”</p>
            <ArcaneButton to="/optimizer" variant="stars">
              Let us begin <span aria-hidden>→</span>
            </ArcaneButton>
          </div>
        </section>
      </main>

      {/* --- Footer (minimal) --- */}
      <FanContentNotice className="relative z-10 border-t border-line dark:border-white/5 px-6 py-8 text-center text-sm text-muted dark:text-muted/70" />
    </div>
  );
}

/* ----------------- Small Components ----------------- */
const BEGIN_BUTTON_CLASS =
  "relative inline-flex items-center gap-2 rounded-2xl border border-accent/40 bg-field dark:bg-panel/60 px-5 py-3 text-base sm:text-lg font-medium text-ink-strong shadow-[0_0_0_1px_rgb(var(--glow)/0.15)_inset] hover:bg-surface dark:hover:bg-panel/80 hover:border-accent/60 transition";

// "Let us begin" link that shows a faint arcane aura while hovered or focused.
// Both variants breathe a soft glow; "ring" adds a gold light circling the border,
// "stars" adds small eight-pointed stars twinkling around it.
function ArcaneButton({ to, variant = "ring", children }) {
  const [lit, setLit] = useState(false);
  const ring = variant === "ring";
  // --glow from src/index.css, spelled out because animated colors can't use variables.
  const glow = useTheme().isDark ? "212,180,131" : "138,104,52";
  return (
    <span
      className="relative inline-flex rounded-2xl"
      onMouseEnter={() => setLit(true)}
      onMouseLeave={() => setLit(false)}
    >
      <AnimatePresence>
        {lit && (
          <motion.span
            key="aura"
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-2xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <motion.span
              className="absolute inset-0 rounded-2xl"
              animate={{
                boxShadow: ring
                  ? [`0 0 10px 0 rgba(${glow},0.10)`, `0 0 22px 2px rgba(${glow},0.24)`]
                  : [`0 0 18px 2px rgba(${glow},0.22)`, `0 0 10px 0 rgba(${glow},0.10)`],
              }}
              transition={{ duration: ring ? 1.6 : 1.1, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }}
            />
            {ring ? <AuraRing /> : <AuraStars />}
          </motion.span>
        )}
      </AnimatePresence>
      <Link
        to={to}
        className={BEGIN_BUTTON_CLASS}
        onFocus={() => setLit(true)}
        onBlur={() => setLit(false)}
      >
        {children}
      </Link>
    </span>
  );
}

// A thin band of light travelling around the button's border.
// The mask keeps only a 1px ring of the rotating gradient visible.
const RING_MASK = "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)";
function AuraRing() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl p-[1.5px] opacity-90"
      style={{ WebkitMask: RING_MASK, WebkitMaskComposite: "xor", mask: RING_MASK, maskComposite: "exclude" }}
    >
      <motion.span
        className="absolute left-1/2 top-1/2 aspect-square w-[300%]"
        style={{
          x: "-50%",
          y: "-50%",
          background: "conic-gradient(from 0deg, transparent 0deg 220deg, rgb(var(--ring) / 0.95) 315deg, transparent 360deg)",
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
      />
    </span>
  );
}

// Eight-pointed star: long points up/down/left/right, shorter diagonal points,
// all meeting at a small waist (`inner`). Drawn in a 24x24 box centred on 12,12.
function starPath(cardinal, diagonal, inner) {
  const points = [];
  for (let k = 0; k < 16; k++) {
    const r = k % 2 ? inner : k % 4 === 0 ? cardinal : diagonal;
    const a = (k * Math.PI) / 8;
    points.push(`${(12 + r * Math.sin(a)).toFixed(2)} ${(12 - r * Math.cos(a)).toFixed(2)}`);
  }
  return `M${points.join("L")}Z`;
}
const STAR_SHAPES = [
  starPath(12, 9, 1.7), // long diagonals
  starPath(12, 5.5, 1.4), // slim, short diagonals
  starPath(11, 7, 2.8), // fuller body
];

// Small stars twinkling around the button: each one grows in with a slight turn,
// shines briefly and fades, then starts again.
const STARS = [
  { left: "-3%", top: "18%", shape: 0, size: 18, duration: 1.6, delay: 0 },
  { left: "20%", top: "-24%", shape: 1, size: 15, duration: 1.4, delay: 0.5 },
  { left: "58%", top: "-30%", shape: 2, size: 17, duration: 1.8, delay: 0.95 },
  { left: "102%", top: "28%", shape: 1, size: 16, duration: 1.5, delay: 0.25 },
  { left: "82%", top: "112%", shape: 0, size: 13, duration: 1.7, delay: 0.75 },
  { left: "12%", top: "110%", shape: 2, size: 13, duration: 1.5, delay: 1.2 },
];
function AuraStars() {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0">
      {STARS.map((s) => (
        <motion.svg
          key={s.left + s.top}
          viewBox="0 0 24 24"
          className="absolute"
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            x: "-50%",
            y: "-50%",
            filter: "drop-shadow(0 0 3px rgb(var(--spark) / 0.75))",
          }}
          initial={{ scale: 0, rotate: -20, opacity: 0 }}
          animate={{ scale: [0, 1, 0.9, 0], rotate: [-20, 0, 10, 25], opacity: [0, 0.9, 0.8, 0] }}
          transition={{ duration: s.duration, delay: s.delay, repeat: Infinity, repeatDelay: 0.3, ease: "easeInOut" }}
        >
          <path d={STAR_SHAPES[s.shape]} fill="rgb(var(--spark))" />
        </motion.svg>
      ))}
    </span>
  );
}

function StepTitle({ children }) {
  return (
    <div className="flex items-center gap-3">
      <span className="h-[1px] w-6 bg-accent/60" />
      <h3 className="font-['Cormorant_Garamond',serif] text-xl text-ink-strong">{children}</h3>
    </div>
  );
}
function StepBody({ children }) {
  return <p className="ml-9 mt-2 text-base text-ink/85">{children}</p>;
}

function Feature({ title, body, Icon }) {
  // `active` is true while the icon is hovered; `plays` counts hovers, so
  // one-shot animations (the roll, the page turn) run again on every hover.
  const [active, setActive] = useState(false);
  const [plays, setPlays] = useState(0);
  return (
    <div className="flex items-start gap-5">
      <div
        onMouseEnter={() => { setActive(true); setPlays((n) => n + 1); }}
        onMouseLeave={() => setActive(false)}
        className="shrink-0 grid h-14 w-14 place-items-center rounded-full border border-accent/30 bg-accent/5 shadow-[0_0_24px_rgb(var(--glow)/0.08)] transition-colors duration-300 hover:border-accent/60"
      >
        <Icon className="h-8 w-8 text-accent" active={active} plays={plays} />
      </div>
      <div>
        <h3 className="font-['Cormorant_Garamond',serif] text-2xl text-ink-strong">{title}</h3>
        <p className="mt-2 text-ink/85 font-['Inter',system-ui,sans-serif]">{body}</p>
      </div>
    </div>
  );
}

/* ----------------- Icons (line art) ----------------- */
// Each icon takes `active` (hovered now) and `plays` (number of hovers so far).

// Six bars, one per ability score: a character's strengths measured against the classes.
// On hover the bars rise and fall as if being adjusted, then settle back.
const ABILITY_BARS = [
  { x: 5, top: 12, moves: [9, 14, 11] },
  { x: 8, top: 8, moves: [12, 6, 10] },
  { x: 11, top: 14, moves: [7, 11, 15] },
  { x: 14, top: 5, moves: [10, 7, 4] },
  { x: 17, top: 10, moves: [6, 13, 8] },
  { x: 20, top: 13, moves: [15, 9, 12] },
];
function AbilityChartIcon({ className = "", active = false }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" className={className}>
      <path d="M3 20.5h18" opacity=".6" />
      {ABILITY_BARS.map((b, i) => (
        <motion.line
          key={b.x}
          x1={b.x}
          x2={b.x}
          y2={18}
          strokeWidth="1.8"
          initial={false}
          animate={{ y1: active ? [b.top, ...b.moves, b.top] : b.top }}
          transition={{ duration: 1.2, ease: "easeInOut", delay: active ? i * 0.04 : 0 }}
        />
      ))}
    </svg>
  );
}

// d20, for rolling and choosing ability scores. Each hover rolls it one full turn.
function D20Icon({ className = "", plays = 0 }) {
  return (
    <motion.svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinejoin="round"
      className={className}
      initial={false}
      animate={{ rotate: plays * 360 }}
      transition={{ duration: 0.8, ease: [0.2, 0.8, 0.3, 1] }}
    >
      <path d="M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5L12 2.5z" />
      <path d="M12 7.5l4.5 8h-9l4.5-8z" />
      <path d="M12 2.5v5M3.8 7.25L12 7.5l8.2-.25M3.8 7.25l3.7 8.25M20.2 7.25l-3.7 8.25M3.8 16.75l3.7-1.25M20.2 16.75l-3.7-1.25M12 21.5l-4.5-6M12 21.5l4.5-6" opacity=".6" />
    </motion.svg>
  );
}

// Open book: build guidance. Each hover turns a page from right to left.
function BookIcon({ className = "", plays = 0 }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" className={className}>
      <path d="M12 6.5C9.8 5 6.8 4.5 3.5 5v13c3.3-.5 6.3 0 8.5 1.5 2.2-1.5 5.2-2 8.5-1.5V5c-3.3-.5-6.3 0-8.5 1.5z" />
      <path d="M12 6.5v13" />
      <path d="M6 8.5c1.6-.2 3 0 4 .6M6 11.5c1.6-.2 3 0 4 .6M14 9.1c1-.6 2.4-.8 4-.6M14 12.1c1-.6 2.4-.8 4-.6" opacity=".55" />
      {plays > 0 && (
        // The turning page: a copy of the right page that flips around the spine
        // (its left edge, hence originX 0). Remounted on each hover via `key`.
        <motion.path
          key={plays}
          d="M12 6.5c2.2-1.5 5.2-2 8.5-1.5v13c-3.3-.5-6.3 0-8.5 1.5z"
          fill="rgb(var(--panel))"
          style={{ originX: 0, originY: 0.5 }}
          initial={{ scaleX: 1, opacity: 0 }}
          animate={{ scaleX: -1, opacity: [0, 1, 1, 0] }}
          transition={{ duration: 0.9, ease: "easeInOut", opacity: { duration: 0.9, times: [0, 0.1, 0.8, 1] } }}
        />
      )}
    </svg>
  );
}

// Shield with a check: compatible with the 2024 rules.
// While hovered, faint copies of its outline pulse outward like an aura.
const SHIELD_PATH = "M12 3l7 3v5.5c0 4.5-3 8-7 9.5-4-1.5-7-5-7-9.5V6l7-3z";
function ShieldCheckIcon({ className = "", active = false }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" strokeLinecap="round" overflow="visible" className={className}>
      {active && [0, 0.8].map((delay) => (
        <motion.path
          key={delay}
          d={SHIELD_PATH}
          strokeWidth="1"
          initial={{ scale: 1, opacity: 0 }}
          animate={{ scale: 1.45, opacity: [0, 0.45, 0] }}
          transition={{ duration: 1.6, ease: "easeOut", repeat: Infinity, delay }}
        />
      ))}
      <motion.path
        d={SHIELD_PATH}
        fill="currentColor"
        initial={false}
        animate={{ fillOpacity: active ? 0.12 : 0 }}
        transition={{ duration: 0.4 }}
      />
      <path d="M8.5 12l2.5 2.5 4.5-5" />
    </svg>
  );
}

function ArcaneSigil({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.1" className={className}>
      <circle cx="12" cy="12" r="8.2" />
      <path d="M12 4v16M4 12h16" opacity=".7" />
      <path d="M7 7l10 10M7 17L17 7" opacity=".5" />
    </svg>
  );
}

/* ----------------- Whisper Sigils ----------------- */
function WhisperSigils() {
  const items = [
    { top: "20%", left: "8%", size: 140, delay: 0 },
    { top: "65%", left: "80%", size: 110, delay: 2.7 },
    { top: "35%", left: "60%", size: 160, delay: 1.4 },
  ];
  return (
    <div aria-hidden className="absolute inset-0 -z-10">
      {items.map((p, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.05, rotate: 360 }}
          transition={{
            rotate: { duration: 90, repeat: Infinity, ease: "linear" },
            opacity: { duration: 3, delay: p.delay },
          }}
          className="absolute"
          style={{ top: p.top, left: p.left }}
        >
          <div style={{ width: p.size, height: p.size }}>
            <ArcaneSigil className="text-accent w-full h-full" />
          </div>
        </motion.div>
      ))}
    </div>
  );
}
