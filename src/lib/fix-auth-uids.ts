import { collection, getDocs, query, where, updateDoc, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

/**
 * Utility function to fix user documents that are missing the `uid` field
 * This is needed for users with clean IDs like "AN_admin_user" to properly authenticate
 */
export async function fixMissingUids(): Promise<{ success: boolean; message: string; fixed: number }> {
    try {
        console.log('🔧 Starting UID fix process...');

        let fixedCount = 0;
        const usersSnapshot = await getDocs(collection(db, 'users'));

        for (const userDoc of usersSnapshot.docs) {
            const userData = userDoc.data();
            const userId = userDoc.id;

            // Check if user document has clean ID pattern but is missing uid field
            if ((userId.includes('_admin_user') || userId.includes('_officer')) && !userData.uid) {
                console.log(`Found user without uid: ${userId} (${userData.email})`);

                // Try to find the same user by email in other user documents that might have the uid
                const emailQuery = query(
                    collection(db, 'users'),
                    where('email', '==', userData.email)
                );
                const emailResults = await getDocs(emailQuery);

                let foundUid: string | null = null;

                // Look through all documents with the same email to find one with uid
                for (const doc of emailResults.docs) {
                    const docData = doc.data();
                    if (docData.uid) {
                        foundUid = docData.uid;
                        console.log(`Found UID from other document: ${foundUid}`);
                        break;
                    }
                    // Fallback: if document ID looks like a Firebase UID (28 characters, no underscores)
                    if (doc.id.length === 28 && !doc.id.includes('_')) {
                        foundUid = doc.id;
                        console.log(`Using document ID as UID: ${foundUid}`);
                        break;
                    }
                }

                if (foundUid) {
                    // Update the user document with the found UID
                    await updateDoc(doc(db, 'users', userId), {
                        uid: foundUid,
                        updatedAt: new Date()
                    });

                    console.log(`✅ Fixed UID for ${userId}: ${foundUid}`);
                    fixedCount++;
                } else {
                    console.log(`⚠️  Could not find UID for ${userId} (${userData.email})`);
                }
            }
        }

        console.log(`🎉 UID fix completed! Fixed ${fixedCount} user documents.`);

        return {
            success: true,
            message: `Successfully fixed ${fixedCount} user documents with missing UIDs`,
            fixed: fixedCount
        };

    } catch (error) {
        console.error('❌ Error during UID fix:', error);
        return {
            success: false,
            message: `Failed to fix UIDs: ${error instanceof Error ? error.message : 'Unknown error'}`,
            fixed: 0
        };
    }
}

/**
 * Utility function to check which users are missing UID fields
 */
export async function checkMissingUids(): Promise<{ cleanIdUsers: any[], missingUids: any[] }> {
    try {
        const usersSnapshot = await getDocs(collection(db, 'users'));
        const cleanIdUsers: any[] = [];
        const missingUids: any[] = [];

        for (const userDoc of usersSnapshot.docs) {
            const userData = userDoc.data();
            const userId = userDoc.id;

            // Check for clean ID pattern users
            if (userId.includes('_admin_user') || userId.includes('_officer')) {
                cleanIdUsers.push({
                    id: userId,
                    email: userData.email,
                    name: userData.name,
                    role: userData.role,
                    hasUid: !!userData.uid,
                    uid: userData.uid
                });

                if (!userData.uid) {
                    missingUids.push({
                        id: userId,
                        email: userData.email,
                        name: userData.name,
                        role: userData.role
                    });
                }
            }
        }

        return { cleanIdUsers, missingUids };

    } catch (error) {
        console.error('❌ Error checking UIDs:', error);
        return { cleanIdUsers: [], missingUids: [] };
    }
}