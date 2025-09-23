'use client';

import { collection, getDocs, doc, deleteDoc, query, where, updateDoc, setDoc } from 'firebase/firestore';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { db, auth } from '@/lib/firebase';

// District officer data (same as in seed-district-officers-wb.ts)
const districtOfficersData = {
    "alipurduar_officer": {
        "email": "alipurduar_officer@civiconnect.gov.in",
        "password": "Alipurduar@2025",
        "name": "Alipurduar District Officer",
        "phone": "+91-9876543201",
        "state": "West Bengal",
        "district": "Alipurduar",
        "stateCode": "WB"
    },
    "bankura_officer": {
        "email": "bankura_officer@civiconnect.gov.in",
        "password": "Bankura@2025",
        "name": "Bankura District Officer",
        "phone": "+91-9876543202",
        "state": "West Bengal",
        "district": "Bankura",
        "stateCode": "WB"
    },
    "paschim_bardhaman_officer": {
        "email": "paschim_bardhaman_officer@civiconnect.gov.in",
        "password": "PaschimBardhaman@2025",
        "name": "Paschim Bardhaman District Officer",
        "phone": "+91-9876543203",
        "state": "West Bengal",
        "district": "Paschim Bardhaman",
        "stateCode": "WB"
    },
    "purba_bardhaman_officer": {
        "email": "purba_bardhaman_officer@civiconnect.gov.in",
        "password": "PurbaBardhaman@2025",
        "name": "Purba Bardhaman District Officer",
        "phone": "+91-9876543204",
        "state": "West Bengal",
        "district": "Purba Bardhaman",
        "stateCode": "WB"
    },
    "birbhum_officer": {
        "email": "birbhum_officer@civiconnect.gov.in",
        "password": "Birbhum@2025",
        "name": "Birbhum District Officer",
        "phone": "+91-9876543205",
        "state": "West Bengal",
        "district": "Birbhum",
        "stateCode": "WB"
    },
    "cooch_behar_officer": {
        "email": "cooch_behar_officer@civiconnect.gov.in",
        "password": "CoochBehar@2025",
        "name": "Cooch Behar District Officer",
        "phone": "+91-9876543206",
        "state": "West Bengal",
        "district": "Cooch Behar",
        "stateCode": "WB"
    },
    "dakshin_dinajpur_officer": {
        "email": "dakshin_dinajpur_officer@civiconnect.gov.in",
        "password": "DakshinDinajpur@2025",
        "name": "Dakshin Dinajpur District Officer",
        "phone": "+91-9876543207",
        "state": "West Bengal",
        "district": "Dakshin Dinajpur",
        "stateCode": "WB"
    },
    "darjeeling_officer": {
        "email": "darjeeling_officer@civiconnect.gov.in",
        "password": "Darjeeling@2025",
        "name": "Darjeeling District Officer",
        "phone": "+91-9876543208",
        "state": "West Bengal",
        "district": "Darjeeling",
        "stateCode": "WB"
    },
    "hooghly_officer": {
        "email": "hooghly_officer@civiconnect.gov.in",
        "password": "Hooghly@2025",
        "name": "Hooghly District Officer",
        "phone": "+91-9876543209",
        "state": "West Bengal",
        "district": "Hooghly",
        "stateCode": "WB"
    },
    "howrah_officer": {
        "email": "howrah_officer@civiconnect.gov.in",
        "password": "Howrah@2025",
        "name": "Howrah District Officer",
        "phone": "+91-9876543210",
        "state": "West Bengal",
        "district": "Howrah",
        "stateCode": "WB"
    },
    "jalpaiguri_officer": {
        "email": "jalpaiguri_officer@civiconnect.gov.in",
        "password": "Jalpaiguri@2025",
        "name": "Jalpaiguri District Officer",
        "phone": "+91-9876543211",
        "state": "West Bengal",
        "district": "Jalpaiguri",
        "stateCode": "WB"
    },
    "jhargram_officer": {
        "email": "jhargram_officer@civiconnect.gov.in",
        "password": "Jhargram@2025",
        "name": "Jhargram District Officer",
        "phone": "+91-9876543212",
        "state": "West Bengal",
        "district": "Jhargram",
        "stateCode": "WB"
    },
    "kalimpong_officer": {
        "email": "kalimpong_officer@civiconnect.gov.in",
        "password": "Kalimpong@2025",
        "name": "Kalimpong District Officer",
        "phone": "+91-9876543213",
        "state": "West Bengal",
        "district": "Kalimpong",
        "stateCode": "WB"
    },
    "kolkata_officer": {
        "email": "kolkata_officer@civiconnect.gov.in",
        "password": "Kolkata@2025",
        "name": "Kolkata District Officer",
        "phone": "+91-9876543214",
        "state": "West Bengal",
        "district": "Kolkata",
        "stateCode": "WB"
    },
    "malda_officer": {
        "email": "malda_officer@civiconnect.gov.in",
        "password": "Malda@2025",
        "name": "Malda District Officer",
        "phone": "+91-9876543215",
        "state": "West Bengal",
        "district": "Malda",
        "stateCode": "WB"
    },
    "murshidabad_officer": {
        "email": "murshidabad_officer@civiconnect.gov.in",
        "password": "Murshidabad@2025",
        "name": "Murshidabad District Officer",
        "phone": "+91-9876543216",
        "state": "West Bengal",
        "district": "Murshidabad",
        "stateCode": "WB"
    },
    "nadia_officer": {
        "email": "nadia_officer@civiconnect.gov.in",
        "password": "Nadia@2025",
        "name": "Nadia District Officer",
        "phone": "+91-9876543217",
        "state": "West Bengal",
        "district": "Nadia",
        "stateCode": "WB"
    },
    "north_24_parganas_officer": {
        "email": "north_24_parganas_officer@civiconnect.gov.in",
        "password": "North24Parganas@2025",
        "name": "North 24 Parganas District Officer",
        "phone": "+91-9876543218",
        "state": "West Bengal",
        "district": "North 24 Parganas",
        "stateCode": "WB"
    },
    "paschim_medinipur_officer": {
        "email": "paschim_medinipur_officer@civiconnect.gov.in",
        "password": "PaschimMedinipur@2025",
        "name": "Paschim Medinipur District Officer",
        "phone": "+91-9876543219",
        "state": "West Bengal",
        "district": "Paschim Medinipur",
        "stateCode": "WB"
    },
    "purba_medinipur_officer": {
        "email": "purba_medinipur_officer@civiconnect.gov.in",
        "password": "PurbaMedinipur@2025",
        "name": "Purba Medinipur District Officer",
        "phone": "+91-9876543220",
        "state": "West Bengal",
        "district": "Purba Medinipur",
        "stateCode": "WB"
    },
    "purulia_officer": {
        "email": "purulia_officer@civiconnect.gov.in",
        "password": "Purulia@2025",
        "name": "Purulia District Officer",
        "phone": "+91-9876543221",
        "state": "West Bengal",
        "district": "Purulia",
        "stateCode": "WB"
    },
    "south_24_parganas_officer": {
        "email": "south_24_parganas_officer@civiconnect.gov.in",
        "password": "South24Parganas@2025",
        "name": "South 24 Parganas District Officer",
        "phone": "+91-9876543222",
        "state": "West Bengal",
        "district": "South 24 Parganas",
        "stateCode": "WB"
    },
    "uttar_dinajpur_officer": {
        "email": "uttar_dinajpur_officer@civiconnect.gov.in",
        "password": "UttarDinajpur@2025",
        "name": "Uttar Dinajpur District Officer",
        "phone": "+91-9876543223",
        "state": "West Bengal",
        "district": "Uttar Dinajpur",
        "stateCode": "WB"
    }
} as const;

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

// Helper function to generate clean district ID from district name
function generateDistrictId(districtName: string, stateCode: string): string {
    return `${stateCode}_${districtName.toLowerCase().replace(/[^a-z0-9]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '')}`;
}

// Helper function to find state by name
async function findStateByName(stateName: string): Promise<{ id: string } | null> {
    try {
        const statesQuery = query(collection(db, 'states'), where('state', '==', stateName));
        const snapshot = await getDocs(statesQuery);
        if (!snapshot.empty) {
            const stateDoc = snapshot.docs[0];
            return { id: stateDoc.id };
        }
        return null;
    } catch (error) {
        console.error(`Error finding state ${stateName}:`, error);
        return null;
    }
}

async function cleanupOldDistricts() {
    console.log('🧹 Cleaning up old districts...');
    try {
        const districtsSnapshot = await getDocs(collection(db, 'districts'));

        for (const doc of districtsSnapshot.docs) {
            await deleteDoc(doc.ref);
            console.log(`🗑️  Deleted old district: ${doc.id}`);
        }

        console.log('✅ Successfully cleaned up old districts');
    } catch (error) {
        console.error('❌ Error cleaning up old districts:', error);
        throw error;
    }
}

async function cleanupOldDistrictOfficerUsers() {
    console.log('🧹 Cleaning up old district officer users...');
    try {
        // Get all district officer emails for cleanup
        const districtOfficerEmails = Object.values(districtOfficersData).map(officer => officer.email);

        // Find and delete ALL user documents with these emails (both role-based and email-based)
        const usersSnapshot = await getDocs(collection(db, 'users'));

        for (const doc of usersSnapshot.docs) {
            const userData = doc.data();

            // Delete if it's a district officer role OR has a district officer email
            if (userData.role === 'district_officer' || districtOfficerEmails.includes(userData.email)) {
                await deleteDoc(doc.ref);
                console.log(`🗑️  Deleted old district officer user: ${doc.id} (${userData.email || 'no email'})`);
            }
        }

        console.log('✅ Successfully cleaned up old district officer users');
    } catch (error) {
        console.error('❌ Error cleaning up old district officer users:', error);
        throw error;
    }
}

async function updateUserDistrictIds() {
    console.log('🔄 Updating user district references...');
    try {
        const usersSnapshot = await getDocs(collection(db, 'users'));

        for (const userDoc of usersSnapshot.docs) {
            const userData = userDoc.data();

            if (userData.role === 'district_officer' && userData.email) {
                // Find the matching district officer entry
                const districtOfficerEntry = Object.entries(districtOfficersData).find(
                    ([key, data]) => data.email === userData.email
                );

                if (districtOfficerEntry) {
                    const [officerKey, officerData] = districtOfficerEntry;
                    const newDistrictId = generateDistrictId(officerData.district, officerData.stateCode);

                    await updateDoc(userDoc.ref, {
                        districtId: newDistrictId
                    });
                    console.log(`🔄 Updated user ${userDoc.id} districtId to: ${newDistrictId}`);
                }
            }
        }

        console.log('✅ Successfully updated user district references');
    } catch (error) {
        console.error('❌ Error updating user district references:', error);
        throw error;
    }
}

async function updateWorkerDistrictIds() {
    console.log('🔄 Updating worker district references...');
    try {
        const workersSnapshot = await getDocs(collection(db, 'workers'));

        for (const workerDoc of workersSnapshot.docs) {
            const workerData = workerDoc.data();

            if (workerData.district && workerData.state === 'West Bengal') {
                // Find the matching district
                const districtOfficerEntry = Object.entries(districtOfficersData).find(
                    ([key, data]) => data.district === workerData.district
                );

                if (districtOfficerEntry) {
                    const [officerKey, officerData] = districtOfficerEntry;
                    const newDistrictId = generateDistrictId(officerData.district, officerData.stateCode);

                    await updateDoc(workerDoc.ref, {
                        districtId: newDistrictId
                    });
                    console.log(`🔄 Updated worker ${workerDoc.id} districtId to: ${newDistrictId}`);
                }
            }
        }

        console.log('✅ Successfully updated worker district references');
    } catch (error) {
        console.error('❌ Error updating worker district references:', error);
        throw error;
    }
}

async function updateStateDistrictArrays() {
    console.log('🔄 Updating state district arrays...');
    try {
        // Get West Bengal state
        const stateInfo = await findStateByName('West Bengal');
        if (!stateInfo) {
            throw new Error('West Bengal state not found');
        }

        // Generate all new district IDs
        const newDistrictIds = Object.values(districtOfficersData).map(data =>
            generateDistrictId(data.district, data.stateCode)
        );

        // Update state's districts array
        await updateDoc(doc(db, 'states', stateInfo.id), {
            districts: newDistrictIds,
            updatedAt: new Date(),
        });

        console.log(`🔄 Updated state ${stateInfo.id} districts array with ${newDistrictIds.length} districts`);
        console.log('✅ Successfully updated state district arrays');
    } catch (error) {
        console.error('❌ Error updating state district arrays:', error);
        throw error;
    }
}

export async function cleanupAndReseedDistricts(): Promise<{ success: boolean; message: string }> {
    try {
        console.log('🚀 Starting district cleanup and reseed process...');
        console.log('');

        // Step 1: Clean up old districts
        await cleanupOldDistricts();
        console.log('');

        // Step 2: Clean up old district officer users
        await cleanupOldDistrictOfficerUsers();
        console.log('');

        // Step 3: Find West Bengal state
        const stateInfo = await findStateByName('West Bengal');
        if (!stateInfo) {
            throw new Error('West Bengal state not found. Please ensure states are properly seeded first.');
        }

        // Step 4: Create new districts with clean IDs
        console.log('🌱 Creating new districts with clean IDs...');

        for (const [officerKey, officerData] of Object.entries(districtOfficersData)) {
            try {
                console.log(`Processing ${officerKey}: ${officerData.name} (${officerData.email})`);

                const districtId = generateDistrictId(officerData.district, officerData.stateCode);
                const cleanUserId = `${districtId}_officer`; // Clean user ID based on district

                // First, try to get existing Firebase Auth UID
                let existingUid = await getExistingFirebaseUID(officerData.email, officerData.password);

                if (!existingUid) {
                    // User doesn't exist in Firebase Auth, create new account
                    try {
                        const userCredential = await createUserWithEmailAndPassword(auth, officerData.email, officerData.password);
                        existingUid = userCredential.user.uid;
                        console.log(`✅ Created new Firebase Auth user for ${officerKey}: ${existingUid}`);
                    } catch (createError: any) {
                        if (createError.code === 'auth/email-already-in-use') {
                            // This shouldn't happen since we checked above, but handle it
                            console.log(`⚠️  Email already in use for ${officerKey}, trying to get UID again`);
                            existingUid = await getExistingFirebaseUID(officerData.email, officerData.password);
                        } else {
                            throw createError;
                        }
                    }
                } else {
                    console.log(`✅ Found existing Firebase Auth user for ${officerKey}: ${existingUid}`);
                }

                // Create user document with clean ID and Firebase Auth UID
                const userDocData: any = {
                    id: cleanUserId,
                    name: officerData.name,
                    email: officerData.email,
                    phone: officerData.phone,
                    role: 'district_officer',
                    stateId: stateInfo.id,
                    districtId: districtId,
                    avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(officerData.name)}`,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                };

                // Always add uid if we have it
                if (existingUid) {
                    userDocData.uid = existingUid;
                }

                await setDoc(doc(db, 'users', cleanUserId), userDocData);

                // Create district document with clean ID
                await setDoc(doc(db, 'districts', districtId), {
                    id: districtId,
                    name: officerData.district,
                    stateId: stateInfo.id,
                    officerId: cleanUserId, // Reference to clean user ID
                    workers: [],
                    totalIssues: 0,
                    completionRate: 0,
                    lastActivity: new Date(),
                    createdAt: new Date(),
                    updatedAt: new Date(),
                });

                console.log(`✅ Created district: ${districtId} - ${officerData.district} (Officer: ${cleanUserId}, UID: ${existingUid})`);
            } catch (error: any) {
                console.error(`❌ Error creating district for ${officerKey}:`, error);
                throw error;
            }
        }

        console.log('');

        // Step 4: Update user district references
        await updateUserDistrictIds();
        console.log('');

        // Step 5: Update worker district references
        await updateWorkerDistrictIds();
        console.log('');

        // Step 6: Update state district arrays
        await updateStateDistrictArrays();
        console.log('');

        console.log('🎉 District cleanup and reseed completed successfully!');
        console.log('');
        console.log('📊 Summary:');
        console.log(`   • Cleaned up old district documents`);
        console.log(`   • Cleaned up old district officer user documents`);
        console.log(`   • Created ${Object.keys(districtOfficersData).length} new districts with clean IDs`);
        console.log(`   • Created ${Object.keys(districtOfficersData).length} new district officer users with clean IDs`);
        console.log(`   • Updated remaining user district references`);
        console.log(`   • Updated worker district references`);
        console.log(`   • Updated state district arrays`);
        console.log('');
        console.log('✨ All district IDs and district officer user IDs are now clean and consistent!');

        return {
            success: true,
            message: `Successfully cleaned up and reseeded ${Object.keys(districtOfficersData).length} districts and district officers with clean IDs`
        };

    } catch (error) {
        console.error('💥 Fatal error during district cleanup and reseed:', error);
        return {
            success: false,
            message: `Failed to cleanup and reseed districts: ${error instanceof Error ? error.message : 'Unknown error'}`
        };
    }
}