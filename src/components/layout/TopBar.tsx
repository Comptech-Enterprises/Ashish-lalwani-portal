'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { UserMenu } from './UserMenu';
import { Wordmark } from './Wordmark';

const LINKS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/rewards', label: 'Rewards', icon: Trophy },
];

interface TopBarProps {
  /** Page-specific content between the name and the navigation. */
  children?: React.ReactNode;
  wordmarkNameClassName?: string;
}

/** The one navigation bar, on every signed-in page. */
export function TopBar({ children, wordmarkNameClassName = 'max-[23rem]:hidden' }: TopBarProps) {
  const pathname = usePathname();

  return (
    <header className="z-30 border-b border-gold/30 bg-deep text-white">
      <div className="flex h-16 items-center gap-3 px-3 sm:gap-5 sm:px-6">
        <Wordmark nameClassName={wordmarkNameClassName} />
        <div className="flex min-w-0 flex-1 items-center gap-4">{children}</div>
        <nav aria-label="Main" className="flex shrink-0 items-center gap-1 sm:gap-2">
          {LINKS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-label={label}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex h-10 items-center gap-2 rounded-full border px-3 text-sm font-semibold transition-colors ease-brand',
                  active
                    ? 'border-gold bg-gold text-text'
                    : 'border-white/15 hover:border-gold hover:text-gold',
                )}
              >
                <Icon aria-hidden className="size-5" />
                <span className="hidden md:inline">{label}</span>
              </Link>
            );
          })}
        </nav>
        <UserMenu />
      </div>
    </header>
  );
}
