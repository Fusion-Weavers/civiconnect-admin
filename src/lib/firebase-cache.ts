/**
 * Firebase query optimization and caching utilities
 * Implements caching strategies for frequently accessed analytics data
 */

import {
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  onSnapshot,
  QueryConstraint,
  DocumentData,
  Query,
  Unsubscribe,
} from "firebase/firestore";
import { db } from "./firebase";

// Cache configuration
const CACHE_DURATION = {
  ANALYTICS: 5 * 60 * 1000, // 5 minutes for analytics data
  PERFORMANCE: 2 * 60 * 1000, // 2 minutes for performance metrics
  REAL_TIME: 30 * 1000, // 30 seconds for real-time data
  STATIC: 15 * 60 * 1000, // 15 minutes for relatively static data
};

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

class FirebaseCache {
  private cache = new Map<string, CacheEntry<any>>();
  private listeners = new Map<string, Unsubscribe>();

  // Generate cache key from query parameters
  private generateCacheKey(
    collectionName: string,
    constraints: QueryConstraint[]
  ): string {
    const constraintStrings = constraints.map((constraint) => {
      // Convert constraint to string representation
      return constraint.toString();
    });
    return `${collectionName}:${constraintStrings.join(":")}`;
  }

  // Check if cache entry is valid
  private isCacheValid<T>(entry: CacheEntry<T>): boolean {
    return Date.now() - entry.timestamp < entry.ttl;
  }

  // Get data from cache if valid
  private getCachedData<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (entry && this.isCacheValid(entry)) {
      return entry.data;
    }
    return null;
  }

  // Set data in cache
  private setCachedData<T>(key: string, data: T, ttl: number): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });
  }

  // Optimized query with caching
  async getOptimizedQuery<T = DocumentData>(
    collectionName: string,
    constraints: QueryConstraint[] = [],
    cacheTTL: number = CACHE_DURATION.STATIC
  ): Promise<T[]> {
    const cacheKey = this.generateCacheKey(collectionName, constraints);

    // Try to get from cache first
    const cachedData = this.getCachedData<T[]>(cacheKey);
    if (cachedData) {
      return cachedData;
    }

    // If not in cache, fetch from Firestore
    const q = query(collection(db, collectionName), ...constraints);
    const snapshot = await getDocs(q);
    const data = snapshot.docs.map(
      (doc) => ({ id: doc.id, ...doc.data() } as T)
    );

    // Cache the result
    this.setCachedData(cacheKey, data, cacheTTL);

    return data;
  }

  // Real-time query with intelligent caching
  subscribeToOptimizedQuery<T = DocumentData>(
    collectionName: string,
    constraints: QueryConstraint[] = [],
    callback: (data: T[]) => void,
    cacheTTL: number = CACHE_DURATION.REAL_TIME
  ): Unsubscribe {
    const cacheKey = this.generateCacheKey(collectionName, constraints);

    // Clean up existing listener if any
    const existingListener = this.listeners.get(cacheKey);
    if (existingListener) {
      existingListener();
    }

    const q = query(collection(db, collectionName), ...constraints);

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(
        (doc) => ({ id: doc.id, ...doc.data() } as T)
      );

      // Update cache
      this.setCachedData(cacheKey, data, cacheTTL);

      // Call callback with new data
      callback(data);
    });

    // Store listener for cleanup
    this.listeners.set(cacheKey, unsubscribe);

    return () => {
      unsubscribe();
      this.listeners.delete(cacheKey);
    };
  }

  // Clear cache for specific pattern
  clearCache(pattern?: string): void {
    if (pattern) {
      for (const key of this.cache.keys()) {
        if (key.includes(pattern)) {
          this.cache.delete(key);
        }
      }
    } else {
      this.cache.clear();
    }
  }

  // Clean up all listeners
  cleanup(): void {
    for (const unsubscribe of this.listeners.values()) {
      unsubscribe();
    }
    this.listeners.clear();
    this.cache.clear();
  }

  // Get cache statistics
  getCacheStats() {
    return {
      size: this.cache.size,
      listeners: this.listeners.size,
      entries: Array.from(this.cache.entries()).map(([key, entry]) => ({
        key,
        age: Date.now() - entry.timestamp,
        ttl: entry.ttl,
        valid: this.isCacheValid(entry),
      })),
    };
  }
}

// Create singleton instance
export const firebaseCache = new FirebaseCache();

// Optimized query builders for common patterns
export const optimizedQueries = {
  // State Admin queries
  getStateDistricts: (stateId: string) =>
    firebaseCache.getOptimizedQuery(
      "districts",
      [where("stateId", "==", stateId), orderBy("name")],
      CACHE_DURATION.STATIC
    ),

  getStateIssues: (stateId: string, limit_count = 100) =>
    firebaseCache.getOptimizedQuery(
      "reports",
      [
        where("location.stateId", "==", stateId),
        orderBy("createdAt", "desc"),
        limit(limit_count),
      ],
      CACHE_DURATION.ANALYTICS
    ),

  getStateAnalytics: (stateId: string) =>
    firebaseCache.getOptimizedQuery(
      "analytics",
      [where("stateId", "==", stateId), where("type", "==", "state_summary")],
      CACHE_DURATION.ANALYTICS
    ),

  // District Officer queries
  getDistrictIssues: (districtId: string, status?: string) => {
    const constraints: QueryConstraint[] = [
      where("districtId", "==", districtId),
      orderBy("createdAt", "desc"),
      limit(50),
    ];

    if (status) {
      constraints.splice(1, 0, where("status", "==", status));
    }

    return firebaseCache.getOptimizedQuery(
      "reports",
      constraints,
      CACHE_DURATION.REAL_TIME
    );
  },

  getDistrictWorkers: (districtId: string) =>
    firebaseCache.getOptimizedQuery(
      "workers",
      [where("districtId", "==", districtId), orderBy("name")],
      CACHE_DURATION.STATIC
    ),

  getWorkerPerformance: (workerId: string) =>
    firebaseCache.getOptimizedQuery(
      "analytics",
      [
        where("workerId", "==", workerId),
        where("type", "==", "worker_performance"),
      ],
      CACHE_DURATION.PERFORMANCE
    ),

  // Real-time subscriptions
  subscribeToNewReports: (
    districtId: string,
    callback: (data: any[]) => void
  ) =>
    firebaseCache.subscribeToOptimizedQuery(
      "reports",
      [
        where("districtId", "==", districtId),
        where("status", "==", "Reported"),
        orderBy("createdAt", "desc"),
        limit(20),
      ],
      callback,
      CACHE_DURATION.REAL_TIME
    ),

  subscribeToActiveIssues: (
    districtId: string,
    callback: (data: any[]) => void
  ) =>
    firebaseCache.subscribeToOptimizedQuery(
      "reports",
      [
        where("districtId", "==", districtId),
        where("status", "in", ["Assigned", "In Progress"]),
        orderBy("updatedAt", "desc"),
      ],
      callback,
      CACHE_DURATION.REAL_TIME
    ),
};

// Cleanup function for app unmount
export const cleanupFirebaseCache = () => {
  firebaseCache.cleanup();
};

// Cache warming functions for critical data
export const warmCache = {
  async stateAdmin(stateId: string) {
    await Promise.all([
      optimizedQueries.getStateDistricts(stateId),
      optimizedQueries.getStateAnalytics(stateId),
      optimizedQueries.getStateIssues(stateId, 50),
    ]);
  },

  async districtOfficer(districtId: string) {
    await Promise.all([
      optimizedQueries.getDistrictWorkers(districtId),
      optimizedQueries.getDistrictIssues(districtId),
      optimizedQueries.getDistrictIssues(districtId, "Reported"),
    ]);
  },
};
