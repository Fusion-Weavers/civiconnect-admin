# Data Migration Guide

## Overview

This guide covers the data migration system for the Admin Platform Simplification project. The migration transforms the existing CiviConnect Admin Platform from a complex multi-role system to a simplified two-tier administrative hierarchy.

## Migration Process

### What Gets Migrated

1. **User Roles**: Legacy roles are mapped to new simplified structure

   - `super_admin` → `state_admin`
   - `dept_head` → `state_admin` or `district_officer` (based on scope)
   - `field_officer` → `district_officer`
   - `viewer` → `district_officer` (role removed)

2. **Geographic Structure**: Departments are converted to districts

   - Each department becomes a district
   - Districts are grouped under states
   - Default state/district created if none exist

3. **Issue Assignments**: Issues get district assignments

   - Based on existing department assignments
   - Maintains all historical data

4. **Worker Profiles**: Field officers become workers
   - Creates worker profiles with performance tracking
   - Links to appropriate districts

### Migration Steps

The migration process follows these steps:

1. **Create Geographic Structure**

   - Creates default state and district if needed
   - Sets up the foundation for the new hierarchy

2. **Map Departments to Districts**

   - Converts each department to a district
   - Maintains officer assignments and relationships

3. **Migrate User Roles**

   - Updates user roles based on mapping rules
   - Assigns state/district relationships

4. **Migrate Issues**

   - Adds district assignments to all issues
   - Preserves all existing data and relationships

5. **Create Worker Profiles**

   - Generates worker profiles for field officers
   - Sets up performance tracking metrics

6. **Validate Migration**
   - Checks data integrity
   - Identifies any issues or inconsistencies

## Running Migrations

### Command Line Interface

```bash
# Run complete migration
npm run migrate:data

# Dry run (preview without changes)
npm run migrate:dry-run

# Validate current data integrity
npm run migrate:validate

# Rollback migration
npm run migrate:rollback
```

### Web Interface

Access the Migration Manager component in the admin interface:

1. Navigate to `/admin/migration`
2. Use the web interface to:
   - Run migrations with progress tracking
   - Validate data integrity
   - View migration results
   - Rollback if needed

## Pre-Migration Checklist

Before running the migration:

- [ ] **Backup Database**: Create a complete backup of your Firestore database
- [ ] **Test Environment**: Run migration in a test environment first
- [ ] **User Notification**: Notify users of potential downtime
- [ ] **Validation**: Run `npm run migrate:validate` to check current data state
- [ ] **Dependencies**: Ensure all required packages are installed
- [ ] **Permissions**: Verify Firebase admin permissions

## Post-Migration Validation

After migration completion:

1. **Data Integrity**: Run validation to ensure all data is properly migrated
2. **User Access**: Test that users can log in with new roles
3. **Functionality**: Verify all features work with new role structure
4. **Performance**: Check that queries perform well with new data structure

## Rollback Procedure

If issues are discovered after migration:

1. **Immediate Rollback**: Use `npm run migrate:rollback`
2. **Restore from Backup**: If rollback fails, restore from database backup
3. **Fix Issues**: Address any problems identified
4. **Re-run Migration**: After fixes, run migration again

## Troubleshooting

### Common Issues

#### Migration Fails with Permission Errors

```
Error: Missing or insufficient permissions
```

**Solution**: Ensure Firebase service account has proper permissions

#### Users Not Found After Migration

```
Error: User document not found
```

**Solution**: Check that user IDs are correct and documents exist

#### District Assignment Failures

```
Error: Unable to assign district to issue
```

**Solution**: Verify department-to-district mappings are correct

### Error Recovery

1. **Check Logs**: Review migration logs for specific error details
2. **Validate Data**: Run validation to identify specific issues
3. **Partial Rollback**: If needed, manually fix specific data issues
4. **Re-run Steps**: Re-run specific migration steps if possible

## Data Validation Rules

The migration system validates:

### User Data

- All users have valid roles (`state_admin` or `district_officer`)
- State admins have `stateId` assigned
- District officers have both `stateId` and `districtId` assigned

### Geographic Structure

- All districts have assigned officers
- All states have at least one district
- No orphaned geographic entities

### Issue Assignments

- All issues have `districtId` assigned
- District assignments are valid (district exists)
- Historical data is preserved

### Worker Profiles

- All field officers have corresponding worker profiles
- Worker profiles have valid district assignments
- Performance metrics are initialized

## Performance Considerations

### Large Datasets

- Migration processes data in batches
- Progress tracking prevents timeouts
- Firestore batch limits are respected

### Concurrent Access

- Migration should be run during low-traffic periods
- Consider enabling maintenance mode during migration
- Monitor database performance during process

## Security Considerations

### Data Protection

- Migration preserves all existing security rules
- No sensitive data is exposed during process
- Audit logs track all migration activities

### Access Control

- Only authorized administrators can run migrations
- Migration interface requires proper authentication
- All actions are logged for compliance

## Monitoring and Logging

### Progress Tracking

- Real-time progress updates during migration
- Step-by-step completion tracking
- Error reporting with context

### Audit Trail

- All migration actions are logged
- Rollback capabilities tracked
- Performance metrics recorded

## Support and Maintenance

### Regular Validation

- Run periodic validation checks
- Monitor for data drift or inconsistencies
- Address issues promptly

### Updates and Patches

- Keep migration scripts updated
- Test new versions in staging environment
- Document any changes or improvements

## API Reference

### Migration Functions

#### `runCompleteMigration(onProgress?)`

Runs the complete migration process with optional progress callback.

#### `validateMigrationIntegrity()`

Validates current data integrity and returns detailed results.

#### `rollbackMigration()`

Rolls back the migration to previous state.

#### `mapDepartmentsToDistricts()`

Creates mapping between departments and new districts.

### Types

#### `MigrationProgress`

```typescript
interface MigrationProgress {
  step: string;
  completed: number;
  total: number;
  errors: string[];
}
```

#### `MigrationValidationResult`

```typescript
interface MigrationValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}
```

## Best Practices

1. **Always Test First**: Run migrations in test environment
2. **Backup Everything**: Create backups before any migration
3. **Monitor Progress**: Watch migration progress and logs
4. **Validate Results**: Always validate after migration
5. **Plan Rollback**: Have rollback plan ready
6. **Document Changes**: Keep records of all migrations
7. **Communicate**: Inform stakeholders of migration schedule
8. **Performance**: Monitor system performance during migration
