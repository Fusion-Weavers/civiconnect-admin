# District Officer Components

This directory contains React components specifically designed for District Officers in the CiviConnect Admin Platform.

## Components

### NewReportsQueue

Displays incoming citizen reports that need to be assigned to workers.

**Features:**

- Sortable by priority, time, or location
- Shows issue details, location, and priority
- Actions: View details, assign task, view location
- Empty state when no reports
- Loading state support

**Props:**

- `reports`: Array of Issue objects with status "Reported"
- `loading`: Boolean for loading state
- `onViewReport`: Callback for viewing report details
- `onAssignTask`: Callback for assigning task to worker
- `onViewLocation`: Callback for viewing location on map

### TaskAssignmentModal

Modal for assigning tasks to available workers with location matching.

**Features:**

- Issue details display
- Worker selection with sorting (distance, availability, performance)
- Task priority configuration
- Deadline setting
- Assignment notes
- Worker performance metrics

**Props:**

- `isOpen`: Boolean to control modal visibility
- `onClose`: Callback to close modal
- `issue`: Issue object to assign
- `availableWorkers`: Array of WorkerProfile objects
- `onAssignTask`: Callback for task assignment
- `loading`: Boolean for loading state

### ActiveTasksBoard

Kanban-style board for tracking active tasks across different statuses.

**Features:**

- Three columns: Assigned, In Progress, Completed
- Task cards with worker information
- Progress tracking for in-progress tasks
- Task actions (view, message worker, reassign)
- Status updates
- Empty states for each column

**Props:**

- `tasks`: Array of Issue objects with worker information
- `workers`: Array of WorkerProfile objects
- `loading`: Boolean for loading state
- `onViewTask`: Callback for viewing task details
- `onMessageWorker`: Callback for messaging worker
- `onUpdateTaskStatus`: Callback for updating task status
- `onReassignTask`: Callback for reassigning task

### VerificationPanel

Panel for reviewing and verifying completed work from workers.

**Features:**

- Completed task list with worker information
- Photo comparison (before/after)
- Verification actions (approve, reject, request rework)
- Worker notes display
- Verification modal with detailed review
- Rejection reasons and feedback

**Props:**

- `completedTasks`: Array of completed Issue objects
- `loading`: Boolean for loading state
- `onApproveTask`: Callback for approving task
- `onRejectTask`: Callback for rejecting task
- `onRequestRework`: Callback for requesting rework
- `onViewTaskDetails`: Callback for viewing task details
- `onMessageWorker`: Callback for messaging worker

## Usage Example

```tsx
import {
  NewReportsQueue,
  TaskAssignmentModal,
  ActiveTasksBoard,
  VerificationPanel,
} from "@/components/district-officer";

function DistrictIssuesPage() {
  const [newReports, setNewReports] = useState<Issue[]>([]);
  const [activeTasks, setActiveTasks] = useState<Issue[]>([]);
  const [completedTasks, setCompletedTasks] = useState<Issue[]>([]);
  const [workers, setWorkers] = useState<WorkerProfile[]>([]);

  return (
    <div>
      <NewReportsQueue
        reports={newReports}
        onViewReport={handleViewReport}
        onAssignTask={handleAssignTask}
        onViewLocation={handleViewLocation}
      />

      <ActiveTasksBoard
        tasks={activeTasks}
        workers={workers}
        onViewTask={handleViewTask}
        onMessageWorker={handleMessageWorker}
        onUpdateTaskStatus={handleUpdateTaskStatus}
        onReassignTask={handleReassignTask}
      />

      <VerificationPanel
        completedTasks={completedTasks}
        onApproveTask={handleApproveTask}
        onRejectTask={handleRejectTask}
        onRequestRework={handleRequestRework}
        onViewTaskDetails={handleViewTaskDetails}
        onMessageWorker={handleMessageWorker}
      />
    </div>
  );
}
```

## Requirements Fulfilled

These components fulfill the following requirements from the specification:

- **Requirement 2.2**: District Officer receives citizen reports and assigns them to available workers
- **Requirement 2.3**: District Officer assigns tasks with location and skills matching
- **Requirement 2.4**: District Officer sets task priority and notifies workers
- **Requirement 3.1**: District Officer verifies completed work with before/after photos
- **Requirement 3.2**: District Officer can approve, reject, or request rework

## Testing

Each component includes comprehensive tests covering:

- Rendering without errors
- Loading states
- Empty states
- User interactions
- Prop validation

Run tests with:

```bash
npm run test
```
