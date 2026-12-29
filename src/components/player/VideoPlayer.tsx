'use client';

import { useEffect, useState } from 'react';
import { useAutoHide } from '@/hooks/useAutoHide';
import { usePlayback } from '@/hooks/usePlayback';
import { useVideoHeartbeat } from '@/hooks/useVideoHeartbeat';
import { SEEK_STEP_SEC } from '@/lib/constants';
import { COMPLETE_AT, isLessonComplete, nextLesson, prevLesson } from '@/lib/progress';
import { cn } from '@/lib/utils';
import type { CourseDetail, Lesson, ProgressMap } from '@/types/domain';
import { TapZones } from './TapZones';
import { UpNextOverlay } from './UpNextOverlay';
import { VideoControls } from './VideoControls';

interface VideoPlayerProps {
  course: CourseDetail;
  lesson: Lesson;
  progress: ProgressMap;
  autoPlay: boolean;
  speed: number;
  onSpeedChange: (speed: number) => void;
  onAdvance: (lessonId: string) => void;
  /** The element shown full screen. It outlives the player, so full screen is kept. */
  stageRef: React.RefObject<HTMLDivElement | null>;
  /** Full screen on browsers without the full screen API. */
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
}

/** Mount with `key={lessonId}`, so that every lesson starts with a fresh player. */
export function VideoPlayer(props: VideoPlayerProps) {
  const { course, lesson, progress, autoPlay, speed, onSpeedChange, onAdvance, stageRef } = props;
  const { courseId } = course;
  const playback = usePlayback(courseId, lesson.lessonId);
  const { videoRef, attachVideo, report, resume } = useVideoHeartbeat(courseId, lesson.lessonId);
  const [playing, setPlaying] = useState(false);
  const [speedListOpen, setSpeedListOpen] = useState(false);
  // The controls stay up while a speed is being chosen.
  const controls = useAutoHide(playing && !speedListOpen);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [nativeFullscreen, setNativeFullscreen] = useState(false);
  const [ended, setEnded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const sync = () => setNativeFullscreen(Boolean(document.fullscreenElement));
    sync();
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  const fullscreen = nativeFullscreen || props.expanded;

  const link = (target: Lesson | null) =>
    target && { href: `/courses/${courseId}/learn/${target.lessonId}`, title: target.title };

  // If the browser refuses to start by itself, the video stays paused with the play button up.
  const play = () => void videoRef.current?.play().catch(() => setPlaying(false));

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) play();
    else video.pause();
    controls.show();
  }

  function seekTo(seconds: number) {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration)) return;
    video.currentTime = Math.min(Math.max(seconds, 0), video.duration);
    setCurrentTime(video.currentTime);
    controls.show();
  }

  const seekBy = (seconds: number) => seekTo((videoRef.current?.currentTime ?? 0) + seconds);

  function selectSpeed(next: number) {
    if (videoRef.current) videoRef.current.playbackRate = next;
    onSpeedChange(next);
    setSpeedListOpen(false);
    play();
    controls.show();
  }

  function toggleMute() {
    if (videoRef.current) videoRef.current.muted = !videoRef.current.muted;
    controls.show();
  }

  function toggleFullscreen() {
    const stage = stageRef.current;
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (stage?.requestFullscreen) void stage.requestFullscreen();
    // iPhones have no element full screen, so the player covers the page instead.
    else props.onExpandedChange(!props.expanded);
    controls.show();
  }

  // A mouse click plays or pauses; starting playback clears the controls straight away.
  function clickVideo() {
    const starting = videoRef.current?.paused;
    togglePlay();
    if (starting) controls.hide();
  }

  async function start() {
    const video = videoRef.current;
    if (!video) return;
    setDuration(video.duration);
    video.playbackRate = speed;
    await resume();
    setCurrentTime(video.currentTime);
    if (autoPlay) play();
  }

  function trackTime() {
    const video = videoRef.current;
    if (!video) return;
    setCurrentTime(video.currentTime);
    if (isLessonComplete(progress[lesson.lessonId])) return;
    if (video.currentTime >= video.duration * COMPLETE_AT) report();
  }

  function handleKey(event: React.KeyboardEvent) {
    // Buttons and the seek bar already handle their own keys.
    if (event.target !== event.currentTarget) return;
    if (event.key === ' ' || event.key === 'k') togglePlay();
    else if (event.key === 'ArrowLeft') seekBy(-SEEK_STEP_SEC);
    else if (event.key === 'ArrowRight') seekBy(SEEK_STEP_SEC);
    else return;
    event.preventDefault();
  }

  return (
    <div
      role="group"
      aria-label="Video player"
      tabIndex={0}
      onKeyDown={handleKey}
      onPointerMove={(event) => event.pointerType === 'mouse' && controls.show()}
      className={cn(
        'relative overflow-hidden',
        // In full screen the controls use the whole screen; otherwise the player is 9:16,
        // as tall as the screen allows and never wider than it.
        fullscreen ? 'h-dvh w-screen' : 'aspect-[9/16] h-[min(80svh,177.78vw)]',
      )}
    >
      {playback && !failed ? (
        <>
          <video
            ref={attachVideo}
            src={playback.url}
            poster={playback.posterUrl ?? undefined}
            preload="metadata"
            playsInline
            disablePictureInPicture
            disableRemotePlayback
            controlsList="nodownload"
            onContextMenu={(event) => event.preventDefault()}
            className="size-full object-contain"
            aria-label={lesson.title}
            onLoadedMetadata={() => void start()}
            onTimeUpdate={trackTime}
            onPlay={() => {
              setEnded(false);
              setPlaying(true);
            }}
            onPause={() => {
              setPlaying(false);
              controls.show();
              report();
            }}
            onVolumeChange={(event) => setMuted(event.currentTarget.muted)}
            onEnded={() => {
              report();
              setSpeedListOpen(false);
              setEnded(true);
            }}
            onError={() => setFailed(true)}
          />
          {!ended && (
            <>
              <TapZones
                onSeekBy={seekBy}
                onClick={speedListOpen ? () => setSpeedListOpen(false) : clickVideo}
                onTap={
                  speedListOpen
                    ? () => setSpeedListOpen(false)
                    : controls.shown
                      ? controls.hide
                      : controls.show
                }
              />
              <VideoControls
                visible={controls.shown}
                playing={playing}
                currentTime={currentTime}
                duration={duration}
                speed={speed}
                speedListOpen={speedListOpen}
                onSpeedListChange={setSpeedListOpen}
                muted={muted}
                fullscreen={fullscreen}
                previous={link(prevLesson(course, lesson.lessonId))}
                next={link(nextLesson(course, lesson.lessonId))}
                onTogglePlay={togglePlay}
                onSeekBy={seekBy}
                onSeekTo={seekTo}
                onSelectSpeed={selectSpeed}
                onToggleMute={toggleMute}
                onToggleFullscreen={toggleFullscreen}
              />
            </>
          )}
        </>
      ) : (
        <p role="status" className="flex size-full items-center justify-center text-white/70">
          {playback === undefined ? 'Loading video…' : 'This video could not be loaded.'}
        </p>
      )}

      {ended && (
        <UpNextOverlay
          course={course}
          lesson={lesson}
          progress={progress}
          onAdvance={onAdvance}
          onReplay={() => {
            setEnded(false);
            play(); // A video that has ended restarts from the beginning.
          }}
        />
      )}
    </div>
  );
}
