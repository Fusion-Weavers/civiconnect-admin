#!/usr/bin/env tsx

/**
 * Location-Based District Assignment Migration Script
 * 
 * This script updates all existing reports in Firebase with district IDs
 * based on their location data (address, coordinates, pincode).
 * 
 * Run this once to migrate existing data:
 * npx tsx scripts/update-reports-location.ts
 */

import { DistrictDataService } from '../src/lib/district-data-service';

async function main() {
    console.log('🚀 Starting location-based district assignment migration...');
    console.log('This will update all reports without district IDs based on their location data.');

    try {
        await DistrictDataService.updateReportsWithLocationData();
        console.log('✅ Migration completed successfully!');
        console.log('📍 All reports now have district assignments based on their location.');
        console.log('🔄 The district issues page should now show relevant reports.');
    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    }
}

// Run the migration
main().catch(console.error);