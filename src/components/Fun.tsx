import type { CSSProperties } from "react";

const scatter = (n: number) => (((n * n * 7919 + n * 104729) % 9973) / 9973) * 100;

// Fixed positions, so the server and the browser draw the same sky.
const STARS = Array.from({ length: 46 }, (_, i) => ({
  left: scatter(i + 1),
  top: scatter(i + 101),
  size: 1.5 + (i % 3) * 0.5,
  delay: (i % 7) * 0.6,
}));

export function Stars() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-1 overflow-hidden" aria-hidden="true">
      {STARS.map((s, i) => (
        <span
          key={i}
          className="star absolute rounded-full bg-star"
          style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s` }}
        />
      ))}
      <span className="shooting-star absolute left-[55%] top-[8%]" />
      <span className="shooting-star absolute left-[92%] top-[30%]" style={{ animationDelay: "7s" }} />
    </div>
  );
}

const CONFETTI = ["var(--c1)", "var(--c3)", "#7de3f4", "#ffd166", "#ff9bb0"];

/** One burst of confetti from the middle of its parent. Change its `key` to fire again. */
export function Burst({ pieces = 36 }: { pieces?: number }) {
  return (
    <span className="pointer-events-none absolute left-1/2 top-1/2 z-20" aria-hidden="true">
      {Array.from({ length: pieces }, (_, i) => {
        const angle = (i / pieces) * Math.PI * 2;
        const reach = 90 + ((i * 47) % 110);
        return (
          <span
            key={i}
            className="confetti absolute h-3 w-1.5 rounded-full"
            style={
              {
                background: CONFETTI[i % CONFETTI.length],
                "--x": `${(Math.cos(angle) * reach).toFixed(0)}px`,
                "--y": `${(Math.sin(angle) * reach).toFixed(0)}px`,
                "--spin": `${(i * 73) % 360}deg`,
              } as CSSProperties
            }
          />
        );
      })}
    </span>
  );
}

export function Rocket({ flying }: { flying: boolean }) {
  return (
    <svg width="84" height="44" viewBox="0 0 84 44" aria-hidden="true">
      <path className={flying ? "flame" : undefined} d={flying ? "M24 14 0 22l24 8Z" : "M24 16 12 22l12 6Z"} fill="#ffd166" />
      <path d="M34 13 22 3h14l12 9ZM34 31 22 41h14l12-9Z" fill="var(--c1)" />
      <path d="M22 13h30c14 0 24 5 30 9-6 4-16 9-30 9H22c3-6 3-12 0-18Z" fill="#ffffff" />
      <path d="M62 14.200c9 1.800 15 4.800 20 7.800-5 3-11 6-20 7.800 2.500-5 2.500-10.600 0-15.600Z" fill="var(--c3)" />
      <circle cx="46" cy="22" r="8" fill="var(--deep)" />
      <circle cx="43.500" cy="20.500" r="1.600" fill="#7de3f4" />
      <circle cx="49" cy="20.500" r="1.600" fill="#7de3f4" />
      <path d="M43 24.500c1.500 2 5 2 6.500 0" fill="none" stroke="#7de3f4" strokeWidth="1.600" strokeLinecap="round" />
    </svg>
  );
}

export function Face({ happy, delay = 0 }: { happy: boolean; delay?: number }) {
  return (
    <svg viewBox="0 0 48 32" className="pop w-full max-w-14" aria-hidden="true">
      <g className="blink" style={{ animationDelay: `${delay}s` }}>
        <circle cx="14" cy="10" r="4" fill="currentColor" />
        <circle cx="34" cy="10" r="4" fill="currentColor" />
      </g>
      <path
        d={happy ? "M13 20c4 8 18 8 22 0" : "M14 27c4-7 16-7 20 0"}
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}
