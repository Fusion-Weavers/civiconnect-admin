/**
 * Consistent styling utilities and components for the CiviConnect Admin Platform
 * Provides standardized styling patterns across State Admin and District Officer interfaces
 */

import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./card";
import { Badge } from "./badge";
import { Button } from "./button";
import { Skeleton } from "./skeleton";

// Consistent color palette for different roles and states
export const roleColors = {
  state_admin: {
    primary: "bg-blue-600 hover:bg-blue-700 text-white",
    secondary: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    accent: "border-blue-200 dark:border-blue-800",
  },
  district_officer: {
    primary: "bg-green-600 hover:bg-green-700 text-white",
    secondary:
      "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    accent: "border-green-200 dark:border-green-800",
  },
} as const;

export const statusColors = {
  success: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  warning:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  error: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  info: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  neutral: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
} as const;

export const priorityColors = {
  Critical:
    "bg-red-100 text-red-800 border-red-200 dark:bg-red-900 dark:text-red-200 dark:border-red-800",
  High: "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900 dark:text-orange-200 dark:border-orange-800",
  Medium:
    "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900 dark:text-yellow-200 dark:border-yellow-800",
  Low: "bg-green-100 text-green-800 border-green-200 dark:bg-green-900 dark:text-green-200 dark:border-green-800",
} as const;

// Standardized card component with consistent styling
export function StandardCard({
  title,
  description,
  children,
  className,
  loading = false,
  role,
  ...props
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  loading?: boolean;
  role?: keyof typeof roleColors;
} & React.ComponentProps<typeof Card>) {
  const roleStyle = role ? roleColors[role] : null;

  if (loading) {
    return (
      <Card className={cn("transition-all duration-200", className)} {...props}>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          {description && <Skeleton className="h-4 w-64 mt-2" />}
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      className={cn(
        "transition-all duration-200 hover:shadow-md",
        roleStyle?.accent,
        className
      )}
      {...props}
    >
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          {title}
        </CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

// Standardized status badge
export function StatusBadge({
  status,
  variant = "secondary",
  className,
  ...props
}: {
  status: string;
  variant?: "default" | "secondary" | "destructive" | "outline";
  className?: string;
} & React.ComponentProps<typeof Badge>) {
  const getStatusColor = (status: string) => {
    const lowerStatus = status.toLowerCase();
    if (
      lowerStatus.includes("completed") ||
      lowerStatus.includes("verified") ||
      lowerStatus.includes("success")
    ) {
      return statusColors.success;
    }
    if (
      lowerStatus.includes("pending") ||
      lowerStatus.includes("assigned") ||
      lowerStatus.includes("warning")
    ) {
      return statusColors.warning;
    }
    if (
      lowerStatus.includes("failed") ||
      lowerStatus.includes("error") ||
      lowerStatus.includes("rejected")
    ) {
      return statusColors.error;
    }
    if (
      lowerStatus.includes("reported") ||
      lowerStatus.includes("new") ||
      lowerStatus.includes("info")
    ) {
      return statusColors.info;
    }
    return statusColors.neutral;
  };

  return (
    <Badge
      variant={variant}
      className={cn(getStatusColor(status), className)}
      {...props}
    >
      {status}
    </Badge>
  );
}

// Standardized priority badge
export function PriorityBadge({
  priority,
  className,
  ...props
}: {
  priority: keyof typeof priorityColors;
  className?: string;
} & React.ComponentProps<typeof Badge>) {
  return (
    <Badge
      variant="outline"
      className={cn(priorityColors[priority], className)}
      {...props}
    >
      {priority}
    </Badge>
  );
}

// Standardized action button with role-based styling
export function RoleButton({
  role,
  children,
  className,
  ...props
}: {
  role?: keyof typeof roleColors;
  children: React.ReactNode;
  className?: string;
} & React.ComponentProps<typeof Button>) {
  const roleStyle = role ? roleColors[role] : null;

  return (
    <Button
      className={cn(
        roleStyle?.primary,
        "transition-all duration-200 hover:scale-105 active:scale-95",
        className
      )}
      {...props}
    >
      {children}
    </Button>
  );
}

// Standardized metric display
export function MetricDisplay({
  label,
  value,
  trend,
  loading = false,
  className,
}: {
  label: string;
  value: string | number;
  trend?: "up" | "down" | "stable";
  loading?: boolean;
  className?: string;
}) {
  if (loading) {
    return (
      <div className={cn("space-y-2", className)}>
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-8 w-16" />
      </div>
    );
  }

  const getTrendColor = (trend?: string) => {
    switch (trend) {
      case "up":
        return "text-green-600 dark:text-green-400";
      case "down":
        return "text-red-600 dark:text-red-400";
      default:
        return "text-gray-600 dark:text-gray-400";
    }
  };

  return (
    <div className={cn("space-y-1", className)}>
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <div className="flex items-center gap-2">
        <p className="text-2xl font-bold">{value}</p>
        {trend && (
          <span className={cn("text-xs font-medium", getTrendColor(trend))}>
            {trend === "up" && "↗"}
            {trend === "down" && "↘"}
            {trend === "stable" && "→"}
          </span>
        )}
      </div>
    </div>
  );
}

// Standardized loading states
export function StandardLoadingState({
  type = "default",
}: {
  type?: "default" | "table" | "grid" | "list";
}) {
  switch (type) {
    case "table":
      return (
        <div className="space-y-3">
          <Skeleton className="h-10 w-full" />
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      );
    case "grid":
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      );
    case "list":
      return (
        <div className="space-y-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      );
    default:
      return (
        <div className="space-y-4">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      );
  }
}

// Animation classes for consistent transitions
export const animations = {
  fadeIn: "animate-in fade-in-0 duration-300",
  slideIn: "animate-in slide-in-from-bottom-4 duration-300",
  scaleIn: "animate-in zoom-in-95 duration-200",
  slideUp: "animate-in slide-in-from-bottom-2 duration-200",
} as const;
