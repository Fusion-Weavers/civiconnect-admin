#!/usr/bin/env node

/**
 * Standalone script to seed West Bengal workers
 * Run with: npm run seed:workers:wb
 */

// Import the seeding function
import { seedWestBengalWorkers } from './seed-workers-wb';

console.log('🌟 West Bengal Workers Seeding Script');
console.log('=====================================\n');

// Run the seeding process
seedWestBengalWorkers()
    .then(() => {
        console.log('\n✅ Worker seeding process completed successfully!');
        process.exit(0);
    })
    .catch((error) => {
        console.error('\n💥 Worker seeding process failed:', error);
        process.exit(1);
    });