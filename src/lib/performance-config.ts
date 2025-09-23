/**
 * Performance monitoring configuration
 * Enable/disable performance monitoring across the application
 */

// Set to true only when debugging performance issues
export const ENABLE_PERFORMANCE_MONITORING = false;

// Performance thresholds
export const PERFORMANCE_THRESHOLDS = {
    RENDER_TIME: 100, // ms
    DATA_LOAD_TIME: 500, // ms
    TOTAL_TIME: 1000, // ms
} as const;

// Components that should have performance monitoring enabled
export const MONITORED_COMPONENTS = [
    "StateDashboard",
    "StateOfficersPage",
    "DistrictDashboard",
    "AppShell",
] as const;

/**
 * Check if performance monitoring should be enabled for a component
 */
export function shouldMonitorComponent(componentName: string): boolean {
    return ENABLE_PERFORMANCE_MONITORING &&
        MONITORED_COMPONENTS.includes(componentName as any);
}

/**
 * Performance monitoring wrapper for debugging
 * Use this when you need to debug specific performance issues
 */
export function enablePerformanceDebugging() {
    console.log("🔍 Performance monitoring enabled for debugging");
    // Can be used to dynamically enable monitoring
}

/**
 * Simple performance timer for ad-hoc measurements
 */
export class PerformanceTimer {
    private startTime: number;
    private label: string;

    constructor(label: string) {
        this.label = label;
        this.startTime = performance.now();
    }

    end(): number {
        const duration = performance.now() - this.startTime;
        console.log(`⏱️ ${this.label}: ${duration.toFixed(2)}ms`);
        return duration;
    }
}

/**
 * Usage example:
 * 
 * // For debugging specific operations
 * const timer = new PerformanceTimer("Firebase Query");
 * await someFirebaseQuery();
 * timer.end();
 * 
 * // For component monitoring  
 * const shouldMonitor = shouldMonitorComponent("MyComponent");
 * const monitor = usePerformanceMonitor({
 *   componentName: "MyComponent",
 *   enableLogging: shouldMonitor
 * });
 */