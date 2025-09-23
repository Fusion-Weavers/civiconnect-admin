# CiviConnect Admin Platform - Simplified Development Prompt

## Project Overview

Create a web-based administrative platform for managing civic operations with two admin levels: **State Admin** and **District Officer**. This platform manages the workflow from citizen reports to worker task completion.

### **Simple Hierarchy**
1. **State Admin** - Oversees all district officers in their state
2. **District Officer** - Manages workers and assigns tasks in their district  
3. **Workers** - Complete assigned tasks (managed via existing mobile app)

## Core User Flow Integration

### **Citizen → District Officer → Worker → Citizen**
1. Citizens report issues through existing app
2. Issues are routed to appropriate District Officer
3. District Officer assigns tasks to workers
4. Workers complete tasks and upload proof
5. District Officer verifies completion
6. Citizens see completed status with proof

## Database Schema (Simplified)

```typescript
// User Types
interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'worker' | 'district_officer' | 'state_admin';
  stateId?: string;
  districtId?: string;
  createdAt: Date;
}

// State & District Structure
interface State {
  id: string;
  name: string;
  adminId: string;
  districts: string[]; // District IDs
  totalWorkers: number;
  totalIssues: number;
}

interface District {
  id: string;
  name: string;
  stateId: string;
  officerId: string;
  workers: string[]; // Worker IDs
  totalIssues: number;
}

// Issue Management
interface IssueReport {
  id: string;
  title: string;
  description: string;
  category: string;
  status: "Reported" | "Assigned" | "In Progress" | "Completed" | "Verified" | "Closed";
  priority: "Low" | "Medium" | "High" | "Critical";
  
  // Location & Media
  location: Location;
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
  
  createdAt: Date;
  updatedAt: Date;
}

// Worker Profile (from existing mobile app)
interface WorkerProfile {
  employeeId: string;
  name: string;
  department: string;
  position: string;
  phone: string;
  districtId: string;
  stateId: string;
  isVerified: boolean;
  currentStatus: 'available' | 'busy' | 'offline';
}
```

---

## STATE ADMIN FEATURES

### 1. **State Dashboard** (`/state/dashboard`)
- **Overview Cards**:
  - Total Districts
  - Total District Officers  
  - Total Workers Across State
  - Active Issues State-wide
  - Today's Completed Tasks

- **District Performance Table**:
  - District name
  - Officer name
  - Active issues
  - Completion rate
  - Last activity

- **Quick Actions**:
  - View all district officers
  - View state-wide issues
  - Generate state report

### 2. **District Officers Management** (`/state/officers`)
- **Officers List**:
  - Name, district, contact info
  - Number of workers managed
  - Active issues
  - Performance score
  - Last login

- **Officer Actions**:
  - View officer profile
  - Add new officer
  - Edit officer details
  - View officer's district performance

### 3. **State-Wide Issues** (`/state/issues`)
- **All Issues View**:
  - Filter by district, status, priority
  - Issue details with assignment info
  - Track progress across districts
  - Export reports

### 4. **State Analytics** (`/state/analytics`)
- **Performance Metrics**:
  - Issues resolved per district
  - Average resolution time by district
  - Worker productivity by district
  - Monthly trends

---

## DISTRICT OFFICER FEATURES

### 1. **District Dashboard** (`/district/dashboard`)
- **Key Metrics**:
  - Total Workers in District
  - Active Issues
  - Completed Today
  - Average Response Time

- **Recent Activity**:
  - New citizen reports
  - Tasks completed by workers
  - Pending verifications

- **Quick Actions**:
  - View new reports
  - Assign tasks
  - Verify completed work
  - View worker status

### 2. **Issue Management** (`/district/issues`)

#### **New Reports** (`/district/issues/new`)
- **Incoming Citizen Reports**:
  - Issue details with photos
  - Location information
  - Priority assessment
  - Quick assignment to available workers

#### **Active Tasks** (`/district/issues/active`)
- **Task Tracking Board**:
  - Assigned tasks by status
  - Worker progress updates
  - Time tracking
  - Communication with workers

#### **Verification Queue** (`/district/issues/verify`)
- **Completed Task Review**:
  - Before/after photos
  - Worker completion notes
  - Verify or request rework
  - Add verification notes
  - Mark as completed for citizen

### 3. **Worker Management** (`/district/workers`)
- **Worker Directory**:
  - Name, department, contact
  - Current status (available/busy/offline)
  - Active tasks
  - Performance metrics

- **Worker Actions**:
  - View worker profile
  - Assign specific tasks
  - Check task history
  - Send messages

### 4. **Task Assignment** (`/district/assign`)
- **Smart Assignment Interface**:
  - Select issue from queue
  - View available workers
  - Match by location/skills
  - Set priority and deadline
  - Send notification to worker

### 5. **District Reports** (`/district/reports`)
- **Performance Dashboard**:
  - Daily/weekly/monthly stats
  - Worker productivity
  - Issue resolution trends
  - Generate reports for State Admin

---

## SHARED FEATURES

### **Authentication System**
- **Login Page** (`/login`):
  - Email/password login
  - Role-based dashboard redirect
  - "Forgot password" functionality

### **Notification System**
- **Real-time Notifications**:
  - New issue assignments
  - Task completions
  - Verification requests
  - System updates

### **Communication**
- **Internal Messaging**:
  - District Officer ↔ Workers
  - State Admin ↔ District Officers
  - Issue-specific comments

---

## Technical Implementation

### **Key Components**
```typescript
// Dashboard Components
- MetricCard: Display key statistics
- IssuesList: Show issues with filters
- WorkerStatusGrid: Real-time worker status
- AssignmentModal: Quick task assignment
- VerificationPanel: Review completed work

// Data Management
- useAuth: Authentication hook
- useIssues: Issue management hook  
- useWorkers: Worker data hook
```

### **Essential Pages Structure**
```
/login
/state/dashboard
/state/officers
/state/issues  
/state/analytics

/district/dashboard
/district/issues/new
/district/issues/active
/district/issues/verify
/district/workers
/district/assign
/district/reports
```

---

## Development Phases

### **Phase 1: Core Setup**
- Authentication system for both admin types
- Basic dashboards with key metrics
- Firebase integration matching mobile app schema

### **Phase 2: Issue Flow**
- District Officer: Receive and assign issues to workers
- District Officer: Verify completed work
- State Admin: Monitor district performance

### **Phase 3: Management Features**
- Worker management for District Officers
- District Officer management for State Admin
- Reporting and analytics


---

## Key Features Summary

### **For District Officers:**
1. **Receive** citizen reports in their district
2. **Assign** tasks to available workers
3. **Track** worker progress on tasks
4. **Verify** completed work with before/after photos
5. **Manage** workers in their district

### **For State Admin:**
1. **Monitor** all district officers in their state
2. **View** performance across districts
3. **Manage** district officers
4. **Generate** state-wide reports
5. **Track** overall state performance

This simplified approach focuses on the core workflow: **Citizen Report → District Assignment → Worker Completion → Verification → Citizen Update**, without unnecessary complexity.