import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.hoisted(() => {
  const values = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
  });
});

import { useProgressStore } from '@/store/progressStore';
import { useSessionStore } from '@/store/sessionStore';
import { enroll, getEntitlement, getMyEnrollments } from './enrollmentService';
import { getPlayback } from './playbackService';
import {
  getCourseProgress,
  postProgressEvents,
  resetProgress,
  setLessonCompleted,
} from './progressService';
import { issueCertificateIfEligible } from './rewardsService';
import { login, logout } from './userService';

const first = () => login('user@gmail.com', 'user@123');
const second = () => login('user2@gmail.com', 'user@123');
const lessonIds = Array.from({ length: 14 }, (_, i) => `l${i + 1}`);

beforeEach(async () => {
  await logout();
  useProgressStore.setState({ learners: {}, reviews: [] });
});

describe('login', () => {
  it('rejects a wrong password and never returns the password', async () => {
    await expect(login('user@gmail.com', 'wrong-password')).rejects.toThrow('incorrect');
    expect(useSessionStore.getState().user).toBeNull();
    expect(await first()).not.toHaveProperty('passwordHash');
  });
});

describe('enrollment', () => {
  it('enrolls once and gates playback', async () => {
    await first();
    await expect(getPlayback('l1')).rejects.toThrow('access');
    await enroll('onboarding');
    await enroll('onboarding');
    expect(await getMyEnrollments()).toHaveLength(1);
    expect((await getEntitlement('onboarding')).hasAccess).toBe(true);
    expect((await getPlayback('l1'))?.url).toBe(
      '/videos/The_Foundations_of_Dubai_s_Real_Estate_Boom%20(1).mp4',
    );
  });
});

describe('progress', () => {
  it('is kept separately for each user', async () => {
    await first();
    await postProgressEvents([
      { courseId: 'onboarding', lessonId: 'l1', positionSec: 10, durationSec: 10 },
    ]);
    await second();
    expect(await getCourseProgress('onboarding')).toEqual({});
    await first();
    expect((await getCourseProgress('onboarding')).l1.completed).toBe(true);
  });
});

describe('certificate', () => {
  it('is issued only at 100%, keeps its code, and is cleared by reset', async () => {
    await first();
    for (const id of lessonIds.slice(0, 13)) await setLessonCompleted('onboarding', id);
    expect(await issueCertificateIfEligible('onboarding')).toBeNull();

    await setLessonCompleted('onboarding', 'l14');
    const certificate = await issueCertificateIfEligible('onboarding');
    expect(certificate?.credentialCode).toMatch(/^ACAD-ONB-[0-9A-F]{4}-[0-9A-F]{4}$/);
    expect(await issueCertificateIfEligible('onboarding')).toEqual(certificate);

    await resetProgress('onboarding');
    expect(await issueCertificateIfEligible('onboarding')).toBeNull();
  });
});
