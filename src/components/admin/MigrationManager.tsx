"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  AlertTriangle,
  CheckCircle,
  XCircle,
  RefreshCw,
  Database,
  Users,
  Building,
  FileText,
  UserCheck,
} from "lucide-react";
import {
  runCompleteMigration,
  validateMigrationIntegrity,
  rollbackMigration,
  type MigrationProgress,
  type MigrationValidationResult,
} from "@/lib/data-migration";

interface MigrationResults {
  usersMigrated: number;
  departmentsMapped: number;
  issuesMigrated: number;
  workersCreated: number;
}

export function MigrationManager() {
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState<MigrationProgress | null>(null);
  const [results, setResults] = useState<MigrationResults | null>(null);
  const [validation, setValidation] =
    useState<MigrationValidationResult | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [isValidating, setIsValidating] = useState(false);
  const [isRollingBack, setIsRollingBack] = useState(false);

  const handleRunMigration = async () => {
    setIsRunning(true);
    setErrors([]);
    setResults(null);
    setProgress(null);

    try {
      const migrationResult = await runCompleteMigration((progressUpdate) => {
        setProgress(progressUpdate);
      });

      if (migrationResult.success) {
        setResults(migrationResult.results);
        // Run validation after successful migration
        await handleValidation();
      } else {
        setErrors(migrationResult.errors);
      }
    } catch (error) {
      setErrors([error instanceof Error ? error.message : "Unknown error"]);
    } finally {
      setIsRunning(false);
    }
  };

  const handleValidation = async () => {
    setIsValidating(true);
    try {
      const validationResult = await validateMigrationIntegrity();
      setValidation(validationResult);
    } catch (error) {
      setErrors([error instanceof Error ? error.message : "Validation failed"]);
    } finally {
      setIsValidating(false);
    }
  };

  const handleRollback = async () => {
    setIsRollingBack(true);
    setErrors([]);

    try {
      const rollbackResult = await rollbackMigration();
      if (rollbackResult.success) {
        setResults(null);
        setValidation(null);
        setProgress(null);
        // Run validation after rollback
        await handleValidation();
      } else {
        setErrors(rollbackResult.errors);
      }
    } catch (error) {
      setErrors([error instanceof Error ? error.message : "Rollback failed"]);
    } finally {
      setIsRollingBack(false);
    }
  };

  const getProgressPercentage = () => {
    if (!progress) return 0;
    return Math.round((progress.completed / progress.total) * 100);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Data Migration Manager</h2>
          <p className="text-muted-foreground">
            Migrate from legacy role structure to simplified admin hierarchy
          </p>
        </div>
        <Badge variant="outline" className="text-sm">
          Admin Platform Simplification
        </Badge>
      </div>

      {/* Migration Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Migration Controls
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-3">
            <Button
              onClick={handleRunMigration}
              disabled={isRunning || isValidating || isRollingBack}
              className="flex items-center gap-2"
            >
              {isRunning ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <Database className="h-4 w-4" />
              )}
              {isRunning ? "Running Migration..." : "Run Migration"}
            </Button>

            <Button
              variant="outline"
              onClick={handleValidation}
              disabled={isRunning || isValidating || isRollingBack}
              className="flex items-center gap-2"
            >
              {isValidating ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle className="h-4 w-4" />
              )}
              {isValidating ? "Validating..." : "Validate Data"}
            </Button>

            <Button
              variant="destructive"
              onClick={handleRollback}
              disabled={isRunning || isValidating || isRollingBack}
              className="flex items-center gap-2"
            >
              {isRollingBack ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <AlertTriangle className="h-4 w-4" />
              )}
              {isRollingBack ? "Rolling Back..." : "Rollback Migration"}
            </Button>
          </div>

          {/* Progress Display */}
          {progress && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>{progress.step}</span>
                <span>{getProgressPercentage()}%</span>
              </div>
              <Progress value={getProgressPercentage()} className="h-2" />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Migration Results */}
      {results && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-600">
              <CheckCircle className="h-5 w-5" />
              Migration Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                <Users className="h-8 w-8 text-blue-600" />
                <div>
                  <p className="text-2xl font-bold text-blue-600">
                    {results.usersMigrated}
                  </p>
                  <p className="text-sm text-blue-700">Users Migrated</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                <Building className="h-8 w-8 text-green-600" />
                <div>
                  <p className="text-2xl font-bold text-green-600">
                    {results.departmentsMapped}
                  </p>
                  <p className="text-sm text-green-700">Departments Mapped</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
                <FileText className="h-8 w-8 text-purple-600" />
                <div>
                  <p className="text-2xl font-bold text-purple-600">
                    {results.issuesMigrated}
                  </p>
                  <p className="text-sm text-purple-700">Issues Migrated</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-orange-50 rounded-lg">
                <UserCheck className="h-8 w-8 text-orange-600" />
                <div>
                  <p className="text-2xl font-bold text-orange-600">
                    {results.workersCreated}
                  </p>
                  <p className="text-sm text-orange-700">Workers Created</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Validation Results */}
      {validation && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {validation.isValid ? (
                <CheckCircle className="h-5 w-5 text-green-600" />
              ) : (
                <XCircle className="h-5 w-5 text-red-600" />
              )}
              Data Validation
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2">
              <Badge
                variant={validation.isValid ? "default" : "destructive"}
                className="text-sm"
              >
                {validation.isValid ? "Valid" : "Invalid"}
              </Badge>
              <span className="text-sm text-muted-foreground">
                {validation.isValid
                  ? "All data integrity checks passed"
                  : "Data integrity issues found"}
              </span>
            </div>

            {validation.errors.length > 0 && (
              <div>
                <h4 className="font-medium text-red-600 mb-2">Errors:</h4>
                <div className="space-y-1">
                  {validation.errors.map((error, index) => (
                    <Alert key={index} variant="destructive">
                      <XCircle className="h-4 w-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  ))}
                </div>
              </div>
            )}

            {validation.warnings.length > 0 && (
              <div>
                <h4 className="font-medium text-yellow-600 mb-2">Warnings:</h4>
                <div className="space-y-1">
                  {validation.warnings.map((warning, index) => (
                    <Alert key={index}>
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>{warning}</AlertDescription>
                    </Alert>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Errors Display */}
      {errors.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <XCircle className="h-5 w-5" />
              Migration Errors
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {errors.map((error, index) => (
                <Alert key={index} variant="destructive">
                  <XCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Migration Information */}
      <Card>
        <CardHeader>
          <CardTitle>Migration Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-sm text-muted-foreground space-y-2">
            <p>
              <strong>What this migration does:</strong>
            </p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>
                Converts legacy roles (super_admin, dept_head, field_officer,
                viewer) to simplified structure (state_admin, district_officer)
              </li>
              <li>Maps existing departments to new district structure</li>
              <li>Assigns district IDs to all existing issues</li>
              <li>Creates worker profiles for field officers</li>
              <li>Validates data integrity throughout the process</li>
            </ul>
          </div>

          <Separator />

          <div className="text-sm text-muted-foreground space-y-2">
            <p>
              <strong>Before running migration:</strong>
            </p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>Ensure you have a backup of your database</li>
              <li>Run validation to check current data state</li>
              <li>Notify users of potential downtime</li>
              <li>Test rollback procedure if needed</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
