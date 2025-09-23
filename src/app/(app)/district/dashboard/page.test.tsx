import { render, screen } from "@testing-library/react";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import DistrictDashboard from "./page";

// Mock the hooks
jest.mock("@/hooks/use-auth");
jest.mock("next/navigation");
jest.mock("@/hooks/use-toast", () => ({
  useToast: () => ({
    toast: jest.fn(),
  }),
}));

const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;
const mockUseRouter = useRouter as jest.MockedFunction<typeof useRouter>;

describe("DistrictDashboard", () => {
  const mockPush = jest.fn();

  beforeEach(() => {
    mockUseRouter.mockReturnValue({
      push: mockPush,
    } as any);
  });

  it("renders dashboard for district officer", async () => {
    mockUseAuth.mockReturnValue({
      user: { id: "1", name: "Test Officer", role: "district_officer" },
      role: "district_officer",
      loading: false,
    } as any);

    render(<DistrictDashboard />);

    expect(screen.getByText("District Officer Dashboard")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Manage your district's workers, issues, and daily operations"
      )
    ).toBeInTheDocument();
  });

  it("redirects non-district officers", () => {
    mockUseAuth.mockReturnValue({
      user: { id: "1", name: "Test User", role: "state_admin" },
      role: "state_admin",
      loading: false,
    } as any);

    render(<DistrictDashboard />);

    expect(mockPush).toHaveBeenCalledWith("/login");
  });

  it("shows loading state", () => {
    mockUseAuth.mockReturnValue({
      user: null,
      role: null,
      loading: true,
    } as any);

    render(<DistrictDashboard />);

    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });
});
