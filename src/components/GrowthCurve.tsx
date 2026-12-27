"use client";

import { Burst, Rocket } from "@/components/Fun";
import type { CalculatorResult } from "@/lib/finance";
import { formatINR } from "@/lib/format";
import { useTween } from "@/lib/useTween";
import { useCallback, useEffect, useId, useRef, useState, type PointerEvent } from "react";

const SAMPLES = 80;
const W = 1000;
const H = 400;
const PARKED = 0.93;
const FLIGHT_MS = 1900;
const MULTIPLES = [2, 3, 5, 10, 25, 50, 100, 500, 1000];
const PLANETS = [
  "from-[#7de3f4] to-[#60a5fa]",
  "from-[#ffd166] to-[#f472b6]",
  "from-(--crest) to-(--c3)",
];

function yearTicks(years: number) {
  const step = [1, 2, 5, 10, 15].find((s) => years / s <= 6) ?? 20;
  const ticks: number[] = [];
  for (let t = step; t < years - step / 2; t += step) ticks.push(t);
  return ticks;
}

/** SIP results change once a month, so sample on whole months to keep the curve smooth. */
function sampleTimes(years: number) {
  const months = years * 12;
  const times = Array.from({ length: SAMPLES }, (_, i) => Math.min(years, Math.round((months * i) / SAMPLES) / 12));
  return [...times, years];
}

/** The first moment the money is worth 2×, 3×, 5×... what was put in. Keeps the last three. */
function milestones(years: number, project: (years: number) => CalculatorResult) {
  const months = Math.floor(years * 12);
  const found: { multiple: number; t: number; value: number }[] = [];
  let next = 0;
  for (let m = 1; m <= months && next < MULTIPLES.length; m++) {
    const r = project(m / 12);
    let reached = 0;
    while (next < MULTIPLES.length && r.totalInvested > 0 && r.totalValue >= MULTIPLES[next] * r.totalInvested) {
      reached = MULTIPLES[next++];
    }
    if (reached) found.push({ multiple: reached, t: m / 12, value: r.totalValue });
  }
  return found.slice(-3);
}

/** The projection over time. `project` returns the result after a number of years. */
export function GrowthCurve({
  years,
  project,
  replay = true,
}: {
  years: number;
  project: (years: number) => CalculatorResult;
  /** Shows the "Launch again" button. */
  replay?: boolean;
}) {
  const id = useId();
  const plot = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const [size, setSize] = useState({ width: 1, height: 1 });
  // How far along the curve the rocket is, from 0 to 1.
  const [progress, setProgress] = useState(0);
  const [flying, setFlying] = useState(true);
  const [reading, setReading] = useState(false);
  const [landings, setLandings] = useState(0);

  const launch = useCallback(() => {
    cancelAnimationFrame(frame.current);
    let start: number | null = null;
    const step = (now: number) => {
      start ??= now;
      const hidden = !plot.current?.offsetParent;
      const still = hidden || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const t = still ? 1 : Math.min(1, (now - start) / FLIGHT_MS);
      setProgress(PARKED * (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2));
      setFlying(t < 1);
      if (t < 1) frame.current = requestAnimationFrame(step);
      else if (!still) setLandings((n) => n + 1);
    };
    frame.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    launch();
    return () => cancelAnimationFrame(frame.current);
  }, [launch]);

  const points = sampleTimes(years).map((t) => ({ t, ...project(t) }));
  const end = points[points.length - 1];
  const max = end.totalValue;
  const hasCurve = years > 0 && max > 0;

  // The drawn shape glides to each new projection. x, value and invested run from 0 to 1.
  const share = (n: number) => (hasCurve ? n / max : 0);
  const shape = useTween(
    [
      ...points.map((r) => (years > 0 ? r.t / years : 0)),
      ...points.map((r) => share(r.totalValue)),
      ...points.map((r) => share(r.totalInvested)),
    ],
    450,
  );
  const n = SAMPLES + 1;
  const xs = shape.slice(0, n);
  const values = shape.slice(n, 2 * n);
  const investedValues = shape.slice(2 * n);

  useEffect(() => {
    if (!plot.current) return;
    const observer = new ResizeObserver(([entry]) => setSize(entry.contentRect));
    observer.observe(plot.current);
    return () => observer.disconnect();
  }, [hasCurve]);

  const line = (ys: number[]) => ys.map((y, i) => `${(xs[i] * W).toFixed(1)} ${(H - y * H).toFixed(1)}`).join(" L");

  /** Height of the drawn curve, from 0 to 1, at a point along it. */
  function curveAt(p: number) {
    const i = Math.max(1, xs.findIndex((x) => x >= p));
    const span = xs[i] - xs[i - 1];
    return span > 0 ? values[i - 1] + ((values[i] - values[i - 1]) * (p - xs[i - 1])) / span : values[i];
  }

  function track(e: PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    cancelAnimationFrame(frame.current);
    setFlying(false);
    setReading(true);
    setProgress(Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)));
  }

  if (!hasCurve) {
    return (
      <div className="flex h-full items-end justify-center border-b border-line-strong pb-10 text-soft">
        Enter an amount and a time period to see it grow.
      </div>
    );
  }

  const at = project(years * progress);
  const height = (p: number) => curveAt(p) * size.height;
  const near = Math.max(0, progress - 0.02);
  const far = Math.min(1, progress + 0.02);
  const tilt = (Math.atan2(height(far) - height(near), (far - near) * size.width) * 180) / Math.PI;
  const planets = milestones(years, project);

  const value = line(values);
  const invested = line(investedValues);

  return (
    <div className="flex h-full flex-col">
      <div
        ref={plot}
        className="relative min-h-0 flex-1 touch-pan-y"
        onPointerMove={track}
        onPointerDown={track}
        onPointerLeave={() => setReading(false)}
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible"
          style={flying ? { clipPath: `inset(-20px ${(1 - progress) * 100}% 0 0)` } : undefined}
          role="img"
          aria-label={`Growth over ${years} years, from ${formatINR(points[0].totalValue)} to ${formatINR(max)}, of which ${formatINR(end.totalInvested)} is money you invest.`}
        >
          <defs>
            <linearGradient id={`${id}-growth`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="var(--c1)" />
              <stop offset="0.55" stopColor="var(--c2)" />
              <stop offset="1" stopColor="var(--c3)" />
            </linearGradient>
            <linearGradient id={`${id}-invested`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="var(--i1)" />
              <stop offset="1" stopColor="var(--i2)" />
            </linearGradient>
          </defs>
          <path d={`M0 ${H} L${value} L${W} ${H} Z`} fill={`url(#${id}-growth)`} />
          <path d={`M0 ${H} L${invested} L${W} ${H} Z`} fill={`url(#${id}-invested)`} />
          <path d={`M${value}`} fill="none" stroke="var(--crest)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </svg>

        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {planets.map((p, i) => {
            const passed = years * progress >= p.t || (!flying && !reading);
            return (
              <div
                key={p.multiple}
                className="absolute -translate-x-1/2 transition-[left,bottom] duration-450 ease-out"
                style={{ left: `min(${(p.t / years) * 100}%, 100% - 32px)`, bottom: `calc(${(p.value / max) * 100}% + 34px)` }}
              >
                <div className="float" style={{ animationDelay: `${i * -1.1}s` }}>
                <span
                  className={`font-wide bouncy flex size-12 items-center justify-center rounded-full bg-linear-to-br text-(--deep) transition-transform ${
                    p.multiple >= 100 ? "text-xs" : "text-base"
                  } ${PLANETS[i]} ${passed ? "scale-100" : "scale-50"}`}
                >
                  {p.multiple}×
                </span>
                </div>
              </div>
            );
          })}

          {(flying || reading) && (
            <div
              className="absolute bottom-4 rounded-[14px] bg-(--deep) px-4 py-2.5 whitespace-nowrap text-white"
              style={
                progress > 0.5
                  ? { right: `calc(${(1 - progress) * 100}% + 12px)` }
                  : { left: `calc(${progress * 100}% + 12px)` }
              }
            >
              <div className="text-white/80">After {(years * progress).toFixed(1)} years</div>
              <div className="text-lg font-semibold tabular-nums">{formatINR(at.totalValue)}</div>
              <div className="text-white/80 tabular-nums">{formatINR(at.totalInvested)} invested</div>
            </div>
          )}
          {reading && <div className="absolute inset-y-0 w-px bg-ink" style={{ left: `${progress * 100}%` }} />}

          <div className="absolute" style={{ left: `${progress * 100}%`, bottom: `${curveAt(progress) * 100}%` }}>
            <div className="absolute -left-[42px] -top-[22px]" style={{ transform: `rotate(${-tilt}deg) translateY(-14px)` }}>
              <div className={flying ? undefined : "float"}>
                <Rocket flying={flying} />
              </div>
              {landings > 0 && planets.length > 0 && <Burst key={landings} />}
            </div>
          </div>
        </div>

        {replay && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onPointerMove={(e) => e.stopPropagation()}
            onClick={() => {
              setReading(false);
              launch();
            }}
            className={`absolute bottom-4 left-5 h-11 rounded-full bg-white px-5 font-semibold text-(--b1) transition-transform hover:scale-105 active:scale-95 ${
              // On a phone the figures being read need this space.
              flying || reading ? "max-lg:pointer-events-none max-lg:opacity-0" : ""
            }`}
          >
            Launch again
          </button>
        )}
      </div>

      <div className="relative h-9 shrink-0 text-soft" aria-hidden="true">
        <span className="absolute bottom-0 left-4">Now</span>
        {yearTicks(years).map((t) => (
          <span key={t} className="absolute bottom-0 -translate-x-1/2 tabular-nums" style={{ left: `${(t / years) * 100}%` }}>
            {t}
          </span>
        ))}
        <span className="absolute bottom-0 right-4 tabular-nums">{years} yrs</span>
      </div>
    </div>
  );
}
