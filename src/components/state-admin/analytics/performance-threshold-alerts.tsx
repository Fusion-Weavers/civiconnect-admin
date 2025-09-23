"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertTriangle,
  TrendingDown,
  Clock,
  Users,
  CheckCircle,
  X,
  Bell,
  Settings,
} from "lucide-react";
import { useState } from "react";
import type { AnalyticsData } from "@/app/(app)/state/analytics/page";

interface PerformanceThresholdAlertsProps {
  data: AnalyticsData | null;
}

interface PerformanceAlert {
  id: string;
  type: "critical" | "warning" | "info";
  title: string;
  description: string;
  metric: string;
  value: number;
  threshold: number;
  districtId?: string;
  districtName?: string;
  icon: React.ComponentType<{ className?: string }>;
  action?: string;
}

// Performance thresholds configuration
const THRESHOLDS = {
  completionRate: {
    critical: 30, // Below 30% is critical
    warning: 50,  // Below 50% is warning
  },
  resolutionTime: {
    critical: 72, // Above 72 hours is critical
    warning: 48,  // Above 48 hours is warning
  },
  productivity: {
    critical: 0.5, // Below 0.5 issues per worker is critical
    warning: 1.0,  // Below 1.0 issues per worker is warning
  },
  stateCompletionRate: {
    critical: 40,
    warning: 60,
  },
};

export function PerformanceThresholdAlerts({ data }: PerformanceThresholdAlertsProps) {
  const [dismissedAlerts, setDismissedAlerts] = useState<Set<string>>(new Set());
  const [showSettings, setShowSettings] = useState(false);

  if (!data) return null;

  const generateAlerts = (): PerformanceAlert[] => {
    const alerts: PerformanceAlert[] = [];

    // State-level alerts
    if (data.stateMetrics.completionRate < THRESHOLDS.stateCompletionRate.critical) {
      alerts.push({
        id: "state-completion-critical",
        type: "critical",
        title: "Critical: Low State Completion Rate",
        description: `State completion rate is ${data.stateMetrics.completionRate.toFixed(1)}%, well below the critical threshold of ${THRESHOLDS.stateCompletionRate.critical}%.`,
        metric: "State Completion Rate",
        value: data.stateMetrics.completionRate,
        threshold: THRESHOLDS.stateCompletionRate.critical,
        icon: AlertTriangle,
        action: "Review district performance and allocate additional resources",
      });
    } else if (data.stateMetrics.completionRate < THRESHOLDS.stateCompletionRate.warning) {
      alerts.push({
        id: "state-completion-warning",
        type: "warning",
        title: "Warning: Below Target Completion Rate",
        description: `State completion rate is ${data.stateMetrics.completionRate.toFixed(1)}%, below the target of ${THRESHOLDS.stateCompletionRate.warning}%.`,
        metric: "State Completion Rate",
        value: data.stateMetrics.completionRate,
        threshold: THRESHOLDS.stateCompletionRate.warning,
        icon: TrendingDown,
        action: "Monitor district performance and identify improvement opportunities",
      });
    }

    if (data.stateMetrics.averageResolutionTime > THRESHOLDS.resolutionTime.critical) {
      alerts.push({
        id: "state-resolution-critical",
        type: "critical",
        title: "Critical: High Resolution Time",
        description: `Average resolution time is ${data.stateMetrics.averageResolutionTime.toFixed(1)} hours, exceeding the critical threshold of ${THRESHOLDS.resolutionTime.critical} hours.`,
        metric: "Average Resolution Time",
        value: data.stateMetrics.averageResolutionTime,
        threshold: THRESHOLDS.resolutionTime.critical,
        icon: Clock,
        action: "Investigate bottlenecks and streamline processes",
      });
    } else if (data.stateMetrics.averageResolutionTime > THRESHOLDS.resolutionTime.warning) {
      alerts.push({
        id: "state-resolution-warning",
        type: "warning",
        title: "Warning: Elevated Resolution Time",
        description: `Average resolution time is ${data.stateMetrics.averageResolutionTime.toFixed(1)} hours, above the target of ${THRESHOLDS.resolutionTime.warning} hours.`,
        metric: "Average Resolution Time",
        value: data.stateMetrics.averageResolutionTime,
        threshold: THRESHOLDS.resolutionTime.warning,
        icon: Clock,
        action: "Review workflow efficiency and worker allocation",
      });
    }

    if (data.stateMetrics.workerProductivity < THRESHOLDS.productivity.critical) {
      alerts.push({
        id: "state-productivity-critical",
        type: "critical",
        title: "Critical: Low Worker Productivity",
        description: `Worker productivity is ${data.stateMetrics.workerProductivity.toFixed(1)} issues per worker, below the critical threshold of ${THRESHOLDS.productivity.critical}.`,
        metric: "Worker Productivity",
        value: data.stateMetrics.workerProductivity,
        threshold: THRESHOLDS.productivity.critical,
        icon: Users,
        action: "Assess worker training needs and resource allocation",
      });
    }

    // District-level alerts
    data.districtMetrics.forEach((district) => {
      if (district.completionRate < THRESHOLDS.completionRate.critical) {
        alerts.push({
          id: `district-${district.districtId}-completion-critical`,
          type: "critical",
          title: `Critical: ${district.districtName} Low Completion`,
          description: `${district.districtName} has a completion rate of ${district.completionRate.toFixed(1)}%, below the critical threshold.`,
          metric: "District Completion Rate",
          value: district.completionRate,
          threshold: THRESHOLDS.completionRate.critical,
          districtId: district.districtId,
          districtName: district.districtName,
          icon: AlertTriangle,
          action: "Immediate intervention required",
        });
      } else if (district.completionRate < THRESHOLDS.completionRate.warning) {
        alerts.push({
          id: `district-completion-warning-${district.districtId}`,
          type: "warning" as const,
          title: "Low Completion Rate Warning",
          metric: "Completion Rate",
          value: district.completionRate,
          description: `${district.districtName} has a completion rate of ${district.completionRate.toFixed(1)}%, below the warning threshold.`,
          districtId: district.districtId,
          districtName: district.districtName,
          threshold: THRESHOLDS.completionRate.warning,
          icon: TrendingDown,
          action: "Monitor and provide additional support",
        });
      }
    });

    return alerts;
  };

  const alerts = generateAlerts().filter(alert => !dismissedAlerts.has(alert.id));

  const dismissAlert = (alertId: string) => {
    setDismissedAlerts(prev => new Set([...prev, alertId]));
  };

  if (alerts.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-500" />
            Performance Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
            <p className="text-lg font-medium text-green-700">All Systems Performing Well</p>
            <p className="text-sm text-muted-foreground">No performance alerts at this time</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Performance Alerts
            <Badge variant="destructive">{alerts.filter(a => a.type === 'critical').length}</Badge>
            <Badge variant="secondary">{alerts.filter(a => a.type === 'warning').length}</Badge>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowSettings(!showSettings)}
          >
            <Settings className="h-4 w-4" />
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {alerts.map((alert) => (
            <Alert
              key={alert.id}
              variant={alert.type === 'critical' ? 'destructive' : 'default'}
            >
              <alert.icon className="h-4 w-4" />
              <div className="flex-1">
                <AlertDescription className="font-medium">
                  {alert.title}
                </AlertDescription>
                <AlertDescription className="text-sm mt-1">
                  {alert.description}
                </AlertDescription>
                {alert.action && (
                  <AlertDescription className="text-sm mt-2 font-medium">
                    Recommended Action: {alert.action}
                  </AlertDescription>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => dismissAlert(alert.id)}
                className="ml-auto"
              >
                <X className="h-4 w-4" />
              </Button>
            </Alert>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}