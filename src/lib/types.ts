
export type UserRole = 'super_admin' | 'dept_head' | 'field_officer' | 'viewer';

export type User = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  role: UserRole;
  departmentId?: string;
};

export type Department = {
  id: string;
  name: string;
  headId: string;
  officerIds: string[];
  order?: number;
};

export type IssueStatus = 'Reported' | 'In Progress' | 'Resolved' | 'Closed' | string;
export type IssueCategory = 'PublicWorks' | 'Utilities' | 'ParksAndRec' | 'PublicSafety' | 'CodeEnforcement' | 'Other' | string;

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
  priority: 'low' | 'medium' | 'high';
  status: IssueStatus;
  userId: string; 
  departmentId?: string;
  location: {
    address: string;
    lat: number;
    lng: number;
    isAnonymized?: boolean;
  };
  images: string[];
  assignedTo?: {
    departmentId: string;
    officerId?: string;
  };
  createdAt: string; 
  updatedAt?: string; 
  internalNotes?: AdminNote[];
  eventLog?: IssueEvent[];
};

export interface VerifyReportInput {
  title: string;
  description: string;
  imageUrl: string;
}

// Define the AI Verdict type here since we cannot export it from the flow
export type VerifyReportOutput = {
    verdict: 'Legitimate' | 'Likely Spam' | 'Uncertain';
    reason: string;
};
