import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <p className="eyebrow">Error 404</p>
      <h1 className="text-5xl">
        Page not <em>found</em>
      </h1>
      <p className="text-muted-foreground">
        The course, lesson or page you asked for does not exist.
      </p>
      <Button asChild>
        <Link href="/dashboard">Back to My learning</Link>
      </Button>
    </main>
  );
}
