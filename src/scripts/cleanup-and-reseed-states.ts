import { collection, getDocs, doc, deleteDoc, query, where, updateDoc, setDoc } from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { db, auth } from '@/lib/firebase';

// State admin data (same as in seed-state-admins.ts)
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

// Function to clean up old auto-generated state documents
async function cleanupOldStates(): Promise<void> {
    console.log('🧹 Cleaning up old auto-generated state documents...');

    try {
        // Get all existing states
        const statesSnapshot = await getDocs(collection(db, 'states'));
        const statesToDelete: string[] = [];

        statesSnapshot.forEach((doc) => {
            const stateId = doc.id;
            // If state ID is a random string (not clean format like "WB_admin")
            if (stateId.length > 10 && !stateId.includes('_admin')) {
                statesToDelete.push(stateId);
                console.log(`  📌 Marked for deletion: ${stateId} (${doc.data().name})`);
            }
        });

        if (statesToDelete.length === 0) {
            console.log('  ✅ No old states found to clean up');
            return;
        }

        console.log(`  🗑️  Deleting ${statesToDelete.length} old state documents...`);

        // Delete old state documents
        for (const stateId of statesToDelete) {
            await deleteDoc(doc(db, 'states', stateId));
            console.log(`  ✅ Deleted state: ${stateId}`);
        }

        console.log(`✅ Successfully cleaned up ${statesToDelete.length} old states`);

    } catch (error) {
        console.error('❌ Error during cleanup:', error);
        throw error;
    }
}

// Function to update users with correct state IDs
async function updateUserStateIds(): Promise<void> {
    console.log('🔄 Updating user documents with correct state IDs...');

    try {
        // Get all state admin users
        const usersSnapshot = await getDocs(
            query(collection(db, 'users'), where('role', '==', 'state_admin'))
        );

        const stateAdminEmailToKey: Record<string, string> = {
            'wb_admin@civiconnect.gov.in': 'WB_admin',
            'tn_admin@civiconnect.gov.in': 'TN_admin',
            'mh_admin@civiconnect.gov.in': 'MH_admin',
            'ka_admin@civiconnect.gov.in': 'KA_admin',
            'ap_admin@civiconnect.gov.in': 'AP_admin',
            'ts_admin@civiconnect.gov.in': 'TS_admin',
            'up_admin@civiconnect.gov.in': 'UP_admin',
            'br_admin@civiconnect.gov.in': 'BR_admin',
            'or_admin@civiconnect.gov.in': 'OR_admin',
            'mp_admin@civiconnect.gov.in': 'MP_admin',
            'rj_admin@civiconnect.gov.in': 'RJ_admin',
            'gj_admin@civiconnect.gov.in': 'GJ_admin',
            'pb_admin@civiconnect.gov.in': 'PB_admin',
            'hr_admin@civiconnect.gov.in': 'HR_admin',
            'jh_admin@civiconnect.gov.in': 'JH_admin',
            'as_admin@civiconnect.gov.in': 'AS_admin',
            'hp_admin@civiconnect.gov.in': 'HP_admin',
            'uk_admin@civiconnect.gov.in': 'UK_admin',
            'jk_admin@civiconnect.gov.in': 'JK_admin',
            'ch_admin@civiconnect.gov.in': 'CH_admin',
            'ga_admin@civiconnect.gov.in': 'GA_admin',
            'mn_admin@civiconnect.gov.in': 'MN_admin',
            'tr_admin@civiconnect.gov.in': 'TR_admin',
            'ml_admin@civiconnect.gov.in': 'ML_admin',
            'mz_admin@civiconnect.gov.in': 'MZ_admin',
            'nl_admin@civiconnect.gov.in': 'NL_admin',
            'sk_admin@civiconnect.gov.in': 'SK_admin',
            'ar_admin@civiconnect.gov.in': 'AR_admin',
            'an_admin@civiconnect.gov.in': 'AN_admin',
            'cg_admin@civiconnect.gov.in': 'CG_admin',
            'dl_admin@civiconnect.gov.in': 'DL_admin',
            'dnhdd_admin@civiconnect.gov.in': 'DNHDD_admin',
            'kl_admin@civiconnect.gov.in': 'KL_admin',
            'la_admin@civiconnect.gov.in': 'LA_admin',
            'ld_admin@civiconnect.gov.in': 'LD_admin',
            'py_admin@civiconnect.gov.in': 'PY_admin'
        };

        let updatedCount = 0;

        for (const userDoc of usersSnapshot.docs) {
            const userData = userDoc.data();
            const email = userData.email.toLowerCase();
            const correctStateId = stateAdminEmailToKey[email];

            if (correctStateId && userData.stateId !== correctStateId) {
                await updateDoc(doc(db, 'users', userDoc.id), {
                    stateId: correctStateId,
                    updatedAt: new Date()
                });
                console.log(`  ✅ Updated user ${email}: ${userData.stateId} → ${correctStateId}`);
                updatedCount++;
            }
        }

        console.log(`✅ Updated ${updatedCount} user state IDs`);

    } catch (error) {
        console.error('❌ Error updating user state IDs:', error);
        throw error;
    }
}

// Main cleanup and reseed function
export async function cleanupAndReseedStates(): Promise<void> {
    console.log('🚀 Starting State Admin Cleanup and Reseed Process...');
    console.log('=====================================================\n');

    try {
        // Step 1: Clean up old auto-generated states
        await cleanupOldStates();
        console.log('');

        // Step 2: Reseed with clean state IDs
        console.log('🌱 Reseeding states with clean IDs...');

        // Create new state admins with clean IDs
        try {
            for (const [adminKey, adminData] of Object.entries(stateAdminsData)) {
                try {
                    // Create user account
                    const userCredential = await createUserWithEmailAndPassword(auth, adminData.email, adminData.password);

                    // Create state admin document with adminKey as the document ID
                    await setDoc(doc(db, 'states', adminKey), {
                        id: adminKey,
                        name: adminData.name,
                        state: adminData.state,
                        email: adminData.email,
                        role: adminData.role,
                        uid: userCredential.user.uid,
                        createdAt: new Date(),
                        isActive: true
                    });

                    console.log(`✅ Created state admin: ${adminKey} - ${adminData.name}`);
                } catch (error: any) {
                    if (error.code === 'auth/email-already-in-use') {
                        console.log(`⚠️  Email already exists for ${adminKey}, skipping user creation but creating document`);

                        // Still create the document with clean ID
                        await setDoc(doc(db, 'states', adminKey), {
                            id: adminKey,
                            name: adminData.name,
                            state: adminData.state,
                            email: adminData.email,
                            role: adminData.role,
                            createdAt: new Date(),
                            isActive: true
                        });
                    } else {
                        console.error(`❌ Error creating ${adminKey}:`, error);
                    }
                }
            }
        } catch (error) {
            console.error('❌ Error creating new state admins:', error);
            throw error;
        }
        console.log('');

        // Step 3: Update user state references
        await updateUserStateIds();
        console.log('');

        console.log('🎉 Cleanup and reseed process completed successfully!');
        console.log('✅ All states now have clean IDs like "WB_admin", "TN_admin", etc.');

    } catch (error) {
        console.error('💥 Cleanup and reseed process failed:', error);
        throw error;
    }
}

// Run the cleanup and reseed if this file is executed directly
if (require.main === module) {
    cleanupAndReseedStates()
        .then(() => {
            console.log('✅ Process completed successfully!');
            process.exit(0);
        })
        .catch((error) => {
            console.error('💥 Process failed:', error);
            process.exit(1);
        });
}