import type { Metadata } from 'next';
import { LoginForm } from '@/components/auth/LoginForm';
import { Wordmark } from '@/components/layout/Wordmark';

export const metadata: Metadata = { title: 'Sign in' };

/** Four rising steps: decoration only. */
const STEPS = ['h-1/4', 'h-2/5', 'h-3/5', 'h-full'];

export default function LoginPage() {
  return (
    <main className="grid flex-1 grid-cols-1 bg-surface lg:grid-cols-[1.1fr_1fr]">
      <div className="flex flex-col justify-between gap-8 bg-deep bg-radial-[at_20%_0%] from-gold-ink/55 to-deep p-6 text-white sm:p-10 lg:p-14">
        <Wordmark />
        <div>
          <p className="eyebrow text-gold">Internal learning</p>
          <h1 className="mt-3 text-5xl sm:text-7xl">
            Learn. <em className="text-gold">Grow.</em> Lead.
          </h1>
          <p className="mt-4 max-w-md text-white/70">
            Your first 90 days, one short lesson at a time.
          </p>
        </div>
        <div aria-hidden className="hidden h-40 items-end gap-3 lg:flex">
          {STEPS.map((height) => (
            <span
              key={height}
              className={`${height} flex-1 rounded-t-lg border-t-2 border-gold bg-linear-to-b from-gold/35 to-transparent`}
            />
          ))}
        </div>
      </div>

      <div className="flex flex-col justify-center px-6 py-10 sm:px-12">
        <div className="mx-auto w-full max-w-sm">
          <h2 className="text-4xl">
            Welcome <em>back</em>
          </h2>
          <p className="mt-2 mb-8 text-sm text-muted-foreground">Sign in with your work account.</p>
          <LoginForm />
          <p className="callout mt-6 text-xs">
            Demo account: <span className="font-semibold">user@gmail.com</span> ·{' '}
            <span className="font-semibold">user@123</span>
          </p>
        </div>
      </div>
    </main>
  );
}
