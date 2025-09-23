#!/usr/bin/env tsx

import { initializeApp } from 'firebase/app';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { cleanupAndReseedDistricts } from '@/lib/district-cleanup';

// Firebase configuration (same as your client config)
const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
};

// Initialize Firebase for server-side use
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

async function runDistrictCleanup() {
    console.log('🚀 Starting server-side district cleanup...');

    try {
        const result = await cleanupAndReseedDistricts();

        if (result.success) {
            console.log('✅ District cleanup completed successfully!');
            console.log(result.message);
        } else {
            console.error('❌ District cleanup failed:', result.message);
        }
    } catch (error) {
        console.error('💥 Fatal error during district cleanup:', error);
    }

    process.exit(0);
}

runDistrictCleanup();