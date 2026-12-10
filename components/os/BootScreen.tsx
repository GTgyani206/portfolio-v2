"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { profile } from "@/lib/data";

const STEPS = [
  "Mounting /home/gyanendra",
  "Planting moss and maples",
  "Filling the pond",
  "Releasing the koi",
  "Opening 庭",
];
const DURATION = 3200;
const SESSION_KEY = "niwa:booted";
const BAR = 24;

// The pond is a halftone grid, like the garden behind the desktop.
const COLS = 45;
const ROWS = 17;
const PITCH = 9;
// Rings are ellipses wider than tall, like water seen at an angle.
const SQUASH = 2.4;
const STILL = [195, 221, 216]; // resting dots
const INK = [47, 127, 117]; // dots on a ring

/** One frame of a drop falling into still water and rippling outwards. */
function drawPond(ctx: CanvasRenderingContext2D, ms: number) {
  ctx.clearRect(0, 0, COLS * PITCH, ROWS * PITCH);
  const cx = (COLS - 1) / 2;
  const cy = (ROWS - 1) / 2;
  const fall = 560;
  const t = (ms - fall) / 1000;
  const dropY = ms < fall ? (ms / fall) ** 2 * cy : -1;
  for (let j = 0; j < ROWS; j++) {
    for (let i = 0; i < COLS; i++) {
      let v = 0;
      if (ms < fall) {
        if (i === Math.round(cx)) v = Math.max(0, 1 - Math.abs(j - dropY) / 1.2);
      } else {
        const d = Math.hypot(i - cx, (j - cy) * SQUASH);
        if (t < 0.3 && d < 2.2) v = 1 - t / 0.3;
        for (let k = 0; k < 5; k++) {
          const age = t - k * 0.42;
          if (age <= 0) continue;
          const life = 1 - age / 2.6;
          if (life <= 0) continue;
          v += Math.exp(-(((d - (age * 11 + 1.2)) / 1.1) ** 2)) * life;
        }
      }
      v = Math.min(1, v);
      ctx.fillStyle = `rgb(${STILL.map((c, n) => Math.round(c + (INK[n] - c) * v)).join(",")})`;
      ctx.beginPath();
      ctx.arc((i + 0.5) * PITCH, (j + 0.5) * PITCH, 1.3 + 2.9 * v, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function BootScreen({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState<"run" | "leaving" | "gone">("run");
  const [step, setStep] = useState(0);
  const [canSkip, setCanSkip] = useState(false);
  const pondRef = useRef<HTMLCanvasElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    let raf = 0;
    let arm = 0;
    let deadline = 0;
    const skip = () => finish();
    // The component stays mounted (rendering null) after boot, so finishing tears everything down.
    const stop = () => {
      cancelAnimationFrame(raf);
      clearTimeout(arm);
      clearTimeout(deadline);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
    const finish = (instant = false) => {
      if (doneRef.current) return;
      doneRef.current = true;
      stop();
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {}
      setPhase(instant ? "gone" : "leaving");
      onDoneRef.current();
    };

    let seen = false;
    try {
      seen = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {}
    if (seen) {
      finish(true);
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const total = reduced ? 1400 : DURATION;
    const canvas = pondRef.current;
    const ctx = canvas?.getContext("2d") ?? null;
    if (canvas && ctx) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = COLS * PITCH * dpr;
      canvas.height = ROWS * PITCH * dpr;
      ctx.scale(dpr, dpr);
    }
    const dots = barRef.current ? Array.from(barRef.current.children) : [];
    const start = performance.now();
    let lastStep = -1;
    let lastFilled = -1;
    const tick = (now: number) => {
      // A frame timestamp can predate `start` slightly, so clamp at zero.
      const elapsed = Math.max(0, now - start);
      const p = Math.min(1, elapsed / total);
      if (ctx) drawPond(ctx, reduced ? 1400 : elapsed);
      const filled = Math.round(p * BAR);
      if (filled !== lastFilled) {
        lastFilled = filled;
        dots.forEach((dot, n) => dot.setAttribute("data-on", String(n < filled)));
      }
      const s = Math.min(STEPS.length - 1, Math.floor(p * STEPS.length));
      if (s !== lastStep) {
        lastStep = s;
        setStep(s);
      }
      if (p >= 1) finish();
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // Frames pause in background tabs; the timer guarantees boot still completes.
    deadline = window.setTimeout(() => finish(), total + 100);

    arm = window.setTimeout(() => {
      setCanSkip(true);
      window.addEventListener("keydown", skip);
      window.addEventListener("pointerdown", skip);
    }, 350);

    return stop;
  }, []);

  if (phase === "gone") return null;
  const leaving = phase === "leaving";
  const ease = [0.22, 1, 0.36, 1] as const;

  return (
    <motion.div
      className="boot"
      role="status"
      aria-live="polite"
      data-leaving={leaving}
      initial={false}
      animate={{ opacity: leaving ? 0 : 1 }}
      transition={{ duration: 0.8, ease }}
      onAnimationComplete={() => {
        if (leaving) setPhase("gone");
      }}
    >
      <motion.div
        className="boot-inner"
        initial={false}
        animate={leaving ? { scale: 1.04, filter: "blur(6px)" } : { scale: 1, filter: "blur(0px)" }}
        transition={{ duration: 0.8, ease }}
      >
        <canvas
          ref={pondRef}
          className="boot-pond"
          width={COLS * PITCH}
          height={ROWS * PITCH}
          style={{ width: COLS * PITCH }}
          aria-hidden="true"
        />
        <h1 className="boot-name">{profile.name}</h1>
        <p className="boot-role">{profile.role}</p>
        <div ref={barRef} className="boot-progress" aria-hidden="true">
          {Array.from({ length: BAR }, (_, n) => (
            <span key={n} data-on="false" />
          ))}
        </div>
        <p className="boot-step">
          <span className="boot-ok">ok</span> {STEPS[step]}
        </p>
      </motion.div>
      <p className="boot-skip" data-show={canSkip && !leaving}>
        Click or press any key to skip
      </p>
    </motion.div>
  );
}
