/**
 * Data prefetching utilities for role-based navigation
 * Preloads critical data based on user role and likely navigation patterns
 */

import React, { useCallback, useEffect } from "react";
import { optimizedQueries, warmCache } from "./firebase-cache";
import type { User } from "./types";

interface PrefetchOptions {
  priority: "high" | "medium" | "low";
  delay?: number; // Delay in ms before prefetching
}

class DataPrefetcher {
  private prefetchQueue: Array<() => Promise<void>> = [];
  private isProcessing = false;
  private concurrency: number;
  private activeRequests = 0;
  private isCancelled = false;

  constructor(concurrency = 3) {
    this.concurrency = concurrency;
  }


  // Add prefetch task to queue
  private addToQueue(
    task: () => Promise<void>,
    options: PrefetchOptions = { priority: "medium" }
  ) {
    if (options.priority === "high") {
      this.prefetchQueue.unshift(task);
    } else {
      this.prefetchQueue.push(task);
    }

    this.processQueue();
  }

  // Process prefetch queue
  private async processQueue() {
    if (this.isCancelled) return;
    while (this.activeRequests < this.concurrency && this.prefetchQueue.length > 0) {
      const task = this.prefetchQueue.shift();
      if (task) {
        this.activeRequests++;
        task().finally(() => {
          this.activeRequests--;
          this.processQueue();
        });
      }
    }
  }

  start() {
    this.isCancelled = false;
    this.processQueue();
  }

  // Prefetch data based on user role
  prefetchForRole(
    user: User,
    options: PrefetchOptions = { priority: "medium" }
  ) {
    if (user.role === "state_admin" && user.stateId) {
      this.prefetchStateAdminData(user.stateId, options);
    } else if (user.role === "district_officer" && user.districtId) {
      this.prefetchDistrictOfficerData(user.districtId, options);
    }
  }

  // Prefetch State Admin data
  private prefetchStateAdminData(stateId: string, options: PrefetchOptions) {
    // High priority: Essential dashboard data
    this.addToQueue(() => warmCache.stateAdmin(stateId), {
      ...options,
      priority: "high",
    });

    // Medium priority: Analytics and reports
    this.addToQueue(
      async () => {
        try {
          // Fetch analytics and issues separately to avoid complex queries
          await optimizedQueries.getStateAnalytics(stateId);
          await optimizedQueries.getStateIssues(stateId, 50); // Reduced limit
        } catch (error) {
          console.warn("State analytics prefetch failed:", error);
        }
      },
      { ...options, priority: "medium", delay: 1000 }
    );

    // Low priority: Detailed officer data
    this.addToQueue(
      async () => {
        try {
          const districts = await optimizedQueries.getStateDistricts(stateId);
          // Prefetch officer details for first 3 districts only
          const limitedDistricts = districts.slice(0, 3);
          for (const district of limitedDistricts) {
            try {
              await optimizedQueries.getDistrictWorkers(district.id);
            } catch (error) {
              console.warn(`District ${district.id} workers prefetch failed:`, error);
            }
          }
        } catch (error) {
          console.warn("District officer prefetch failed:", error);
        }
      },
      { ...options, priority: "low", delay: 2000 }
    );
  }

  // Prefetch District Officer data
  private prefetchDistrictOfficerData(
    districtId: string,
    options: PrefetchOptions
  ) {
    // High priority: Essential dashboard data
    this.addToQueue(() => warmCache.districtOfficer(districtId), {
      ...options,
      priority: "high",
    });

    // Medium priority: Worker performance data
    this.addToQueue(
      async () => {
        const workers = await optimizedQueries.getDistrictWorkers(districtId);
        await Promise.all(
          workers.slice(0, 10).map(
            (
              worker // Limit to first 10 workers
            ) => optimizedQueries.getWorkerPerformance(worker.id)
          )
        );
      },
      { ...options, priority: "medium", delay: 1500 }
    );

    // Low priority: Historical data
    this.addToQueue(
      async () => {
        await Promise.all([
          optimizedQueries.getDistrictIssues(districtId, "Completed"),
          optimizedQueries.getDistrictIssues(districtId, "Verified"),
        ]);
      },
      { ...options, priority: "low", delay: 5000 }
    );
  }

  // Prefetch data for likely next navigation
  prefetchForNavigation(currentPath: string, user: User) {
    const navigationPatterns = this.getNavigationPatterns(
      currentPath,
      user.role
    );

    navigationPatterns.forEach(({ path, likelihood, data }) => {
      if (likelihood > 0.3) {
        // Only prefetch if likelihood > 30%
        this.addToQueue(data, {
          priority: likelihood > 0.7 ? "high" : "medium",
          delay: likelihood > 0.7 ? 500 : 2000,
        });
      }
    });
  }

  // Get navigation patterns based on current path and role
  private getNavigationPatterns(currentPath: string, role: string) {
    const patterns: Array<{
      path: string;
      likelihood: number;
      data: () => Promise<void>;
    }> = [];

    if (role === "state_admin") {
      if (currentPath === "/state/dashboard") {
        patterns.push(
          {
            path: "/state/officers",
            likelihood: 0.8,
            data: async () => {
              // Prefetch officers list data
            },
          },
          {
            path: "/state/analytics",
            likelihood: 0.6,
            data: async () => {
              // Prefetch analytics data
            },
          }
        );
      } else if (currentPath === "/state/officers") {
        patterns.push({
          path: "/state/analytics",
          likelihood: 0.5,
          data: async () => {
            // Prefetch analytics data
          },
        });
      }
    } else if (role === "district_officer") {
      if (currentPath === "/district/dashboard") {
        patterns.push(
          {
            path: "/district/issues",
            likelihood: 0.9,
            data: async () => {
              // Prefetch new reports
            },
          },
          {
            path: "/district/workers",
            likelihood: 0.7,
            data: async () => {
              // Prefetch worker data
            },
          }
        );
      }
    }

    return patterns;
  }

  // Clear prefetch queue
  clearQueue() {
    this.prefetchQueue = [];
  }

  // Stop all processing and clear queue
  stop() {
    this.prefetchQueue = [];
    this.isProcessing = false;
  }

  cancel() {
    this.isCancelled = true;
    this.prefetchQueue = [];
  }

  // Get queue status
  getQueueStatus() {
    return {
      queueLength: this.prefetchQueue.length,
      isProcessing: this.isProcessing,
    };
  }
}

// Create singleton instance
export const dataPrefetcher = new DataPrefetcher();

// React hook for data prefetching
export function usePrefetch(user: User | null, currentPath: string) {
  useEffect(() => {
    dataPrefetcher.start();
    return () => {
      dataPrefetcher.cancel();
    };
  }, []);

  const prefetchForCurrentUser = useCallback(() => {
    if (user) {
      dataPrefetcher.prefetchForRole(user, { priority: "medium" });
      dataPrefetcher.prefetchForNavigation(currentPath, user);
    }
  }, [user?.id, user?.role, currentPath]); // Only depend on stable user properties

  const prefetchForPath = useCallback((path: string) => {
    if (user) {
      dataPrefetcher.prefetchForNavigation(path, user);
    }
  }, [user?.id, user?.role]); // Only depend on stable user properties

  const clearQueue = useCallback(() => dataPrefetcher.clearQueue(), []);
  const getQueueStatus = useCallback(() => dataPrefetcher.getQueueStatus(), []);

  return {
    prefetchForCurrentUser,
    prefetchForPath,
    clearQueue,
    getQueueStatus,
  };
}

// Utility for prefetching on route change
export function prefetchOnRouteChange(user: User | null, newPath: string) {
  if (user) {
    dataPrefetcher.cancel();
    dataPrefetcher.prefetchForNavigation(newPath, user);
  }
}

// Utility for warming cache on app start
export async function warmCacheOnAppStart(user: User | null) {
  if (!user) return;

  try {
    if (user.role === "state_admin" && user.stateId) {
      await warmCache.stateAdmin(user.stateId);
    } else if (user.role === "district_officer" && user.districtId) {
      await warmCache.districtOfficer(user.districtId);
    }
  } catch (error) {
    console.warn("Failed to warm cache on app start:", error);
  }
}
