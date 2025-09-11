'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart2,
  Building,
  FileText,
  LayoutDashboard,
  LogOut,
  Settings,
  Users,
  PanelLeft,
} from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import CivicLogo from '../../public/Civic-Logo.png';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { useAuth } from '@/hooks/use-auth';
import { auth } from '@/lib/firebase';
import { Skeleton } from './ui/skeleton';
import { Sheet, SheetContent, SheetTrigger } from './ui/sheet';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/issues', icon: FileText, label: 'Issues' },
  { href: '/departments', icon: Building, label: 'Departments' },
  { href: '/analytics', icon: BarChart2, label: 'Analytics' },
  { href: '/settings', icon: Settings, label: 'Settings' },
];

function UserMenu({
  user,
  loading,
  role,
  onLogout,
}: {
  user: any;
  loading: boolean;
  role: string | null;
  onLogout: () => void;
}) {
  if (loading) {
    return (
      <div className="flex items-center gap-2">
        <Skeleton className="size-8 rounded-full" />
        <div className="w-full space-y-1">
          <Skeleton className="h-4 w-20" />
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="overflow-hidden rounded-full"
        >
          <Avatar className="size-8">
            <AvatarImage src={user.avatarUrl} alt={user.name} />
            <AvatarFallback>{user.name?.charAt(0)}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>My Account</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <Settings className="mr-2 h-4 w-4" />
          <span>Settings</span>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Users className="mr-2 h-4 w-4" />
          <span>Manage Users</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, loading, role } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await auth.signOut();
    router.push('/login');
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <header className="sticky top-0 flex h-16 items-center justify-between border-b border-gray-200 dark:border-gray-800 bg-white/70 dark:bg-slate-900/80 backdrop-blur-md shadow-md z-50 px-4 md:px-6">
        {/* Left side: Logo & Mobile Menu */}
        <div className="flex items-center gap-4">
          <nav className="flex items-center gap-6 text-lg font-medium">
            <Link
              href="/dashboard"
              className="flex items-center gap-2 md:text-base group"
            >
              <span className="relative flex items-center justify-center h-12 w-12 mr-2">
                <img src={CivicLogo.src} alt="CiviConnect Logo" className="h-12 w-12 rounded-full bg-white object-contain border-2 border-teal-400 shadow-md group-hover:scale-105 transition-transform duration-200" />
                <span className="absolute -inset-1 rounded-full bg-gradient-to-tr from-teal-200/30 to-blue-200/20 blur-sm -z-10" />
              </span>
              <span className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white select-none drop-shadow-sm group-hover:text-teal-600 transition-colors duration-200">CiviConnect</span>
            </Link>
          </nav>
          {/* Mobile Menu */}
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="shrink-0 md:hidden"
              >
                <PanelLeft className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left">
              <nav className="grid gap-6 text-lg font-medium">
                <Link
                  href="#"
                  className="flex items-center gap-2 text-lg font-semibold"
                >
                  <img src={CivicLogo.src} alt="CiviConnect Logo" className="h-6 w-6 mr-2 rounded-full bg-white object-contain border border-teal-400 shadow-sm" />
                  <span className="font-bold text-gray-900 dark:text-white">CiviConnect</span>
                </Link>
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'hover:text-teal-600 transition-colors duration-150',
                      pathname.startsWith(item.href) ? 'text-teal-700 dark:text-teal-300 font-semibold' : 'text-muted-foreground'
                    )}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>

        {/* Center: Desktop Navigation */}
        <nav className="hidden flex-1 items-center justify-center gap-6 text-lg font-medium md:flex md:flex-row md:items-center md:gap-5 md:text-sm lg:gap-6">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'transition-colors hover:text-teal-600 duration-150 px-2 py-1 rounded-md',
                pathname.startsWith(item.href)
                  ? 'text-teal-700 dark:text-teal-300 font-semibold bg-teal-50 dark:bg-teal-900/30'
                  : 'text-muted-foreground'
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right side: User Menu */}
        <div className="flex items-center gap-4 md:gap-2 lg:gap-4">
          <UserMenu user={user} loading={loading} role={role} onLogout={handleLogout} />
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
