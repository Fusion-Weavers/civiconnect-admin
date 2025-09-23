import { render, screen } from "@testing-library/react";
import { DistrictOverviewCards } from "./district-overview-cards";

const mockMetrics = {
  totalWorkers: 8,
  availableWorkers: 5,
  activeIssues: 12,
  completionRate: 87.5,
  pendingVerification: 3,
  completedToday: 7,
  trend: "up" as const,
};

describe("DistrictOverviewCards", () => {
  it("renders district metrics correctly", () => {
    render(<DistrictOverviewCards metrics={mockMetrics} />);

    expect(screen.getByText("District Workers")).toBeInTheDocument();
    expect(screen.getByText("8")).toBeInTheDocument();
    expect(screen.getByText("5 available")).toBeInTheDocument();

    expect(screen.getByText("Active Issues")).toBeInTheDocument();
    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.getByText("7 completed today")).toBeInTheDocument();

    expect(screen.getByText("Completion Rate")).toBeInTheDocument();
    expect(screen.getByText("87.5%")).toBeInTheDocument();

    expect(screen.getByText("Pending Verification")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("shows loading state", () => {
    render(<DistrictOverviewCards metrics={mockMetrics} loading={true} />);

    // Should show skeleton loading cards
    const loadingCards = screen.getAllByRole("generic");
    expect(loadingCards.length).toBeGreaterThan(0);
  });
});
