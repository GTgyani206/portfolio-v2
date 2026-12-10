"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { GardenEngine } from "./engine";

export type GardenHandle = {
  /** Drop something into the garden at viewport coordinates. */
  poke: (x: number, y: number, strong: boolean) => void;
  /** Where the pointer is over the open desktop, or null once it leaves. */
  hover: (x: number | null, y?: number) => void;
};

export const KoiGarden = forwardRef<GardenHandle, { paused: boolean }>(function KoiGarden({ paused }, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GardenEngine | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const engine = new GardenEngine(canvas, { reducedMotion: motion.matches });
    engineRef.current = engine;
    engine.start();

    let timer = 0;
    const onResize = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => engine.resize(), 160);
    };
    const onMotion = () => engine.setReducedMotion(motion.matches);
    window.addEventListener("resize", onResize);
    motion.addEventListener("change", onMotion);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", onResize);
      motion.removeEventListener("change", onMotion);
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setPaused(paused);
  }, [paused]);

  useImperativeHandle(ref, () => ({
    poke: (x, y, strong) => engineRef.current?.poke(x, y, strong),
    hover: (x, y) => engineRef.current?.hover(x, y),
  }));

  return <canvas ref={canvasRef} className="garden-canvas" aria-hidden="true" />;
});
