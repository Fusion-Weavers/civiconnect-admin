"use client";

import React, { Suspense } from "react";
import {
  ErrorBoundary,
  DashboardErrorBoundary,
  ComponentErrorBoundary,
} from "./ui/error-boundary";
import { LoadingFallback } from "./ui/loading-fallback";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Higher-order component that wraps role-specific components with error boundaries
 * and proper loading states
 */
export function withRoleProtection<T extends object>(
  Component: React.ComponentType<T>,
  allowedRoles: string[],
  componentName: string
) {
  return function ProtectedComponent(props: T) {
    const { user, role, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
      if (!loading && (!user || !allowedRoles.includes(role || ""))) {
        router.push("/login");
      }
    }, [user, role, loading, router]);

    if (loading) {
      return <LoadingFallback type="component" />;
    }

    if (!user || !allowedRoles.includes(role || "")) {
      return null;
    }

    return (
      <ComponentErrorBoundary componentName={componentName}>
        <Component {...props} />
      </ComponentErrorBoundary>
    );
  };
}

/**
 * Wrapper for dashboard pages that includes error boundaries and loading states
 */
export function DashboardPageWrapper({
  children,
  title,
  description,
}: {
  children: React.ReactNode;
  title: string;
  description?: string;
}) {
  return (
    <DashboardErrorBoundary>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
            {description && (
              <p className="text-muted-foreground mt-2">{description}</p>
            )}
          </div>
        </div>
        <Suspense fallback={<LoadingFallback type="dashboard" />}>
          {children}
        </Suspense>
      </div>
    </DashboardErrorBoundary>
  );
}

/**
 * Wrapper for lazy-loaded components with consistent error handling
 */
export function LazyComponentWrapper({
  children,
  fallbackType = "component",
}: {
  children: React.ReactNode;
  fallbackType?: "component" | "table" | "chart" | "map";
}) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingFallback type={fallbackType} />}>
        {children}
      </Suspense>
    </ErrorBoundary>
  );
}

/**
 * State management wrapper that provides consistent data flow
 */
export function DataFlowWrapper({
  children,
  onError,
}: {
  children: React.ReactNode;
  onError?: (error: Error) => void;
}) {
  return (
    <ErrorBoundary
      onError={(error, errorInfo) => {
        onError?.(error);
        // Could integrate with error reporting service here
        console.error("Data flow error:", error, errorInfo);
      }}
    >
      {children}
    </ErrorBoundary>
  );
}

/**
 * Integration wrapper for the entire application
 */
export function AppIntegrationWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ErrorBoundary
      onError={(error, errorInfo) => {
        // Global error handling
        console.error("Application error:", error, errorInfo);

        // Could send to error reporting service
        if (typeof window !== "undefined" && window.gtag) {
          window.gtag("event", "exception", {
            description: error.message,
            fatal: false,
          });
        }
      }}
    >
      <DataFlowWrapper>{children}</DataFlowWrapper>
    </ErrorBoundary>
  );
}
