'use client';

import { collection, getDocs, doc, deleteDoc, query, where, updateDoc, setDoc } from 'firebase/firestore';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { db, auth } from '@/lib/firebase';

// Import the state admin data
const stateAdminsData = {
    "WB_admin": {
        "name": "West Bengal State Admin",
        "email": "wb_admin@civiconnect.gov.in",
        "password": "WestBengal@2025",
        "role": "state_admin",
        "state": "West Bengal"
    }
} as const;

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

// Helper function to get districts for a state
function getDistrictsForState(adminKey: string): string[] {
    switch (adminKey) {
        case 'WB_admin':
            return [...westBengalDistricts];
        default:
            return [];
    }
}

// Simple function that just creates the required documents without complex auth handling
export async function simpleStateCleanup(): Promise<{ success: boolean; message: string }> {
    try {
        console.log('🚀 Starting simple state cleanup...');

        // Step 1: Clean up ALL existing states
        console.log('🧹 Cleaning up all existing states...');
        const statesSnapshot = await getDocs(collection(db, 'states'));
        for (const docSnapshot of statesSnapshot.docs) {
            await deleteDoc(docSnapshot.ref);
            console.log(`🗑️  Deleted state: ${docSnapshot.id}`);
        }

        // Step 2: Clean up ALL existing users with state admin emails  
        console.log('🧹 Cleaning up all existing users...');
        const usersSnapshot = await getDocs(collection(db, 'users'));
        for (const docSnapshot of usersSnapshot.docs) {
            const userData = docSnapshot.data();
            if (userData.email === 'wb_admin@civiconnect.gov.in' || userData.role === 'state_admin') {
                await deleteDoc(docSnapshot.ref);
                console.log(`🗑️  Deleted user: ${docSnapshot.id} (${userData.email})`);
            }
        }

        // Step 3: Create new state and user documents with clean IDs
        console.log('🌱 Creating new state admin with clean ID...');

        for (const [adminKey, adminData] of Object.entries(stateAdminsData)) {
            const cleanUserId = `${adminKey}_user`;

            // Create user document with clean ID (without uid field for now)
            const userDocData = {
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

            await setDoc(doc(db, 'users', cleanUserId), userDocData);

            // Create state document with clean ID
            const stateDocData = {
                id: adminKey,
                name: adminData.name,
                state: adminData.state,
                email: adminData.email,
                role: adminData.role,
                userId: cleanUserId,
                districts: getDistrictsForState(adminKey),
                createdAt: new Date(),
                updatedAt: new Date(),
                isActive: true
            };

            await setDoc(doc(db, 'states', adminKey), stateDocData);

            console.log(`✅ Created state admin: ${adminKey} - ${adminData.name} (User: ${cleanUserId})`);
        }

        console.log('🎉 Simple state cleanup completed successfully!');
        return {
            success: true,
            message: 'Successfully cleaned up and created state admin with clean ID'
        };

    } catch (error) {
        console.error('💥 Fatal error during simple state cleanup:', error);
        return {
            success: false,
            message: `Failed to cleanup and reseed states: ${error instanceof Error ? error.message : 'Unknown error'}`
        };
    }
}