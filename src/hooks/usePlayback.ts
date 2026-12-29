'use client';

import { useEffect, useState } from 'react';
import { enroll, getEntitlement } from '@/services/enrollmentService';
import { getPlayback } from '@/services/playbackService';
import type { Playback } from '@/types/domain';

async function openPlayback(courseId: string, lessonId: string): Promise<Playback | null> {
  // Access is checked before any video loads. The course is free, so enroll if needed.
  const { hasAccess } = await getEntitlement(courseId);
  if (!hasAccess) await enroll(courseId);
  return getPlayback(lessonId);
}

/** `undefined` while loading, `null` if the video cannot be played. */
export function usePlayback(courseId: string, lessonId: string): Playback | null | undefined {
  const [playback, setPlayback] = useState<Playback | null>();

  useEffect(() => {
    let active = true;
    openPlayback(courseId, lessonId)
      .catch(() => null)
      .then((result) => active && setPlayback(result));
    return () => {
      active = false;
    };
  }, [courseId, lessonId]);

  return playback;
}
