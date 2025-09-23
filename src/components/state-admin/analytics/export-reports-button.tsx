"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Download,
  FileText,
  FileSpreadsheet,
  FileImage,
  Loader2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { AnalyticsData } from "@/app/(app)/state/analytics/page";

interface ExportReportsButtonProps {
  data: AnalyticsData | null;
  loading?: boolean;
  timeRange: string;
}

type ExportFormat = "pdf" | "excel" | "csv" | "json" | "xlsx" | "txt";

export function ExportReportsButton({
  data,
  loading,
  timeRange,
}: ExportReportsButtonProps) {
  const [exporting, setExporting] = useState<ExportFormat | null>(null);
  const [isClient, setIsClient] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const generateFileName = (format: ExportFormat) => {
    // Use consistent timestamp generation to avoid hydration issues
    const now = new Date();
    const timestamp = now.getFullYear() + '-' +
      String(now.getMonth() + 1).padStart(2, '0') + '-' +
      String(now.getDate()).padStart(2, '0');
    return `state-analytics-${timeRange}-${timestamp}.${format}`;
  };

  const exportToCSV = () => {
    if (!data) return;

    const { districtMetrics, timeSeriesData } = data;

    // District metrics CSV
    const districtHeaders = [
      "District Name",
      "Issues Resolved",
      "Completion Rate (%)",
      "Average Resolution Time (hrs)",
      "Worker Count",
      "Productivity",
      "Trend",
    ];

    const districtRows = districtMetrics.map((district) => [
      district.districtName,
      district.issuesResolved,
      district.completionRate.toFixed(2),
      district.averageResolutionTime.toFixed(2),
      district.workerCount,
      district.productivity.toFixed(2),
      district.trend,
    ]);

    // Time series CSV
    const timeSeriesHeaders = [
      "Date",
      "Issues Resolved",
      "Average Resolution Time (hrs)",
      "Worker Productivity",
    ];

    const timeSeriesRows = timeSeriesData.map((item) => [
      item.date,
      item.issuesResolved,
      item.averageResolutionTime.toFixed(2),
      item.workerProductivity.toFixed(2),
    ]);

    // Combine both datasets
    const csvContent = [
      "State Analytics Report",
      `Time Range: ${timeRange}`,
      `Generated: ${new Date().toISOString().split('T')[0]}`,
      "",
      "DISTRICT PERFORMANCE METRICS",
      districtHeaders.join(","),
      ...districtRows.map((row) => row.join(",")),
      "",
      "TIME SERIES DATA",
      timeSeriesHeaders.join(","),
      ...timeSeriesRows.map((row) => row.join(",")),
    ].join("\n");

    downloadFile(csvContent, generateFileName("csv"), "text/csv");
  };

  const exportToJSON = () => {
    if (!data) return;

    const exportData = {
      metadata: {
        timeRange,
        generatedAt: new Date().toISOString(),
        totalDistricts: data.districts.length,
        totalWorkers: data.workers.length,
        totalIssues: data.issues.length,
      },
      stateMetrics: data.stateMetrics,
      districtMetrics: data.districtMetrics,
      timeSeriesData: data.timeSeriesData,
      summary: {
        topPerformingDistrict: data.districtMetrics.reduce((prev, current) =>
          prev.completionRate > current.completionRate ? prev : current
        ),
        averageCompletionRate:
          data.districtMetrics.reduce(
            (sum, district) => sum + district.completionRate,
            0
          ) / data.districtMetrics.length,
        totalIssuesResolved: data.stateMetrics.totalIssuesResolved,
      },
    };

    const jsonContent = JSON.stringify(exportData, null, 2);
    downloadFile(jsonContent, generateFileName("json"), "application/json");
  };

  const exportToExcel = () => {
    if (!data) return;

    // Create a simple Excel-compatible format (tab-separated values)
    const { districtMetrics, timeSeriesData, stateMetrics } = data;

    const excelContent = [
      "State Analytics Report",
      `Time Range: ${timeRange}`,
      `Generated: ${new Date().toISOString().split('T')[0]}`,
      "",
      "STATE SUMMARY",
      `Total Issues Resolved\t${stateMetrics.totalIssuesResolved}`,
      `Average Resolution Time\t${stateMetrics.averageResolutionTime.toFixed(
        2
      )} hours`,
      `State Completion Rate\t${stateMetrics.completionRate.toFixed(2)}%`,
      `Worker Productivity\t${stateMetrics.workerProductivity.toFixed(2)}`,
      "",
      "DISTRICT PERFORMANCE",
      "District Name\tIssues Resolved\tCompletion Rate (%)\tAvg Resolution Time (hrs)\tWorker Count\tProductivity\tTrend",
      ...districtMetrics.map(
        (district) =>
          `${district.districtName}\t${district.issuesResolved
          }\t${district.completionRate.toFixed(
            2
          )}\t${district.averageResolutionTime.toFixed(2)}\t${district.workerCount
          }\t${district.productivity.toFixed(2)}\t${district.trend}`
      ),
      "",
      "TIME SERIES DATA",
      "Date\tIssues Resolved\tAvg Resolution Time (hrs)\tWorker Productivity",
      ...timeSeriesData.map(
        (item) =>
          `${item.date}\t${item.issuesResolved
          }\t${item.averageResolutionTime.toFixed(
            2
          )}\t${item.workerProductivity.toFixed(2)}`
      ),
    ].join("\n");

    downloadFile(
      excelContent,
      generateFileName("xlsx"),
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
  };

  const exportToPDF = async () => {
    if (!data) return;

    // For PDF export, we'll create a formatted text report
    // In a real implementation, you'd use a PDF library like jsPDF
    const { districtMetrics, stateMetrics, timeSeriesData } = data;

    const pdfContent = [
      "STATE ANALYTICS REPORT",
      "=".repeat(50),
      "",
      `Time Range: ${timeRange}`,
      `Generated: ${new Date().toISOString().split('T')[0]}`,
      "",
      "EXECUTIVE SUMMARY",
      "-".repeat(20),
      `• Total Issues Resolved: ${stateMetrics.totalIssuesResolved}`,
      `• Average Resolution Time: ${stateMetrics.averageResolutionTime.toFixed(
        1
      )} hours`,
      `• State Completion Rate: ${stateMetrics.completionRate.toFixed(1)}%`,
      `• Worker Productivity: ${stateMetrics.workerProductivity.toFixed(
        1
      )} issues per worker`,
      "",
      "DISTRICT PERFORMANCE RANKING",
      "-".repeat(30),
      ...districtMetrics
        .sort((a, b) => b.completionRate - a.completionRate)
        .map(
          (district, index) =>
            `${index + 1}. ${district.districtName
            }: ${district.completionRate.toFixed(1)}% completion (${district.issuesResolved
            } resolved)`
        ),
      "",
      "KEY INSIGHTS",
      "-".repeat(15),
      `• Best performing district: ${districtMetrics.reduce((prev, current) =>
        prev.completionRate > current.completionRate ? prev : current
      ).districtName
      }`,
      `• Districts needing attention: ${districtMetrics.filter((d) => d.completionRate < 50).length
      }`,
      `• Average district completion rate: ${(
        districtMetrics.reduce((sum, d) => sum + d.completionRate, 0) /
        districtMetrics.length
      ).toFixed(1)}%`,
      "",
      "RECOMMENDATIONS",
      "-".repeat(15),
      "• Focus resources on underperforming districts",
      "• Share best practices from top-performing districts",
      "• Monitor resolution time trends closely",
      "• Consider additional worker training if productivity is declining",
    ].join("\n");

    downloadFile(pdfContent, generateFileName("txt"), "text/plain");
  };

  const downloadFile = (
    content: string,
    filename: string,
    mimeType: string
  ) => {
    // Only run on client side to avoid hydration issues
    if (!isClient || typeof window === 'undefined') return;

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExport = async (format: ExportFormat) => {
    if (!data || loading) return;

    setExporting(format);

    try {
      switch (format) {
        case "csv":
          exportToCSV();
          break;
        case "excel":
          exportToExcel();
          break;
        case "json":
          exportToJSON();
          break;
        case "pdf":
          await exportToPDF();
          break;
      }

      toast({
        title: "Export Successful",
        description: `Report exported as ${format.toUpperCase()} format.`,
      });
    } catch (error) {
      console.error("Export error:", error);
      toast({
        title: "Export Failed",
        description:
          "There was an error exporting the report. Please try again.",
        variant: "destructive",
      });
    } finally {
      setExporting(null);
    }
  };

  const isDisabled = !data || loading || exporting !== null;

  // Prevent hydration issues by not rendering interactive elements until client-side
  if (!isClient) {
    return (
      <Button variant="outline" disabled size="sm">
        <Download className="h-4 w-4 mr-2" />
        Export Reports
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          disabled={isDisabled}
          className="flex items-center gap-2"
        >
          {exporting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          {exporting
            ? `Exporting ${exporting.toUpperCase()}...`
            : "Export Report"}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem
          onClick={() => handleExport("csv")}
          disabled={isDisabled}
          className="flex items-center gap-2"
        >
          <FileSpreadsheet className="h-4 w-4" />
          Export as CSV
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => handleExport("excel")}
          disabled={isDisabled}
          className="flex items-center gap-2"
        >
          <FileSpreadsheet className="h-4 w-4" />
          Export as Excel
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => handleExport("json")}
          disabled={isDisabled}
          className="flex items-center gap-2"
        >
          <FileText className="h-4 w-4" />
          Export as JSON
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => handleExport("pdf")}
          disabled={isDisabled}
          className="flex items-center gap-2"
        >
          <FileText className="h-4 w-4" />
          Export as PDF Report
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
