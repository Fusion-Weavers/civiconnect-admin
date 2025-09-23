import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, collection, writeBatch, getDocs, query, where } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';

// State admin data structure
interface StateAdminData {
    uid: string;
    email: string;
    password: string;
    name: string;
    state: string;
    role: 'state_admin';
}

// Complete state admin data
const stateAdminsData: Record<string, StateAdminData> = {
    "AN_admin": {
        "uid": "001",
        "email": "an_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Andaman & Nicobar Islands State Admin",
        "state": "Andaman and Nicobar Islands",
        "role": "state_admin"
    },
    "AP_admin": {
        "uid": "002",
        "email": "ap_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Andhra Pradesh State Admin",
        "state": "Andhra Pradesh",
        "role": "state_admin"
    },
    "AR_admin": {
        "uid": "003",
        "email": "ar_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Arunachal Pradesh State Admin",
        "state": "Arunachal Pradesh",
        "role": "state_admin"
    },
    "AS_admin": {
        "uid": "004",
        "email": "as_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Assam State Admin",
        "state": "Assam",
        "role": "state_admin"
    },
    "BR_admin": {
        "uid": "005",
        "email": "br_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Bihar State Admin",
        "state": "Bihar",
        "role": "state_admin"
    },
    "CH_admin": {
        "uid": "006",
        "email": "ch_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Chandigarh State Admin",
        "state": "Chandigarh",
        "role": "state_admin"
    },
    "CG_admin": {
        "uid": "007",
        "email": "cg_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Chhattisgarh State Admin",
        "state": "Chhattisgarh",
        "role": "state_admin"
    },
    "DNHDD_admin": {
        "uid": "008",
        "email": "dnhdd_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Dadra & Nagar Haveli & Daman & Diu Admin",
        "state": "Dadra and Nagar Haveli and Daman and Diu",
        "role": "state_admin"
    },
    "DL_admin": {
        "uid": "009",
        "email": "dl_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Delhi State Admin",
        "state": "Delhi",
        "role": "state_admin"
    },
    "GA_admin": {
        "uid": "010",
        "email": "ga_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Goa State Admin",
        "state": "Goa",
        "role": "state_admin"
    },
    "GJ_admin": {
        "uid": "011",
        "email": "gj_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Gujarat State Admin",
        "state": "Gujarat",
        "role": "state_admin"
    },
    "HR_admin": {
        "uid": "012",
        "email": "hr_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Haryana State Admin",
        "state": "Haryana",
        "role": "state_admin"
    },
    "HP_admin": {
        "uid": "013",
        "email": "hp_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Himachal Pradesh State Admin",
        "state": "Himachal Pradesh",
        "role": "state_admin"
    },
    "JK_admin": {
        "uid": "014",
        "email": "jk_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Jammu and Kashmir State Admin",
        "state": "Jammu and Kashmir",
        "role": "state_admin"
    },
    "JH_admin": {
        "uid": "015",
        "email": "jh_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Jharkhand State Admin",
        "state": "Jharkhand",
        "role": "state_admin"
    },
    "KA_admin": {
        "uid": "016",
        "email": "ka_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Karnataka State Admin",
        "state": "Karnataka",
        "role": "state_admin"
    },
    "KL_admin": {
        "uid": "017",
        "email": "kl_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Kerala State Admin",
        "state": "Kerala",
        "role": "state_admin"
    },
    "LA_admin": {
        "uid": "018",
        "email": "la_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Ladakh State Admin",
        "state": "Ladakh",
        "role": "state_admin"
    },
    "LD_admin": {
        "uid": "019",
        "email": "ld_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Lakshadweep State Admin",
        "state": "Lakshadweep",
        "role": "state_admin"
    },
    "MP_admin": {
        "uid": "020",
        "email": "mp_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Madhya Pradesh State Admin",
        "state": "Madhya Pradesh",
        "role": "state_admin"
    },
    "MH_admin": {
        "uid": "021",
        "email": "mh_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Maharashtra State Admin",
        "state": "Maharashtra",
        "role": "state_admin"
    },
    "MN_admin": {
        "uid": "022",
        "email": "mn_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Manipur State Admin",
        "state": "Manipur",
        "role": "state_admin"
    },
    "ML_admin": {
        "uid": "023",
        "email": "ml_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Meghalaya State Admin",
        "state": "Meghalaya",
        "role": "state_admin"
    },
    "MZ_admin": {
        "uid": "024",
        "email": "mz_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Mizoram State Admin",
        "state": "Mizoram",
        "role": "state_admin"
    },
    "NL_admin": {
        "uid": "025",
        "email": "nl_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Nagaland State Admin",
        "state": "Nagaland",
        "role": "state_admin"
    },
    "OR_admin": {
        "uid": "026",
        "email": "or_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Odisha State Admin",
        "state": "Odisha",
        "role": "state_admin"
    },
    "PY_admin": {
        "uid": "027",
        "email": "py_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Puducherry State Admin",
        "state": "Puducherry",
        "role": "state_admin"
    },
    "PB_admin": {
        "uid": "028",
        "email": "pb_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Punjab State Admin",
        "state": "Punjab",
        "role": "state_admin"
    },
    "RJ_admin": {
        "uid": "029",
        "email": "rj_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Rajasthan State Admin",
        "state": "Rajasthan",
        "role": "state_admin"
    },
    "SK_admin": {
        "uid": "030",
        "email": "sk_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Sikkim State Admin",
        "state": "Sikkim",
        "role": "state_admin"
    },
    "TN_admin": {
        "uid": "031",
        "email": "tn_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Tamil Nadu State Admin",
        "state": "Tamil Nadu",
        "role": "state_admin"
    },
    "TS_admin": {
        "uid": "032",
        "email": "ts_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Telangana State Admin",
        "state": "Telangana",
        "role": "state_admin"
    },
    "TR_admin": {
        "uid": "033",
        "email": "tr_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Tripura State Admin",
        "state": "Tripura",
        "role": "state_admin"
    },
    "UP_admin": {
        "uid": "034",
        "email": "up_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Uttar Pradesh State Admin",
        "state": "Uttar Pradesh",
        "role": "state_admin"
    },
    "UK_admin": {
        "uid": "035",
        "email": "uk_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Uttarakhand State Admin",
        "state": "Uttarakhand",
        "role": "state_admin"
    },
    "WB_admin": {
        "uid": "036",
        "email": "wb_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "West Bengal State Admin",
        "state": "West Bengal",
        "role": "state_admin"
    }
};

// Function to check if user already exists
async function checkUserExists(email: string): Promise<boolean> {
    try {
        const usersQuery = query(collection(db, 'users'), where('email', '==', email));
        const snapshot = await getDocs(usersQuery);
        return !snapshot.empty;
    } catch (error) {
        console.error(`Error checking user existence for ${email}:`, error);
        return false;
    }
}

// Function to check if state already exists
async function checkStateExists(stateId: string): Promise<boolean> {
    try {
        const stateDoc = await getDocs(query(collection(db, 'states'), where('id', '==', stateId)));
        return !stateDoc.empty;
    } catch (error) {
        console.error(`Error checking state existence for ${stateId}:`, error);
        return false;
    }
}

// Function to create a single state admin
async function createStateAdmin(adminKey: string, adminData: StateAdminData): Promise<{ success: boolean; userId?: string; stateId?: string; error?: string }> {
    try {
        console.log(`Processing ${adminKey}: ${adminData.name}...`);

        // Check if user already exists
        const userExists = await checkUserExists(adminData.email);
        if (userExists) {
            console.log(`  ✓ User already exists: ${adminData.email}`);
            return { success: true };
        }

        // Create Firebase Auth user
        const userCredential = await createUserWithEmailAndPassword(auth, adminData.email, adminData.password);
        const firebaseUser = userCredential.user;
        console.log(`  ✓ Created Firebase Auth user: ${firebaseUser.uid}`);

        // Use adminKey as state ID (clean IDs like "WB_admin", "TN_admin")
        const stateId = adminKey;

        // Check if state already exists
        const stateExists = await checkStateExists(stateId);

        if (!stateExists) {
            // Create state document with clean ID
            const stateRef = doc(db, 'states', stateId);

            await setDoc(stateRef, {
                id: stateId,
                name: adminData.state,
                adminId: firebaseUser.uid,
                districts: [], // Empty initially
                totalWorkers: 0,
                totalIssues: 0,
                createdAt: new Date(),
                updatedAt: new Date(),
            });
            console.log(`  ✓ Created state document: ${stateId}`);
        } else {
            console.log(`  ✓ State already exists: ${stateId}`);
        }

        // Create user document in Firestore
        await setDoc(doc(db, 'users', firebaseUser.uid), {
            id: firebaseUser.uid,
            uid: firebaseUser.uid, // Add uid field for consistent lookup
            name: adminData.name,
            email: adminData.email,
            role: 'state_admin',
            stateId: stateId,
            avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(adminData.name)}`,
            createdAt: new Date(),
            updatedAt: new Date(),
        });
        console.log(`  ✓ Created user document: ${firebaseUser.uid}`);

        return {
            success: true,
            userId: firebaseUser.uid,
            stateId: stateId
        };

    } catch (error: any) {
        console.error(`  ✗ Error creating ${adminKey}:`, error.message);
        return {
            success: false,
            error: error.message
        };
    }
}

// Main seeding function
export async function seedStateAdmins(): Promise<void> {
    console.log('🌱 Starting State Admin seeding process...');
    console.log(`📊 Total state admins to process: ${Object.keys(stateAdminsData).length}`);

    const results = {
        success: 0,
        skipped: 0,
        errors: 0,
        errorDetails: [] as string[]
    };

    // Process each state admin
    for (const [adminKey, adminData] of Object.entries(stateAdminsData)) {
        const result = await createStateAdmin(adminKey, adminData);

        if (result.success) {
            if (result.userId) {
                results.success++;
            } else {
                results.skipped++;
            }
        } else {
            results.errors++;
            results.errorDetails.push(`${adminKey}: ${result.error}`);
        }

        // Add a small delay to avoid overwhelming Firebase
        await new Promise(resolve => setTimeout(resolve, 100));
    }

    // Print summary
    console.log('\n📋 SEEDING SUMMARY:');
    console.log(`✅ Successfully created: ${results.success}`);
    console.log(`⏭️  Already existed: ${results.skipped}`);
    console.log(`❌ Errors: ${results.errors}`);

    if (results.errorDetails.length > 0) {
        console.log('\n❌ Error Details:');
        results.errorDetails.forEach(error => console.log(`  - ${error}`));
    }

    console.log('\n🎉 State Admin seeding process completed!');
}

// Execute seeding if run directly
if (require.main === module) {
    seedStateAdmins().catch(console.error);
}