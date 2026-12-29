import { SessionGuard } from '@/components/auth/SessionGuard';
import { PlayerTopBar } from '@/components/layout/PlayerTopBar';

export default function PlayerLayout({ children }: LayoutProps<'/'>) {
  return (
    <>
      <SessionGuard />
      <PlayerTopBar />
      <main className="flex flex-1 flex-col bg-surface">{children}</main>
    </>
  );
}
