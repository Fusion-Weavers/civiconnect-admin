import {
  doc,
  getDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type {
  User,
  LegacyUserRole,
  UserRole,
  MigrationResult,
  MigrationContext,
} from "@/lib/types";

/**
 * Maps legacy roles to new simplified role structure
 */
export const mapLegacyRoleToNew = (
  legacyRole: LegacyUserRole,
  geographicScope?: "state" | "district"
): UserRole | null => {
  switch (legacyRole) {
    case "super_admin":
      return "state_admin";
    case "dept_head":
      // Map based on geographic scope - if managing multiple districts, make state admin
      return geographicScope === "state" ? "state_admin" : "district_officer";
    case "field_officer":
      return "district_officer";
    case "viewer":
      // Viewer role is removed - default to district officer for now
      return "district_officer";
    default:
      return null;
  }
};

/**
 * Determines geographic scope based on user's current assignments
 * This is a simplified implementation - in production, you'd check actual department/district data
 */
export const determineGeographicScope = async (
  userId: string,
  legacyRole: LegacyUserRole
): Promise<"state" | "district"> => {
  // For super_admin, always state level
  if (legacyRole === "super_admin") {
    return "state";
  }

  // For dept_head, check if they manage multiple departments/districts
  if (legacyRole === "dept_head") {
    try {
      // Check if user is head of multiple departments
      const departmentsQuery = query(
        collection(db, "departments"),
        where("headId", "==", userId)
      );
      const departmentsSnapshot = await getDocs(departmentsQuery);

      // If managing multiple departments, consider state level
      return departmentsSnapshot.size > 1 ? "state" : "district";
    } catch (error) {
      console.error("Error determining geographic scope:", error);
      return "district"; // Default to district level
    }
  }

  // For field_officer and viewer, always district level
  return "district";
};

/**
 * Migrates a single user from legacy role to new role structure
 */
export const migrateUserRole = async (
  userId: string,
  legacyRole: LegacyUserRole,
  context?: Partial<MigrationContext>
): Promise<MigrationResult> => {
  try {
    // Determine geographic scope
    const geographicScope =
      context?.geographicScope ||
      (await determineGeographicScope(userId, legacyRole));

    const newRole = mapLegacyRoleToNew(legacyRole, geographicScope);

    if (!newRole) {
      return {
        success: false,
        userId,
        oldRole: legacyRole,
        newRole: "district_officer", // fallback
        errors: [
          `Unable to map legacy role ${legacyRole} to new role structure`,
        ],
      };
    }

    // Get current user data
    const userDocRef = doc(db, "users", userId);
    const userDoc = await getDoc(userDocRef);

    if (!userDoc.exists()) {
      return {
        success: false,
        userId,
        oldRole: legacyRole,
        newRole,
        errors: ["User document not found"],
      };
    }

    // Prepare update data
    const updateData: Partial<User> = {
      role: newRole,
      updatedAt: new Date(),
    };

    // Add state/district assignments based on role
    if (newRole === "state_admin") {
      updateData.stateId = context?.targetStateId || "default-state"; // In production, determine actual state
    } else if (newRole === "district_officer") {
      updateData.districtId = context?.targetDistrictId || "default-district"; // In production, determine actual district
      updateData.stateId = context?.targetStateId || "default-state"; // In production, determine actual state
    }

    // Update user document
    await updateDoc(userDocRef, updateData);

    return {
      success: true,
      userId,
      oldRole: legacyRole,
      newRole,
      stateId: updateData.stateId,
      districtId: updateData.districtId,
    };
  } catch (error) {
    console.error("Error migrating user role:", error);
    return {
      success: false,
      userId,
      oldRole: legacyRole,
      newRole: "district_officer", // fallback
      errors: [
        error instanceof Error
          ? error.message
          : "Unknown error during migration",
      ],
    };
  }
};

/**
 * Batch migrate multiple users from legacy roles
 */
export const batchMigrateUsers = async (
  userIds: string[]
): Promise<MigrationResult[]> => {
  const results: MigrationResult[] = [];

  for (const userId of userIds) {
    try {
      // Get user's current role
      const userDocRef = doc(db, "users", userId);
      const userDoc = await getDoc(userDocRef);

      if (!userDoc.exists()) {
        results.push({
          success: false,
          userId,
          oldRole: "viewer", // placeholder
          newRole: "district_officer",
          errors: ["User document not found"],
        });
        continue;
      }

      const userData = userDoc.data() as User;
      const legacyRoles: LegacyUserRole[] = [
        "super_admin",
        "dept_head",
        "field_officer",
        "viewer",
      ];

      if (legacyRoles.includes(userData.role as LegacyUserRole)) {
        const migrationResult = await migrateUserRole(
          userId,
          userData.role as LegacyUserRole
        );
        results.push(migrationResult);
      } else {
        results.push({
          success: true,
          userId,
          oldRole: userData.role as LegacyUserRole,
          newRole: userData.role,
          errors: ["User already has new role structure"],
        });
      }
    } catch (error) {
      results.push({
        success: false,
        userId,
        oldRole: "viewer", // placeholder
        newRole: "district_officer",
        errors: [error instanceof Error ? error.message : "Unknown error"],
      });
    }
  }

  return results;
};

/**
 * Get all users that need migration
 */
export const getUsersNeedingMigration = async (): Promise<User[]> => {
  try {
    const usersQuery = collection(db, "users");
    const usersSnapshot = await getDocs(usersQuery);

    const legacyRoles: LegacyUserRole[] = [
      "super_admin",
      "dept_head",
      "field_officer",
      "viewer",
    ];
    const usersNeedingMigration: User[] = [];

    usersSnapshot.forEach((doc) => {
      const userData = doc.data() as User;
      if (legacyRoles.includes(userData.role as LegacyUserRole)) {
        usersNeedingMigration.push(userData);
      }
    });

    return usersNeedingMigration;
  } catch (error) {
    console.error("Error getting users needing migration:", error);
    return [];
  }
};
