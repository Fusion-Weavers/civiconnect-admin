# Location-Based Issue Routing System

## Overview

The CiviConnect Location-Based Issue Routing System automatically routes citizen issue reports to the appropriate state and district workers based on location data (address, pincode, latitude/longitude). This ensures issues are handled by the correct local authorities quickly and efficiently.

## Key Features

### 🎯 **Automatic Routing**
- Routes issues to correct state and district based on pincode/location
- Multiple routing methods with confidence levels
- Automatic worker assignment with load balancing

### 📍 **Location Detection Methods**
1. **Pincode Mapping** (High Confidence)
   - Direct mapping of 6-digit pincodes to districts
   - Most accurate method for Indian addresses
   
2. **Address Parsing** (Medium Confidence)
   - Extracts state/district names from address text
   - Handles various address formats and spellings
   
3. **Geocoding** (Medium Confidence)
   - Uses latitude/longitude coordinates
   - Geographic boundary checking
   
4. **Fallback** (Low Confidence)
   - Default routing when other methods fail
   - Assigns to main district of identified state

### ⚖️ **Load Balancing**
- Distributes issues evenly among available workers
- Prevents worker overload (max 10 issues per worker)
- Real-time worker availability checking

## System Architecture

```
Citizen App Report → Location Routing Service → Auto Assignment → Worker Notification
                                ↓
                    Firebase Cloud Function (Real-time)
                                ↓
                    Update Issue + Worker Load + Notifications
```

## File Structure

```
src/
├── lib/
│   ├── pincode-mapping.ts           # Pincode to district mapping
│   ├── location-routing-service.ts   # Core routing logic
│   └── cloud-functions/
│       └── auto-routing.ts          # Firebase Cloud Function
├── components/admin/
│   └── LocationRoutingManager.tsx   # Admin UI for routing management
├── hooks/
│   └── use-location-routing.tsx     # React hook for client-side usage
└── scripts/
    └── test-location-routing.ts     # Testing and demonstration script
```

## Usage Examples

### Example Report (From Your Firebase)
```json
{
  "id": "236083",
  "category": {
    "main": "codeEnforcement",
    "sub": "unpermitted_construction"
  },
  "location": {
    "address": "null, Kolkata, West Bengal 700047, India",
    "lat": 22.4829383,
    "lng": 88.3691371
  }
}
```

**Routing Result:**
- **State:** WB_admin (West Bengal)
- **District:** WB_kolkata (Kolkata)
- **Method:** pincode (700047 → Kolkata)
- **Confidence:** high
- **Auto-assigned to:** Code Enforcement worker in Kolkata

### Client-Side Usage

```typescript
import { useLocationRouting } from '@/hooks/use-location-routing';

function IssueProcessor() {
  const { routeLocation, autoAssignIssue } = useLocationRouting();
  
  const processNewIssue = async (issueData) => {
    // Route the location
    const routing = await routeLocation(issueData.location);
    
    // Auto-assign to worker
    const assignment = await autoAssignIssue(
      issueData.id,
      issueData.location,
      issueData.category
    );
  };
}
```

### Server-Side (Cloud Function)

```typescript
// Automatically triggered when new report is created
export const autoRouteNewIssue = onDocumentCreated('reports/{reportId}', async (event) => {
  const reportData = event.data.data();
  
  // Auto-assign the issue
  await locationRouter.autoAssignIssue(
    event.params.reportId,
    reportData.location,
    reportData.category
  );
});
```

## Current Coverage

### West Bengal (Complete)
- **23 Districts:** All major districts covered
- **Pincode Range:** 700xxx-743xxx
- **Key Cities:** Kolkata, Howrah, Darjeeling, etc.

### Extensible for All India
- Easy to add new states and districts
- Consistent ID format: `{STATE}_{district}`
- Scalable pincode mapping system

## Configuration

### Adding New States

1. **Update Pincode Mapping** (`pincode-mapping.ts`)
```typescript
export const maharashtraPincodes = {
  "400001": "MH_mumbai",
  "411001": "MH_pune",
  // ... more pincodes
};
```

2. **Update District to State Mapping**
```typescript
export const districtToState = {
  "MH_mumbai": "MH_admin",
  "MH_pune": "MH_admin",
  // ... existing mappings
};
```

3. **Deploy Updated Cloud Function**

### Configuration Options

```typescript
// Worker load limits
const MAX_ISSUES_PER_WORKER = 10;

// Confidence thresholds
const CONFIDENCE_LEVELS = {
  HIGH: 'pincode',
  MEDIUM: ['geocoding', 'address_parsing'],
  LOW: 'fallback'
};
```

## Admin Dashboard Features

Access at `/admin/location-routing`:

### 📊 **Statistics Dashboard**
- Total issues and routing status
- Confidence level distribution
- State/district breakdown

### 🧪 **Location Testing Tool**
- Test routing for any address/coordinates
- View routing results in real-time
- Confidence and method display

### 🔄 **Batch Operations**
- Update existing issues with routing info
- Progress tracking and error handling
- Bulk operations for data migration

### ⚡ **Quick Actions**
- Sample address testing
- Statistics refresh
- System health monitoring

## Firebase Setup

### Required Collections
```
reports/          # Citizen issue reports
workers/          # Worker profiles with districts
states/           # State admin data
districts/        # District information
worker_notifications/  # Assignment notifications
```

### Required Indexes
```javascript
// reports collection
{
  "fields": [
    { "fieldPath": "stateId", "order": "ASCENDING" },
    { "fieldPath": "status", "order": "ASCENDING" }
  ]
},
{
  "fields": [
    { "fieldPath": "districtId", "order": "ASCENDING" },
    { "fieldPath": "status", "order": "ASCENDING" }
  ]
}
```

### Cloud Function Deployment
```bash
# Deploy routing functions
firebase deploy --only functions:autoRouteNewIssue,functions:handleIssueStatusUpdate
```

## Data Flow

### 1. Issue Creation
```
Citizen App → Creates report with location → Firebase Firestore
```

### 2. Automatic Routing (Cloud Function)
```
New Report → Extract location → Route to state/district → Find available worker
```

### 3. Assignment
```
Select worker → Update issue → Update worker load → Send notification
```

### 4. Dashboard Queries
```
State Admin → Query by stateId → See all state issues
District Officer → Query by districtId → See district issues
```

## Performance Optimizations

### 🚀 **Efficient Queries**
- State-first filtering reduces query size
- Indexed queries for fast retrieval
- Batch operations for bulk updates

### 💾 **Caching Strategy**
- Pincode mapping cached in memory
- Worker availability cached for 5 minutes
- District boundaries pre-computed

### 📊 **Load Balancing**
- Real-time worker load tracking
- Prevents overloading individual workers
- Automatic redistribution when needed

## Testing

### Run Location Routing Tests
```bash
cd src/scripts
npx ts-node test-location-routing.ts
```

### Test Scenarios Included
- Kolkata with pincode (high confidence)
- Howrah with pincode (high confidence)
- Address parsing without pincode (medium confidence)
- Geocoding fallback (medium confidence)
- Unknown location fallback (low confidence)

## Monitoring & Analytics

### Key Metrics
- **Routing Success Rate:** % of issues successfully routed
- **Confidence Distribution:** High/Medium/Low confidence percentages
- **Assignment Speed:** Time from report to worker assignment
- **Worker Load Balance:** Distribution of issues per worker

### Error Handling
- Fallback routing for unknown locations
- Graceful degradation when workers unavailable
- Detailed error logging for debugging

## Future Enhancements

### 🌍 **Multi-Language Support**
- Address parsing in regional languages
- Hindi, Bengali, Tamil address support

### 🤖 **AI-Enhanced Routing**
- Machine learning for better address parsing
- Historical pattern analysis
- Predictive assignment based on workload trends

### 📱 **Real-Time Updates**
- WebSocket connections for live updates
- Real-time worker availability
- Instant assignment notifications

### 🎯 **Advanced Matching**
- Skill-based worker assignment
- Priority-based routing
- Emergency escalation paths

## Support

For questions or issues with the location routing system:

1. Check the admin dashboard at `/admin/location-routing`
2. Review Cloud Function logs in Firebase Console
3. Test specific addresses using the testing tool
4. Check Firestore indexes and security rules

## API Reference

### LocationRoutingService Methods

```typescript
// Route a location to state/district
routeLocation(location: LocationInfo): Promise<RouteResult>

// Auto-assign issue to worker
autoAssignIssue(issueId: string, location: LocationInfo, category: Category): Promise<Assignment>

// Get issues for state admin
getIssuesForState(stateId: string, status?: string): Promise<Issue[]>

// Get issues for district officer
getIssuesForDistrict(districtId: string, status?: string): Promise<Issue[]>

// Batch update existing issues
updateExistingIssuesWithRouting(): Promise<number>
```

The Location-Based Issue Routing System ensures efficient, accurate, and automatic distribution of citizen issues to the appropriate local authorities, improving response times and citizen satisfaction.