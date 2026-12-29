'use client';

import { useEffect, useRef, useState } from 'react';
import { SEEK_STEP_SEC } from '@/lib/constants';

const DOUBLE_TAP_MS = 300;

interface TapZonesProps {
  onSeekBy: (seconds: number) => void;
  /** A single click with a mouse. */
  onClick: () => void;
  /** A single tap with a finger or pen. */
  onTap: () => void;
}

type Side = 'left' | 'right';

/** Covers the video: double tap the right half to skip ahead, the left half to go back. */
export function TapZones({ onSeekBy, onClick, onTap }: TapZonesProps) {
  const last = useRef<{ side: Side; at: number } | null>(null);
  const singleTap = useRef<number | undefined>(undefined);
  const [flash, setFlash] = useState<{ side: Side; key: number } | null>(null);

  useEffect(() => () => window.clearTimeout(singleTap.current), []);

  function handle(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const side: Side = event.clientX - bounds.left < bounds.width / 2 ? 'left' : 'right';
    const repeated =
      last.current?.side === side && event.timeStamp - last.current.at < DOUBLE_TAP_MS;
    last.current = { side, at: event.timeStamp };
    window.clearTimeout(singleTap.current);

    if (repeated) {
      onSeekBy(side === 'left' ? -SEEK_STEP_SEC : SEEK_STEP_SEC);
      setFlash({ side, key: event.timeStamp });
      return;
    }
    // Wait to see whether a second tap follows.
    const action = event.pointerType === 'mouse' ? onClick : onTap;
    singleTap.current = window.setTimeout(action, DOUBLE_TAP_MS);
  }

  return (
    <div
      data-testid="tap-zones"
      className="absolute inset-0 touch-manipulation select-none"
      onPointerUp={handle}
    >
      {flash && (
        <span
          key={flash.key}
          onAnimationEnd={() => setFlash(null)}
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 animate-out rounded-full bg-black/60 px-4 py-3 text-sm font-bold text-white delay-300 duration-300 fill-mode-forwards fade-out ${
            flash.side === 'left' ? 'left-4' : 'right-4'
          }`}
        >
          {flash.side === 'left' ? '−' : '+'}
          {SEEK_STEP_SEC}s
        </span>
      )}
    </div>
  );
}
