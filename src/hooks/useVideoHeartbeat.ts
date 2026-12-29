'use client';

import { useCallback, useEffect, useRef } from 'react';
import { resumePosition } from '@/lib/progress';
import { getCourseProgress, postProgressEvents } from '@/services/progressService';

const HEARTBEAT_MS = 10_000;

/**
 * Restores the saved position of a lesson and reports playback: every 10 s while
 * playing, when the page is hidden or left, and whenever `report` is called.
 */
export function useVideoHeartbeat(courseId: string, lessonId: string) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  // Nothing is reported before the saved position is restored, or it would be lost.
  const resumed = useRef(false);

  // Keeps the element after React detaches it, so the last position can still be read.
  const attachVideo = useCallback((video: HTMLVideoElement | null) => {
    if (video) videoRef.current = video;
  }, []);

  const report = useCallback(() => {
    const video = videoRef.current;
    if (!video || !resumed.current) return;
    const event = {
      courseId,
      lessonId,
      positionSec: video.currentTime,
      durationSec: video.duration,
    };
    postProgressEvents([event]).catch(() => {
      // Signed out meanwhile: there is nobody to save this for.
    });
  }, [courseId, lessonId]);

  const resume = useCallback(async () => {
    const progress = await getCourseProgress(courseId);
    if (!videoRef.current) return;
    videoRef.current.currentTime = resumePosition(progress[lessonId]);
    resumed.current = true;
  }, [courseId, lessonId]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (videoRef.current && !videoRef.current.paused) report();
    }, HEARTBEAT_MS);
    const onHidden = () => document.visibilityState === 'hidden' && report();

    window.addEventListener('pagehide', report);
    document.addEventListener('visibilitychange', onHidden);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('pagehide', report);
      document.removeEventListener('visibilitychange', onHidden);
      report();
    };
  }, [report]);

  return { videoRef, attachVideo, report, resume };
}
