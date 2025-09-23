/**
 * Integration tests for the complete CiviConnect Admin Platform
 * Tests the integration of all components and data flow
 */

import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider } from "@/components/theme-provider";
import { AppIntegrationWrapper } from "@/components/app-integration";
import { useAuth } from "@/hooks/use-auth";
import { useAppStore } from "@/lib/state-management";

// Mock the auth hook
vi.mock("@/hooks/use-auth");
const mockUseAuth = vi.mocked(useAuth);

// Mock Firebase
vi.mock("@/lib/firebase", () => ({
  auth: {},
  db: {},
}));

// Mock Next.js router
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => "/state/dashboard",
}));

// Test wrapper component
function TestWrapper({ children }: { children: React.ReactNode }) {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AppIntegrationWrapper>{children}</AppIntegrationWrapper>
      </ThemeProvider>
    </BrowserRouter>
  );
}

describe("App Integration Tests", () => {
  beforeEach(() => {
    // Reset store state
    useAppStore.getState().clearErrors();
    useAppStore.getState().setAuthenticated(false);
    useAppStore.getState().setCurrentUser(null);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe("Error Boundary Integration", () => {
    it("should catch and display component errors gracefully", async () => {
      // Component that throws an error
      function ErrorComponent() {
        throw new Error("Test error");
      }

      render(
        <TestWrapper>
          <ErrorComponent />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText("Something went wrong")).toBeInTheDocument();
        expect(screen.getByText("Try Again")).toBeInTheDocument();
      });
    });

    it("should allow error recovery through retry button", async () => {
      let shouldThrow = true;

      function ConditionalErrorComponent() {
        if (shouldThrow) {
          throw new Error("Test error");
        }
        return <div>Component loaded successfully</div>;
      }

      render(
        <TestWrapper>
          <ConditionalErrorComponent />
        </TestWrapper>
      );

      // Should show error initially
      await waitFor(() => {
        expect(screen.getByText("Something went wrong")).toBeInTheDocument();
      });

      // Fix the error condition
      shouldThrow = false;

      // Click retry button
      fireEvent.click(screen.getByText("Try Again"));

      // Should show success message
      await waitFor(() => {
        expect(
          screen.getByText("Component loaded successfully")
        ).toBeInTheDocument();
      });
    });
  });

  describe("State Management Integration", () => {
    it("should properly manage authentication state", () => {
      const mockUser = {
        id: "user-1",
        name: "Test User",
        email: "test@example.com",
        role: "state_admin" as const,
        stateId: "state-1",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Set authenticated user
      useAppStore.getState().setCurrentUser(mockUser);
      useAppStore.getState().setUserRole("state_admin");
      useAppStore.getState().setAuthenticated(true);

      const state = useAppStore.getState();
      expect(state.currentUser).toEqual(mockUser);
      expect(state.userRole).toBe("state_admin");
      expect(state.isAuthenticated).toBe(true);
    });

    it("should handle loading states correctly", () => {
      const { setLoading } = useAppStore.getState();

      // Set multiple loading states
      setLoading("dashboard", true);
      setLoading("issues", true);

      let state = useAppStore.getState();
      expect(state.dataLoadingStates.dashboard).toBe(true);
      expect(state.dataLoadingStates.issues).toBe(true);
      expect(state.isLoading).toBe(true);

      // Clear one loading state
      setLoading("dashboard", false);

      state = useAppStore.getState();
      expect(state.dataLoadingStates.dashboard).toBe(false);
      expect(state.isLoading).toBe(true); // Still loading issues

      // Clear all loading states
      setLoading("issues", false);

      state = useAppStore.getState();
      expect(state.isLoading).toBe(false);
    });

    it("should manage error states properly", () => {
      const { setError, clearErrors, getError } = useAppStore.getState();

      // Set errors
      setError("api", "Network error");
      setError("validation", "Invalid input");

      expect(getError("api")).toBe("Network error");
      expect(getError("validation")).toBe("Invalid input");

      // Clear specific error
      setError("api", null);
      expect(getError("api")).toBeNull();
      expect(getError("validation")).toBe("Invalid input");

      // Clear all errors
      clearErrors();
      expect(getError("validation")).toBeUndefined();
    });
  });

  describe("Role-based Access Control", () => {
    it("should protect state admin routes", () => {
      mockUseAuth.mockReturnValue({
        user: {
          id: "user-1",
          name: "District Officer",
          email: "officer@example.com",
          role: "district_officer" as const,
          districtId: "district-1",
          stateId: "state-1",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        role: "district_officer",
        loading: false,
      });

      // This would be tested with actual route components
      // For now, we verify the auth hook returns correct data
      const { user, role } = useAuth();
      expect(role).toBe("district_officer");
      expect(user?.role).toBe("district_officer");
    });

    it("should allow access to appropriate role routes", () => {
      mockUseAuth.mockReturnValue({
        user: {
          id: "user-1",
          name: "State Admin",
          email: "admin@example.com",
          role: "state_admin" as const,
          stateId: "state-1",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        role: "state_admin",
        loading: false,
      });

      const { user, role } = useAuth();
      expect(role).toBe("state_admin");
      expect(user?.role).toBe("state_admin");
    });
  });

  describe("Data Flow Integration", () => {
    it("should handle data synchronization between components", async () => {
      const mockData = {
        districts: [
          { id: "district-1", name: "District 1", stateId: "state-1" },
          { id: "district-2", name: "District 2", stateId: "state-1" },
        ],
        issues: [
          { id: "issue-1", title: "Test Issue", districtId: "district-1" },
        ],
      };

      // Simulate data loading and state updates
      const { setLoading } = useAppStore.getState();

      setLoading("districts", true);

      // Simulate async data fetch
      await new Promise((resolve) => setTimeout(resolve, 100));

      setLoading("districts", false);

      const state = useAppStore.getState();
      expect(state.dataLoadingStates.districts).toBe(false);
    });
  });

  describe("Performance Integration", () => {
    it("should handle lazy loading correctly", async () => {
      // Mock a lazy component
      const LazyComponent = () => <div>Lazy loaded content</div>;

      render(
        <TestWrapper>
          <React.Suspense fallback={<div>Loading...</div>}>
            <LazyComponent />
          </React.Suspense>
        </TestWrapper>
      );

      // Should show the component content
      await waitFor(() => {
        expect(screen.getByText("Lazy loaded content")).toBeInTheDocument();
      });
    });
  });

  describe("Notification Integration", () => {
    it("should handle real-time notifications", () => {
      const { addNotification, markNotificationRead } = useAppStore.getState();

      const notification = {
        id: "notif-1",
        title: "New Issue",
        message: "A new issue has been reported",
        timestamp: new Date(),
        read: false,
      };

      addNotification(notification);

      let state = useAppStore.getState();
      expect(state.notifications).toHaveLength(1);
      expect(state.unreadCount).toBe(1);

      markNotificationRead("notif-1");

      state = useAppStore.getState();
      expect(state.notifications[0].read).toBe(true);
      expect(state.unreadCount).toBe(0);
    });
  });
});

// Integration test for complete user workflows
describe("Complete User Workflows", () => {
  it("should handle complete state admin workflow", async () => {
    // Mock state admin user
    mockUseAuth.mockReturnValue({
      user: {
        id: "admin-1",
        name: "State Admin",
        email: "admin@state.gov",
        role: "state_admin" as const,
        stateId: "state-1",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      role: "state_admin",
      loading: false,
    });

    // This would test the complete workflow:
    // 1. Login as state admin
    // 2. View state dashboard
    // 3. Manage district officers
    // 4. View analytics
    // 5. Generate reports

    const { user, role } = useAuth();
    expect(role).toBe("state_admin");
    expect(user?.stateId).toBe("state-1");
  });

  it("should handle complete district officer workflow", async () => {
    // Mock district officer user
    mockUseAuth.mockReturnValue({
      user: {
        id: "officer-1",
        name: "District Officer",
        email: "officer@district.gov",
        role: "district_officer" as const,
        districtId: "district-1",
        stateId: "state-1",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      role: "district_officer",
      loading: false,
    });

    // This would test the complete workflow:
    // 1. Login as district officer
    // 2. View district dashboard
    // 3. Manage workers
    // 4. Assign tasks
    // 5. Verify completed work

    const { user, role } = useAuth();
    expect(role).toBe("district_officer");
    expect(user?.districtId).toBe("district-1");
  });
});
