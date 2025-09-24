# CiviConnect Worker App - Integration Testing Guide

## 🧪 Testing Scenarios for Firebase Integration

### 1. **Worker Authentication Testing**

#### Test Data (Use actual seeded workers):
```json
{
  "employeeId": "WB_KOL_PW_001",
  "name": "Arjun Das",
  "email": "arjun.das@civiconnect.gov.in", 
  "password": "Worker@123",
  "department": "Public Works",
  "position": "Field Technician",
  "phone": "+91-9876540101",
  "districtId": "WB_kolkata",
  "stateId": "WB_admin"
}
```

#### Alternative Test Workers:
- **WB_KOL_UT_002**: Priya Sharma (Utilities, currently busy with 1 task)
- **WB_KOL_PR_003**: Suresh Gupta (Parks & Recreation)
- **WB_KOL_PS_004**: Neha Chatterjee (Public Safety)

#### Test Cases:
1. **Valid Login**: Use `WB_KOL_PW_001` with password `Worker@123`
2. **Invalid Employee ID**: Test with non-existent ID like `WB_INVALID_001`
3. **Unverified Worker**: Test account verification flow
4. **Status Updates**: Verify status changes appear in admin dashboard
5. **Wrong Password**: Test with incorrect password

### 2. **Task Assignment Flow Testing**

#### End-to-End Test (CRITICAL - Uses "reports" collection):
1. **Admin Side**: District officer assigns task to worker
2. **Worker Side**: Worker receives notification and sees task in "reports"  
3. **Worker Side**: Worker starts task (status → "In Progress")
4. **Admin Side**: Admin sees real-time status update
5. **Worker Side**: Worker completes task with photos
6. **Admin Side**: Admin verifies completion

#### Sample Task Assignment (Admin Dashboard):
```typescript
// Create test report in admin dashboard - NOTE: "reports" not "issues"!
const testReport = {
  title: "Fix pothole on Park Street",
  description: "Large pothole causing traffic issues near Park Street Metro",
  category: {
    main: "PublicWorks",
    sub: "Road Maintenance"
  },
  priority: "High", 
  status: "Assigned",
  location: {
    address: "Park Street, Kolkata, West Bengal 700016, India",
    lat: 22.5541,
    lng: 88.3420,
    districtId: "WB_kolkata"
  },
  districtId: "WB_kolkata",
  stateId: "WB_admin", 
  assignedTo: "WB_KOL_PW_001", // Arjun Das
  assignedBy: "kolkata_officer_uid",
  assignedAt: new Date(),
  createdAt: new Date(),
  updatedAt: new Date(),
  userId: "citizen_reporter_123",
  attachments: ["https://example.com/before-image.jpg"]
};
```

### 3. **Real-time Synchronization Testing**

#### Test Procedure:
1. Open admin dashboard in browser (`http://localhost:9002`)
2. Open worker app on mobile/emulator
3. Login as district officer and worker respectively
4. Perform actions and verify real-time updates:

| Action (Admin Dashboard) | Expected (Worker App) | Expected (Admin) |
|---|---|---|
| Assign task to worker | Immediate notification + task in list | Task shows "Assigned" |
| Worker starts task | - | Status updates to "In Progress" |
| Worker completes with photos | - | Task shows "Completed" with completion images |
| Admin verifies task | Approval notification | Status shows "Verified" |
| Admin rejects task | Rejection notification with reason | Status shows "Assigned" for rework |

### 4. **Notification Testing**

#### Test Notifications (worker_notifications collection):
```typescript
// Test notification types that worker should receive
const notificationTypes = [
  "task_assigned",     // New task assigned from reports
  "task_approved",     // Task approved by district officer
  "task_rejected",     // Task rejected, needs rework
  "rework_requested",  // Specific rework requested with feedback
  "new_message"        // Message from district officer
];

// Test notification structure
const testNotification = {
  workerId: "WB_KOL_PW_001",
  reportId: "generated_report_id", // Links to reports collection
  type: "task_assigned",
  title: "New Task Assigned",
  message: "You have been assigned: Fix pothole on Park Street",
  status: "unread",
  createdAt: new Date(),
  data: {
    taskPriority: "High",
    location: "Park Street, Kolkata"
  }
};
```

### 5. **Data Validation Testing**

#### Firestore Data Consistency (Critical Collections):
```typescript
// Verify these fields are updated correctly in "reports" collection
const reportDataValidation = {
  id: "auto-generated firestore document ID",
  title: "string",
  description: "string", 
  category: "object with main/sub OR string for legacy",
  status: "Reported|Assigned|In Progress|Completed|Verified|Closed",
  priority: "Low|Medium|High|Critical",
  location: {
    address: "full address string",
    lat: "number (latitude)",
    lng: "number (longitude)", 
    districtId: "WB_kolkata (auto-assigned)"
  },
  districtId: "WB_kolkata",
  stateId: "WB_admin",
  assignedTo: "worker employeeId",
  assignedAt: "Date object", 
  completedAt: "Date when completed",
  completionImages: "array of image URLs",
  completionNotes: "worker's completion notes",
  attachments: "array of original image URLs",
  userId: "original citizen reporter ID"
};

const workerDataValidation = {
  employeeId: "WB_KOL_PW_001",
  currentStatus: "available|busy|offline",
  activeTasksCount: "number >= 0",
  completedTasksCount: "increments on completion",
  lastActivity: "updates on every action",
  averageCompletionTime: "calculated properly in hours",
  districtId: "WB_kolkata",
  stateId: "WB_admin"
};
```

#### Location-Based Assignment Testing:
```typescript
// Test location routing for different addresses
const locationTests = [
  {
    address: "Park Street, Kolkata, West Bengal 700016, India",
    expectedDistrict: "WB_kolkata",
    method: "address_parsing + pincode"
  },
  {
    address: "Salt Lake City, Kolkata, West Bengal 700064, India", 
    expectedDistrict: "WB_kolkata",
    method: "pincode_mapping"
  },
  {
    coordinates: { lat: 22.4829383, lng: 88.3691371 },
    expectedDistrict: "WB_kolkata", 
    method: "geocoding"
  }
];
```

## 📋 Integration Checklist

### ✅ Firebase Setup
- [ ] Same Firebase project as admin dashboard (`civic-report-35938`)
- [ ] Firestore database properly configured
- [ ] Storage bucket for images enabled (`civic-report-35938.firebasestorage.app`)
- [ ] Security rules implemented for worker access
- [ ] Composite indexes created for optimal queries

### ✅ Authentication  
- [ ] Worker login with employeeId works
- [ ] Password validation (`Worker@123`) successful
- [ ] Worker profile retrieval from `workers` collection
- [ ] Status updates reflect in admin dashboard real-time
- [ ] Logout updates status to offline

### ✅ Task Management
- [ ] Worker receives assigned tasks from `reports` collection
- [ ] Real-time task updates using `onSnapshot`
- [ ] Task status changes sync to admin dashboard
- [ ] Completion photos upload to Firebase Storage
- [ ] Worker statistics update correctly in `workers` doc

### ✅ Notifications
- [ ] Push notifications work for task assignments
- [ ] Real-time notification updates from `worker_notifications`
- [ ] Mark as read functionality updates Firestore
- [ ] Unread count accurate and real-time

### ✅ Real-time Features
- [ ] Task assignments appear immediately on worker device
- [ ] Status changes sync in <2 seconds between apps
- [ ] Admin can see worker activity live in dashboard
- [ ] Worker online/offline status accurate

### ✅ Location Services
- [ ] GPS coordinates captured for completion verification
- [ ] Navigation integration to task location
- [ ] Location-based task filtering works correctly
- [ ] Address parsing and district assignment functional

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
// Ensure proper onSnapshot usage with error handling
const unsubscribe = onSnapshot(
  query(collection(db, 'reports'), where('assignedTo', '==', workerId)),
  (snapshot) => {
    const tasks = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      assignedAt: doc.data().assignedAt?.toDate(),
      createdAt: doc.data().createdAt?.toDate()
    }));
    setTasks(tasks);
  },
  (error) => {
    console.error('Real-time sync error:', error);
    // Fallback to manual refresh
  }
);
```

### Issue 2: Authentication Failures
**Symptoms**: Worker login fails with correct credentials
**Solution**: Check collection name and document structure
```typescript
// Correct: Use exact employeeId as document ID
const workerDoc = await getDoc(doc(db, 'workers', 'WB_KOL_PW_001'));

// Wrong: Don't use email or other fields
// const workerDoc = await getDoc(doc(db, 'workers', 'arjun.das@civiconnect.gov.in'));
```

### Issue 3: Tasks Not Loading
**Symptoms**: Worker sees empty task list despite assignments
**Root Cause**: Using wrong collection name
**Solution**:
```typescript
// CORRECT: Use "reports" collection
const tasksQuery = query(
  collection(db, 'reports'), // <- CRITICAL
  where('assignedTo', '==', workerId)
);

// WRONG: Don't use "issues" collection  
// collection(db, 'issues') // <- This will fail
```

### Issue 4: Category Data Mismatch
**Symptoms**: Categories display as "[object Object]"
**Solution**: Handle nested category structure
```typescript
// Handle both nested and flat category structures
const getCategory = (categoryData) => {
  if (typeof categoryData === 'object' && categoryData?.main) {
    return categoryData.main; // New format: {main: "PublicWorks", sub: "Roads"}
  }
  return categoryData || 'Other'; // Legacy format: "PublicWorks"
};
```

### Issue 5: Image Upload Failures  
**Symptoms**: Completion photos fail to upload
**Solution**: Check storage path and permissions
```typescript
// Correct storage path structure
const filename = `completion-images/${workerId}/${reportId}/image_${index}_${timestamp}.jpg`;
const storageRef = ref(storage, filename);

// Verify Firebase Storage rules allow uploads:
// match /completion-images/{workerId}/{reportId}/{imageId} {
//   allow read, write: if request.auth != null;
// }
```

### Issue 6: Missing Firestore Indexes
**Symptoms**: Queries fail or are extremely slow
**Solution**: Add required composite indexes
```bash
# Deploy indexes to Firestore
firebase deploy --only firestore:indexes

# Critical indexes for worker app:
# - reports: assignedTo + status + createdAt
# - worker_notifications: workerId + status + createdAt  
# - workers: districtId + currentStatus
```

### Issue 7: Location Assignment Not Working
**Symptoms**: Tasks don't appear for workers in their district
**Solution**: Verify location routing and district assignment
```typescript
// Check if report has proper district assignment
const reportWithDistrict = {
  ...reportData,
  districtId: "WB_kolkata",     // Must match worker's district
  stateId: "WB_admin",          // Must match worker's state
  location: {
    address: "Full address with pincode",
    lat: 22.4829383,
    lng: 88.3691371, 
    districtId: "WB_kolkata"    // Auto-assigned by location service
  }
};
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