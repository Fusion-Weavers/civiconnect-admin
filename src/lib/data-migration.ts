import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  writeBatch,
  runTransaction,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type {
  User,
  State,
  District,
  Department,
  Issue,
  WorkerProfile,
  LegacyUserRole,
  UserRole,
  MigrationResult,
} from "@/lib/types";
import {
  migrateUserRole,
  getUsersNeedingMigration,
} from "@/lib/role-migration";

export interface MigrationProgress {
  step: string;
  completed: number;
  total: number;
  errors: string[];
}

export interface MigrationValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export interface DepartmentToDistrictMapping {
  departmentId: string;
  departmentName: string;
  districtId: string;
  districtName: string;
  stateId: string;
  stateName: string;
}

/**
 * Creates default state and district structure if none exists
 */
export const createDefaultGeographicStructure = async (): Promise<{
  stateId: string;
  districtId: string;
}> => {
  const defaultStateId = "default-state";
  const defaultDistrictId = "default-district";

  try {
    // Create default state
    const stateRef = doc(db, "states", defaultStateId);
    const stateDoc = await getDoc(stateRef);

    if (!stateDoc.exists()) {
      const defaultState: State = {
        id: defaultStateId,
        name: "Default State",
        adminId: "", // Will be assigned during user migration
        districts: [defaultDistrictId],
        totalWorkers: 0,
        totalIssues: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      await setDoc(stateRef, defaultState);
    }

    // Create default district
    const districtRef = doc(db, "districts", defaultDistrictId);
    const districtDoc = await getDoc(districtRef);

    if (!districtDoc.exists()) {
      const defaultDistrict: District = {
        id: defaultDistrictId,
        name: "Default District",
        stateId: defaultStateId,
        officerId: "", // Will be assigned during user migration
        workers: [],
        totalIssues: 0,
        completionRate: 0,
        lastActivity: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      await setDoc(districtRef, defaultDistrict);
    }

    return { stateId: defaultStateId, districtId: defaultDistrictId };
  } catch (error) {
    console.error("Error creating default geographic structure:", error);
    throw error;
  }
};

/**
 * Maps existing departments to new district structure
 */
export const mapDepartmentsToDistricts = async (): Promise<
  DepartmentToDistrictMapping[]
> => {
  try {
    const departmentsQuery = collection(db, "departments");
    const departmentsSnapshot = await getDocs(departmentsQuery);

    const mappings: DepartmentToDistrictMapping[] = [];
    const { stateId } = await createDefaultGeographicStructure();

    for (const departmentDoc of departmentsSnapshot.docs) {
      const department = departmentDoc.data() as Department;

      // Create a district for each department
      const districtId = `district-${department.id}`;
      const districtName = `${department.name} District`;

      const mapping: DepartmentToDistrictMapping = {
        departmentId: department.id,
        departmentName: department.name,
        districtId,
        districtName,
        stateId,
        stateName: "Default State",
      };

      mappings.push(mapping);

      // Create the district document
      const districtRef = doc(db, "districts", districtId);
      const district: District = {
        id: districtId,
        name: districtName,
        stateId,
        officerId: department.headId || "",
        workers: department.officerIds || [],
        totalIssues: 0,
        completionRate: 0,
        lastActivity: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await setDoc(districtRef, district);
    }

    return mappings;
  } catch (error) {
    console.error("Error mapping departments to districts:", error);
    throw error;
  }
};

/**
 * Migrates issues to include new district assignments
 */
export const migrateIssuesWithDistrictAssignment = async (
  departmentMappings: DepartmentToDistrictMapping[]
): Promise<number> => {
  try {
    const issuesQuery = collection(db, "reports");
    const issuesSnapshot = await getDocs(issuesQuery);

    let migratedCount = 0;
    const batch = writeBatch(db);

    for (const issueDoc of issuesSnapshot.docs) {
      const issue = issueDoc.data() as Issue;

      // Find the corresponding district for this issue's department
      const mapping = departmentMappings.find(
        (m) => m.departmentId === issue.departmentId
      );

      if (mapping) {
        // Update issue with district assignment
        const issueRef = doc(db, "reports", issueDoc.id);
        batch.update(issueRef, {
          districtId: mapping.districtId,
          updatedAt: new Date(),
        });

        migratedCount++;
      }
    }

    await batch.commit();
    return migratedCount;
  } catch (error) {
    console.error("Error migrating issues with district assignment:", error);
    throw error;
  }
};

/**
 * Creates worker profiles from existing field officers
 */
export const createWorkerProfiles = async (
  departmentMappings: DepartmentToDistrictMapping[]
): Promise<number> => {
  try {
    const usersQuery = query(
      collection(db, "users"),
      where("role", "==", "field_officer")
    );
    const usersSnapshot = await getDocs(usersQuery);

    let createdCount = 0;

    for (const userDoc of usersSnapshot.docs) {
      const user = userDoc.data() as User;

      // Find the user's department to determine district
      const departmentsQuery = query(
        collection(db, "departments"),
        where("officerIds", "array-contains", user.id)
      );
      const departmentsSnapshot = await getDocs(departmentsQuery);

      if (!departmentsSnapshot.empty) {
        const department = departmentsSnapshot.docs[0].data() as Department;
        const mapping = departmentMappings.find(
          (m) => m.departmentId === department.id
        );

        if (mapping) {
          // Create worker profile
          const workerProfile: WorkerProfile = {
            employeeId: user.id,
            name: user.name,
            department: department.name,
            position: "Field Officer",
            phone: user.phone || "",
            districtId: mapping.districtId,
            stateId: mapping.stateId,
            isVerified: true,
            currentStatus: "available",
            activeTasksCount: 0,
            completedTasksCount: 0,
            averageCompletionTime: 0,
            lastActivity: new Date(),
            createdAt: new Date(),
          };

          const workerRef = doc(db, "workers", user.id);
          await setDoc(workerRef, workerProfile);
          createdCount++;
        }
      }
    }

    return createdCount;
  } catch (error) {
    console.error("Error creating worker profiles:", error);
    throw error;
  }
};

/**
 * Validates migration integrity
 */
export const validateMigrationIntegrity =
  async (): Promise<MigrationValidationResult> => {
    const errors: string[] = [];
    const warnings: string[] = [];

    try {
      // Check if all users have valid roles
      const usersQuery = collection(db, "users");
      const usersSnapshot = await getDocs(usersQuery);

      const validRoles: UserRole[] = ["state_admin", "district_officer"];
      let usersWithInvalidRoles = 0;

      usersSnapshot.forEach((doc) => {
        const user = doc.data() as User;
        if (!validRoles.includes(user.role)) {
          usersWithInvalidRoles++;
        }
      });

      if (usersWithInvalidRoles > 0) {
        errors.push(`${usersWithInvalidRoles} users still have invalid roles`);
      }

      // Check if all districts have assigned officers
      const districtsQuery = collection(db, "districts");
      const districtsSnapshot = await getDocs(districtsQuery);

      let districtsWithoutOfficers = 0;
      districtsSnapshot.forEach((doc) => {
        const district = doc.data() as District;
        if (!district.officerId) {
          districtsWithoutOfficers++;
        }
      });

      if (districtsWithoutOfficers > 0) {
        warnings.push(
          `${districtsWithoutOfficers} districts do not have assigned officers`
        );
      }

      // Check if all issues have district assignments
      const issuesQuery = collection(db, "reports");
      const issuesSnapshot = await getDocs(issuesQuery);

      let issuesWithoutDistricts = 0;
      issuesSnapshot.forEach((doc) => {
        const issue = doc.data() as Issue;
        if (!issue.districtId) {
          issuesWithoutDistricts++;
        }
      });

      if (issuesWithoutDistricts > 0) {
        errors.push(
          `${issuesWithoutDistricts} issues do not have district assignments`
        );
      }

      return {
        isValid: errors.length === 0,
        errors,
        warnings,
      };
    } catch (error) {
      return {
        isValid: false,
        errors: [
          error instanceof Error
            ? error.message
            : "Unknown error during validation",
        ],
        warnings,
      };
    }
  };

/**
 * Rollback migration by restoring original role structure
 */
export const rollbackMigration = async (): Promise<{
  success: boolean;
  errors: string[];
}> => {
  const errors: string[] = [];

  try {
    // This is a simplified rollback - in production, you'd want to store
    // original data before migration for complete rollback capability

    // Get all users with new roles and revert to a safe legacy role
    const usersQuery = collection(db, "users");
    const usersSnapshot = await getDocs(usersQuery);

    const batch = writeBatch(db);

    usersSnapshot.forEach((doc) => {
      const user = doc.data() as User;

      // Revert to field_officer as a safe default
      // In production, you'd restore from backup data
      if (user.role === "state_admin" || user.role === "district_officer") {
        const userRef = doc.ref;
        batch.update(userRef, {
          role: "field_officer",
          stateId: null,
          districtId: null,
          updatedAt: new Date(),
        });
      }
    });

    await batch.commit();

    return { success: true, errors: [] };
  } catch (error) {
    errors.push(
      error instanceof Error ? error.message : "Unknown rollback error"
    );
    return { success: false, errors };
  }
};

/**
 * Complete migration process with progress tracking
 */
export const runCompleteMigration = async (
  onProgress?: (progress: MigrationProgress) => void
): Promise<{
  success: boolean;
  results: {
    usersMigrated: number;
    departmentsMapped: number;
    issuesMigrated: number;
    workersCreated: number;
  };
  errors: string[];
}> => {
  const errors: string[] = [];
  const results = {
    usersMigrated: 0,
    departmentsMapped: 0,
    issuesMigrated: 0,
    workersCreated: 0,
  };

  try {
    // Step 1: Create geographic structure
    onProgress?.({
      step: "Creating geographic structure",
      completed: 0,
      total: 5,
      errors: [],
    });

    await createDefaultGeographicStructure();

    // Step 2: Map departments to districts
    onProgress?.({
      step: "Mapping departments to districts",
      completed: 1,
      total: 5,
      errors: [],
    });

    const departmentMappings = await mapDepartmentsToDistricts();
    results.departmentsMapped = departmentMappings.length;

    // Step 3: Migrate user roles
    onProgress?.({
      step: "Migrating user roles",
      completed: 2,
      total: 5,
      errors: [],
    });

    const usersNeedingMigration = await getUsersNeedingMigration();
    const userMigrationResults = await Promise.all(
      usersNeedingMigration.map((user) =>
        migrateUserRole(user.id, user.role as LegacyUserRole)
      )
    );

    results.usersMigrated = userMigrationResults.filter(
      (r) => r.success
    ).length;

    // Step 4: Migrate issues with district assignments
    onProgress?.({
      step: "Migrating issues with district assignments",
      completed: 3,
      total: 5,
      errors: [],
    });

    results.issuesMigrated = await migrateIssuesWithDistrictAssignment(
      departmentMappings
    );

    // Step 5: Create worker profiles
    onProgress?.({
      step: "Creating worker profiles",
      completed: 4,
      total: 5,
      errors: [],
    });

    results.workersCreated = await createWorkerProfiles(departmentMappings);

    // Final validation
    onProgress?.({
      step: "Validating migration integrity",
      completed: 5,
      total: 5,
      errors: [],
    });

    const validation = await validateMigrationIntegrity();
    if (!validation.isValid) {
      errors.push(...validation.errors);
    }

    return {
      success: errors.length === 0,
      results,
      errors,
    };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown migration error";
    errors.push(errorMessage);

    return {
      success: false,
      results,
      errors,
    };
  }
};
