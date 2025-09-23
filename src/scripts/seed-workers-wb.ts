import { doc, setDoc, collection, getDocs, query, where } from 'firebase/firestore';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { db, auth } from '@/lib/firebase';
import type { WorkerProfile } from '@/lib/types';

// Worker data for West Bengal districts
const workersData = {
    "workers": [
        {
            "employeeId": "WB_KOL_PW_001",
            "name": "Arjun Das",
            "email": "arjun.das@civiconnect.gov.in",
            "password": "Worker@123",
            "department": "Public Works",
            "position": "Field Technician",
            "phone": "+91-9876540101",
            "districtId": "WB_kolkata",
            "stateId": "WB_admin",
            "isVerified": true,
            "currentStatus": "available",
            "activeTasksCount": 0,
            "completedTasksCount": 15,
            "averageCompletionTime": 24.3,
            "lastActivity": "2025-09-23T11:00:00Z",
            "createdAt": "2024-03-15T10:00:00Z"
        },
        {
            "employeeId": "WB_KOL_UT_002",
            "name": "Priya Sharma",
            "email": "priya.sharma@civiconnect.gov.in",
            "password": "Worker@123",
            "department": "Utilities",
            "position": "Utility Specialist",
            "phone": "+91-9876540102",
            "districtId": "WB_kolkata",
            "stateId": "WB_admin",
            "isVerified": true,
            "currentStatus": "busy",
            "activeTasksCount": 1,
            "completedTasksCount": 32,
            "averageCompletionTime": 15.8,
            "lastActivity": "2025-09-23T10:30:00Z",
            "createdAt": "2024-04-20T11:00:00Z"
        },
        {
            "employeeId": "WB_KOL_PR_003",
            "name": "Suresh Gupta",
            "email": "suresh.gupta@civiconnect.gov.in",
            "password": "Worker@123",
            "department": "Parks & Rec",
            "position": "Groundskeeper",
            "phone": "+91-9876540103",
            "districtId": "WB_kolkata",
            "stateId": "WB_admin",
            "isVerified": true,
            "currentStatus": "available",
            "activeTasksCount": 0,
            "completedTasksCount": 8,
            "averageCompletionTime": 36.2,
            "lastActivity": "2025-09-23T10:15:00Z",
            "createdAt": "2024-06-10T09:00:00Z"
        },
        {
            "employeeId": "WB_KOL_PS_004",
            "name": "Rohan Bose",
            "email": "rohan.bose@civiconnect.gov.in",
            "password": "Worker@123",
            "department": "Public Safety",
            "position": "Safety Inspector",
            "phone": "+91-9876540104",
            "districtId": "WB_kolkata",
            "stateId": "WB_admin",
            "isVerified": true,
            "currentStatus": "available",
            "activeTasksCount": 0,
            "completedTasksCount": 50,
            "averageCompletionTime": 8.1,
            "lastActivity": "2025-09-23T11:05:00Z",
            "createdAt": "2024-01-05T14:00:00Z"
        },
        {
            "employeeId": "WB_KOL_CE_005",
            "name": "Ananya Mukherjee",
            "email": "ananya.mukherjee@civiconnect.gov.in",
            "password": "Worker@123",
            "department": "Code Enforcement",
            "position": "Enforcement Officer",
            "phone": "+91-9876540105",
            "districtId": "WB_kolkata",
            "stateId": "WB_admin",
            "isVerified": true,
            "currentStatus": "busy",
            "activeTasksCount": 2,
            "completedTasksCount": 25,
            "averageCompletionTime": 21.4,
            "lastActivity": "2025-09-23T09:45:00Z",
            "createdAt": "2024-02-28T12:00:00Z"
        },
        {
            "employeeId": "WB_KOL_OT_006",
            "name": "Vikram Singh",
            "email": "vikram.singh@civiconnect.gov.in",
            "password": "Worker@123",
            "department": "Other",
            "position": "General Worker",
            "phone": "+91-9876540106",
            "districtId": "WB_kolkata",
            "stateId": "WB_admin",
            "isVerified": true,
            "currentStatus": "available",
            "activeTasksCount": 0,
            "completedTasksCount": 11,
            "averageCompletionTime": 40.0,
            "lastActivity": "2025-09-23T11:00:00Z",
            "createdAt": "2024-07-01T10:00:00Z"
        },
        {
            "employeeId": "WB_HWH_PW_007",
            "name": "Sneha Ghosh",
            "email": "sneha.ghosh@civiconnect.gov.in",
            "password": "Worker@123",
            "department": "Public Works",
            "position": "Field Technician",
            "phone": "+91-9876540201",
            "districtId": "WB_howrah",
            "stateId": "WB_admin",
            "isVerified": true,
            "currentStatus": "available",
            "activeTasksCount": 0,
            "completedTasksCount": 20,
            "averageCompletionTime": 22.1,
            "lastActivity": "2025-09-23T10:50:00Z",
            "createdAt": "2024-03-20T11:00:00Z"
        },
        {
            "employeeId": "WB_HWH_UT_008",
            "name": "Debabrata Roy",
            "email": "debabrata.roy@civiconnect.gov.in",
            "password": "Worker@123",
            "department": "Utilities",
            "position": "Utility Specialist",
            "phone": "+91-9876540202",
            "districtId": "WB_howrah",
            "stateId": "WB_admin",
            "isVerified": true,
            "currentStatus": "busy",
            "activeTasksCount": 1,
            "completedTasksCount": 40,
            "averageCompletionTime": 14.5,
            "lastActivity": "2025-09-23T10:40:00Z",
            "createdAt": "2024-05-01T12:00:00Z"
        },
        {
            "employeeId": "WB_HWH_PR_009",
            "name": "Manish Sharma",
            "email": "manish.sharma@civiconnect.gov.in",
            "password": "Worker@123",
            "department": "Parks & Rec",
            "position": "Groundskeeper",
            "phone": "+91-9876540203",
            "districtId": "WB_howrah",
            "stateId": "WB_admin",
            "isVerified": true,
            "currentStatus": "available",
            "activeTasksCount": 0,
            "completedTasksCount": 5,
            "averageCompletionTime": 38.9,
            "lastActivity": "2025-09-23T10:25:00Z",
            "createdAt": "2024-06-15T09:30:00Z"
        },
        {
            "employeeId": "WB_HWH_PS_010",
            "name": "Sonia Verma",
            "email": "sonia.verma@civiconnect.gov.in",
            "password": "Worker@123",
            "department": "Public Safety",
            "position": "Safety Inspector",
            "phone": "+91-9876540204",
            "districtId": "WB_howrah",
            "stateId": "WB_admin",
            "isVerified": true,
            "currentStatus": "available",
            "activeTasksCount": 0,
            "completedTasksCount": 55,
            "averageCompletionTime": 7.5,
            "lastActivity": "2025-09-23T11:05:00Z",
            "createdAt": "2024-01-10T14:30:00Z"
        },
        {
            "employeeId": "WB_HWH_CE_011",
            "name": "Rahul Banerjee",
            "email": "rahul.banerjee@civiconnect.gov.in",
            "password": "Worker@123",
            "department": "Code Enforcement",
            "position": "Enforcement Officer",
            "phone": "+91-9876540205",
            "districtId": "WB_howrah",
            "stateId": "WB_admin",
            "isVerified": true,
            "currentStatus": "busy",
            "activeTasksCount": 2,
            "completedTasksCount": 30,
            "averageCompletionTime": 20.1,
            "lastActivity": "2025-09-23T09:50:00Z",
            "createdAt": "2024-03-05T12:30:00Z"
        },
        {
            "employeeId": "WB_HWH_OT_012",
            "name": "Pawan Kumar",
            "email": "pawan.kumar@civiconnect.gov.in",
            "password": "Worker@123",
            "department": "Other",
            "position": "General Worker",
            "phone": "+91-9876540206",
            "districtId": "WB_howrah",
            "stateId": "WB_admin",
            "isVerified": true,
            "currentStatus": "available",
            "activeTasksCount": 0,
            "completedTasksCount": 13,
            "averageCompletionTime": 39.5,
            "lastActivity": "2025-09-23T11:00:00Z",
            "createdAt": "2024-07-05T10:30:00Z"
        }
    ]
};

// Helper function to get existing Firebase Auth UID by email
async function getExistingFirebaseUID(email: string, password: string): Promise<string | null> {
    try {
        // Try to sign in with the email/password to get the UID
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const uid = userCredential.user.uid;

        // Sign out immediately to not interfere with other operations
        await signOut(auth);

        return uid;
    } catch (error: any) {
        if (error.code === 'auth/user-not-found') {
            // User doesn't exist in Firebase Auth
            return null;
        } else if (error.code === 'auth/wrong-password') {
            console.log(`⚠️  Wrong password for ${email}, user exists but password doesn't match`);
            return null;
        } else {
            console.error(`Error getting UID for ${email}:`, error);
            return null;
        }
    }
}

// Convert string dates to Date objects
function parseWorkerData(workerData: any): WorkerProfile {
    return {
        employeeId: workerData.employeeId,
        name: workerData.name,
        email: workerData.email,
        department: workerData.department,
        position: workerData.position,
        phone: workerData.phone,
        districtId: workerData.districtId,
        stateId: workerData.stateId,
        isVerified: workerData.isVerified,
        currentStatus: workerData.currentStatus as "available" | "busy" | "offline",
        activeTasksCount: workerData.activeTasksCount,
        completedTasksCount: workerData.completedTasksCount,
        averageCompletionTime: workerData.averageCompletionTime,
        lastActivity: new Date(workerData.lastActivity),
        createdAt: new Date(workerData.createdAt)
    };
}

// Function to check if worker already exists
async function workerExists(employeeId: string): Promise<boolean> {
    try {
        const workersQuery = query(
            collection(db, 'workers'),
            where('employeeId', '==', employeeId)
        );
        const querySnapshot = await getDocs(workersQuery);
        return !querySnapshot.empty;
    } catch (error) {
        console.error('Error checking if worker exists:', error);
        return false;
    }
}

// Function to create a single worker
async function createWorker(workerData: any): Promise<{ success: boolean; employeeId: string; error?: string }> {
    try {
        console.log(`Processing worker: ${workerData.name} (${workerData.email})`);

        // Check if worker already exists
        if (await workerExists(workerData.employeeId)) {
            console.log(`  ⚠️  Worker ${workerData.employeeId} (${workerData.name}) already exists, skipping...`);
            return { success: true, employeeId: workerData.employeeId };
        }

        // First, try to get existing Firebase Auth UID
        let existingUid = await getExistingFirebaseUID(workerData.email, workerData.password);

        if (!existingUid) {
            // User doesn't exist in Firebase Auth, create new account
            try {
                const userCredential = await createUserWithEmailAndPassword(auth, workerData.email, workerData.password);
                existingUid = userCredential.user.uid;
                console.log(`  ✅ Created new Firebase Auth user for ${workerData.name}: ${existingUid}`);
            } catch (createError: any) {
                if (createError.code === 'auth/email-already-in-use') {
                    // This shouldn't happen since we checked above, but handle it
                    console.log(`  ⚠️  Email already in use for ${workerData.name}, trying to get UID again`);
                    existingUid = await getExistingFirebaseUID(workerData.email, workerData.password);
                } else {
                    throw createError;
                }
            }
        } else {
            console.log(`  ✅ Found existing Firebase Auth user for ${workerData.name}: ${existingUid}`);
        }

        // Parse worker data and add UID
        const worker = parseWorkerData(workerData);
        if (existingUid) {
            worker.uid = existingUid;
        }

        // Create worker document using employeeId as document ID
        const workerRef = doc(db, 'workers', worker.employeeId);
        await setDoc(workerRef, worker);

        console.log(`  ✓ Created worker: ${worker.employeeId} - ${worker.name} (${worker.department}, UID: ${existingUid})`);
        return { success: true, employeeId: worker.employeeId };

    } catch (error: any) {
        console.error(`  ✗ Failed to create worker ${workerData.employeeId}:`, error.message);
        return {
            success: false,
            employeeId: workerData.employeeId,
            error: error.message
        };
    }
}

// Main seeding function
export async function seedWestBengalWorkers(): Promise<void> {
    console.log('🚀 Starting West Bengal workers seeding...');
    console.log(`📊 Total workers to process: ${workersData.workers.length}`);

    let successCount = 0;
    let errorCount = 0;
    const errors: string[] = [];

    // Process each worker
    for (const workerData of workersData.workers) {
        const result = await createWorker(workerData);
        if (result.success) {
            successCount++;
        } else {
            errorCount++;
            if (result.error) {
                errors.push(`${result.employeeId}: ${result.error}`);
            }
        }
    }

    // Summary
    console.log('\n📈 Seeding Summary:');
    console.log(`✅ Successfully created: ${successCount} workers`);
    console.log(`❌ Failed: ${errorCount} workers`);

    if (errors.length > 0) {
        console.log('\n🔍 Errors encountered:');
        errors.forEach(error => console.log(`  - ${error}`));
    }

    // Distribution by district
    const kolkataWorkers = workersData.workers.filter(w => w.districtId === 'WB_kolkata');
    const howrahWorkers = workersData.workers.filter(w => w.districtId === 'WB_howrah');

    console.log('\n📍 Distribution by District:');
    console.log(`  - Kolkata: ${kolkataWorkers.length} workers`);
    console.log(`  - Howrah: ${howrahWorkers.length} workers`);

    // Distribution by department
    const departments = [...new Set(workersData.workers.map(w => w.department))];
    console.log('\n🏢 Distribution by Department:');
    departments.forEach(dept => {
        const count = workersData.workers.filter(w => w.department === dept).length;
        console.log(`  - ${dept}: ${count} workers`);
    });

    console.log('\n🎉 West Bengal workers seeding completed!');
}

// Run the seeding if this file is executed directly
if (require.main === module) {
    seedWestBengalWorkers()
        .then(() => {
            console.log('✅ Worker seeding process finished.');
            process.exit(0);
        })
        .catch((error) => {
            console.error('💥 Worker seeding failed:', error);
            process.exit(1);
        });
}