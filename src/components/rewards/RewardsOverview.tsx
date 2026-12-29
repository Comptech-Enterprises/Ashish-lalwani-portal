'use client';

import { useCertificate } from '@/hooks/useCertificate';
import { useCourse } from '@/hooks/useCourse';
import { useCourseProgress } from '@/hooks/useCourseProgress';
import { COURSE_ID } from '@/lib/constants';
import { courseCounts, coursePercent } from '@/lib/progress';
import { useSessionStore } from '@/store/sessionStore';
import { BadgeGrid } from './BadgeGrid';
import { CertificatePreview } from './CertificatePreview';
import { CertificateProgressCard } from './CertificateProgressCard';
import { DownloadCertificateButton } from './DownloadCertificateButton';

export function RewardsOverview() {
  const name = useSessionStore((state) => state.user?.name ?? '');
  const course = useCourse(COURSE_ID);
  const progress = useCourseProgress(COURSE_ID);
  const percent = course ? coursePercent(course, progress) : 0;
  const certificate = useCertificate(COURSE_ID, percent === 100);

  if (course === undefined) {
    return (
      <div role="status" aria-label="Loading your rewards" className="card h-64 animate-pulse" />
    );
  }
  if (course === null) return <p className="callout text-sm">You have no rewards to show yet.</p>;

  const details = {
    name,
    courseTitle: course.title,
    issuedAt: certificate?.issuedAt,
    credentialCode: certificate?.credentialCode,
  };

  return (
    <div className="space-y-10">
      <CertificateProgressCard
        courseTitle={course.title}
        percent={percent}
        {...courseCounts(course, progress)}
      />

      <section className="mx-auto max-w-3xl space-y-5 text-center">
        <h2 className="sr-only">Your certificate</h2>
        <CertificatePreview {...details} />
        {certificate && <DownloadCertificateButton {...details} />}
      </section>

      <section>
        <h2 className="mb-4 text-3xl">Chapter badges</h2>
        <BadgeGrid sections={course.sections} progress={progress} />
      </section>
    </div>
  );
}
