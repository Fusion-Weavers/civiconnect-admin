import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, collection, getDocs, query, where, updateDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';

// District officer data structure
interface DistrictOfficerData {
    email: string;
    password: string;
    name: string;
    phone: string;
    state: string;
    district: string;
    stateCode: string;
}

// West Bengal district officers data
const districtOfficersData: Record<string, DistrictOfficerData> = {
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
    "darjeeling_officer": {
        "email": "darjeeling_officer@civiconnect.gov.in",
        "password": "Darjeeling@2025",
        "name": "Darjeeling District Officer",
        "phone": "+91-9876543207",
        "state": "West Bengal",
        "district": "Darjeeling",
        "stateCode": "WB"
    },
    "dakshin_dinajpur_officer": {
        "email": "dakshin_dinajpur_officer@civiconnect.gov.in",
        "password": "DakshinDinajpur@2025",
        "name": "Dakshin Dinajpur District Officer",
        "phone": "+91-9876543208",
        "state": "West Bengal",
        "district": "Dakshin Dinajpur",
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

// Function to check if district already exists
async function checkDistrictExists(districtName: string, stateId: string): Promise<string | null> {
    try {
        const districtsQuery = query(
            collection(db, 'districts'),
            where('name', '==', districtName),
            where('stateId', '==', stateId)
        );
        const snapshot = await getDocs(districtsQuery);
        if (!snapshot.empty) {
            return snapshot.docs[0].id;
        }
        return null;
    } catch (error) {
        console.error(`Error checking district existence for ${districtName}:`, error);
        return null;
    }
}

// Function to find state by name
async function findStateByName(stateName: string): Promise<{ id: string; adminId: string } | null> {
    try {
        const statesQuery = query(collection(db, 'states'), where('name', '==', stateName));
        const snapshot = await getDocs(statesQuery);
        if (!snapshot.empty) {
            const stateDoc = snapshot.docs[0];
            return {
                id: stateDoc.id,
                adminId: stateDoc.data().adminId
            };
        }
        return null;
    } catch (error) {
        console.error(`Error finding state ${stateName}:`, error);
        return null;
    }
}

// Function to create a single district officer
async function createDistrictOfficer(
    officerKey: string,
    officerData: DistrictOfficerData
): Promise<{ success: boolean; userId?: string; districtId?: string; error?: string }> {
    try {
        console.log(`Processing ${officerKey}: ${officerData.name}...`);

        // Check if user already exists
        const userExists = await checkUserExists(officerData.email);
        if (userExists) {
            console.log(`  ✓ User already exists: ${officerData.email}`);
            return { success: true };
        }

        // Find the parent state
        const stateInfo = await findStateByName(officerData.state);
        if (!stateInfo) {
            throw new Error(`State "${officerData.state}" not found. Please seed state admins first.`);
        }

        // Create Firebase Auth user
        const userCredential = await createUserWithEmailAndPassword(auth, officerData.email, officerData.password);
        const firebaseUser = userCredential.user;
        console.log(`  ✓ Created Firebase Auth user: ${firebaseUser.uid}`);

        // Check if district already exists
        let districtId = await checkDistrictExists(officerData.district, stateInfo.id);

        if (!districtId) {
            // Create district document
            const districtRef = doc(collection(db, 'districts'));
            districtId = districtRef.id;

            await setDoc(districtRef, {
                id: districtId,
                name: officerData.district,
                stateId: stateInfo.id,
                officerId: firebaseUser.uid,
                workers: [], // Empty initially
                totalIssues: 0,
                completionRate: 0,
                lastActivity: new Date(),
                createdAt: new Date(),
                updatedAt: new Date(),
            });
            console.log(`  ✓ Created district document: ${districtId}`);

            // Update state's districts array
            const stateRef = doc(db, 'states', stateInfo.id);
            const stateDoc = await getDocs(query(collection(db, 'states'), where('__name__', '==', stateInfo.id)));
            if (!stateDoc.empty) {
                const currentDistricts = stateDoc.docs[0].data().districts || [];
                await updateDoc(stateRef, {
                    districts: [...currentDistricts, districtId],
                    updatedAt: new Date(),
                });
                console.log(`  ✓ Updated state districts array`);
            }
        } else {
            console.log(`  ✓ District already exists: ${districtId}`);
        }

        // Create user document in Firestore
        await setDoc(doc(db, 'users', firebaseUser.uid), {
            id: firebaseUser.uid,
            uid: firebaseUser.uid, // Add uid field for consistent lookup
            name: officerData.name,
            email: officerData.email,
            phone: officerData.phone,
            role: 'district_officer',
            stateId: stateInfo.id,
            districtId: districtId,
            avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(officerData.name)}`,
            createdAt: new Date(),
            updatedAt: new Date(),
        });
        console.log(`  ✓ Created user document: ${firebaseUser.uid}`);

        return {
            success: true,
            userId: firebaseUser.uid,
            districtId: districtId
        };

    } catch (error: any) {
        console.error(`  ✗ Error creating ${officerKey}:`, error.message);
        return {
            success: false,
            error: error.message
        };
    }
}

// Main seeding function
export async function seedDistrictOfficers(): Promise<void> {
    console.log('🌱 Starting District Officers seeding process for West Bengal...');
    console.log(`📊 Total district officers to process: ${Object.keys(districtOfficersData).length}`);

    const results = {
        success: 0,
        skipped: 0,
        errors: 0,
        errorDetails: [] as string[]
    };

    // Process each district officer
    for (const [officerKey, officerData] of Object.entries(districtOfficersData)) {
        const result = await createDistrictOfficer(officerKey, officerData);

        if (result.success) {
            if (result.userId) {
                results.success++;
            } else {
                results.skipped++;
            }
        } else {
            results.errors++;
            results.errorDetails.push(`${officerKey}: ${result.error}`);
        }

        // Add a small delay to avoid overwhelming Firebase
        await new Promise(resolve => setTimeout(resolve, 200));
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

    console.log('\n🎉 West Bengal District Officers seeding process completed!');
}

// Execute seeding if run directly
if (require.main === module) {
    seedDistrictOfficers().catch(console.error);
}