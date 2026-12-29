interface ProgressRingProps {
  /** From 0 to 1. */
  value: number;
  size: number;
  strokeWidth?: number;
  children?: React.ReactNode;
}

export function ProgressRing({ value, size, strokeWidth = 3, children }: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const length = 2 * Math.PI * radius;

  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        aria-hidden
        width={size}
        height={size}
        className="pointer-events-none absolute inset-0 -rotate-90"
      >
        <g fill="none" strokeWidth={strokeWidth}>
          <circle cx={size / 2} cy={size / 2} r={radius} className="stroke-white/25" />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeDasharray={length}
            strokeDashoffset={length * (1 - value)}
            className="stroke-gold transition-[stroke-dashoffset] duration-1000 ease-linear"
          />
        </g>
      </svg>
      {children}
    </span>
  );
}
