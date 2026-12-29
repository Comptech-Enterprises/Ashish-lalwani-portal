import { Award, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDate } from '@/lib/format';

export interface CertificateDetails {
  name: string;
  courseTitle: string;
  /** Missing until the certificate has been issued. */
  issuedAt?: string;
  credentialCode?: string;
}

/** Text sizes are in `cqw`, so the certificate keeps its proportions at any width. */
export function CertificatePreview({
  name,
  courseTitle,
  issuedAt,
  credentialCode,
}: CertificateDetails) {
  const locked = !issuedAt;

  return (
    <div className="card @container relative aspect-[297/210] overflow-hidden">
      <div
        aria-hidden={locked}
        className={cn('size-full bg-bg-2 p-[3cqw]', locked && 'blur-[6px] select-none')}
      >
        <div className="flex size-full flex-col items-center justify-between border-[0.9cqw] border-double border-gold p-[4cqw] text-center">
          <p className="font-heading text-[4.5cqw] font-semibold">Academy</p>
          <div>
            <p className="eyebrow text-[1.5cqw]">Certificate of completion</p>
            <p className="mt-[1.5cqw] font-heading text-[7cqw] leading-tight font-semibold">
              {name}
            </p>
            <p className="mt-[1cqw] text-[1.8cqw] text-muted-foreground">
              has successfully completed
            </p>
            <p className="mt-[0.5cqw] font-heading text-[3.6cqw] font-semibold text-gold-ink">
              {courseTitle}
            </p>
          </div>
          <div className="flex w-full items-end justify-between text-[1.6cqw]">
            <p className="w-1/3 text-left">
              <span className="block text-muted-foreground">Date</span>
              {issuedAt ? formatDate(issuedAt) : '—'}
            </p>
            <Award aria-hidden className="size-[8cqw] text-gold" strokeWidth={1.5} />
            <p className="w-1/3 text-right">
              <span className="block text-muted-foreground">Credential ID</span>
              {credentialCode ?? 'ACAD-ONB-XXXX-XXXX'}
            </p>
          </div>
        </div>
      </div>

      {locked && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-surface/40">
          <span className="rounded-full bg-deep p-4 text-white">
            <Lock aria-hidden className="size-7" />
          </span>
          <p className="card px-4 py-2 text-sm font-semibold">Complete the course to unlock</p>
        </div>
      )}
    </div>
  );
}
