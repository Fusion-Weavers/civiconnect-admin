"use client";

import { useState, useEffect, useCallback } from "react";
import {
  OfficersListView,
  AddOfficerForm,
  OfficerProfileModal,
  EditOfficerForm,
} from "@/components/state-admin";
import { User, District, WorkerProfile, Issue, OfficerWithMetrics } from "@/lib/types";
import { mockOfficersWithMetrics, mockDistricts } from '@/lib/mock-data';
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { db } from "@/lib/firebase";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  orderBy,
  limit,
} from "firebase/firestore";
// Use Lucide icons only (already imported in OfficersListView)

// Interface that matches the existing component expectations

// Interface for officer profile modal
interface OfficerWithDetails extends User {
  district: District;
  managedWorkers: WorkerProfile[];
  recentIssues: Issue[];
  performanceMetrics: {
    totalIssues: number;
    completedIssues: number;
    activeIssues: number;
    completionRate: number;
    averageResolutionTime: number;
    performanceTrend: "up" | "down" | "stable";
    monthlyStats: {
      month: string;
      completed: number;
      assigned: number;
    }[];
  };
}

export default function StateOfficersPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [officers, setOfficers] = useState<import('@/lib/types').OfficerWithMetrics[]>(mockOfficersWithMetrics);
  const [districts, setDistricts] = useState<District[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedOfficer, setSelectedOfficer] =
    useState<OfficerWithDetails | null>(null);
  const [editingOfficer, setEditingOfficer] = useState<User | null>(null);

  const loadStateData = useCallback(async () => {
    if (!user?.stateId) return;

    try {
      setLoading(true);

      // Start with mock data to ensure UI shows something
      setOfficers(mockOfficersWithMetrics);

      // Load districts for this state with error handling
      let districtsData: District[] = [];
      try {
        const districtsQuery = query(
          collection(db, "districts"),
          where("stateId", "==", user.stateId)
        );
        const districtsSnapshot = await getDocs(districtsQuery);
        districtsData = districtsSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          lastActivity: doc.data().lastActivity?.toDate() || new Date(),
          createdAt: doc.data().createdAt?.toDate() || new Date(),
          updatedAt: doc.data().updatedAt?.toDate() || new Date(),
        })) as District[];
      } catch (error) {
        console.error("Error loading districts:", error);
        // Continue with empty districts array
      }

      setDistricts(districtsData);

      // If no districts were loaded from Firebase, use mock districts for development/demo
      if (districtsData.length === 0) {
        console.log("No districts found in Firebase, using mock districts for demo");
        setDistricts(mockDistricts);
      }

      // Load district officers with error handling
      let officersSnapshot;
      try {
        const officersQuery = query(
          collection(db, "users"),
          where("role", "==", "district_officer"),
          where("stateId", "==", user.stateId)
        );
        officersSnapshot = await getDocs(officersQuery);
      } catch (error) {
        console.error("Error loading officers, using mock data:", error);
        // Fallback to mock data for development/demo purposes
        setOfficers(mockOfficersWithMetrics);
        setLoading(false);
        return;
      }

      // Only override mock data if Firebase has complete officer data
      if (officersSnapshot.docs.length > 0) {
        // Process officers with simplified metrics (avoid nested queries)
        const officersWithMetrics = officersSnapshot.docs.map((officerDoc) => {
          const officerData = {
            id: officerDoc.id,
            ...officerDoc.data(),
            createdAt: officerDoc.data().createdAt?.toDate() || new Date(),
            updatedAt: officerDoc.data().updatedAt?.toDate() || new Date(),
          } as User;

          // Find the district for this officer
          const district = districtsData.find((d) => d.officerId === officerData.id);

          if (!district) {
            // If no district assigned, create a basic officer entry
            return {
              ...officerData,
              district: {
                id: "",
                name: "Unassigned",
                stateId: user.stateId,
                officerId: "",
                workers: [],
                totalIssues: 0,
                completionRate: 0,
                lastActivity: new Date(),
                createdAt: new Date(),
                updatedAt: new Date(),
              } as District,
              managedWorkersCount: 0,
              activeIssues: 0,
              completedIssues: 0,
              completionRate: 0,
              averageResolutionTime: 0,
              lastActivity: new Date(),
              performanceTrend: "stable" as const,
            } as OfficerWithMetrics;
          }

          // Use basic metrics from district data instead of heavy queries
          return {
            ...officerData,
            district,
            managedWorkersCount: district.workers?.length || 0,
            activeIssues: district.totalIssues || 0,
            completedIssues: Math.floor(
              ((district.totalIssues || 0) * (district.completionRate || 0)) / 100
            ),
            completionRate: district.completionRate || 0,
            averageResolutionTime: 24, // Default value
            lastActivity: district.lastActivity,
            performanceTrend:
              (district.completionRate || 0) >= 75
                ? "up"
                : (district.completionRate || 0) >= 50
                  ? "stable"
                  : ("down" as const),
          } as OfficerWithMetrics;
        });

        // Check if the Firebase data is complete and meaningful
        const hasCompleteData = officersWithMetrics.some(officer =>
          officer.completedIssues > 0 || officer.activeIssues > 0 || officer.managedWorkersCount > 0
        );

        if (hasCompleteData) {
          console.log("Using Firebase officer data");
          setOfficers(officersWithMetrics);
        } else {
          console.log("Firebase officer data incomplete, keeping mock data");
          // Keep the mock data we already set
        }
      } else {
        console.log("No Firebase officers found, using mock data");
        // Keep the mock data we already set
      }
    } catch (error) {
      console.error("Error loading state data:", error);
      // Fallback to mock data on any error
      setOfficers(mockOfficersWithMetrics);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load officers data. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }, [user?.stateId, toast]);

  useEffect(() => {
    if (user?.stateId) {
      loadStateData();
    }
  }, [user?.stateId, loadStateData]);

  const handleViewOfficer = async (officerId: string) => {
    try {
      const officer = officers.find((o) => o.id === officerId);
      if (!officer) return;

      // Load detailed data for the officer with error handling
      let workers: WorkerProfile[] = [];
      let issues: Issue[] = [];

      try {
        // Only load workers if the officer has a district assigned
        if (officer.district.id) {
          const workersQuery = query(
            collection(db, "users"),
            where("role", "==", "worker"),
            where("districtId", "==", officer.district.id),
            limit(20) // Reduced limit for better performance
          );
          const workersSnapshot = await getDocs(workersQuery);
          workers = workersSnapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate() || new Date(),
            updatedAt: doc.data().updatedAt?.toDate() || new Date(),
          })) as unknown as WorkerProfile[];
        }
      } catch (error) {
        console.error("Error loading workers:", error);
        // Continue with empty workers array
      }

      try {
        // Only load issues if the officer has a district assigned
        if (officer.district.id) {
          const issuesQuery = query(
            collection(db, "issues"),
            where("districtId", "==", officer.district.id),
            limit(10) // Reduced limit for better performance
          );
          const issuesSnapshot = await getDocs(issuesQuery);
          issues = issuesSnapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate() || new Date(),
            updatedAt: doc.data().updatedAt?.toDate() || new Date(),
            assignedAt: doc.data().assignedAt?.toDate(),
            completedAt: doc.data().completedAt?.toDate(),
            verifiedAt: doc.data().verifiedAt?.toDate(),
          })) as Issue[];
        }
      } catch (error) {
        console.error("Error loading issues:", error);
        // Continue with empty issues array
      }

      const officerWithDetails: OfficerWithDetails = {
        ...officer,
        managedWorkers: workers,
        recentIssues: issues,
        performanceMetrics: {
          totalIssues: issues.length,
          completedIssues: officer.completedIssues,
          activeIssues: officer.activeIssues,
          completionRate: officer.completionRate,
          averageResolutionTime: officer.averageResolutionTime,
          performanceTrend: officer.performanceTrend,
          monthlyStats: [], // Would need monthly data analysis
        },
      };

      setSelectedOfficer(officerWithDetails);
    } catch (error) {
      console.error("Error loading officer details:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load officer details.",
      });
    }
  };

  const handleEditOfficer = (officerId: string) => {
    const officer = officers.find((o) => o.id === officerId);
    if (officer) {
      setEditingOfficer(officer);
    }
  };

  const handleDeleteOfficer = async (officerId: string) => {
    try {
      // Remove officer from Firestore
      await deleteDoc(doc(db, "users", officerId));

      // Update district to remove officer assignment
      const officer = officers.find((o) => o.id === officerId);
      if (officer && officer.district.id) {
        const districtRef = doc(db, "districts", officer.district.id);
        await updateDoc(districtRef, {
          officerId: "",
          updatedAt: new Date(),
        });
      }

      // Update the local state
      setOfficers((prev) => prev.filter((officer) => officer.id !== officerId));

      toast({
        title: "Success",
        description: "Officer deleted successfully",
      });
    } catch (error) {
      console.error("Error deleting officer:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete officer. Please try again.",
      });
    }
  };

  // Get available districts (not assigned to other officers)
  const availableDistricts = districts.filter((district) => !district.officerId);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-gray-900">
      <div className="px-6 pt-6 pb-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 via-slate-800 to-gray-700 dark:from-white dark:via-slate-100 dark:to-gray-200 bg-clip-text text-transparent tracking-tight">
              Manage District Officers
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
              Oversee officer assignments, profiles, and performance metrics.
            </p>
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg shadow-md hover:bg-primary/90 transition-all"
          >
            {/* Use Lucide Plus icon for consistency */}
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Add New Officer
          </button>
        </div>
      </div>

      <div className="px-6 py-4 space-y-6">
        <div className="relative group bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/60 dark:border-slate-700/60 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"></div>
          <div className="relative p-7">
            <OfficersListView
              officers={officers}
              loading={loading}
              onViewOfficer={handleViewOfficer}
              onEditOfficer={handleEditOfficer}
            />
          </div>
        </div>
      </div>

      <AddOfficerForm
        open={showAddForm}
        onOpenChange={setShowAddForm}
        onSubmit={async (data) => {
          try {
            // Create new officer user document
            const newOfficerData = {
              name: data.name,
              email: data.email,
              phone: data.phone || "",
              role: "district_officer",
              stateId: user?.stateId,
              districtId: data.districtId,
              isActive: true,
              avatarUrl: data.avatarUrl || "",
              createdAt: new Date(),
              updatedAt: new Date(),
            };

            const docRef = await addDoc(collection(db, "users"), newOfficerData);

            // Update district with officer ID
            const districtRef = doc(db, "districts", data.districtId);
            await updateDoc(districtRef, {
              officerId: docRef.id,
              updatedAt: new Date(),
            });

            // Reload data
            await loadStateData();

            toast({
              title: "Success",
              description: "District officer added successfully",
            });
          } catch (error) {
            console.error("Error adding officer:", error);
            throw error;
          }
        }}
        availableDistricts={availableDistricts}
        loading={loading}
      />

      {selectedOfficer && (
        <OfficerProfileModal
          officer={selectedOfficer}
          open={true}
          onOpenChange={(open) => {
            if (!open) setSelectedOfficer(null);
          }}
        />
      )}

      {editingOfficer && (
        <EditOfficerForm
          officer={editingOfficer}
          open={true}
          onOpenChange={(open) => {
            if (!open) setEditingOfficer(null);
          }}
          onSubmit={async (officerId, data) => {
            try {
              const officerRef = doc(db, "users", officerId);
              await updateDoc(officerRef, {
                ...data,
                updatedAt: new Date(),
              });

              // If district changed, update both old and new districts
              const currentOfficer = officers.find((o) => o.id === officerId);
              if (
                currentOfficer &&
                currentOfficer.district.id !== data.districtId
              ) {
                // Remove from old district
                if (currentOfficer.district.id) {
                  const oldDistrictRef = doc(
                    db,
                    "districts",
                    currentOfficer.district.id
                  );
                  await updateDoc(oldDistrictRef, {
                    officerId: "",
                    updatedAt: new Date(),
                  });
                }

                // Add to new district
                const newDistrictRef = doc(db, "districts", data.districtId);
                await updateDoc(newDistrictRef, {
                  officerId: officerId,
                  updatedAt: new Date(),
                });
              }

              // Reload data
              await loadStateData();
              setEditingOfficer(null);

              toast({
                title: "Success",
                description: "Officer updated successfully",
              });
            } catch (error) {
              console.error("Error updating officer:", error);
              throw error;
            }
          }}
          availableDistricts={availableDistricts}
          currentDistrict={districts.find(
            (d) => d.id === editingOfficer.districtId
          )}
          loading={loading}
        />
      )}
    </div>
  );
}
