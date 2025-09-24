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
    },
    {
        id: 'WB_uttar_dinajpur',
        name: 'Uttar Dinajpur',
        stateId: 'WB_admin',
        officerId: 'uttar_dinajpur_officer_001',
        workers: ['WB_UTD_PW_001', 'WB_UTD_UT_002', 'WB_UTD_PR_003'],
        totalIssues: 112,
        completionRate: 74.1,
        lastActivity: new Date('2025-09-23T09:15:00Z'),
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-23T09:15:00Z')
    },
    {
        id: 'WB_hooghly',
        name: 'Hooghly',
        stateId: 'WB_admin',
        officerId: 'hooghly_officer_001',
        workers: ['WB_HOO_PW_001', 'WB_HOO_UT_002', 'WB_HOO_PR_003', 'WB_HOO_SW_004'],
        totalIssues: 198,
        completionRate: 81.3,
        lastActivity: new Date('2025-09-24T07:20:00Z'),
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-24T07:20:00Z')
    },
    {
        id: 'WB_jalpaiguri',
        name: 'Jalpaiguri',
        stateId: 'WB_admin',
        officerId: 'jalpaiguri_officer_001',
        workers: ['WB_JAL_PW_001', 'WB_JAL_UT_002'],
        totalIssues: 145,
        completionRate: 77.9,
        lastActivity: new Date('2025-09-24T05:10:00Z'),
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-24T05:10:00Z')
    },
    {
        id: 'WB_jhargram',
        name: 'Jhargram',
        stateId: 'WB_admin',
        officerId: 'jhargram_officer_001',
        workers: ['WB_JHA_PW_001', 'WB_JHA_UT_002'],
        totalIssues: 87,
        completionRate: 83.9,
        lastActivity: new Date('2025-09-23T14:25:00Z'),
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-23T14:25:00Z')
    },
    {
        id: 'WB_kalimpong',
        name: 'Kalimpong',
        stateId: 'WB_admin',
        officerId: 'kalimpong_officer_001',
        workers: ['WB_KAL_PW_001', 'WB_KAL_UT_002'],
        totalIssues: 54,
        completionRate: 88.9,
        lastActivity: new Date('2025-09-23T11:30:00Z'),
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-23T11:30:00Z')
    },
    {
        id: 'WB_malda',
        name: 'Malda',
        stateId: 'WB_admin',
        officerId: 'malda_officer_001',
        workers: ['WB_MAL_PW_001', 'WB_MAL_UT_002', 'WB_MAL_PR_003'],
        totalIssues: 167,
        completionRate: 73.7,
        lastActivity: new Date('2025-09-24T04:45:00Z'),
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-24T04:45:00Z')
    },
    {
        id: 'WB_murshidabad',
        name: 'Murshidabad',
        stateId: 'WB_admin',
        officerId: 'murshidabad_officer_001',
        workers: ['WB_MUR_PW_001', 'WB_MUR_UT_002', 'WB_MUR_PR_003', 'WB_MUR_SW_004'],
        totalIssues: 231,
        completionRate: 69.7,
        lastActivity: new Date('2025-09-24T03:50:00Z'),
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-24T03:50:00Z')
    },
    {
        id: 'WB_nadia',
        name: 'Nadia',
        stateId: 'WB_admin',
        officerId: 'nadia_officer_001',
        workers: ['WB_NAD_PW_001', 'WB_NAD_UT_002', 'WB_NAD_PR_003'],
        totalIssues: 203,
        completionRate: 76.4,
        lastActivity: new Date('2025-09-24T06:15:00Z'),
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-24T06:15:00Z')
    },
    {
        id: 'WB_north_24_parganas',
        name: 'North 24 Parganas',
        stateId: 'WB_admin',
        officerId: 'north_24_parganas_officer_001',
        workers: ['WB_N24_PW_001', 'WB_N24_UT_002', 'WB_N24_PR_003', 'WB_N24_SW_004', 'WB_N24_EL_005'],
        totalIssues: 312,
        completionRate: 78.8,
        lastActivity: new Date('2025-09-24T08:10:00Z'),
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-24T08:10:00Z')
    },
    {
        id: 'WB_south_24_parganas',
        name: 'South 24 Parganas',
        stateId: 'WB_admin',
        officerId: 'south_24_parganas_officer_001',
        workers: ['WB_S24_PW_001', 'WB_S24_UT_002', 'WB_S24_PR_003', 'WB_S24_SW_004'],
        totalIssues: 276,
        completionRate: 74.3,
        lastActivity: new Date('2025-09-24T07:35:00Z'),
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-24T07:35:00Z')
    },
    {
        id: 'WB_paschim_bardhaman',
        name: 'Paschim Bardhaman',
        stateId: 'WB_admin',
        officerId: 'paschim_bardhaman_officer_001',
        workers: ['WB_PBR_PW_001', 'WB_PBR_UT_002', 'WB_PBR_PR_003'],
        totalIssues: 178,
        completionRate: 80.3,
        lastActivity: new Date('2025-09-24T05:25:00Z'),
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-24T05:25:00Z')
    },
    {
        id: 'WB_purba_bardhaman',
        name: 'Purba Bardhaman',
        stateId: 'WB_admin',
        officerId: 'purba_bardhaman_officer_001',
        workers: ['WB_EBR_PW_001', 'WB_EBR_UT_002', 'WB_EBR_PR_003'],
        totalIssues: 194,
        completionRate: 77.8,
        lastActivity: new Date('2025-09-24T04:55:00Z'),
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-24T04:55:00Z')
    },
    {
        id: 'WB_paschim_medinipur',
        name: 'Paschim Medinipur',
        stateId: 'WB_admin',
        officerId: 'paschim_medinipur_officer_001',
        workers: ['WB_PME_PW_001', 'WB_PME_UT_002', 'WB_PME_PR_003'],
        totalIssues: 165,
        completionRate: 82.4,
        lastActivity: new Date('2025-09-24T03:40:00Z'),
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-24T03:40:00Z')
    },
    {
        id: 'WB_purba_medinipur',
        name: 'Purba Medinipur',
        stateId: 'WB_admin',
        officerId: 'purba_medinipur_officer_001',
        workers: ['WB_EME_PW_001', 'WB_EME_UT_002', 'WB_EME_PR_003'],
        totalIssues: 187,
        completionRate: 75.9,
        lastActivity: new Date('2025-09-24T02:20:00Z'),
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-24T02:20:00Z')
    },
    {
        id: 'WB_purulia',
        name: 'Purulia',
        stateId: 'WB_admin',
        officerId: 'purulia_officer_001',
        workers: ['WB_PUR_PW_001', 'WB_PUR_UT_002'],
        totalIssues: 119,
        completionRate: 84.0,
        lastActivity: new Date('2025-09-23T15:10:00Z'),
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-23T15:10:00Z')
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
    },
    // Additional officers for all 23 districts
    {
        id: 'uttar_dinajpur_officer_001',
        name: 'Uttar Dinajpur District Officer',
        email: 'uttar_dinajpur_officer@civiconnect.gov.in',
        phone: '+91-9876543208',
        role: 'district_officer',
        stateId: 'WB_admin',
        districtId: 'WB_uttar_dinajpur',
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-23T09:15:00Z'),
        district: mockDistricts.find(d => d.id === 'WB_uttar_dinajpur')!,
        managedWorkersCount: 12,
        activeIssues: 29,
        completedIssues: 83,
        completionRate: 74.1,
        averageResolutionTime: 28.4,
        lastActivity: new Date('2025-09-23T09:15:00Z'),
        performanceTrend: 'stable'
    },
    {
        id: 'hooghly_officer_001',
        name: 'Hooghly District Officer',
        email: 'hooghly_officer@civiconnect.gov.in',
        phone: '+91-9876543209',
        role: 'district_officer',
        stateId: 'WB_admin',
        districtId: 'WB_hooghly',
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-24T07:20:00Z'),
        district: mockDistricts.find(d => d.id === 'WB_hooghly')!,
        managedWorkersCount: 21,
        activeIssues: 37,
        completedIssues: 161,
        completionRate: 81.3,
        averageResolutionTime: 22.1,
        lastActivity: new Date('2025-09-24T07:20:00Z'),
        performanceTrend: 'up'
    },
    {
        id: 'jalpaiguri_officer_001',
        name: 'Jalpaiguri District Officer',
        email: 'jalpaiguri_officer@civiconnect.gov.in',
        phone: '+91-9876543210',
        role: 'district_officer',
        stateId: 'WB_admin',
        districtId: 'WB_jalpaiguri',
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-24T05:10:00Z'),
        district: mockDistricts.find(d => d.id === 'WB_jalpaiguri')!,
        managedWorkersCount: 15,
        activeIssues: 32,
        completedIssues: 113,
        completionRate: 77.9,
        averageResolutionTime: 26.8,
        lastActivity: new Date('2025-09-24T05:10:00Z'),
        performanceTrend: 'stable'
    },
    {
        id: 'jhargram_officer_001',
        name: 'Jhargram District Officer',
        email: 'jhargram_officer@civiconnect.gov.in',
        phone: '+91-9876543211',
        role: 'district_officer',
        stateId: 'WB_admin',
        districtId: 'WB_jhargram',
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-23T14:25:00Z'),
        district: mockDistricts.find(d => d.id === 'WB_jhargram')!,
        managedWorkersCount: 8,
        activeIssues: 14,
        completedIssues: 73,
        completionRate: 83.9,
        averageResolutionTime: 19.5,
        lastActivity: new Date('2025-09-23T14:25:00Z'),
        performanceTrend: 'up'
    },
    {
        id: 'kalimpong_officer_001',
        name: 'Kalimpong District Officer',
        email: 'kalimpong_officer@civiconnect.gov.in',
        phone: '+91-9876543212',
        role: 'district_officer',
        stateId: 'WB_admin',
        districtId: 'WB_kalimpong',
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-23T11:30:00Z'),
        district: mockDistricts.find(d => d.id === 'WB_kalimpong')!,
        managedWorkersCount: 6,
        activeIssues: 6,
        completedIssues: 48,
        completionRate: 88.9,
        averageResolutionTime: 16.2,
        lastActivity: new Date('2025-09-23T11:30:00Z'),
        performanceTrend: 'up'
    },
    {
        id: 'malda_officer_001',
        name: 'Malda District Officer',
        email: 'malda_officer@civiconnect.gov.in',
        phone: '+91-9876543213',
        role: 'district_officer',
        stateId: 'WB_admin',
        districtId: 'WB_malda',
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-24T04:45:00Z'),
        district: mockDistricts.find(d => d.id === 'WB_malda')!,
        managedWorkersCount: 16,
        activeIssues: 44,
        completedIssues: 123,
        completionRate: 73.7,
        averageResolutionTime: 31.2,
        lastActivity: new Date('2025-09-24T04:45:00Z'),
        performanceTrend: 'stable'
    },
    {
        id: 'murshidabad_officer_001',
        name: 'Murshidabad District Officer',
        email: 'murshidabad_officer@civiconnect.gov.in',
        phone: '+91-9876543214',
        role: 'district_officer',
        stateId: 'WB_admin',
        districtId: 'WB_murshidabad',
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-24T03:50:00Z'),
        district: mockDistricts.find(d => d.id === 'WB_murshidabad')!,
        managedWorkersCount: 23,
        activeIssues: 70,
        completedIssues: 161,
        completionRate: 69.7,
        averageResolutionTime: 35.8,
        lastActivity: new Date('2025-09-24T03:50:00Z'),
        performanceTrend: 'down'
    },
    {
        id: 'nadia_officer_001',
        name: 'Nadia District Officer',
        email: 'nadia_officer@civiconnect.gov.in',
        phone: '+91-9876543215',
        role: 'district_officer',
        stateId: 'WB_admin',
        districtId: 'WB_nadia',
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-24T06:15:00Z'),
        district: mockDistricts.find(d => d.id === 'WB_nadia')!,
        managedWorkersCount: 18,
        activeIssues: 48,
        completedIssues: 155,
        completionRate: 76.4,
        averageResolutionTime: 27.9,
        lastActivity: new Date('2025-09-24T06:15:00Z'),
        performanceTrend: 'stable'
    },
    {
        id: 'north_24_parganas_officer_001',
        name: 'North 24 Parganas District Officer',
        email: 'north_24_parganas_officer@civiconnect.gov.in',
        phone: '+91-9876543216',
        role: 'district_officer',
        stateId: 'WB_admin',
        districtId: 'WB_north_24_parganas',
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-24T08:10:00Z'),
        district: mockDistricts.find(d => d.id === 'WB_north_24_parganas')!,
        managedWorkersCount: 28,
        activeIssues: 66,
        completedIssues: 246,
        completionRate: 78.8,
        averageResolutionTime: 24.6,
        lastActivity: new Date('2025-09-24T08:10:00Z'),
        performanceTrend: 'up'
    },
    {
        id: 'south_24_parganas_officer_001',
        name: 'South 24 Parganas District Officer',
        email: 'south_24_parganas_officer@civiconnect.gov.in',
        phone: '+91-9876543217',
        role: 'district_officer',
        stateId: 'WB_admin',
        districtId: 'WB_south_24_parganas',
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-24T07:35:00Z'),
        district: mockDistricts.find(d => d.id === 'WB_south_24_parganas')!,
        managedWorkersCount: 25,
        activeIssues: 71,
        completedIssues: 205,
        completionRate: 74.3,
        averageResolutionTime: 29.4,
        lastActivity: new Date('2025-09-24T07:35:00Z'),
        performanceTrend: 'stable'
    },
    {
        id: 'paschim_bardhaman_officer_001',
        name: 'Paschim Bardhaman District Officer',
        email: 'paschim_bardhaman_officer@civiconnect.gov.in',
        phone: '+91-9876543218',
        role: 'district_officer',
        stateId: 'WB_admin',
        districtId: 'WB_paschim_bardhaman',
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-24T05:25:00Z'),
        district: mockDistricts.find(d => d.id === 'WB_paschim_bardhaman')!,
        managedWorkersCount: 19,
        activeIssues: 35,
        completedIssues: 143,
        completionRate: 80.3,
        averageResolutionTime: 23.7,
        lastActivity: new Date('2025-09-24T05:25:00Z'),
        performanceTrend: 'up'
    },
    {
        id: 'purba_bardhaman_officer_001',
        name: 'Purba Bardhaman District Officer',
        email: 'purba_bardhaman_officer@civiconnect.gov.in',
        phone: '+91-9876543219',
        role: 'district_officer',
        stateId: 'WB_admin',
        districtId: 'WB_purba_bardhaman',
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-24T04:55:00Z'),
        district: mockDistricts.find(d => d.id === 'WB_purba_bardhaman')!,
        managedWorkersCount: 20,
        activeIssues: 43,
        completedIssues: 151,
        completionRate: 77.8,
        averageResolutionTime: 26.1,
        lastActivity: new Date('2025-09-24T04:55:00Z'),
        performanceTrend: 'stable'
    },
    {
        id: 'paschim_medinipur_officer_001',
        name: 'Paschim Medinipur District Officer',
        email: 'paschim_medinipur_officer@civiconnect.gov.in',
        phone: '+91-9876543220',
        role: 'district_officer',
        stateId: 'WB_admin',
        districtId: 'WB_paschim_medinipur',
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-24T03:40:00Z'),
        district: mockDistricts.find(d => d.id === 'WB_paschim_medinipur')!,
        managedWorkersCount: 17,
        activeIssues: 29,
        completedIssues: 136,
        completionRate: 82.4,
        averageResolutionTime: 21.3,
        lastActivity: new Date('2025-09-24T03:40:00Z'),
        performanceTrend: 'up'
    },
    {
        id: 'purba_medinipur_officer_001',
        name: 'Purba Medinipur District Officer',
        email: 'purba_medinipur_officer@civiconnect.gov.in',
        phone: '+91-9876543221',
        role: 'district_officer',
        stateId: 'WB_admin',
        districtId: 'WB_purba_medinipur',
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-24T02:20:00Z'),
        district: mockDistricts.find(d => d.id === 'WB_purba_medinipur')!,
        managedWorkersCount: 18,
        activeIssues: 45,
        completedIssues: 142,
        completionRate: 75.9,
        averageResolutionTime: 28.7,
        lastActivity: new Date('2025-09-24T02:20:00Z'),
        performanceTrend: 'stable'
    },
    {
        id: 'purulia_officer_001',
        name: 'Purulia District Officer',
        email: 'purulia_officer@civiconnect.gov.in',
        phone: '+91-9876543222',
        role: 'district_officer',
        stateId: 'WB_admin',
        districtId: 'WB_purulia',
        createdAt: new Date('2025-01-15T00:00:00Z'),
        updatedAt: new Date('2025-09-23T15:10:00Z'),
        district: mockDistricts.find(d => d.id === 'WB_purulia')!,
        managedWorkersCount: 10,
        activeIssues: 19,
        completedIssues: 100,
        completionRate: 84.0,
        averageResolutionTime: 18.4,
        lastActivity: new Date('2025-09-23T15:10:00Z'),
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

// Comprehensive Mock Issues with Locations for Map Display
export const mockIssuesWithLocations: Issue[] = [
    // Kolkata Issues
    {
        id: 'issue_kolkata_001',
        title: 'Pothole on Park Street',
        description: 'Large pothole causing traffic issues on Park Street near Park Hotel',
        category: 'Roads and Transportation',
        status: 'In Progress',
        priority: 'High',
        districtId: 'WB_kolkata',
        location: {
            address: 'Park Street, Kolkata, West Bengal 700016',
            lat: 22.5544,
            lng: 88.3619,
            districtId: 'WB_kolkata'
        },
        images: ['https://example.com/pothole1.jpg'],
        assignedTo: { departmentId: 'roads_dept', workerId: 'WB_KOL_PW_001' },
        userId: 'citizen_kolkata_001',
        createdAt: new Date('2025-09-20T10:30:00Z'),
        updatedAt: new Date('2025-09-24T08:15:00Z'),
        assignedAt: new Date('2025-09-20T14:00:00Z')
    },
    {
        id: 'issue_kolkata_002',
        title: 'Street Light Not Working',
        description: 'Multiple street lights not functioning on Salt Lake City Road',
        category: 'Public Utilities',
        status: 'Assigned',
        priority: 'Medium',
        districtId: 'WB_kolkata',
        location: {
            address: 'Salt Lake City, Kolkata, West Bengal 700064',
            lat: 22.5957,
            lng: 88.4331,
            districtId: 'WB_kolkata'
        },
        images: [],
        assignedTo: { departmentId: 'utilities_dept', workerId: 'WB_KOL_UT_002' },
        userId: 'citizen_kolkata_002',
        createdAt: new Date('2025-09-21T09:15:00Z'),
        updatedAt: new Date('2025-09-23T16:30:00Z'),
        assignedAt: new Date('2025-09-21T11:45:00Z')
    },
    {
        id: 'issue_kolkata_003',
        title: 'Water Logging',
        description: 'Severe water logging in Gariahat market area during monsoon',
        category: 'Water and Sanitation',
        status: 'Completed',
        priority: 'High',
        districtId: 'WB_kolkata',
        location: {
            address: 'Gariahat Market, Kolkata, West Bengal 700019',
            lat: 22.5183,
            lng: 88.3647,
            districtId: 'WB_kolkata'
        },
        images: ['https://example.com/waterlog1.jpg'],
        assignedTo: { departmentId: 'water_dept', workerId: 'WB_KOL_PR_003' },
        userId: 'citizen_kolkata_003',
        createdAt: new Date('2025-09-18T12:00:00Z'),
        updatedAt: new Date('2025-09-22T14:30:00Z'),
        assignedAt: new Date('2025-09-18T15:30:00Z'),
        completedAt: new Date('2025-09-22T14:30:00Z')
    },

    // Howrah Issues
    {
        id: 'issue_howrah_001',
        title: 'Bridge Repair Needed',
        description: 'Minor structural issues on local bridge connecting Howrah to Kolkata',
        category: 'Infrastructure',
        status: 'In Progress',
        priority: 'High',
        districtId: 'WB_howrah',
        location: {
            address: 'Howrah Bridge Area, Howrah, West Bengal 711101',
            lat: 22.5851,
            lng: 88.3468,
            districtId: 'WB_howrah'
        },
        images: ['https://example.com/bridge1.jpg'],
        assignedTo: { departmentId: 'infrastructure_dept', workerId: 'WB_HOW_PW_001' },
        userId: 'citizen_howrah_001',
        createdAt: new Date('2025-09-19T08:30:00Z'),
        updatedAt: new Date('2025-09-24T10:00:00Z'),
        assignedAt: new Date('2025-09-19T12:00:00Z')
    },
    {
        id: 'issue_howrah_002',
        title: 'Garbage Collection Delay',
        description: 'Garbage not collected for 3 days in residential area',
        category: 'Waste Management',
        status: 'Assigned',
        priority: 'Medium',
        districtId: 'WB_howrah',
        location: {
            address: 'Shibpur, Howrah, West Bengal 711102',
            lat: 22.5612,
            lng: 88.3184,
            districtId: 'WB_howrah'
        },
        images: [],
        assignedTo: { departmentId: 'sanitation_dept', workerId: 'WB_HOW_UT_002' },
        userId: 'citizen_howrah_002',
        createdAt: new Date('2025-09-22T07:45:00Z'),
        updatedAt: new Date('2025-09-23T09:30:00Z'),
        assignedAt: new Date('2025-09-22T10:15:00Z')
    },

    // Darjeeling Issues
    {
        id: 'issue_darjeeling_001',
        title: 'Landslide Risk',
        description: 'Potential landslide risk on hill road after heavy rainfall',
        category: 'Emergency Response',
        status: 'Reported',
        priority: 'Critical',
        districtId: 'WB_darjeeling',
        location: {
            address: 'Hill Cart Road, Darjeeling, West Bengal 734101',
            lat: 27.0360,
            lng: 88.2627,
            districtId: 'WB_darjeeling'
        },
        images: ['https://example.com/landslide1.jpg'],
        assignedTo: { departmentId: 'emergency_dept', workerId: 'WB_DAR_PW_001' },
        userId: 'citizen_darjeeling_001',
        createdAt: new Date('2025-09-21T06:00:00Z'),
        updatedAt: new Date('2025-09-24T08:00:00Z'),
        assignedAt: new Date('2025-09-21T08:30:00Z')
    },
    {
        id: 'issue_darjeeling_002',
        title: 'Tea Garden Road Maintenance',
        description: 'Road leading to tea gardens needs immediate repair',
        category: 'Roads and Transportation',
        status: 'Completed',
        priority: 'Medium',
        districtId: 'WB_darjeeling',
        location: {
            address: 'Tea Garden Road, Darjeeling, West Bengal 734102',
            lat: 27.0238,
            lng: 88.2912,
            districtId: 'WB_darjeeling'
        },
        images: [],
        assignedTo: { departmentId: 'roads_dept', workerId: 'WB_DAR_UT_002' },
        userId: 'citizen_darjeeling_002',
        createdAt: new Date('2025-09-17T11:30:00Z'),
        updatedAt: new Date('2025-09-20T16:45:00Z'),
        assignedAt: new Date('2025-09-17T14:00:00Z'),
        completedAt: new Date('2025-09-20T16:45:00Z')
    },

    // Jalpaiguri Issues
    {
        id: 'issue_jalpaiguri_001',
        title: 'Flooding in Low-lying Areas',
        description: 'Recurring flooding issues during monsoon season',
        category: 'Water and Sanitation',
        status: 'In Progress',
        priority: 'High',
        districtId: 'WB_jalpaiguri',
        location: {
            address: 'Jalpaiguri Town, Jalpaiguri, West Bengal 735101',
            lat: 26.5423,
            lng: 88.7315,
            districtId: 'WB_jalpaiguri'
        },
        images: ['https://example.com/flood1.jpg'],
        assignedTo: { departmentId: 'water_dept', workerId: 'WB_JAL_PW_001' },
        userId: 'citizen_jalpaiguri_001',
        createdAt: new Date('2025-09-19T09:15:00Z'),
        updatedAt: new Date('2025-09-24T11:30:00Z'),
        assignedAt: new Date('2025-09-19T13:45:00Z')
    },

    // Cooch Behar Issues
    {
        id: 'issue_coochbehar_001',
        title: 'School Building Repair',
        description: 'Government school building needs urgent roof repair',
        category: 'Public Buildings',
        status: 'Assigned',
        priority: 'High',
        districtId: 'WB_coochbehar',
        location: {
            address: 'Cooch Behar Town, Cooch Behar, West Bengal 736101',
            lat: 26.3280,
            lng: 89.4497,
            districtId: 'WB_coochbehar'
        },
        images: ['https://example.com/school1.jpg'],
        assignedTo: { departmentId: 'public_works_dept', workerId: 'WB_COO_PW_001' },
        userId: 'citizen_coochbehar_001',
        createdAt: new Date('2025-09-20T08:00:00Z'),
        updatedAt: new Date('2025-09-23T14:20:00Z'),
        assignedAt: new Date('2025-09-20T11:30:00Z')
    },

    // North 24 Parganas Issues
    {
        id: 'issue_north24parganas_001',
        title: 'Broken Water Pipeline',
        description: 'Main water supply pipeline damaged causing water shortage',
        category: 'Public Utilities',
        status: 'In Progress',
        priority: 'Critical',
        districtId: 'WB_north24parganas',
        location: {
            address: 'Barasat, North 24 Parganas, West Bengal 700124',
            lat: 22.7186,
            lng: 88.4837,
            districtId: 'WB_north24parganas'
        },
        images: ['https://example.com/pipeline1.jpg'],
        assignedTo: { departmentId: 'utilities_dept', workerId: 'WB_N24_UT_001' },
        userId: 'citizen_north24parganas_001',
        createdAt: new Date('2025-09-22T06:30:00Z'),
        updatedAt: new Date('2025-09-24T09:45:00Z'),
        assignedAt: new Date('2025-09-22T09:00:00Z')
    },

    // South 24 Parganas Issues
    {
        id: 'issue_south24parganas_001',
        title: 'Cyclone Damage Assessment',
        description: 'Post-cyclone infrastructure damage assessment needed',
        category: 'Emergency Response',
        status: 'Reported',
        priority: 'Critical',
        districtId: 'WB_south24parganas',
        location: {
            address: 'Sundarbans Area, South 24 Parganas, West Bengal 743347',
            lat: 22.1568,
            lng: 88.9465,
            districtId: 'WB_south24parganas'
        },
        images: ['https://example.com/cyclone1.jpg'],
        assignedTo: { departmentId: 'emergency_dept', workerId: 'WB_S24_EM_001' },
        userId: 'citizen_south24parganas_001',
        createdAt: new Date('2025-09-21T05:15:00Z'),
        updatedAt: new Date('2025-09-24T07:30:00Z'),
        assignedAt: new Date('2025-09-21T07:45:00Z')
    },

    // Nadia Issues
    {
        id: 'issue_nadia_001',
        title: 'Market Area Sanitation',
        description: 'Poor sanitation conditions in main market area',
        category: 'Waste Management',
        status: 'Assigned',
        priority: 'Medium',
        districtId: 'WB_nadia',
        location: {
            address: 'Krishnanagar Market, Nadia, West Bengal 741101',
            lat: 23.4057,
            lng: 88.5019,
            districtId: 'WB_nadia'
        },
        images: [],
        assignedTo: { departmentId: 'sanitation_dept', workerId: 'WB_NAD_SAN_001' },
        userId: 'citizen_nadia_001',
        createdAt: new Date('2025-09-23T10:20:00Z'),
        updatedAt: new Date('2025-09-24T12:10:00Z'),
        assignedAt: new Date('2025-09-23T13:45:00Z')
    },

    // Murshidabad Issues
    {
        id: 'issue_murshidabad_001',
        title: 'Historical Monument Maintenance',
        description: 'Hazarduari Palace needs maintenance and restoration work',
        category: 'Heritage and Tourism',
        status: 'Reported',
        priority: 'Medium',
        districtId: 'WB_murshidabad',
        location: {
            address: 'Hazarduari Palace, Murshidabad, West Bengal 742149',
            lat: 24.1760,
            lng: 88.2782,
            districtId: 'WB_murshidabad'
        },
        images: ['https://example.com/palace1.jpg'],
        assignedTo: { departmentId: 'heritage_dept', workerId: 'WB_MUR_HER_001' },
        userId: 'citizen_murshidabad_001',
        createdAt: new Date('2025-09-18T14:30:00Z'),
        updatedAt: new Date('2025-09-22T11:15:00Z'),
        assignedAt: new Date('2025-09-18T16:00:00Z')
    },

    // Additional issues for other districts with appropriate coordinates
    // Birbhum
    {
        id: 'issue_birbhum_001',
        title: 'Rural Road Construction',
        description: 'New road construction needed to connect rural villages',
        category: 'Infrastructure',
        status: 'In Progress',
        priority: 'Medium',
        districtId: 'WB_birbhum',
        location: {
            address: 'Suri, Birbhum, West Bengal 731101',
            lat: 23.9103,
            lng: 87.5320,
            districtId: 'WB_birbhum'
        },
        images: [],
        assignedTo: { departmentId: 'roads_dept', workerId: 'WB_BIR_PW_001' },
        userId: 'citizen_birbhum_001',
        createdAt: new Date('2025-09-20T09:30:00Z'),
        updatedAt: new Date('2025-09-24T15:20:00Z'),
        assignedAt: new Date('2025-09-20T12:00:00Z')
    },

    // Barddhaman (East)
    {
        id: 'issue_barddhaman_east_001',
        title: 'Industrial Pollution Control',
        description: 'Air quality monitoring needed near industrial area',
        category: 'Environment',
        status: 'Assigned',
        priority: 'High',
        districtId: 'WB_barddhaman_east',
        location: {
            address: 'Durgapur Industrial Area, Paschim Bardhaman, West Bengal 713216',
            lat: 23.5204,
            lng: 87.3119,
            districtId: 'WB_barddhaman_east'
        },
        images: ['https://example.com/pollution1.jpg'],
        assignedTo: { departmentId: 'environment_dept', workerId: 'WB_BDE_ENV_001' },
        userId: 'citizen_barddhaman_east_001',
        createdAt: new Date('2025-09-21T11:45:00Z'),
        updatedAt: new Date('2025-09-23T16:30:00Z'),
        assignedAt: new Date('2025-09-21T14:15:00Z')
    },

    // Add more issues for remaining districts with appropriate West Bengal coordinates
    // Hooghly
    {
        id: 'issue_hooghly_001',
        title: 'River Bank Erosion',
        description: 'Ganges river bank erosion threatening local settlements',
        category: 'Environment',
        status: 'In Progress',
        priority: 'Critical',
        districtId: 'WB_hooghly',
        location: {
            address: 'Chinsurah, Hooghly, West Bengal 712101',
            lat: 22.9022,
            lng: 88.3837,
            districtId: 'WB_hooghly'
        },
        images: ['https://example.com/erosion1.jpg'],
        assignedTo: { departmentId: 'disaster_mgmt_dept', workerId: 'WB_HOO_DM_001' },
        userId: 'citizen_hooghly_001',
        createdAt: new Date('2025-09-19T07:20:00Z'),
        updatedAt: new Date('2025-09-24T13:40:00Z'),
        assignedAt: new Date('2025-09-19T10:30:00Z')
    },

    // Bankura
    {
        id: 'issue_bankura_001',
        title: 'Tribal School Facilities',
        description: 'Improved facilities needed for tribal community school',
        category: 'Education',
        status: 'Reported',
        priority: 'Medium',
        districtId: 'WB_bankura',
        location: {
            address: 'Bankura Town, Bankura, West Bengal 722101',
            lat: 23.2324,
            lng: 87.0753,
            districtId: 'WB_bankura'
        },
        images: [],
        assignedTo: { departmentId: 'education_dept', workerId: 'WB_BAN_EDU_001' },
        userId: 'citizen_bankura_001',
        createdAt: new Date('2025-09-22T13:15:00Z'),
        updatedAt: new Date('2025-09-24T10:45:00Z'),
        assignedAt: new Date('2025-09-22T15:30:00Z')
    },

    // Purulia
    {
        id: 'issue_purulia_001',
        title: 'Drought Management',
        description: 'Water scarcity issues need immediate attention',
        category: 'Water and Sanitation',
        status: 'In Progress',
        priority: 'High',
        districtId: 'WB_purulia',
        location: {
            address: 'Purulia Town, Purulia, West Bengal 723101',
            lat: 23.3322,
            lng: 86.3616,
            districtId: 'WB_purulia'
        },
        images: ['https://example.com/drought1.jpg'],
        assignedTo: { departmentId: 'water_dept', workerId: 'WB_PUR_WAT_001' },
        userId: 'citizen_purulia_001',
        createdAt: new Date('2025-09-20T06:45:00Z'),
        updatedAt: new Date('2025-09-24T14:20:00Z'),
        assignedAt: new Date('2025-09-20T09:30:00Z')
    }
];
