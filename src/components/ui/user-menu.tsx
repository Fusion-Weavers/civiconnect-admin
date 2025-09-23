/**
 * Optimized User Menu Component
 * Rebuilt with performance optimizations to prevent infinite loops
 */

import * as React from "react";
import Link from "next/link";
import { LogOut, Settings, Users } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";

interface UserMenuProps {
    user: {
        id: string;
        name?: string;
        email?: string;
        avatarUrl?: string;
    } | null;
    loading: boolean;
    role: string | null;
    onLogout: () => void;
}

// Memoized UserMenu component to prevent unnecessary re-renders
export const UserMenu = React.memo(function UserMenu({
    user,
    loading,
    role,
    onLogout,
}: UserMenuProps) {
    // Early returns for loading and no user states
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

    if (!user) {
        return null;
    }

    // Memoize user initials to prevent recalculation
    const userInitials = React.useMemo(() => {
        return user.name?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase() || "U";
    }, [user.name, user.email]);

    // Simplified logout handler for better compatibility
    const handleLogout = React.useCallback((event?: any) => {
        console.log("UserMenu logout handler called!"); // Debug log
        if (event) {
            event.preventDefault();
            event.stopPropagation();
        }

        // Call the logout function
        try {
            onLogout();
        } catch (error) {
            console.error("Error calling onLogout:", error);
        }
    }, [onLogout]);

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="outline"
                    size="icon"
                    className="overflow-hidden rounded-full focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-offset-2"
                    aria-label={`Open profile menu for ${user.name || user.email}`}
                >
                    <Avatar className="size-8">
                        <AvatarImage
                            src={user.avatarUrl}
                            alt={user.name || user.email || "User"}
                            className="object-cover"
                        />
                        <AvatarFallback className="bg-teal-100 text-teal-700 font-semibold">
                            {userInitials}
                        </AvatarFallback>
                    </Avatar>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="end"
                className="w-56"
                sideOffset={5}
            >
                <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">
                            {user.name || "User"}
                        </p>
                        <p className="text-xs leading-none text-muted-foreground">
                            {user.email}
                        </p>
                        {role && (
                            <p className="text-xs leading-none text-muted-foreground capitalize">
                                {role.replace("_", " ")}
                            </p>
                        )}
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                    <Link
                        href="/settings"
                        className="cursor-pointer"
                    >
                        <Settings className="mr-2 h-4 w-4" />
                        <span>Settings</span>
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <Link
                        href="/profile"
                        className="cursor-pointer"
                    >
                        <Users className="mr-2 h-4 w-4" />
                        <span>Profile</span>
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    onSelect={(event) => {
                        console.log("DropdownMenuItem onSelect triggered!"); // Debug log
                        event.preventDefault();
                        handleLogout(event);
                    }}
                    className="cursor-pointer text-red-600 focus:text-red-600 p-0"
                >
                    <button
                        type="button"
                        onClick={(e) => {
                            console.log("Logout button clicked directly!"); // Debug log
                            e.preventDefault();
                            e.stopPropagation();
                            handleLogout(e);
                        }}
                        className="flex items-center w-full px-2 py-1.5 text-sm"
                    >
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>Log out</span>
                    </button>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
});

// Loading skeleton component for better UX
export const UserMenuSkeleton = React.memo(function UserMenuSkeleton() {
    return (
        <div className="flex items-center gap-2">
            <Skeleton className="size-8 rounded-full" />
            <div className="hidden md:block space-y-1">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-2 w-12" />
            </div>
        </div>
    );
});

// Fallback component when no user is authenticated
export const UserMenuFallback = React.memo(function UserMenuFallback() {
    return (
        <div className="flex items-center gap-2">
            <Button
                variant="outline"
                size="sm"
                asChild
            >
                <Link href="/login">
                    Log In
                </Link>
            </Button>
        </div>
    );
});