import { useEffect, useRef, useState } from "react";

const easeOut = (t: number) => 1 - (1 - t) ** 3;

/**
 * Glides a list of numbers to its latest values. The list must keep its length.
 * `from` sets the starting values for the first run.
 */
export function useTween(target: number[], ms: number, from: number[] = target) {
  const [shown, setShown] = useState(from);
  const current = useRef(from);
  const key = target.join();

  useEffect(() => {
    const goal = key.split(",").map(Number);
    const origin = current.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let start: number | null = null;
    let frame = requestAnimationFrame(function step(now) {
      start ??= now;
      const t = still ? 1 : Math.min(1, (now - start) / ms);
      const next = t === 1 ? goal : goal.map((g, i) => origin[i] + (g - origin[i]) * easeOut(t));
      current.current = next;
      setShown(next);
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [key, ms]);

  return shown;
}
