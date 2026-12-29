import { Progress } from '@/components/ui/progress';

interface CertificateProgressCardProps {
  courseTitle: string;
  done: number;
  total: number;
  percent: number;
}

export function CertificateProgressCard({
  courseTitle,
  done,
  total,
  percent,
}: CertificateProgressCardProps) {
  const left = total - done;

  return (
    <section className="card p-6">
      <p className="eyebrow">Certificate progress</p>
      <h2 className="mt-1 text-2xl">{courseTitle}</h2>
      <Progress value={percent} aria-label="Certificate progress" className="mt-4 h-2.5" />
      <p className="mt-3 font-semibold">
        {done} of {total} lessons complete
      </p>
      <p className="text-muted-foreground">
        {left === 0
          ? 'Your certificate is unlocked.'
          : `Finish ${left} more ${left === 1 ? 'lesson' : 'lessons'} to unlock your certificate.`}
      </p>
    </section>
  );
}
