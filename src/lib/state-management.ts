/**
 * Centralized state management for the CiviConnect Admin Platform
 * Provides consistent data flow and state synchronization across components
 */

import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import type { User, Issue, WorkerProfile, District } from "./types";

// Global application state
interface AppState {
  // User and authentication
  currentUser: User | null;
  userRole: string | null;
  isAuthenticated: boolean;

  // Data loading states
  isLoading: boolean;
  dataLoadingStates: Record<string, boolean>;

  // Error states
  errors: Record<string, string | null>;

  // Real-time data
  notifications: any[];
  unreadCount: number;

  // Actions
  setCurrentUser: (user: User | null) => void;
  setUserRole: (role: string | null) => void;
  setAuthenticated: (authenticated: boolean) => void;
  setLoading: (key: string, loading: boolean) => void;
  setError: (key: string, error: string | null) => void;
  addNotification: (notification: any) => void;
  markNotificationRead: (id: string) => void;
  clearErrors: () => void;
}

export const useAppStore = create<AppState>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    currentUser: null,
    userRole: null,
    isAuthenticated: false,
    isLoading: false,
    dataLoadingStates: {},
    errors: {},
    notifications: [],
    unreadCount: 0,

    // Actions
    setCurrentUser: (user) => set({ currentUser: user }),
    setUserRole: (role) => set({ userRole: role }),
    setAuthenticated: (authenticated) =>
      set({ isAuthenticated: authenticated }),

    setLoading: (key, loading) =>
      set((state) => ({
        dataLoadingStates: { ...state.dataLoadingStates, [key]: loading },
        isLoading: Object.values({
          ...state.dataLoadingStates,
          [key]: loading,
        }).some(Boolean),
      })),

    setError: (key, error) =>
      set((state) => ({
        errors: { ...state.errors, [key]: error },
      })),

    addNotification: (notification) =>
      set((state) => ({
        notifications: [notification, ...state.notifications],
        unreadCount: state.unreadCount + 1,
      })),

    markNotificationRead: (id) =>
      set((state) => ({
        notifications: state.notifications.map((n) =>
          n.id === id ? { ...n, read: true } : n
        ),
        unreadCount: Math.max(0, state.unreadCount - 1),
      })),

    clearErrors: () => set({ errors: {} }),
  }))
);

// State Admin specific state
interface StateAdminState {
  districts: District[];
  stateMetrics: any;
  selectedDistrict: District | null;

  setDistricts: (districts: District[]) => void;
  setStateMetrics: (metrics: any) => void;
  setSelectedDistrict: (district: District | null) => void;
}

export const useStateAdminStore = create<StateAdminState>((set) => ({
  districts: [],
  stateMetrics: null,
  selectedDistrict: null,

  setDistricts: (districts) => set({ districts }),
  setStateMetrics: (metrics) => set({ stateMetrics: metrics }),
  setSelectedDistrict: (district) => set({ selectedDistrict: district }),
}));

// District Officer specific state
interface DistrictOfficerState {
  workers: WorkerProfile[];
  activeIssues: Issue[];
  pendingVerification: Issue[];
  districtMetrics: any;
  selectedWorker: WorkerProfile | null;

  setWorkers: (workers: WorkerProfile[]) => void;
  setActiveIssues: (issues: Issue[]) => void;
  setPendingVerification: (issues: Issue[]) => void;
  setDistrictMetrics: (metrics: any) => void;
  setSelectedWorker: (worker: WorkerProfile | null) => void;
}

export const useDistrictOfficerStore = create<DistrictOfficerState>((set) => ({
  workers: [],
  activeIssues: [],
  pendingVerification: [],
  districtMetrics: null,
  selectedWorker: null,

  setWorkers: (workers) => set({ workers }),
  setActiveIssues: (issues) => set({ activeIssues: issues }),
  setPendingVerification: (issues) => set({ pendingVerification: issues }),
  setDistrictMetrics: (metrics) => set({ districtMetrics: metrics }),
  setSelectedWorker: (worker) => set({ selectedWorker: worker }),
}));

// Data synchronization utilities
export class DataSyncManager {
  private static instance: DataSyncManager;
  private subscriptions: Map<string, () => void> = new Map();

  static getInstance(): DataSyncManager {
    if (!DataSyncManager.instance) {
      DataSyncManager.instance = new DataSyncManager();
    }
    return DataSyncManager.instance;
  }

  // Subscribe to real-time updates
  subscribeToUpdates(userId: string, role: string) {
    // Implementation would depend on Firebase listeners
    // This is a placeholder for the subscription logic
    console.log(`Subscribing to updates for user ${userId} with role ${role}`);
  }

  // Unsubscribe from updates
  unsubscribeFromUpdates(key: string) {
    const unsubscribe = this.subscriptions.get(key);
    if (unsubscribe) {
      unsubscribe();
      this.subscriptions.delete(key);
    }
  }

  // Clean up all subscriptions
  cleanup() {
    this.subscriptions.forEach((unsubscribe) => unsubscribe());
    this.subscriptions.clear();
  }
}

// Custom hooks for data management
export function useDataSync(user: User | null, role: string | null) {
  const { setLoading, setError } = useAppStore();

  const syncData = async (dataType: string, fetcher: () => Promise<any>) => {
    try {
      setLoading(dataType, true);
      setError(dataType, null);
      const data = await fetcher();
      return data;
    } catch (error) {
      setError(
        dataType,
        error instanceof Error ? error.message : "Unknown error"
      );
      throw error;
    } finally {
      setLoading(dataType, false);
    }
  };

  return { syncData };
}

// Error recovery utilities
export function useErrorRecovery() {
  const { errors, clearErrors, setError } = useAppStore();

  const retryOperation = async (key: string, operation: () => Promise<any>) => {
    try {
      setError(key, null);
      const result = await operation();
      return result;
    } catch (error) {
      setError(
        key,
        error instanceof Error ? error.message : "Operation failed"
      );
      throw error;
    }
  };

  const hasError = (key: string) => Boolean(errors[key]);
  const getError = (key: string) => errors[key];

  return {
    retryOperation,
    hasError,
    getError,
    clearErrors,
  };
}

// Performance monitoring integration
export function usePerformanceTracking() {
  const trackOperation = async <T>(
    operationName: string,
    operation: () => Promise<T>
  ): Promise<T> => {
    const startTime = performance.now();

    try {
      const result = await operation();
      const endTime = performance.now();
      const duration = endTime - startTime;

      // Log performance metrics
      console.log(`Operation ${operationName} took ${duration.toFixed(2)}ms`);

      // Could send to analytics service
      if (typeof window !== "undefined" && window.gtag) {
        window.gtag("event", "timing_complete", {
          name: operationName,
          value: Math.round(duration),
        });
      }

      return result;
    } catch (error) {
      const endTime = performance.now();
      const duration = endTime - startTime;

      console.error(
        `Operation ${operationName} failed after ${duration.toFixed(2)}ms:`,
        error
      );
      throw error;
    }
  };

  return { trackOperation };
}
