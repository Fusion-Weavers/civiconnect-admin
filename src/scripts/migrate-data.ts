#!/usr/bin/env tsx

/**
 * Data Migration Script for Admin Platform Simplification
 *
 * This script migrates the existing CiviConnect Admin Platform from a complex
 * multi-role system to a simplified two-tier administrative hierarchy.
 *
 * Usage:
 *   npm run migrate:data [--dry-run] [--rollback] [--validate-only]
 *
 * Options:
 *   --dry-run: Preview migration without making changes
 *   --rollback: Rollback previous migration
 *   --validate-only: Only validate current data integrity
 */

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import {
  runCompleteMigration,
  validateMigrationIntegrity,
  rollbackMigration,
  type MigrationProgress,
} from "../lib/data-migration";

// Initialize Firebase (using env-based config to avoid hardcoding in repo)
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET!,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID!,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID!,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Parse command line arguments
const args = process.argv.slice(2);
const isDryRun = args.includes("--dry-run");
const isRollback = args.includes("--rollback");
const isValidateOnly = args.includes("--validate-only");

// Progress tracking
const onProgress = (progress: MigrationProgress) => {
  const percentage = Math.round((progress.completed / progress.total) * 100);
  console.log(`[${percentage}%] ${progress.step}`);

  if (progress.errors.length > 0) {
    console.error("Errors:", progress.errors);
  }
};

// Main migration function
async function main() {
  console.log("🚀 CiviConnect Admin Platform Migration Tool");
  console.log("=".repeat(50));

  if (isDryRun) {
    console.log("🔍 DRY RUN MODE - No changes will be made");
  }

  if (isValidateOnly) {
    console.log("🔍 Validating current data integrity...");

    const validation = await validateMigrationIntegrity();

    if (validation.isValid) {
      console.log("✅ Data integrity validation passed");
    } else {
      console.log("❌ Data integrity validation failed");
      console.log("Errors:");
      validation.errors.forEach((error) => console.log(`  - ${error}`));
    }

    if (validation.warnings.length > 0) {
      console.log("⚠️  Warnings:");
      validation.warnings.forEach((warning) => console.log(`  - ${warning}`));
    }

    return;
  }

  if (isRollback) {
    console.log("🔄 Rolling back migration...");

    if (isDryRun) {
      console.log("Would rollback migration (dry run)");
      return;
    }

    const rollbackResult = await rollbackMigration();

    if (rollbackResult.success) {
      console.log("✅ Migration rollback completed successfully");
    } else {
      console.log("❌ Migration rollback failed");
      console.log("Errors:");
      rollbackResult.errors.forEach((error) => console.log(`  - ${error}`));
    }

    return;
  }

  // Run complete migration
  console.log("🔄 Starting complete migration process...");

  if (isDryRun) {
    console.log("Would run complete migration (dry run)");
    console.log("Migration steps:");
    console.log("1. Create geographic structure (states/districts)");
    console.log("2. Map departments to districts");
    console.log("3. Migrate user roles");
    console.log("4. Migrate issues with district assignments");
    console.log("5. Create worker profiles");
    console.log("6. Validate migration integrity");
    return;
  }

  const migrationResult = await runCompleteMigration(onProgress);

  console.log("\n" + "=".repeat(50));

  if (migrationResult.success) {
    console.log("✅ Migration completed successfully!");
    console.log("\nResults:");
    console.log(`  - Users migrated: ${migrationResult.results.usersMigrated}`);
    console.log(
      `  - Departments mapped: ${migrationResult.results.departmentsMapped}`
    );
    console.log(
      `  - Issues migrated: ${migrationResult.results.issuesMigrated}`
    );
    console.log(
      `  - Workers created: ${migrationResult.results.workersCreated}`
    );
  } else {
    console.log("❌ Migration failed!");
    console.log("\nErrors:");
    migrationResult.errors.forEach((error) => console.log(`  - ${error}`));

    console.log(
      "\n⚠️  You may want to run rollback: npm run migrate:data --rollback"
    );
  }

  // Final validation
  console.log("\n🔍 Running final validation...");
  const finalValidation = await validateMigrationIntegrity();

  if (finalValidation.isValid) {
    console.log("✅ Final validation passed");
  } else {
    console.log("❌ Final validation failed");
    console.log("Errors:");
    finalValidation.errors.forEach((error) => console.log(`  - ${error}`));
  }

  if (finalValidation.warnings.length > 0) {
    console.log("⚠️  Warnings:");
    finalValidation.warnings.forEach((warning) =>
      console.log(`  - ${warning}`)
    );
  }
}

// Error handling
main().catch((error) => {
  console.error("💥 Migration script failed:", error);
  process.exit(1);
});
