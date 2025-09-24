import { User, District, Issue, WorkerProfile, IssueStatus } from './types';

// Extended interface for officers with metrics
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

// Mock Districts Data
export const mockDistricts: District[] = [
  {
    id: 'WB_kolkata',
    name: 'Kolkata',
    stateId: 'WB_admin',
    officerId: 'kolkata_officer_001',
    workers: ['WB_KOL_PW_001', 'WB_KOL_UT_002', 'WB_KOL_PR_003'],
    totalIssues: 245,
    completionRate: 78.5,
    lastActivity: new Date('2025-09-24T06:30:00Z'),
    createdAt: new Date('2025-01-15T00:00:00Z'),
    updatedAt: new Date('2025-09-24T06:30:00Z')
  },
  {
    id: 'WB_howrah',
    name: 'Howrah',
    stateId: 'WB_admin',
    officerId: 'howrah_officer_001',
    workers: ['WB_HOW_PW_001', 'WB_HOW_UT_002', 'WB_HOW_PR_003'],
    totalIssues: 189,
    completionRate: 72.1,
    lastActivity: new Date('2025-09-24T05:45:00Z'),
    createdAt: new Date('2025-01-15T00:00:00Z'),
    updatedAt: new Date('2025-09-24T05:45:00Z')
  },
  {
    id: 'WB_darjeeling',
    name: 'Darjeeling',
    stateId: 'WB_admin',
    officerId: 'darjeeling_officer_001',
    workers: ['WB_DAR_PW_001', 'WB_DAR_UT_002'],
    totalIssues: 123,
    completionRate: 85.2,
    lastActivity: new Date('2025-09-24T04:20:00Z'),
    createdAt: new Date('2025-01-15T00:00:00Z'),
    updatedAt: new Date('2025-09-24T04:20:00Z')
  },
  {
    id: 'WB_alipurduar',
    name: 'Alipurduar',
    stateId: 'WB_admin',
    officerId: 'alipurduar_officer_001',
    workers: ['WB_ALI_PW_001', 'WB_ALI_UT_002'],
    totalIssues: 67,
    completionRate: 61.2,
    lastActivity: new Date('2025-09-23T18:15:00Z'),
    createdAt: new Date('2025-01-15T00:00:00Z'),
    updatedAt: new Date('2025-09-23T18:15:00Z')
  },
  {
    id: 'WB_bankura',
    name: 'Bankura',
    stateId: 'WB_admin',
    officerId: 'bankura_officer_001',
    workers: ['WB_BAN_PW_001', 'WB_BAN_UT_002'],
    totalIssues: 98,
    completionRate: 69.4,
    lastActivity: new Date('2025-09-23T16:30:00Z'),
    createdAt: new Date('2025-01-15T00:00:00Z'),
    updatedAt: new Date('2025-09-23T16:30:00Z')
  },
  {
    id: 'WB_birbhum',
    name: 'Birbhum',
    stateId: 'WB_admin',
    officerId: 'birbhum_officer_001',
    workers: ['WB_BIR_PW_001', 'WB_BIR_UT_002'],
    totalIssues: 134,
    completionRate: 74.6,
    lastActivity: new Date('2025-09-23T14:45:00Z'),
    createdAt: new Date('2025-01-15T00:00:00Z'),
    updatedAt: new Date('2025-09-23T14:45:00Z')
  },
  {
    id: 'WB_cooch_behar',
    name: 'Cooch Behar',
    stateId: 'WB_admin',
    officerId: 'cooch_behar_officer_001',
    workers: ['WB_COO_PW_001', 'WB_COO_UT_002'],
    totalIssues: 76,
    completionRate: 66.8,
    lastActivity: new Date('2025-09-23T12:20:00Z'),
    createdAt: new Date('2025-01-15T00:00:00Z'),
    updatedAt: new Date('2025-09-23T12:20:00Z')
  },
  {
    id: 'WB_dakshin_dinajpur',
    name: 'Dakshin Dinajpur',
    stateId: 'WB_admin',
    officerId: 'dakshin_dinajpur_officer_001',
    workers: ['WB_DAK_PW_001', 'WB_DAK_UT_002'],
    totalIssues: 89,
    completionRate: 71.9,
    lastActivity: new Date('2025-09-23T10:10:00Z'),
    createdAt: new Date('2025-01-15T00:00:00Z'),
    updatedAt: new Date('2025-09-23T10:10:00Z')
  }
];

// Mock Officers Data
export const mockOfficersWithMetrics: OfficerWithMetrics[] = [
  {
    id: 'kolkata_officer_001',
    name: 'Kolkata District Officer',
    email: 'kolkata_officer@civiconnect.gov.in',
    phone: '+91-9876543201',
    role: 'district_officer',
    stateId: 'WB_admin',
    districtId: 'WB_kolkata',
    createdAt: new Date('2025-01-15T00:00:00Z'),
    updatedAt: new Date('2025-09-24T06:30:00Z'),
    district: mockDistricts.find(d => d.id === 'WB_kolkata')!,
    managedWorkersCount: 18,
    activeIssues: 52,
    completedIssues: 193,
    completionRate: 78.8,
    averageResolutionTime: 32.5,
    lastActivity: new Date('2025-09-24T06:30:00Z'),
    performanceTrend: 'up'
  },
  {
    id: 'howrah_officer_001',
    name: 'Howrah District Officer',
    email: 'howrah_officer@civiconnect.gov.in',
    phone: '+91-9876543202',
    role: 'district_officer',
    stateId: 'WB_admin',
    districtId: 'WB_howrah',

    createdAt: new Date('2025-01-15T00:00:00Z'),
    updatedAt: new Date('2025-09-24T05:45:00Z'),
    district: mockDistricts.find(d => d.id === 'WB_howrah')!,
    managedWorkersCount: 15,
    activeIssues: 43,
    completedIssues: 146,
    completionRate: 77.2,
    averageResolutionTime: 28.7,
    lastActivity: new Date('2025-09-24T05:45:00Z'),
    performanceTrend: 'stable'
  },
  {
    id: 'darjeeling_officer_001',
    name: 'Darjeeling District Officer',
    email: 'darjeeling_officer@civiconnect.gov.in',
    phone: '+91-9876543203',
    role: 'district_officer',
    stateId: 'WB_admin',
    districtId: 'WB_darjeeling',

    createdAt: new Date('2025-01-15T00:00:00Z'),
    updatedAt: new Date('2025-09-24T04:20:00Z'),
    district: mockDistricts.find(d => d.id === 'WB_darjeeling')!,
    managedWorkersCount: 12,
    activeIssues: 18,
    completedIssues: 105,
    completionRate: 85.4,
    averageResolutionTime: 24.3,
    lastActivity: new Date('2025-09-24T04:20:00Z'),
    performanceTrend: 'up'
  },
  {
    id: 'alipurduar_officer_001',
    name: 'Alipurduar District Officer',
    email: 'alipurduar_officer@civiconnect.gov.in',
    phone: '+91-9876543201',
    role: 'district_officer',
    stateId: 'WB_admin',
    districtId: 'WB_alipurduar',

    createdAt: new Date('2025-01-15T00:00:00Z'),
    updatedAt: new Date('2025-09-23T18:15:00Z'),
    district: mockDistricts.find(d => d.id === 'WB_alipurduar')!,
    managedWorkersCount: 8,
    activeIssues: 26,
    completedIssues: 41,
    completionRate: 61.2,
    averageResolutionTime: 48.2,
    lastActivity: new Date('2025-09-23T18:15:00Z'),
    performanceTrend: 'down'
  },
  {
    id: 'bankura_officer_001',
    name: 'Bankura District Officer',
    email: 'bankura_officer@civiconnect.gov.in',
    phone: '+91-9876543202',
    role: 'district_officer',
    stateId: 'WB_admin',
    districtId: 'WB_bankura',

    createdAt: new Date('2025-01-15T00:00:00Z'),
    updatedAt: new Date('2025-09-23T16:30:00Z'),
    district: mockDistricts.find(d => d.id === 'WB_bankura')!,
    managedWorkersCount: 10,
    activeIssues: 30,
    completedIssues: 68,
    completionRate: 69.4,
    averageResolutionTime: 36.8,
    lastActivity: new Date('2025-09-23T16:30:00Z'),
    performanceTrend: 'stable'
  },
  {
    id: 'birbhum_officer_001',
    name: 'Birbhum District Officer',
    email: 'birbhum_officer@civiconnect.gov.in',
    phone: '+91-9876543205',
    role: 'district_officer',
    stateId: 'WB_admin',
    districtId: 'WB_birbhum',

    createdAt: new Date('2025-01-15T00:00:00Z'),
    updatedAt: new Date('2025-09-23T14:45:00Z'),
    district: mockDistricts.find(d => d.id === 'WB_birbhum')!,
    managedWorkersCount: 11,
    activeIssues: 34,
    completedIssues: 100,
    completionRate: 74.6,
    averageResolutionTime: 29.4,
    lastActivity: new Date('2025-09-23T14:45:00Z'),
    performanceTrend: 'up'
  },
  {
    id: 'cooch_behar_officer_001',
    name: 'Cooch Behar District Officer',
    email: 'cooch_behar_officer@civiconnect.gov.in',
    phone: '+91-9876543206',
    role: 'district_officer',
    stateId: 'WB_admin',
    districtId: 'WB_cooch_behar',

    createdAt: new Date('2025-01-15T00:00:00Z'),
    updatedAt: new Date('2025-09-23T12:20:00Z'),
    district: mockDistricts.find(d => d.id === 'WB_cooch_behar')!,
    managedWorkersCount: 9,
    activeIssues: 25,
    completedIssues: 51,
    completionRate: 67.1,
    averageResolutionTime: 42.1,
    lastActivity: new Date('2025-09-23T12:20:00Z'),
    performanceTrend: 'stable'
  },
  {
    id: 'dakshin_dinajpur_officer_001',
    name: 'Dakshin Dinajpur District Officer',
    email: 'dakshin_dinajpur_officer@civiconnect.gov.in',
    phone: '+91-9876543207',
    role: 'district_officer',
    stateId: 'WB_admin',
    districtId: 'WB_dakshin_dinajpur',

    createdAt: new Date('2025-01-15T00:00:00Z'),
    updatedAt: new Date('2025-09-23T10:10:00Z'),
    district: mockDistricts.find(d => d.id === 'WB_dakshin_dinajpur')!,
    managedWorkersCount: 7,
    activeIssues: 25,
    completedIssues: 64,
    completionRate: 71.9,
    averageResolutionTime: 35.6,
    lastActivity: new Date('2025-09-23T10:10:00Z'),
    performanceTrend: 'up'
  }
];

// Calculate aggregate state statistics
export const getStateStatistics = () => {
  const totalIssues = mockOfficersWithMetrics.reduce((sum, officer) => 
    sum + officer.activeIssues + officer.completedIssues, 0);
  
  const totalCompletedIssues = mockOfficersWithMetrics.reduce((sum, officer) => 
    sum + officer.completedIssues, 0);
  
  const totalActiveIssues = mockOfficersWithMetrics.reduce((sum, officer) => 
    sum + officer.activeIssues, 0);
  
  const totalWorkers = mockOfficersWithMetrics.reduce((sum, officer) => 
    sum + officer.managedWorkersCount, 0);
  
  const avgResolutionTime = mockOfficersWithMetrics.reduce((sum, officer) => 
    sum + officer.averageResolutionTime, 0) / mockOfficersWithMetrics.length;
  
  const overallCompletionRate = (totalCompletedIssues / totalIssues) * 100;
  
  const workerProductivity = totalCompletedIssues / totalWorkers;

  return {
    totalIssuesResolved: totalCompletedIssues,
    avgResolutionTime: avgResolutionTime,
    stateCompletionRate: overallCompletionRate,
    workerProductivity: workerProductivity,
    totalActiveIssues: totalActiveIssues,
    totalWorkers: totalWorkers,
    totalDistricts: mockDistricts.length,
    topPerformingDistrict: mockOfficersWithMetrics
      .sort((a, b) => b.completionRate - a.completionRate)[0],
    districtsNeedingAttention: mockOfficersWithMetrics
      .filter(officer => officer.completionRate < 70)
      .sort((a, b) => a.completionRate - b.completionRate)
  };
};

// Mock Issues Data for Recent Activity
export const mockRecentIssues: Issue[] = [
  {
    id: '659174',
    title: 'Park Maintenance Required',
    description: 'The park is very much poorly maintained. Everywhere there\'s some garbage.',
    category: 'Parks & Recreation',
    status: 'Reported' as IssueStatus,
    priority: 'High',
    location: {
      address: 'null, Brahmanpara, West Bengal 711410, India',
      lat: 22.6634311,
      lng: 88.0806046,
      districtId: 'WB_howrah'
    },
    images: ['https://i.ibb.co/r2WqC92D/2025-09-24-T08-24-27-251-Z-photo.jpg'],
    districtId: 'WB_howrah',
    userId: 'citizen_001',
    createdAt: new Date('2025-09-24T08:24:36.627Z'),
    updatedAt: new Date('2025-09-24T08:24:36.627Z')
  },
  {
    id: '323882',
    title: 'Noise Created by Neighbour',
    description: 'Too much noise above 100db sound playing constantly',
    category: 'Public Safety',
    status: 'Assigned' as IssueStatus,
    priority: 'Medium',
    location: {
      address: 'null, Brahmanpara, West Bengal 711410, India',
      lat: 22.6634311,
      lng: 88.0806046,
      districtId: 'WB_howrah'
    },
    images: ['https://i.ibb.co/m5jTJfb8/2025-09-24-T08-09-29-710-Z-photo.jpg'],
    districtId: 'WB_howrah',
    assignedTo: 'WB_HOW_PS_001',
    assignedBy: 'howrah_officer_001',
    userId: 'citizen_002',
    createdAt: new Date('2025-09-24T08:09:43.491Z'),
    updatedAt: new Date('2025-09-24T08:09:43.491Z'),
    assignedAt: new Date('2025-09-24T09:15:00.000Z')
  },
  {
    id: '113266',
    title: 'Pothole Repair Needed',
    description: 'There is a large pothole at this location.',
    category: 'Public Works',
    status: 'Completed' as IssueStatus,
    priority: 'High',
    location: {
      address: 'null, Kolkata, West Bengal 700047, India',
      lat: 22.4829383,
      lng: 88.3691371,
      districtId: 'WB_kolkata'
    },
    images: ['https://i.ibb.co/jPKGZgzg/2025-09-22-T16-35-50-974-Z-photo.jpg'],
    districtId: 'WB_kolkata',
    assignedTo: 'WB_KOL_PW_001',
    assignedBy: 'kolkata_officer_001',
    completedBy: 'WB_KOL_PW_001',
    userId: 'citizen_003',
    createdAt: new Date('2025-09-22T16:36:06.302Z'),
    updatedAt: new Date('2025-09-23T14:20:15.123Z'),
    assignedAt: new Date('2025-09-22T17:30:00.000Z'),
    completedAt: new Date('2025-09-23T14:20:15.123Z')
  }
];
