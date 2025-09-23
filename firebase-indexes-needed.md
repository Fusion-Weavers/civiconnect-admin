# Firebase Firestore Indexes Required

Based on the queries in our application, we need the following composite indexes:

## For Users Collection

1. **State Officers Query**: 
   - Collection: `users`
   - Fields: `role` (Ascending), `stateId` (Ascending)
   - Used in: State admin dashboard to list district officers

2. **District Workers Query**:
   - Collection: `users` 
   - Fields: `role` (Ascending), `districtId` (Ascending)
   - Used in: District officer dashboard to list workers

## For Issues Collection

3. **State Issues Query**:
   - Collection: `issues`
   - Fields: `stateId` (Ascending), `createdAt` (Descending)
   - Used in: State analytics and reporting

4. **District Issues Query**:
   - Collection: `issues`
   - Fields: `districtId` (Ascending), `status` (Ascending), `createdAt` (Descending)
   - Used in: District performance metrics

## To Create These Indexes:

### Option 1: Firebase Console
1. Go to Firebase Console → Firestore Database → Indexes
2. Click "Create Index"
3. Add the collection and field combinations above

### Option 2: Firebase CLI
```bash
firebase deploy --only firestore:indexes
```

### Option 3: Manual firestore.indexes.json
Add to your `firestore.indexes.json`:

```json
{
  "indexes": [
    {
      "collectionGroup": "users",
      "queryScope": "COLLECTION",
      "fields": [
        {"fieldPath": "role", "order": "ASCENDING"},
        {"fieldPath": "stateId", "order": "ASCENDING"}
      ]
    },
    {
      "collectionGroup": "users", 
      "queryScope": "COLLECTION",
      "fields": [
        {"fieldPath": "role", "order": "ASCENDING"},
        {"fieldPath": "districtId", "order": "ASCENDING"}
      ]
    },
    {
      "collectionGroup": "issues",
      "queryScope": "COLLECTION", 
      "fields": [
        {"fieldPath": "stateId", "order": "ASCENDING"},
        {"fieldPath": "createdAt", "order": "DESCENDING"}
      ]
    },
    {
      "collectionGroup": "issues",
      "queryScope": "COLLECTION",
      "fields": [
        {"fieldPath": "districtId", "order": "ASCENDING"},
        {"fieldPath": "status", "order": "ASCENDING"},
        {"fieldPath": "createdAt", "order": "DESCENDING"}
      ]
    }
  ],
  "fieldOverrides": []
}
```

## Performance Benefits

Once these indexes are created:
- ✅ No more "requires an index" console warnings
- ✅ Query performance will improve significantly  
- ✅ Firebase will handle complex queries efficiently
- ✅ Reduced latency for dashboard loading

## Note
Index creation can take several minutes to complete in Firebase Console.