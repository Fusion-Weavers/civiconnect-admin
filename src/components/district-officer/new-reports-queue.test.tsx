import { render, screen } from "@testing-library/react";
import { NewReportsQueue } from "./new-reports-queue";
import { Issue } from "@/lib/types";

const mockReports: Issue[] = [
  {
    id: "test-1",
    title: "Test Issue",
    description: "Test description",
    category: "PublicWorks",
    status: "Reported",
    priority: "High",
    location: {
      address: "123 Test Street",
      lat: 40.7128,
      lng: -74.006,
      districtId: "district-1",
    },
    images: ["test.jpg"],
    districtId: "district-1",
    createdAt: new Date(),
    updatedAt: new Date(),
    userId: "user-1",
  },
];

describe("NewReportsQueue", () => {
  it("renders without crashing", () => {
    render(
      <NewReportsQueue
        reports={mockReports}
        onViewReport={() => {}}
        onAssignTask={() => {}}
        onViewLocation={() => {}}
      />
    );

    expect(screen.getByText("New Reports Queue")).toBeInTheDocument();
    expect(screen.getByText("Test Issue")).toBeInTheDocument();
  });

  it("shows empty state when no reports", () => {
    render(
      <NewReportsQueue
        reports={[]}
        onViewReport={() => {}}
        onAssignTask={() => {}}
        onViewLocation={() => {}}
      />
    );

    expect(screen.getByText("No new reports")).toBeInTheDocument();
  });

  it("shows loading state", () => {
    render(
      <NewReportsQueue
        reports={[]}
        loading={true}
        onViewReport={() => {}}
        onAssignTask={() => {}}
        onViewLocation={() => {}}
      />
    );

    expect(screen.getByText("New Reports Queue")).toBeInTheDocument();
  });
});
