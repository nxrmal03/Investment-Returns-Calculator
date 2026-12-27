/** The site's rocket, climbing, beside the name. Size it with a font size: the rocket scales to match. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`font-wide inline-flex items-center gap-[0.35em] leading-none ${className}`}>
      <svg viewBox="8 -5 68 57" className="h-[1.4em] w-auto" aria-hidden="true">
        <g transform="rotate(-38 42 22)">
          <path d="M24 13 1 22l23 9Z" fill="var(--c3)" />
          <path d="M34 13 22 2h15l12 11ZM34 31 22 42h15l12-11Z" className="fill-(--c1) dark:fill-[#4d79f6]" />
          {/* The outline keeps the white body visible on the light theme. */}
          <path
            d="M22 13h30c14 0 24 5 30 9-6 4-16 9-30 9H22c3-6 3-12 0-18Z"
            fill="#ffffff"
            className="stroke-(--deep) stroke-[2.5] dark:stroke-none"
            strokeLinejoin="round"
          />
          <path d="M62 14.2c9 1.8 15 4.8 20 7.8-5 3-11 6-20 7.8 2.5-5 2.5-10.6 0-15.6Z" fill="var(--c3)" />
          <circle cx="45" cy="22" r="8" fill="var(--deep)" />
          <circle cx="42.2" cy="20.5" r="1.7" fill="#7de3f4" />
          <circle cx="48" cy="20.5" r="1.7" fill="#7de3f4" />
          <path d="M42 24.500c1.5 2 5 2 6.5 0" fill="none" stroke="#7de3f4" strokeWidth="1.7" strokeLinecap="round" />
        </g>
      </svg>
      Arise
    </span>
  );
}
