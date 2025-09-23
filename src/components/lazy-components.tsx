/**
 * Lazy-loaded components for performance optimization
 * This file provides code-split versions of role-specific components
 */

import { lazy } from "react";

// State Admin Components - Lazy loaded
export const LazyStateOverviewCards = lazy(() =>
  import("./state-admin/state-overview-cards").then((module) => ({
    default: module.StateOverviewCards,
  }))
);

export const LazyDistrictPerformanceTable = lazy(() =>
  import("./state-admin/district-performance-table").then((module) => ({
    default: module.DistrictPerformanceTable,
  }))
);

export const LazyStateIssuesMap = lazy(() =>
  import("./state-admin/state-issues-map").then((module) => ({
    default: module.StateIssuesMap,
  }))
);

export const LazyOfficersListView = lazy(() =>
  import("./state-admin/officers-list-view").then((module) => ({
    default: module.OfficersListView,
  }))
);

export const LazyStateAnalytics = lazy(() =>
  import("./state-admin/analytics").then((module) => ({
    default: module.StateAnalyticsDashboard,
  }))
);

// District Officer Components - Lazy loaded
export const LazyDistrictOverviewCards = lazy(() =>
  import("./district-officer/district-overview-cards").then((module) => ({
    default: module.DistrictOverviewCards,
  }))
);

export const LazyNewReportsQueue = lazy(() =>
  import("./district-officer/new-reports-queue").then((module) => ({
    default: module.NewReportsQueue,
  }))
);

export const LazyActiveTasksBoard = lazy(() =>
  import("./district-officer/active-tasks-board").then((module) => ({
    default: module.ActiveTasksBoard,
  }))
);

export const LazyVerificationPanel = lazy(() =>
  import("./district-officer/verification-panel").then((module) => ({
    default: module.VerificationPanel,
  }))
);

export const LazyWorkerDirectoryTable = lazy(() =>
  import("./district-officer/worker-directory-table").then((module) => ({
    default: module.WorkerDirectoryTable,
  }))
);

export const LazyWorkerStatusGrid = lazy(() =>
  import("./district-officer/worker-status-grid").then((module) => ({
    default: module.WorkerStatusGrid,
  }))
);

// Heavy Analytics Components - Lazy loaded
export const LazyLiveMap = lazy(() =>
  import("./live-map").then((module) => ({
    default: module.LiveMap,
  }))
);
