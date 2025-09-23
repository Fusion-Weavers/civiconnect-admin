/**
 * Performance monitoring hook for tracking component render times and data loading
 */

import { useEffect, useRef, useState, useCallback } from "react";

interface PerformanceMetrics {
  renderTime: number;
  dataLoadTime: number;
  componentName: string;
  timestamp: number;
}

interface UsePerformanceMonitorOptions {
  componentName: string;
  enableLogging?: boolean;
  threshold?: number; // Log warning if render time exceeds this (ms)
}

export function usePerformanceMonitor({
  componentName,
  enableLogging = false, // Disable by default to reduce console noise
  threshold = 100,
}: UsePerformanceMonitorOptions) {
  const renderStartTime = useRef<number>(Date.now());
  const dataLoadStartTime = useRef<number | null>(null);
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);

  // Mark data loading start
  const markDataLoadStart = useCallback(() => {
    dataLoadStartTime.current = Date.now();
  }, []);

  // Mark data loading end and calculate metrics
  const markDataLoadEnd = useCallback(() => {
    if (dataLoadStartTime.current) {
      const dataLoadTime = Date.now() - dataLoadStartTime.current;
      const renderTime = Date.now() - renderStartTime.current;

      const newMetrics: PerformanceMetrics = {
        renderTime,
        dataLoadTime,
        componentName,
        timestamp: Date.now(),
      };

      setMetrics(newMetrics);

      if (enableLogging) {
        // Only log if render time is above threshold or in verbose mode
        if (renderTime > threshold || dataLoadTime > threshold) {
          console.group(`🔍 Performance Metrics: ${componentName}`);
          console.log(`Render Time: ${renderTime}ms`);
          console.log(`Data Load Time: ${dataLoadTime}ms`);
          console.log(`Total Time: ${renderTime + dataLoadTime}ms`);

          if (renderTime > threshold) {
            console.warn(
              `⚠️ Slow render detected! ${renderTime}ms > ${threshold}ms`
            );
          }

          console.groupEnd();
        } else {
          // Silent logging for normal performance
          console.log(`📊 ${componentName}: ${renderTime}ms render, ${dataLoadTime}ms data`);
        }
      }

      // Send metrics to analytics in production
      if (process.env.NODE_ENV === "production" && (window as any).gtag) {
        (window as any).gtag("event", "performance_metric", {
          component_name: componentName,
          render_time: renderTime,
          data_load_time: dataLoadTime,
          custom_parameter_1: renderTime > threshold ? "slow" : "normal",
        });
      }
    }
  }, [componentName, enableLogging, threshold]);

  // Reset timer on component mount only (not on every re-render)
  useEffect(() => {
    renderStartTime.current = Date.now();
  }, []); // Empty dependency array to run only on mount

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (enableLogging && metrics) {
        console.log(`📊 Final metrics for ${componentName}:`, metrics);
      }
    };
  }, [componentName, enableLogging, metrics]);

  return {
    markDataLoadStart,
    markDataLoadEnd,
    metrics,
  };
}

// Performance monitoring wrapper component
export function withPerformanceMonitor<T extends object>(
  Component: React.ComponentType<T>,
  componentName: string
) {
  return function PerformanceMonitoredComponent(props: T) {
    const { markDataLoadStart, markDataLoadEnd } = usePerformanceMonitor({
      componentName,
    });

    // Auto-start data loading timer
    useEffect(() => {
      markDataLoadStart();

      // Auto-end timer after a reasonable delay if not manually ended
      const timeout = setTimeout(() => {
        markDataLoadEnd();
      }, 5000);

      return () => clearTimeout(timeout);
    }, [markDataLoadStart, markDataLoadEnd]);

    return <Component {...props} />;
  };
}

// Hook for measuring specific operations
export function useOperationTimer(operationName: string) {
  const startTime = useRef<number | null>(null);

  const start = () => {
    startTime.current = Date.now();
  };

  const end = () => {
    if (startTime.current) {
      const duration = Date.now() - startTime.current;

      if (process.env.NODE_ENV === "development") {
        console.log(`⏱️ ${operationName}: ${duration}ms`);
      }

      startTime.current = null;
      return duration;
    }
    return 0;
  };

  return { start, end };
}
