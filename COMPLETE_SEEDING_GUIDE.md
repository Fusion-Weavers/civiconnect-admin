# Complete Seeding Guide for CiviConnect Admin

This guide covers the complete process of seeding your CiviConnect Admin platform with state administrators and district officers.

## Overview

The seeding system provides:
- **State Admin Seeding**: Creates state administrators for all 36 Indian states and union territories
- **District Officer Seeding**: Creates district officers for specific states (starting with West Bengal)
- **UI Integration**: Dashboard buttons for easy seeding execution
- **Data Integrity**: Prevents duplicates and maintains relationships

## Quick Start

### 1. Seed State Administrators

1. Navigate to the State Admin Dashboard
2. Click the **"Seed State Admins"** button
3. Wait for the process to complete (~2-3 minutes)
4. Verify 36 state admin accounts are created

### 2. Seed District Officers (West Bengal)

1. From the same dashboard, click **"Seed WB District Officers"**
2. Wait for the process to complete (~1-2 minutes)
3. Verify 23 district officer accounts for West Bengal

## Detailed Process

### State Admin Seeding

**What gets created:**
- 36 Firebase Auth users (one per state/UT)
- 36 Firestore user documents with `state_admin` role
- 36 Firestore state documents with proper relationships

**Sample credentials:**
```
Email: admin.andhra-pradesh@civiconnect.gov.in
Password: StateAdmin2024!
```

**Script location:** `src/scripts/seed-state-admins.ts`

### District Officer Seeding (West Bengal)

**What gets created:**
- 23 Firebase Auth users (one per district)
- 23 Firestore user documents with `district_officer` role
- 23 Firestore district documents with state relationships
- Updates West Bengal state document with district references

**Sample credentials:**
```
Email: officer.alipurduar@wb.civiconnect.gov.in
Password: DistrictOfficer2024!
```

**Script location:** `src/scripts/seed-district-officers-wb.ts`

## Data Structure

### States Collection
```javascript
{
  id: "west-bengal",
  name: "West Bengal",
  code: "WB",
  adminId: "state-admin-user-id",
  districts: ["district-id-1", "district-id-2", ...],
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

### Districts Collection
```javascript
{
  id: "alipurduar",
  name: "Alipurduar",
  stateId: "west-bengal",
  officerId: "district-officer-user-id",
  workers: [],
  totalIssues: 0,
  completionRate: 0,
  lastActivity: Timestamp,
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

### Users Collection
```javascript
// State Admin
{
  id: "user-id",
  name: "West Bengal Admin",
  email: "admin.west-bengal@civiconnect.gov.in",
  role: "state_admin",
  stateId: "west-bengal",
  isActive: true,
  createdAt: Timestamp,
  updatedAt: Timestamp
}

// District Officer
{
  id: "user-id",
  name: "Alipurduar District Officer",
  email: "officer.alipurduar@wb.civiconnect.gov.in",
  role: "district_officer",
  stateId: "west-bengal",
  districtId: "alipurduar",
  isActive: true,
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

## Features

### Duplicate Prevention
- Checks existing documents before creating new ones
- Skips creation if email already exists
- Provides detailed logging of skipped vs created items

### Error Handling
- Comprehensive try-catch blocks
- Detailed error logging
- Graceful failure recovery
- Progress tracking with user feedback

### Rate Limiting
- 200ms delays between Firebase operations
- Prevents rate limiting errors
- Ensures stable operation

## Running Scripts Manually

### State Admin Seeding
```bash
# From the workspace root
npm run seed:states
# or directly
npx tsx src/scripts/seed-state-admins.ts
```

### District Officer Seeding
```bash
# From the workspace root
npm run seed:wb-districts
# or directly
npx tsx src/scripts/seed-district-officers-wb.ts
```

## Verification

### Check State Admins
1. Go to Firebase Console → Authentication
2. Filter by email pattern: `admin.*@civiconnect.gov.in`
3. Should see 36 users

### Check District Officers
1. Go to Firebase Console → Authentication  
2. Filter by email pattern: `officer.*@wb.civiconnect.gov.in`
3. Should see 23 users for West Bengal

### Check Firestore
1. **states collection**: Should have 36 documents
2. **districts collection**: Should have 23 documents for West Bengal
3. **users collection**: Should have state_admin and district_officer documents

## Login Testing

### Test State Admin Login
```
Email: admin.west-bengal@civiconnect.gov.in
Password: StateAdmin2024!
```

### Test District Officer Login
```
Email: officer.kolkata@wb.civiconnect.gov.in
Password: DistrictOfficer2024!
```

## Troubleshooting

### Common Issues

**"Email already exists" errors:**
- This is normal on subsequent runs
- The script will skip existing users and continue

**Rate limiting errors:**
- Increase delay values in scripts
- Run scripts during off-peak hours

**Missing state relationships:**
- Check that state documents exist before district seeding
- Verify stateId values match between collections

**Authentication issues:**
- Verify Firebase project configuration
- Check security rules for Firestore

### Reset and Re-seed

**To completely reset:**
1. Delete all users from Firebase Auth (except your admin)
2. Delete states, districts, and users collections from Firestore
3. Re-run state admin seeding first
4. Then run district officer seeding

## Extending to Other States

To add district officers for other states:

1. **Create new seeding script** (copy `seed-district-officers-wb.ts`)
2. **Update district data** with the new state's districts
3. **Modify email pattern** (e.g., `@tn.civiconnect.gov.in` for Tamil Nadu)
4. **Update stateId** to match the target state
5. **Create UI button** similar to the West Bengal button

## Security Considerations

- **Change default passwords** in production
- **Enable 2FA** for admin accounts
- **Review Firebase security rules** before production
- **Monitor authentication logs** for suspicious activity
- **Use environment variables** for sensitive configuration

## Performance Notes

- State seeding: ~3-5 minutes for 36 states
- District seeding: ~1-2 minutes for 23 districts  
- Total initial setup: ~5-7 minutes
- Memory usage: Minimal (processes items sequentially)

## Next Steps

After successful seeding:

1. **Remove seeding buttons** from production UI
2. **Set up proper authentication flows**
3. **Configure email verification**
4. **Add worker seeding** for districts
5. **Set up data backup** and recovery procedures

---

For technical support or additional state seeding requirements, refer to the development team or create an issue in the project repository.