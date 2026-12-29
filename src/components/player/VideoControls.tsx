import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PLAYBACK_SPEEDS, SEEK_STEP_SEC } from '@/lib/constants';
import { formatTime } from '@/lib/format';
import { cn } from '@/lib/utils';

interface LessonLink {
  href: string;
  title: string;
}

interface VideoControlsProps {
  visible: boolean;
  playing: boolean;
  currentTime: number;
  duration: number;
  speed: number;
  speedListOpen: boolean;
  onSpeedListChange: (open: boolean) => void;
  muted: boolean;
  fullscreen: boolean;
  previous: LessonLink | null;
  next: LessonLink | null;
  onTogglePlay: () => void;
  onSeekBy: (seconds: number) => void;
  onSeekTo: (seconds: number) => void;
  onSelectSpeed: (speed: number) => void;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
}

const round =
  'pointer-events-auto flex cursor-pointer items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm transition-transform ease-brand hover:bg-black/75 active:scale-90';
const small =
  'flex size-9 cursor-pointer items-center justify-center rounded-full hover:bg-white/15';

function SkipButton({ seconds, onSeekBy }: { seconds: number; onSeekBy: (s: number) => void }) {
  const forward = seconds > 0;
  const Icon = forward ? RotateCw : RotateCcw;
  return (
    <button
      type="button"
      onClick={() => onSeekBy(seconds)}
      aria-label={`${forward ? 'Forward' : 'Back'} ${Math.abs(seconds)} seconds`}
      className={cn(round, 'relative size-12')}
    >
      <Icon className="size-7" strokeWidth={1.5} />
      <span aria-hidden className="absolute text-[0.55rem] font-bold">
        {Math.abs(seconds)}
      </span>
    </button>
  );
}

export function VideoControls(props: VideoControlsProps) {
  const { visible, playing, currentTime, duration, speed, muted, fullscreen, previous, next } =
    props;

  return (
    <div
      className={cn(
        'pointer-events-none absolute inset-0 z-10 text-white transition-opacity duration-300',
        // Hidden controls must not catch taps, but stay reachable with the keyboard.
        !visible && 'opacity-0 has-focus-visible:opacity-100 [&_*]:pointer-events-none',
      )}
    >
      <div className="absolute top-1/2 left-1/2 flex -translate-1/2 items-center gap-5">
        <SkipButton seconds={-SEEK_STEP_SEC} onSeekBy={props.onSeekBy} />
        <button
          type="button"
          onClick={props.onTogglePlay}
          aria-label={playing ? 'Pause' : 'Play'}
          className={cn(round, 'size-16 bg-gold text-text hover:bg-gold-2')}
        >
          {playing ? (
            <Pause className="size-7 fill-current" />
          ) : (
            <Play className="ml-1 size-7 fill-current" />
          )}
        </button>
        <SkipButton seconds={SEEK_STEP_SEC} onSeekBy={props.onSeekBy} />
      </div>

      {[previous, next].map((lesson, index) => {
        if (!lesson) return null;
        const isNext = index === 1;
        const Icon = isNext ? ChevronRight : ChevronLeft;
        return (
          <Link
            key={lesson.href}
            href={lesson.href}
            aria-label={`${isNext ? 'Next' : 'Previous'} lesson: ${lesson.title}`}
            className={cn(round, 'absolute top-[28%] size-10', isNext ? 'right-2' : 'left-2')}
          >
            <Icon />
          </Link>
        );
      })}

      <div className="pointer-events-auto absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 to-transparent px-3 pt-8 pb-2">
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={currentTime}
          onChange={(event) => props.onSeekTo(Number(event.target.value))}
          aria-label="Seek"
          aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
          className="block h-1.5 w-full cursor-pointer accent-gold"
        />
        <div className="mt-1 flex items-center gap-1 text-xs">
          <span className="tabular-nums">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
          <div
            className="relative ml-auto"
            onKeyDown={(event) => event.key === 'Escape' && props.onSpeedListChange(false)}
          >
            {props.speedListOpen && (
              // Reversed, so the slowest sits nearest the button and 3x on top.
              <div
                role="group"
                aria-label="Playback speeds"
                className="absolute bottom-full left-1/2 mb-2 flex -translate-x-1/2 flex-col-reverse gap-1 rounded-2xl bg-black/85 p-1.5 backdrop-blur-sm"
              >
                {PLAYBACK_SPEEDS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={option === speed}
                    onClick={() => props.onSelectSpeed(option)}
                    className={cn(
                      'h-9 w-16 cursor-pointer rounded-full text-sm font-bold',
                      option === speed ? 'bg-gold text-text' : 'hover:bg-white/15',
                    )}
                  >
                    {option}x
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={() => props.onSpeedListChange(!props.speedListOpen)}
              aria-expanded={props.speedListOpen}
              aria-label={`Playback speed ${speed}x, change`}
              className="h-8 min-w-12 cursor-pointer rounded-full border border-gold px-2 font-bold hover:bg-white/15"
            >
              {speed}x
            </button>
          </div>
          <button
            type="button"
            onClick={props.onToggleMute}
            aria-label={muted ? 'Unmute' : 'Mute'}
            className={small}
          >
            {muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
          </button>
          <button
            type="button"
            onClick={props.onToggleFullscreen}
            aria-label={fullscreen ? 'Exit full screen' : 'Full screen'}
            className={small}
          >
            {fullscreen ? <Minimize className="size-5" /> : <Maximize className="size-5" />}
          </button>
        </div>
      </div>
    </div>
  );
}
