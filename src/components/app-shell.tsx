"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart2,
  Building,
  FileText,
  LayoutDashboard,
  LogOut,
  Settings,
  Users,
  PanelLeft,
  Bell,
} from "lucide-react";

import { useTheme } from "./theme-provider";
import CivicLogo from "../../public/Civic-Logo.png";
import { Button } from "./ui/button";
import { UserMenu } from "./ui/user-menu";
import { useAuth } from "@/hooks/use-auth";
import { auth, db } from "@/lib/firebase";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import { cn } from "@/lib/utils";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { Breadcrumbs } from "./ui/breadcrumbs";
import { usePrefetch } from "@/lib/data-prefetch";
import { warmCacheOnAppStart } from "@/lib/data-prefetch";
import { usePerformanceMonitor } from "@/hooks/use-performance-monitor";
import { shouldMonitorComponent } from "@/lib/performance-config";

const roleNavItems = {
  state_admin: [
    {
      href: "/state/dashboard",
      icon: LayoutDashboard,
      label: "State Dashboard",
    },
    { href: "/state/officers", icon: Users, label: "Manage Officers" },
    { href: "/state/analytics", icon: BarChart2, label: "State Analytics" },
  ],
  district_officer: [
    {
      href: "/district/dashboard",
      icon: LayoutDashboard,
      label: "District Dashboard",
    },
    { href: "/district/issues", icon: FileText, label: "Manage Issues" },
    { href: "/district/workers", icon: Users, label: "Manage Workers" },
  ],
  default: [
    { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { href: "/issues", icon: FileText, label: "Issues" },
    { href: "/analytics", icon: BarChart2, label: "Analytics" },
  ],
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, loading, role } = useAuth();
  const router = useRouter();
  const [unreadCount, setUnreadCount] = React.useState(0);

  // Performance monitoring (controlled by configuration)
  const { markDataLoadStart, markDataLoadEnd } = usePerformanceMonitor({
    componentName: "AppShell",
    enableLogging: shouldMonitorComponent("AppShell"),
  });

  // Data prefetching
  const { prefetchForCurrentUser, prefetchForPath } = usePrefetch(
    user,
    pathname
  );

  // Memoize user data to prevent unnecessary re-renders
  const memoizedUser = React.useMemo(() => {
    if (!user) return null;
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      avatarUrl: user.avatarUrl,
    };
  }, [user?.id, user?.name, user?.email, user?.avatarUrl]);

  // Optimize logout handler with useCallback
  const handleLogout = React.useCallback(async () => {
    console.log("Logout button clicked!"); // Debug log

    try {
      console.log("Starting logout process..."); // Debug log

      // Clean up Firebase cache and listeners before logout
      const { cleanupFirebaseCache } = await import("@/lib/firebase-cache");
      const { dataPrefetcher } = await import("@/lib/data-prefetch");

      console.log("Cleaning up cache and data prefetcher..."); // Debug log

      // Stop all background processes
      cleanupFirebaseCache();
      dataPrefetcher.stop();

      console.log("Signing out from Firebase..."); // Debug log

      // Sign out from Firebase
      await auth.signOut();

      console.log("Navigating to login page..."); // Debug log

      // Navigate to login
      router.push("/login");
    } catch (error) {
      console.error("Logout error:", error);
      // Still navigate to login even if cleanup fails
      router.push("/login");
    }
  }, [router]);

  // Debounced notification count update to prevent excessive state changes
  const updateNotificationCount = React.useCallback((newCount: number) => {
    setUnreadCount(prevCount => {
      if (prevCount !== newCount) {
        return newCount;
      }
      return prevCount;
    });
  }, []);

  // Warm cache on app start (only once when user first loads)
  React.useEffect(() => {
    if (user?.id && !loading) {
      markDataLoadStart();
      warmCacheOnAppStart(user).finally(() => {
        markDataLoadEnd();
      });
    }
  }, [user?.id, loading, markDataLoadStart, markDataLoadEnd]); // Only trigger on user ID change, not full user object

  // Prefetch data for current user (optimize dependencies)
  const userId = user?.id;
  React.useEffect(() => {
    if (userId && !loading) {
      prefetchForCurrentUser();
    }
  }, [userId, loading, prefetchForCurrentUser]);

  // Prefetch data on route change
  React.useEffect(() => {
    if (userId) {
      prefetchForPath(pathname);
    }
  }, [pathname, userId, prefetchForPath]);

  // Notifications listener with proper cleanup and debouncing
  React.useEffect(() => {
    if (!userId) return;

    const q = query(
      collection(db, "internal_notifications"),
      where("recipientId", "==", userId),
      where("status", "==", "unread")
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      updateNotificationCount(querySnapshot.size);
    }, (error) => {
      console.warn("Notification listener error:", error);
      updateNotificationCount(0); // Reset count on error
    });

    return () => unsubscribe();
  }, [userId, updateNotificationCount]);

  const navItems =
    roleNavItems[role as keyof typeof roleNavItems] || roleNavItems.default;

  const { theme, toggleTheme } = useTheme();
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
                <img
                  src={CivicLogo.src}
                  alt="CiviConnect Logo"
                  className="h-12 w-12 rounded-full bg-white object-contain border-2 border-teal-400 shadow-md group-hover:scale-105 transition-transform duration-200"
                />
                <span className="absolute -inset-1 rounded-full bg-gradient-to-tr from-teal-200/30 to-blue-200/20 blur-sm -z-10" />
              </span>
              <span className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white select-none drop-shadow-sm group-hover:text-teal-600 transition-colors duration-200">
                CiviConnect
              </span>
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
                  <img
                    src={CivicLogo.src}
                    alt="CiviConnect Logo"
                    className="h-6 w-6 mr-2 rounded-full bg-white object-contain border border-teal-400 shadow-sm"
                  />
                  <span className="font-bold text-gray-900 dark:text-white">
                    CiviConnect
                  </span>
                </Link>
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "hover:text-teal-600 transition-colors duration-150",
                      pathname.startsWith(item.href)
                        ? "text-teal-700 dark:text-teal-300 font-semibold"
                        : "text-muted-foreground"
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
                "relative transition-colors hover:text-teal-400 duration-150 px-2 py-1",
                pathname.startsWith(item.href)
                  ? 'text-teal-400 dark:text-teal-300 font-semibold bg-transparent after:content-[""] after:absolute after:left-1/2 after:-translate-x-1/2 after:w-1/2 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-gradient-to-r after:from-teal-400 after:to-blue-400 after:transition-all after:duration-300'
                  : "text-muted-foreground"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-4 md:gap-2 lg:gap-4">
          <button
            onClick={toggleTheme}
            className="rounded-full p-2 transition-colors hover:bg-gray-200 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-400"
            aria-label="Toggle dark mode"
          >
            {theme === "dark" ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-6 h-6 text-yellow-400"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 3v1.5m0 15V21m8.485-8.485h-1.5m-13.97 0h-1.5m15.364 6.364l-1.06-1.06m-10.607 0l-1.06 1.06m12.728-12.728l-1.06 1.06m-10.607 0l-1.06-1.06M16.24 7.76a6 6 0 11-8.48 8.48 6 6 0 018.48-8.48z"
                />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-6 h-6 text-gray-700 dark:text-gray-200"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21.752 15.002A9.718 9.718 0 0112 21.75c-5.385 0-9.75-4.365-9.75-9.75 0-4.136 2.664-7.626 6.398-9.093a.75.75 0 01.985.978A7.501 7.501 0 0019.5 12a7.48 7.48 0 00-2.285-5.322.75.75 0 01.978-.985A9.718 9.718 0 0121.752 15.002z"
                />
              </svg>
            )}
          </button>

          <Button variant="outline" size="icon" className="relative">
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs text-white">
                {unreadCount}
              </span>
            )}
          </Button>

          <UserMenu
            user={memoizedUser}
            loading={loading}
            role={role}
            onLogout={handleLogout}
          />
        </div>
      </header>
      <main className="flex-1 p-4 sm:px-6 sm:py-0">
        <Breadcrumbs />
        {children}
      </main>
    </div>
  );
}
