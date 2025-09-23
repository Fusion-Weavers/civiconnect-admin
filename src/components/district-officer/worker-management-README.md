# Worker Management System for District Officers

This module implements a comprehensive worker management system for District Officers, allowing them to manage their district's workers, track performance, and communicate with their team.

## Components

### 1. WorkerDirectoryTable

A comprehensive table view displaying all workers in the district with their current status, active tasks, and performance metrics.

**Features:**

- Sortable columns (name, status, performance, last activity)
- Real-time status indicators (available, busy, offline)
- Current task information with priority and location
- Performance metrics with trend indicators
- Quick actions (message, view profile, assign task, update status)
- Responsive design for mobile and desktop

**Props:**

- `workers`: Array of worker profiles with extended data
- `loading`: Loading state indicator
- `onViewProfile`: Callback for viewing worker profile
- `onMessageWorker`: Callback for messaging worker
- `onAssignTask`: Callback for task assignment
- `onUpdateStatus`: Callback for status updates

### 2. WorkerProfileModal

A detailed modal view showing comprehensive worker information across multiple tabs.

**Features:**

- **Overview Tab**: Basic information, current task, and quick stats
- **Performance Tab**: Detailed performance metrics with trends and insights
- **History Tab**: Recent task history with completion details
- Quick actions for messaging and task assignment
- Performance trend indicators and insights

**Props:**

- `workerId`: Worker identifier
- `worker`: Worker profile with extended data
- `open`: Modal visibility state
- `onClose`: Close callback
- `onMessageWorker`: Callback for messaging
- `onAssignTask`: Callback for task assignment

### 3. WorkerCommunicationModal

A real-time messaging interface for communication between District Officers and workers.

**Features:**

- Real-time message history
- Message type selection (normal/urgent)
- File attachment support
- Task reference integration
- Message status indicators (sent/delivered/read)
- Current task information display
- Quick communication actions (call, video)

**Props:**

- `workerId`: Worker identifier
- `worker`: Worker profile
- `open`: Modal visibility state
- `onClose`: Close callback

### 4. WorkerPerformanceMetrics

A comprehensive performance tracking component with charts and insights.

**Features:**

- Key performance indicators (KPIs)
- Performance trend charts
- Quality metrics visualization
- Automated performance insights
- Comparison with previous periods
- Visual progress indicators

**Props:**

- `worker`: Worker profile with performance data
- `timeframe`: Performance timeframe (month/quarter/year)

## Data Models

### Extended Worker Profile

```typescript
interface WorkerWithExtendedData extends WorkerProfile {
  currentTask?: {
    id: string;
    title: string;
    location: string;
    priority: "Low" | "Medium" | "High" | "Critical";
    assignedAt: Date;
    estimatedCompletion?: Date;
  };
  taskHistory?: Issue[];
  performanceMetrics?: {
    thisMonth: {
      tasksCompleted: number;
      averageRating: number;
      onTimeCompletion: number;
    };
    lastMonth: {
      tasksCompleted: number;
      averageRating: number;
      onTimeCompletion: number;
    };
  };
}
```

### Message Interface

```typescript
interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: "district_officer" | "worker";
  content: string;
  type: "text" | "image" | "location" | "task_update";
  timestamp: Date;
  status: "sent" | "delivered" | "read";
  attachments?: Array<{
    type: "image" | "document";
    url: string;
    name: string;
  }>;
  taskReference?: {
    taskId: string;
    taskTitle: string;
    status: string;
  };
}
```

## Usage

### Basic Implementation

```tsx
import {
  WorkerDirectoryTable,
  WorkerProfileModal,
  WorkerCommunicationModal,
} from "@/components/district-officer";

function WorkersPage() {
  const [workers, setWorkers] = useState(mockWorkers);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [communicationWorker, setCommunicationWorker] = useState(null);

  return (
    <div>
      <WorkerDirectoryTable
        workers={workers}
        onViewProfile={setSelectedWorker}
        onMessageWorker={setCommunicationWorker}
        onAssignTask={handleAssignTask}
        onUpdateStatus={handleUpdateStatus}
      />

      {selectedWorker && (
        <WorkerProfileModal
          workerId={selectedWorker}
          worker={workers.find((w) => w.employeeId === selectedWorker)}
          open={!!selectedWorker}
          onClose={() => setSelectedWorker(null)}
        />
      )}

      {communicationWorker && (
        <WorkerCommunicationModal
          workerId={communicationWorker}
          worker={workers.find((w) => w.employeeId === communicationWorker)}
          open={!!communicationWorker}
          onClose={() => setCommunicationWorker(null)}
        />
      )}
    </div>
  );
}
```

## Features Implemented

### ✅ Worker Status Management

- Real-time status tracking (available, busy, offline)
- Status update functionality
- Last activity tracking

### ✅ Performance Tracking

- Task completion metrics
- Average rating tracking
- On-time completion rates
- Performance trend analysis
- Automated insights and recommendations

### ✅ Communication System

- Real-time messaging interface
- Message type prioritization (urgent messages)
- File attachment support
- Task reference integration
- Message status tracking

### ✅ Task Management Integration

- Current task display
- Task history tracking
- Task assignment interface
- Performance correlation with task completion

### ✅ Responsive Design

- Mobile-optimized interfaces
- Touch-friendly controls
- Adaptive layouts for different screen sizes

## Requirements Satisfied

This implementation satisfies the following requirements from the specification:

- **4.1**: Worker status tracking and availability management
- **4.2**: Performance metrics display and tracking
- **4.3**: Communication interface between District Officers and workers
- **4.4**: Worker performance tracking and metrics display

## Testing

The system includes comprehensive tests covering:

- Component rendering and data display
- User interactions and callbacks
- Performance metrics calculations
- Communication interface functionality

Run tests with:

```bash
npm test worker-management.test.tsx
```

## Future Enhancements

- Real-time WebSocket integration for live updates
- Push notifications for urgent messages
- Advanced performance analytics with machine learning insights
- Integration with GPS tracking for field workers
- Automated task assignment based on worker availability and location
