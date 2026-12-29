import { SessionGuard } from '@/components/auth/SessionGuard';
import { TopBar } from '@/components/layout/TopBar';

export default function AppLayout({ children }: LayoutProps<'/'>) {
  return (
    <>
      <SessionGuard />
      <TopBar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-10">{children}</main>
    </>
  );
}
