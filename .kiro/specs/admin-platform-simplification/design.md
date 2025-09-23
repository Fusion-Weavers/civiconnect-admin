# Design Document

## Overview

This design transforms the existing CiviConnect Admin Platform from a complex four-role system (`super_admin`, `dept_head`, `field_officer`, `viewer`) into a simplified two-tier hierarchy with `State Admin` and `District Officer` roles. The design maintains all existing functionality while streamlining the user experience and focusing on the core workflow: Citizen Report → District Assignment → Worker Completion → Verification → Citizen Update.

The system will leverage the existing Firebase infrastructure, Next.js 15 architecture, and UI components while restructuring the data models and user flows to support the new simplified hierarchy.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph "Frontend Layer"
        SA[State Admin Dashboard]
        DO[District Officer Dashboard]
        AUTH[Authentication System]
    end

    subgraph "Backend Services"
        FB[Firebase Auth]
        FS[Firestore Database]
        STORAGE[Firebase Storage]
        AI[Gemini AI Integration]
    end

    subgraph "Data Layer"
        USERS[Users Collection]
        STATES[States Collection]
        DISTRICTS[Districts Collection]
        ISSUES[Issues Collection]
        WORKERS[Workers Collection]
    end

    SA --> FB
    DO --> FB
    AUTH --> FB

    SA --> FS
    DO --> FS

    FS --> USERS
    FS --> STATES
    FS --> DISTRICTS
    FS --> ISSUES
    FS --> WORKERS

    AI --> FS
    STORAGE --> FS
```

### Role-Based Access Control

The system will implement a simplified RBAC with two primary roles:

1. **State Admin**: Full access to state-wide data and district officer management
2. **District Officer**: Access to district-specific data and worker management

### Route Structure

```
/login                          # Authentication
/state/dashboard               # State Admin Dashboard
/state/officers               # District Officers Management
/state/issues                 # State-wide Issues View
/state/analytics              # State Analytics
/district/dashboard           # District Officer Dashboard
/district/issues/new          # New Reports Queue
/district/issues/active       # Active Tasks Management
/district/issues/verify       # Verification Queue
/district/workers             # Worker Management
/district/assign              # Task Assignment Interface
/district/reports             # District Reports
```

## Components and Interfaces

### Core Data Models

#### Updated User Model

```typescript
export type UserRole = "state_admin" | "district_officer";

export type User = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  role: UserRole;
  stateId?: string; // For state_admin and district_officer
  districtId?: string; // For district_officer only
  createdAt: Date;
  updatedAt: Date;
};
```

#### New State Model

```typescript
export type State = {
  id: string;
  name: string;
  adminId: string; // State Admin user ID
  districts: string[]; // Array of district IDs
  totalWorkers: number;
  totalIssues: number;
  createdAt: Date;
  updatedAt: Date;
};
```

#### New District Model

```typescript
export type District = {
  id: string;
  name: string;
  stateId: string;
  officerId: string; // District Officer user ID
  workers: string[]; // Array of worker IDs
  totalIssues: number;
  completionRate: number;
  lastActivity: Date;
  createdAt: Date;
  updatedAt: Date;
};
```

#### Updated Issue Model

```typescript
export type IssueStatus =
  | "Reported"
  | "Assigned"
  | "In Progress"
  | "Completed"
  | "Verified"
  | "Closed";
export type IssuePriority = "Low" | "Medium" | "High" | "Critical";

export type Issue = {
  id: string;
  title: string;
  description: string;
  category: string;
  status: IssueStatus;
  priority: IssuePriority;

  // Location & Media
  location: {
    address: string;
    lat: number;
    lng: number;
    districtId: string; // Auto-assigned based on location
  };
  images: string[];

  // Assignment & Completion
  districtId: string;
  assignedTo?: string; // Worker ID
  assignedBy?: string; // District Officer ID
  completedBy?: string; // Worker ID
  verifiedBy?: string; // District Officer ID

  // Proof of Work
  completionImages?: string[];
  completionNotes?: string;
  verificationNotes?: string;

  // Timestamps
  createdAt: Date;
  assignedAt?: Date;
  completedAt?: Date;
  verifiedAt?: Date;
  updatedAt: Date;

  // Legacy support
  userId: string; // Original reporter (citizen)
  eventLog?: IssueEvent[];
  internalNotes?: AdminNote[];
};
```

#### Worker Profile Model

```typescript
export type WorkerProfile = {
  employeeId: string;
  name: string;
  department: string;
  position: string;
  phone: string;
  districtId: string;
  stateId: string;
  isVerified: boolean;
  currentStatus: "available" | "busy" | "offline";
  activeTasksCount: number;
  completedTasksCount: number;
  averageCompletionTime: number; // in hours
  lastActivity: Date;
  createdAt: Date;
};
```

### Component Architecture

#### State Admin Components

```typescript
// State Dashboard Components
- StateOverviewCards: Display state-wide metrics
- DistrictPerformanceTable: Show district performance data
- StateIssuesMap: Interactive map of all issues in state
- QuickActions: Common state admin actions

// District Officers Management
- OfficersListView: Table of all district officers
- OfficerProfileModal: Detailed officer information
- AddOfficerForm: Create new district officer
- OfficerPerformanceChart: Individual officer metrics

// State Analytics
- StateAnalyticsDashboard: Comprehensive analytics view
- DistrictComparisonChart: Compare district performance
- TrendAnalysisChart: Time-based performance trends
- ExportReportsButton: Generate and download reports
```

#### District Officer Components

```typescript
// District Dashboard Components
- DistrictOverviewCards: District-specific metrics
- RecentActivityFeed: Latest issue updates
- WorkerStatusGrid: Real-time worker availability
- PriorityIssuesAlert: High-priority issue notifications

// Issue Management Components
- NewReportsQueue: Incoming citizen reports
- TaskAssignmentModal: Assign tasks to workers
- ActiveTasksBoard: Kanban-style task tracking
- VerificationPanel: Review completed work

// Worker Management Components
- WorkerDirectoryTable: List of district workers
- WorkerProfileCard: Individual worker details
- WorkerCommunication: Messaging interface
- WorkerPerformanceMetrics: Individual performance data
```

#### Shared Components

```typescript
// Authentication & Navigation
- RoleBasedNavigation: Different nav for each role
- AuthGuard: Route protection based on role
- UserProfileDropdown: User account management

// Common UI Components
- IssueCard: Standardized issue display
- StatusBadge: Consistent status indicators
- LocationMap: Interactive map component
- NotificationCenter: Real-time notifications
- SearchAndFilter: Advanced filtering capabilities
```

## Data Models

### Database Collections Structure

```
/users                          # User accounts
/states                         # State information
/districts                      # District information
/reports (legacy: issues)       # Issue reports
/workers                        # Worker profiles
/notifications                  # Real-time notifications
/analytics                      # Cached analytics data
```

### Migration Strategy

The system will implement a seamless migration from the current role structure:

1. **Role Mapping**:

   - `super_admin` → `state_admin` (based on geographic scope)
   - `dept_head` → `state_admin` or `district_officer` (based on scope)
   - `field_officer` → `district_officer`
   - `viewer` → Removed (functionality integrated into other roles)

2. **Data Migration**:

   - Create new `states` and `districts` collections
   - Map existing `departments` to `districts`
   - Update user roles and assignments
   - Preserve all existing issue data and assignments

3. **Backward Compatibility**:
   - Maintain existing API endpoints during transition
   - Support both old and new data structures temporarily
   - Gradual rollout with feature flags

## Error Handling

### Authentication Errors

- Invalid credentials: Redirect to login with error message
- Insufficient permissions: Show access denied page with role information
- Session expiry: Automatic re-authentication flow

### Data Access Errors

- Network connectivity: Offline mode with cached data
- Firestore errors: Retry mechanism with exponential backoff
- Permission denied: Clear error messages with suggested actions

### User Input Errors

- Form validation: Real-time validation with clear error messages
- File upload errors: Progress indicators and retry options
- Search/filter errors: Fallback to default views

### System Errors

- AI service unavailable: Graceful degradation without AI features
- Storage errors: Alternative upload methods
- Real-time sync errors: Manual refresh options

## Testing Strategy

### Unit Testing

- Component testing with React Testing Library
- Hook testing for custom React hooks
- Utility function testing
- Firebase rule testing

### Integration Testing

- Authentication flow testing
- Database operation testing
- File upload and storage testing
- Real-time synchronization testing

### End-to-End Testing

- Complete user workflows for both roles
- Cross-browser compatibility testing
- Mobile responsiveness testing
- Performance testing under load

### User Acceptance Testing

- Role-based workflow validation
- Migration testing with existing data
- Performance benchmarking
- Accessibility compliance testing

## Performance Considerations

### Frontend Optimization

- Code splitting by role (state admin vs district officer)
- Lazy loading of non-critical components
- Image optimization for issue photos
- Caching strategies for frequently accessed data

### Backend Optimization

- Firestore query optimization with proper indexing
- Real-time listener management to prevent memory leaks
- Batch operations for bulk data updates
- CDN integration for static assets

### Real-time Features

- Efficient WebSocket connection management
- Selective data synchronization based on user role
- Optimistic UI updates with rollback capability
- Connection state management for offline scenarios

## Security Considerations

### Authentication & Authorization

- Multi-factor authentication for admin accounts
- Role-based access control with granular permissions
- Session management with secure token handling
- Audit logging for all administrative actions

### Data Protection

- Encryption at rest and in transit
- PII anonymization for citizen data
- Secure file upload with virus scanning
- Data retention policies compliance

### API Security

- Rate limiting to prevent abuse
- Input validation and sanitization
- CORS configuration for secure cross-origin requests
- Security headers implementation

## Migration Plan

### Phase 1: Infrastructure Setup (Week 1-2)

- Create new data models and collections
- Implement role-based authentication
- Set up new route structure
- Create migration scripts

### Phase 2: State Admin Features (Week 3-4)

- Build state dashboard and analytics
- Implement district officer management
- Create state-wide reporting features
- Test with migrated data

### Phase 3: District Officer Features (Week 5-6)

- Build district dashboard and issue management
- Implement worker management features
- Create task assignment and verification flows
- Integrate real-time notifications

### Phase 4: Testing & Deployment (Week 7-8)

- Comprehensive testing of all features
- Performance optimization
- User acceptance testing
- Gradual rollout with feature flags

This design maintains the robust architecture of the existing system while simplifying the user experience and focusing on the core civic issue resolution workflow.
