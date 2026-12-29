'use client';

import { LogOut, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { COURSE_ID } from '@/lib/constants';
import { initials } from '@/lib/format';
import { resetProgress } from '@/services/progressService';
import { logout } from '@/services/userService';
import { useSessionStore } from '@/store/sessionStore';

async function signOut() {
  await logout();
  // A full page load drops everything held in memory for this user.
  window.location.replace('/login');
}

async function reset() {
  await resetProgress(COURSE_ID);
  toast.success('Progress reset');
}

export function UserMenu() {
  const user = useSessionStore((state) => state.user);

  // Same size as the avatar, so the bar does not jump while the session loads.
  if (!user) return <div aria-hidden className="size-10 rounded-full bg-muted" />;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label="Account menu" className="cursor-pointer rounded-full">
        <Avatar size="lg">
          <AvatarFallback className="bg-gold font-semibold text-text">
            {initials(user.name)}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel>
          <p className="text-sm font-semibold text-foreground">{user.name}</p>
          <p className="font-normal">{user.email}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => void reset()}>
          <RotateCcw /> Reset progress
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => void signOut()}>
          <LogOut /> Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
