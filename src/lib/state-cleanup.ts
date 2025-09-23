'use client';

import { collection, getDocs, doc, deleteDoc, query, where, updateDoc, setDoc } from 'firebase/firestore';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { db, auth } from '@/lib/firebase';

// State admin data
const stateAdminsData = {
    "AN_admin": { "email": "an_admin@civiconnect.gov.in", "password": "password123", "name": "Andaman & Nicobar Islands State Admin", "state": "Andaman and Nicobar Islands", "role": "state_admin" },
    "AP_admin": { "email": "ap_admin@civiconnect.gov.in", "password": "password123", "name": "Andhra Pradesh State Admin", "state": "Andhra Pradesh", "role": "state_admin" },
    "AR_admin": { "email": "ar_admin@civiconnect.gov.in", "password": "password123", "name": "Arunachal Pradesh State Admin", "state": "Arunachal Pradesh", "role": "state_admin" },
    "AS_admin": { "email": "as_admin@civiconnect.gov.in", "password": "password123", "name": "Assam State Admin", "state": "Assam", "role": "state_admin" },
    "BR_admin": { "email": "br_admin@civiconnect.gov.in", "password": "password123", "name": "Bihar State Admin", "state": "Bihar", "role": "state_admin" },
    "CH_admin": { "email": "ch_admin@civiconnect.gov.in", "password": "password123", "name": "Chandigarh State Admin", "state": "Chandigarh", "role": "state_admin" },
    "CG_admin": { "email": "cg_admin@civiconnect.gov.in", "password": "password123", "name": "Chhattisgarh State Admin", "state": "Chhattisgarh", "role": "state_admin" },
    "DNHDD_admin": { "email": "dnhdd_admin@civiconnect.gov.in", "password": "password123", "name": "Dadra & Nagar Haveli & Daman & Diu Admin", "state": "Dadra and Nagar Haveli and Daman and Diu", "role": "state_admin" },
    "DL_admin": { "email": "dl_admin@civiconnect.gov.in", "password": "password123", "name": "Delhi State Admin", "state": "Delhi", "role": "state_admin" },
    "GA_admin": { "email": "ga_admin@civiconnect.gov.in", "password": "password123", "name": "Goa State Admin", "state": "Goa", "role": "state_admin" },
    "GJ_admin": { "email": "gj_admin@civiconnect.gov.in", "password": "password123", "name": "Gujarat State Admin", "state": "Gujarat", "role": "state_admin" },
    "HR_admin": { "email": "hr_admin@civiconnect.gov.in", "password": "password123", "name": "Haryana State Admin", "state": "Haryana", "role": "state_admin" },
    "HP_admin": { "email": "hp_admin@civiconnect.gov.in", "password": "password123", "name": "Himachal Pradesh State Admin", "state": "Himachal Pradesh", "role": "state_admin" },
    "JK_admin": { "email": "jk_admin@civiconnect.gov.in", "password": "password123", "name": "Jammu and Kashmir State Admin", "state": "Jammu and Kashmir", "role": "state_admin" },
    "JH_admin": { "email": "jh_admin@civiconnect.gov.in", "password": "password123", "name": "Jharkhand State Admin", "state": "Jharkhand", "role": "state_admin" },
    "KA_admin": { "email": "ka_admin@civiconnect.gov.in", "password": "password123", "name": "Karnataka State Admin", "state": "Karnataka", "role": "state_admin" },
    "KL_admin": { "email": "kl_admin@civiconnect.gov.in", "password": "password123", "name": "Kerala State Admin", "state": "Kerala", "role": "state_admin" },
    "LA_admin": { "email": "la_admin@civiconnect.gov.in", "password": "password123", "name": "Ladakh State Admin", "state": "Ladakh", "role": "state_admin" },
    "LD_admin": { "email": "ld_admin@civiconnect.gov.in", "password": "password123", "name": "Lakshadweep State Admin", "state": "Lakshadweep", "role": "state_admin" },
    "MP_admin": { "email": "mp_admin@civiconnect.gov.in", "password": "password123", "name": "Madhya Pradesh State Admin", "state": "Madhya Pradesh", "role": "state_admin" },
    "MH_admin": { "email": "mh_admin@civiconnect.gov.in", "password": "password123", "name": "Maharashtra State Admin", "state": "Maharashtra", "role": "state_admin" },
    "MN_admin": { "email": "mn_admin@civiconnect.gov.in", "password": "password123", "name": "Manipur State Admin", "state": "Manipur", "role": "state_admin" },
    "ML_admin": { "email": "ml_admin@civiconnect.gov.in", "password": "password123", "name": "Meghalaya State Admin", "state": "Meghalaya", "role": "state_admin" },
    "MZ_admin": { "email": "mz_admin@civiconnect.gov.in", "password": "password123", "name": "Mizoram State Admin", "state": "Mizoram", "role": "state_admin" },
    "NL_admin": { "email": "nl_admin@civiconnect.gov.in", "password": "password123", "name": "Nagaland State Admin", "state": "Nagaland", "role": "state_admin" },
    "OR_admin": { "email": "or_admin@civiconnect.gov.in", "password": "password123", "name": "Odisha State Admin", "state": "Odisha", "role": "state_admin" },
    "PY_admin": { "email": "py_admin@civiconnect.gov.in", "password": "password123", "name": "Puducherry State Admin", "state": "Puducherry", "role": "state_admin" },
    "PB_admin": { "email": "pb_admin@civiconnect.gov.in", "password": "password123", "name": "Punjab State Admin", "state": "Punjab", "role": "state_admin" },
    "RJ_admin": { "email": "rj_admin@civiconnect.gov.in", "password": "password123", "name": "Rajasthan State Admin", "state": "Rajasthan", "role": "state_admin" },
    "SK_admin": { "email": "sk_admin@civiconnect.gov.in", "password": "password123", "name": "Sikkim State Admin", "state": "Sikkim", "role": "state_admin" },
    "TN_admin": { "email": "tn_admin@civiconnect.gov.in", "password": "password123", "name": "Tamil Nadu State Admin", "state": "Tamil Nadu", "role": "state_admin" },
    "TS_admin": { "email": "ts_admin@civiconnect.gov.in", "password": "password123", "name": "Telangana State Admin", "state": "Telangana", "role": "state_admin" },
    "TR_admin": { "email": "tr_admin@civiconnect.gov.in", "password": "password123", "name": "Tripura State Admin", "state": "Tripura", "role": "state_admin" },
    "UP_admin": { "email": "up_admin@civiconnect.gov.in", "password": "password123", "name": "Uttar Pradesh State Admin", "state": "Uttar Pradesh", "role": "state_admin" },
    "UK_admin": { "email": "uk_admin@civiconnect.gov.in", "password": "password123", "name": "Uttarakhand State Admin", "state": "Uttarakhand", "role": "state_admin" },
    "WB_admin": { "email": "wb_admin@civiconnect.gov.in", "password": "password123", "name": "West Bengal State Admin", "state": "West Bengal", "role": "state_admin" }
} as const;

// West Bengal districts for populating the districts array
const westBengalDistricts = [
    "WB_alipurduar",
    "WB_bankura",
    "WB_paschim_bardhaman",
    "WB_purba_bardhaman",
    "WB_birbhum",
    "WB_cooch_behar",
    "WB_dakshin_dinajpur",
    "WB_darjeeling",
    "WB_hooghly",
    "WB_howrah",
    "WB_jalpaiguri",
    "WB_jhargram",
    "WB_kalimpong",
    "WB_kolkata",
    "WB_malda",
    "WB_murshidabad",
    "WB_nadia",
    "WB_north_24_parganas",
    "WB_paschim_medinipur",
    "WB_purba_medinipur",
    "WB_purulia",
    "WB_south_24_parganas",
    "WB_uttar_dinajpur"
] as const;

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

// Helper function to get districts for a state
function getDistrictsForState(adminKey: string): string[] {
    switch (adminKey) {
        case 'WB_admin':
            return [...westBengalDistricts];
        // Add other states here in the future
        // case 'TN_admin':
        //     return [...tamilNaduDistricts];
        default:
            return [];
    }
}

async function cleanupOldStates() {
    console.log('🧹 Cleaning up old states...');
    try {
        const statesSnapshot = await getDocs(collection(db, 'states'));

        for (const doc of statesSnapshot.docs) {
            await deleteDoc(doc.ref);
            console.log(`🗑️  Deleted old state: ${doc.id}`);
        }

        console.log('✅ Successfully cleaned up old states');
    } catch (error) {
        console.error('❌ Error cleaning up old states:', error);
        throw error;
    }
}

async function cleanupOldStateAdminUsers() {
    console.log('🧹 Cleaning up old state admin users...');
    try {
        // Get all state admin emails for cleanup
        const stateAdminEmails = Object.values(stateAdminsData).map(admin => admin.email);

        // Find and delete ALL user documents with these emails (both role-based and email-based)
        const usersSnapshot = await getDocs(collection(db, 'users'));

        for (const doc of usersSnapshot.docs) {
            const userData = doc.data();

            // Delete if it's a state admin role OR has a state admin email
            if (userData.role === 'state_admin' || stateAdminEmails.includes(userData.email)) {
                await deleteDoc(doc.ref);
                console.log(`🗑️  Deleted old state admin user: ${doc.id} (${userData.email || 'no email'})`);
            }
        }

        console.log('✅ Successfully cleaned up old state admin users');
    } catch (error) {
        console.error('❌ Error cleaning up old state admin users:', error);
        throw error;
    }
}

async function updateUserStateIds() {
    console.log('🔄 Updating user state references...');
    try {
        const usersSnapshot = await getDocs(collection(db, 'users'));

        for (const userDoc of usersSnapshot.docs) {
            const userData = userDoc.data();

            if (userData.role === 'state_admin' && userData.state) {
                // Find the matching state admin key
                const stateAdminEntry = Object.entries(stateAdminsData).find(
                    ([key, data]) => data.state === userData.state
                );

                if (stateAdminEntry) {
                    const [newStateId] = stateAdminEntry;
                    await updateDoc(userDoc.ref, {
                        stateId: newStateId
                    });
                    console.log(`🔄 Updated user ${userDoc.id} stateId to: ${newStateId}`);
                }
            }
        }

        console.log('✅ Successfully updated user state references');
    } catch (error) {
        console.error('❌ Error updating user state references:', error);
        throw error;
    }
}

export async function cleanupAndReseedStates(): Promise<{ success: boolean; message: string }> {
    try {
        console.log('🚀 Starting state cleanup and reseed process...');
        console.log('');

        // Step 1: Clean up old states
        await cleanupOldStates();
        console.log('');

        // Step 2: Clean up old state admin users
        await cleanupOldStateAdminUsers();
        console.log('');

        // Step 3: Create new state admins with clean IDs
        console.log('🌱 Creating new state admins with clean IDs...');

        for (const [adminKey, adminData] of Object.entries(stateAdminsData)) {
            try {
                console.log(`Processing ${adminKey}: ${adminData.name} (${adminData.email})`);

                // First, try to get existing Firebase Auth UID
                let existingUid = await getExistingFirebaseUID(adminData.email, adminData.password);

                if (!existingUid) {
                    // User doesn't exist in Firebase Auth, create new account
                    try {
                        const userCredential = await createUserWithEmailAndPassword(auth, adminData.email, adminData.password);
                        existingUid = userCredential.user.uid;
                        console.log(`✅ Created new Firebase Auth user for ${adminKey}: ${existingUid}`);
                    } catch (createError: any) {
                        if (createError.code === 'auth/email-already-in-use') {
                            // This shouldn't happen since we checked above, but handle it
                            console.log(`⚠️  Email already in use for ${adminKey}, trying to get UID again`);
                            existingUid = await getExistingFirebaseUID(adminData.email, adminData.password);
                        } else {
                            throw createError;
                        }
                    }
                } else {
                    console.log(`✅ Found existing Firebase Auth user for ${adminKey}: ${existingUid}`);
                }

                // Create clean user ID
                const cleanUserId = `${adminKey}_user`;

                // Create user document with clean ID and Firebase Auth UID
                const userDocData: any = {
                    id: cleanUserId,
                    name: adminData.name,
                    email: adminData.email,
                    role: adminData.role,
                    state: adminData.state,
                    stateId: adminKey,
                    avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(adminData.name)}`,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                    isActive: true
                };

                // Always add uid if we have it
                if (existingUid) {
                    userDocData.uid = existingUid;
                }

                await setDoc(doc(db, 'users', cleanUserId), userDocData);

                // Create state admin document with adminKey as the document ID
                const stateDocData: any = {
                    id: adminKey,
                    name: adminData.name,
                    state: adminData.state,
                    email: adminData.email,
                    role: adminData.role,
                    userId: cleanUserId,
                    districts: getDistrictsForState(adminKey), // Add districts for states that have them
                    createdAt: new Date(),
                    updatedAt: new Date(),
                    isActive: true
                };

                // Always add uid if we have it
                if (existingUid) {
                    stateDocData.uid = existingUid;
                }

                await setDoc(doc(db, 'states', adminKey), stateDocData);

                console.log(`✅ Created state admin: ${adminKey} - ${adminData.name} (User: ${cleanUserId}, UID: ${existingUid})`);
            } catch (error: any) {
                console.error(`❌ Error creating state admin for ${adminKey}:`, error);
                throw error;
            }
        }

        console.log('');

        // Step 4: Update user state references (for any remaining users like district officers)
        await updateUserStateIds();
        console.log('');

        console.log('🎉 State cleanup and reseed completed successfully!');
        console.log('');
        console.log('📊 Summary:');
        console.log(`   • Cleaned up old state documents`);
        console.log(`   • Cleaned up old state admin user documents`);
        console.log(`   • Created ${Object.keys(stateAdminsData).length} new state admins with clean IDs`);
        console.log(`   • Created ${Object.keys(stateAdminsData).length} new state admin users with clean IDs`);
        console.log(`   • Added ${westBengalDistricts.length} districts to West Bengal state`);
        console.log(`   • Updated remaining user state references`);
        console.log('');
        console.log('✨ All state IDs and state admin user IDs are now clean and consistent!');

        return {
            success: true,
            message: `Successfully cleaned up and reseeded ${Object.keys(stateAdminsData).length} state admins and users with clean IDs`
        };

    } catch (error) {
        console.error('💥 Fatal error during cleanup and reseed:', error);
        return {
            success: false,
            message: `Failed to cleanup and reseed states: ${error instanceof Error ? error.message : 'Unknown error'}`
        };
    }
}