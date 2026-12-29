'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import type { CertificateDetails } from './CertificatePreview';

export function DownloadCertificateButton(details: CertificateDetails) {
  const [preparing, setPreparing] = useState(false);

  async function download() {
    setPreparing(true);
    try {
      const { downloadCertificate } = await import('./CertificatePdf');
      await downloadCertificate(details);
    } catch {
      toast.error('Could not create the PDF. Please try again.');
    } finally {
      setPreparing(false);
    }
  }

  return (
    <Button size="lg" disabled={preparing} onClick={() => void download()}>
      <Download /> {preparing ? 'Preparing…' : 'Download certificate (PDF)'}
    </Button>
  );
}
