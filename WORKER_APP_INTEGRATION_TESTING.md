# CiviConnect Worker App - Integration Testing Guide

## 🧪 Testing Scenarios for Firebase Integration

### 1. **Worker Authentication Testing**

#### Test Data (Use seeded workers):
```json
{
  "employeeId": "WB_KOL_PW_001",
  "name": "Arjun Das",
  "department": "Public Works",
  "position": "Field Technician",
  "phone": "+91-9876540101",
  "districtId": "kolkata_officer",
  "stateId": "WB_admin"
}
```

#### Test Cases:
1. **Valid Login**: Use `WB_KOL_PW_001` with password `worker123`
2. **Invalid Employee ID**: Test with non-existent ID
3. **Unverified Worker**: Test with `isVerified: false`
4. **Status Updates**: Verify status changes in admin dashboard

### 2. **Task Assignment Flow Testing**

#### End-to-End Test:
1. **Admin Side**: District officer assigns task to worker
2. **Worker Side**: Worker receives notification and sees task
3. **Worker Side**: Worker starts task (status → "In Progress")
4. **Admin Side**: Admin sees real-time status update
5. **Worker Side**: Worker completes task with photos
6. **Admin Side**: Admin verifies completion

#### Sample Task Assignment (Admin Dashboard):
```typescript
// Create test issue in admin dashboard
const testIssue = {
  title: "Fix pothole on Park Street",
  description: "Large pothole causing traffic issues",
  category: "PublicWorks",
  priority: "High",
  location: {
    address: "Park Street, Kolkata",
    lat: 22.5541,
    lng: 88.3420,
    districtId: "kolkata_officer"
  },
  assignedTo: "WB_KOL_PW_001" // Arjun Das
};
```

### 3. **Real-time Synchronization Testing**

#### Test Procedure:
1. Open admin dashboard in browser
2. Open worker app on mobile/emulator
3. Login as district officer and worker respectively
4. Perform actions and verify real-time updates:

| Action (Admin) | Expected (Worker App) | Expected (Admin) |
|---|---|---|
| Assign task | Immediate notification | Task shows "Assigned" |
| Worker starts task | - | Status updates to "In Progress" |
| Worker completes | - | Task shows "Completed" with photos |
| Admin verifies | Approval notification | Status shows "Verified" |

### 4. **Notification Testing**

#### Test Notifications:
```typescript
// Test notification types that worker should receive
const notificationTypes = [
  "task_assigned",     // New task assigned
  "task_approved",     // Task approved by admin
  "task_rejected",     // Task rejected, needs rework
  "rework_requested",  // Specific rework requested
  "new_message"        // Message from district officer
];
```

### 5. **Data Validation Testing**

#### Firestore Data Consistency:
```typescript
// Verify these fields are updated correctly
const workerDataValidation = {
  currentStatus: ["available", "busy", "offline"],
  activeTasksCount: "number >= 0",
  completedTasksCount: "increments on completion",
  lastActivity: "updates on every action",
  averageCompletionTime: "calculated properly"
};

const issueDataValidation = {
  status: "follows correct flow",
  assignedAt: "set when assigned",
  completedAt: "set when completed",
  completionImages: "array of URLs",
  completionNotes: "worker's notes"
};
```

## 📋 Integration Checklist

### ✅ Firebase Setup
- [ ] Same Firebase project as admin dashboard
- [ ] Firestore database properly configured
- [ ] Storage bucket for images enabled
- [ ] Security rules implemented
- [ ] Indexes created for optimal queries

### ✅ Authentication
- [ ] Worker login with employeeId works
- [ ] Worker profile retrieval successful
- [ ] Status updates reflect in admin dashboard
- [ ] Logout updates status to offline

### ✅ Task Management
- [ ] Worker receives assigned tasks
- [ ] Real-time task updates work
- [ ] Task status changes sync properly
- [ ] Completion photos upload successfully
- [ ] Worker statistics update correctly

### ✅ Notifications
- [ ] Push notifications work
- [ ] Real-time notification updates
- [ ] Mark as read functionality
- [ ] Unread count accurate

### ✅ Real-time Features
- [ ] Task assignments appear immediately
- [ ] Status changes sync in real-time
- [ ] Admin can see worker activity live
- [ ] Offline/online status accurate

## 🔄 Testing Workflow

### Phase 1: Basic Integration
1. Setup Firebase connection
2. Test worker authentication
3. Verify data reading capabilities
4. Test basic CRUD operations

### Phase 2: Real-time Features
1. Test task assignment flow
2. Verify real-time updates
3. Test notification delivery
4. Validate status synchronization

### Phase 3: Complete Workflow
1. End-to-end task completion
2. Image upload and verification
3. Performance monitoring
4. Error handling validation

## 🐛 Common Issues & Solutions

### Issue 1: Real-time Updates Not Working
**Symptoms**: Changes in admin dashboard don't appear in worker app
**Solution**: 
```typescript
// Ensure proper onSnapshot usage
const unsubscribe = onSnapshot(
  query(collection(db, 'issues'), where('assignedTo', '==', workerId)),
  (snapshot) => {
    // Handle updates
  },
  (error) => {
    console.error('Snapshot error:', error);
  }
);
```

### Issue 2: Authentication Failures
**Symptoms**: Worker login fails even with correct credentials
**Solution**:
```typescript
// Check Firestore security rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /workers/{workerId} {
      allow read: if true; // Temporarily for testing
    }
  }
}
```

### Issue 3: Image Upload Failures
**Symptoms**: Completion photos fail to upload
**Solution**:
```typescript
// Check Storage security rules
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /completion-images/{allPaths=**} {
      allow read, write: if true; // Temporarily for testing
    }
  }
}
```

### Issue 4: Missing Indexes
**Symptoms**: Queries fail or are slow
**Solution**: Add to `firestore.indexes.json`:
```json
{
  "indexes": [
    {
      "collectionGroup": "issues",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "assignedTo", "order": "ASCENDING" },
        { "fieldPath": "status", "order": "ASCENDING" }
      ]
    }
  ]
}
```

## 📊 Performance Monitoring

### Key Metrics to Track:
1. **Response Times**: Task loading, image uploads
2. **Real-time Latency**: Time between admin action and worker notification
3. **Offline Behavior**: App functionality without internet
4. **Battery Usage**: Background sync optimization
5. **Data Usage**: Efficient query and caching

### Monitoring Code:
```typescript
// Performance tracking
const trackTaskLoadTime = async (workerId: string) => {
  const startTime = Date.now();
  const tasks = await TaskService.getAssignedTasks(workerId);
  const loadTime = Date.now() - startTime;
  console.log(`Task load time: ${loadTime}ms`);
  return tasks;
};
```

## 🚀 Production Deployment

### Security Hardening:
1. **Authentication**: Implement proper Firebase Auth for workers
2. **Security Rules**: Restrict access based on worker roles
3. **API Keys**: Secure Firebase configuration
4. **Data Validation**: Validate all inputs client and server-side

### Final Security Rules:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Workers can only access their own data
    match /workers/{workerId} {
      allow read, update: if request.auth != null 
        && resource.data.employeeId == request.auth.uid;
    }
    
    // Workers can only see their assigned tasks
    match /issues/{issueId} {
      allow read: if request.auth != null 
        && resource.data.assignedTo == request.auth.uid;
      allow update: if request.auth != null 
        && resource.data.assignedTo == request.auth.uid
        && request.resource.data.status in ['In Progress', 'Completed'];
    }
    
    // Workers can access their notifications
    match /worker_notifications/{notificationId} {
      allow read, update: if request.auth != null 
        && resource.data.workerId == request.auth.uid;
    }
  }
}
```

This comprehensive testing and integration guide ensures your worker app will work perfectly with the admin dashboard Firebase structure!