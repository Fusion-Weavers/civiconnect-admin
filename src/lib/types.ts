// OfficerWithMetrics type for mock and UI
export interface OfficerWithMetrics extends User {
  district: District;
  managedWorkersCount: number;
  activeIssues: number;
  completedIssues: number;
  completionRate: number;
  averageResolutionTime: number; // in hours
  lastActivity: Date;
  performanceTrend: "up" | "down" | "stable";
}
// New simplified role structure
export type UserRole = "state_admin" | "district_officer";

// Legacy role types for migration
export type LegacyUserRole =
  | "super_admin"
  | "dept_head"
  | "field_officer"
  | "viewer";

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

// New State model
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

// New District model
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

// Legacy Department model (kept for migration)
export type Department = {
  id: string;
  name: string;
  headId: string;
  officerIds: string[];
  order?: number;
};

// Updated issue status for new workflow
export type IssueStatus =
  | "Reported"
  | "Assigned"
  | "In Progress"
  | "Completed"
  | "Verified"
  | "Closed"
  | "Resolved"; // Added for legacy compatibility

export type IssuePriority = "Low" | "Medium" | "High" | "Critical";
export type IssueCategory =
  | "PublicWorks"
  | "Utilities"
  | "ParksAndRec"
  | "PublicSafety"
  | "CodeEnforcement"
  | "Other"
  | string;

export type AdminNote = {
  id: string;
  userId: string;
  note: string;
  createdAt: string;
};

export type IssueEvent = {
  id: string;
  timestamp: string;
  description: string;
};

export type Issue = {
  id: string;
  title: string;
  description: string;
  category: IssueCategory | { main: IssueCategory; sub: string };
  status: IssueStatus;
  priority: IssuePriority;

  // Location & Media
  location: {
    address: string;
    lat: number;
    lng: number;
    districtId: string; // Auto-assigned based on location
    isAnonymized?: boolean;
  };
  images: string[];

  // Location Routing Information
  stateId?: string; // Auto-assigned based on location routing
  routingConfidence?: 'high' | 'medium' | 'low'; // Confidence level of auto-routing
  routingMethod?: 'pincode' | 'geocoding' | 'address_parsing' | 'fallback'; // Method used for routing

  // Assignment & Completion
  districtId: string;
  assignedTo?: string | { departmentId: string; workerId?: string }; // Worker ID or legacy department assignment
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
  departmentId?: string; // Legacy field for migration
  eventLog?: IssueEvent[];
  internalNotes?: AdminNote[];
};

export interface VerifyReportInput {
  title: string;
  description: string;
  imageUrl: string;
}

// Worker Profile model
export type WorkerProfile = {
  employeeId: string;
  name: string;
  email: string;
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
  uid?: string; // Firebase Auth UID
};

// Migration utility types for role mapping
export type RoleMigrationMap = {
  [K in LegacyUserRole]: UserRole | null;
};

export type MigrationContext = {
  userId: string;
  currentRole: LegacyUserRole;
  departmentId?: string;
  geographicScope?: "state" | "district";
  targetRole?: UserRole;
  targetStateId?: string;
  targetDistrictId?: string;
};

export type MigrationResult = {
  success: boolean;
  userId: string;
  oldRole: LegacyUserRole;
  newRole: UserRole;
  stateId?: string;
  districtId?: string;
  errors?: string[];
};

// Define the AI Verdict type here since we cannot export it from the flow
export type VerifyReportOutput = {
  verdict: "Legitimate" | "Likely Spam" | "Uncertain";
  reason: string;
};
