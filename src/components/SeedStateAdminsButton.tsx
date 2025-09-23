"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Database, Loader2 } from 'lucide-react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, collection, getDocs, query, where } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';

// State admin data
const stateAdminsData = {
    "AN_admin": {
        "email": "an_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Andaman & Nicobar Islands State Admin",
        "state": "Andaman and Nicobar Islands"
    },
    "AP_admin": {
        "email": "ap_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Andhra Pradesh State Admin",
        "state": "Andhra Pradesh"
    },
    "AR_admin": {
        "email": "ar_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Arunachal Pradesh State Admin",
        "state": "Arunachal Pradesh"
    },
    "AS_admin": {
        "email": "as_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Assam State Admin",
        "state": "Assam"
    },
    "BR_admin": {
        "email": "br_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Bihar State Admin",
        "state": "Bihar"
    },
    "CH_admin": {
        "email": "ch_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Chandigarh State Admin",
        "state": "Chandigarh"
    },
    "CG_admin": {
        "email": "cg_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Chhattisgarh State Admin",
        "state": "Chhattisgarh"
    },
    "DNHDD_admin": {
        "email": "dnhdd_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Dadra & Nagar Haveli & Daman & Diu Admin",
        "state": "Dadra and Nagar Haveli and Daman and Diu"
    },
    "DL_admin": {
        "email": "dl_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Delhi State Admin",
        "state": "Delhi"
    },
    "GA_admin": {
        "email": "ga_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Goa State Admin",
        "state": "Goa"
    },
    "GJ_admin": {
        "email": "gj_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Gujarat State Admin",
        "state": "Gujarat"
    },
    "HR_admin": {
        "email": "hr_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Haryana State Admin",
        "state": "Haryana"
    },
    "HP_admin": {
        "email": "hp_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Himachal Pradesh State Admin",
        "state": "Himachal Pradesh"
    },
    "JK_admin": {
        "email": "jk_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Jammu and Kashmir State Admin",
        "state": "Jammu and Kashmir"
    },
    "JH_admin": {
        "email": "jh_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Jharkhand State Admin",
        "state": "Jharkhand"
    },
    "KA_admin": {
        "email": "ka_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Karnataka State Admin",
        "state": "Karnataka"
    },
    "KL_admin": {
        "email": "kl_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Kerala State Admin",
        "state": "Kerala"
    },
    "LA_admin": {
        "email": "la_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Ladakh State Admin",
        "state": "Ladakh"
    },
    "LD_admin": {
        "email": "ld_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Lakshadweep State Admin",
        "state": "Lakshadweep"
    },
    "MP_admin": {
        "email": "mp_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Madhya Pradesh State Admin",
        "state": "Madhya Pradesh"
    },
    "MH_admin": {
        "email": "mh_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Maharashtra State Admin",
        "state": "Maharashtra"
    },
    "MN_admin": {
        "email": "mn_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Manipur State Admin",
        "state": "Manipur"
    },
    "ML_admin": {
        "email": "ml_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Meghalaya State Admin",
        "state": "Meghalaya"
    },
    "MZ_admin": {
        "email": "mz_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Mizoram State Admin",
        "state": "Mizoram"
    },
    "NL_admin": {
        "email": "nl_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Nagaland State Admin",
        "state": "Nagaland"
    },
    "OR_admin": {
        "email": "or_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Odisha State Admin",
        "state": "Odisha"
    },
    "PY_admin": {
        "email": "py_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Puducherry State Admin",
        "state": "Puducherry"
    },
    "PB_admin": {
        "email": "pb_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Punjab State Admin",
        "state": "Punjab"
    },
    "RJ_admin": {
        "email": "rj_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Rajasthan State Admin",
        "state": "Rajasthan"
    },
    "SK_admin": {
        "email": "sk_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Sikkim State Admin",
        "state": "Sikkim"
    },
    "TN_admin": {
        "email": "tn_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Tamil Nadu State Admin",
        "state": "Tamil Nadu"
    },
    "TS_admin": {
        "email": "ts_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Telangana State Admin",
        "state": "Telangana"
    },
    "TR_admin": {
        "email": "tr_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Tripura State Admin",
        "state": "Tripura"
    },
    "UP_admin": {
        "email": "up_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Uttar Pradesh State Admin",
        "state": "Uttar Pradesh"
    },
    "UK_admin": {
        "email": "uk_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "Uttarakhand State Admin",
        "state": "Uttarakhand"
    },
    "WB_admin": {
        "email": "wb_admin@civiconnect.gov.in",
        "password": "password123",
        "name": "West Bengal State Admin",
        "state": "West Bengal"
    }
};

export function SeedStateAdminsButton() {
    const [isSeeding, setIsSeeding] = useState(false);
    const { toast } = useToast();

    const checkUserExists = async (email: string): Promise<boolean> => {
        try {
            const usersQuery = query(collection(db, 'users'), where('email', '==', email));
            const snapshot = await getDocs(usersQuery);
            return !snapshot.empty;
        } catch (error) {
            console.error(`Error checking user existence for ${email}:`, error);
            return false;
        }
    };

    const checkStateExists = async (stateName: string): Promise<string | null> => {
        try {
            const statesQuery = query(collection(db, 'states'), where('name', '==', stateName));
            const snapshot = await getDocs(statesQuery);
            if (!snapshot.empty) {
                return snapshot.docs[0].id;
            }
            return null;
        } catch (error) {
            console.error(`Error checking state existence for ${stateName}:`, error);
            return null;
        }
    };

    const createStateAdmin = async (adminKey: string, adminData: any) => {
        try {
            console.log(`Processing ${adminKey}: ${adminData.name}...`);

            // Check if user already exists
            const userExists = await checkUserExists(adminData.email);
            if (userExists) {
                console.log(`  ✓ User already exists: ${adminData.email}`);
                return { success: true, skipped: true };
            }

            // Create Firebase Auth user
            const userCredential = await createUserWithEmailAndPassword(auth, adminData.email, adminData.password);
            const firebaseUser = userCredential.user;
            console.log(`  ✓ Created Firebase Auth user: ${firebaseUser.uid}`);

            // Check if state already exists
            let stateId = await checkStateExists(adminData.state);

            if (!stateId) {
                // Create state document
                const stateRef = doc(collection(db, 'states'));
                stateId = stateRef.id;

                await setDoc(stateRef, {
                    id: stateId,
                    name: adminData.state,
                    adminId: firebaseUser.uid,
                    districts: [],
                    totalWorkers: 0,
                    totalIssues: 0,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                });
                console.log(`  ✓ Created state document: ${stateId}`);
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

            return { success: true, created: true };

        } catch (error: any) {
            console.error(`  ✗ Error creating ${adminKey}:`, error.message);
            return { success: false, error: error.message };
        }
    };

    const handleSeedStateAdmins = async () => {
        setIsSeeding(true);

        try {
            console.log('🌱 Starting State Admin seeding process...');

            const results = {
                success: 0,
                skipped: 0,
                errors: 0,
                errorDetails: [] as string[]
            };

            toast({
                title: "Seeding Started",
                description: `Starting to seed ${Object.keys(stateAdminsData).length} state admins...`,
            });

            // Process each state admin
            for (const [adminKey, adminData] of Object.entries(stateAdminsData)) {
                const result = await createStateAdmin(adminKey, adminData);

                if (result.success) {
                    if (result.created) {
                        results.success++;
                    } else if (result.skipped) {
                        results.skipped++;
                    }
                } else {
                    results.errors++;
                    results.errorDetails.push(`${adminKey}: ${result.error}`);
                }

                // Add a small delay to avoid overwhelming Firebase
                await new Promise(resolve => setTimeout(resolve, 200));
            }

            // Show final results
            toast({
                title: "Seeding Completed",
                description: `Created: ${results.success}, Skipped: ${results.skipped}, Errors: ${results.errors}`,
            });

            console.log('\n📋 SEEDING SUMMARY:');
            console.log(`✅ Successfully created: ${results.success}`);
            console.log(`⏭️  Already existed: ${results.skipped}`);
            console.log(`❌ Errors: ${results.errors}`);

            if (results.errorDetails.length > 0) {
                console.log('\n❌ Error Details:');
                results.errorDetails.forEach(error => console.log(`  - ${error}`));
            }

        } catch (error: any) {
            console.error('Seeding error:', error);
            toast({
                variant: "destructive",
                title: "Seeding Failed",
                description: error.message || "An error occurred during seeding",
            });
        } finally {
            setIsSeeding(false);
        }
    };

    return (
        <Button
            onClick={handleSeedStateAdmins}
            disabled={isSeeding}
            variant="outline"
            size="sm"
        >
            {isSeeding ? (
                <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Seeding...
                </>
            ) : (
                <>
                    <Database className="mr-2 h-4 w-4" />
                    Seed State Admins
                </>
            )}
        </Button>
    );
}