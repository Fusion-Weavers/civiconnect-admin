import { LocationRoutingService } from '../lib/location-routing-service';
import { db } from '../lib/firebase';
import { doc, updateDoc, getDoc } from 'firebase/firestore';

/**
 * Example script showing how to process the report from your Firebase screenshot
 * This would typically be triggered by a Cloud Function when a new report is created
 */

async function processExampleReport() {
    const locationRouter = new LocationRoutingService();

    // Sample report data from your Firebase screenshot
    const reportData = {
        id: "236083",
        category: {
            main: "codeEnforcement",
            sub: "unpermitted_construction"
        },
        description: "Construction without permission in locality. Authorities should look after.",
        location: {
            address: "null, Kolkata, West Bengal 700047, India", // Note: your example shows "null" as part of address
            lat: 22.4829383,
            lng: 88.3691371
        },
        createdAt: "2025-09-13T02:52:31.662Z",
        status: "Reported",
        priority: "High"
    };

    console.log("Processing report:", reportData.id);
    console.log("Location:", reportData.location);

    try {
        // Step 1: Route the location
        const routeResult = await locationRouter.routeLocation(reportData.location);
        console.log("Routing result:", routeResult);

        // Step 2: Auto-assign to appropriate worker
        const assignment = await locationRouter.autoAssignIssue(
            reportData.id,
            reportData.location,
            reportData.category
        );

        if (assignment) {
            console.log("Successfully assigned to:", assignment);

            // The issue has been automatically:
            // 1. Routed to West Bengal state (WB_admin)
            // 2. Assigned to Kolkata district (WB_kolkata) based on pincode 700047
            // 3. Assigned to a Code Enforcement worker in Kolkata
            // 4. Worker has been notified
            // 5. Worker's load has been updated

            return {
                success: true,
                routing: routeResult,
                assignment: assignment
            };
        } else {
            console.log("No workers available for assignment");
            return {
                success: false,
                routing: routeResult,
                reason: "No available workers"
            };
        }

    } catch (error) {
        console.error("Failed to process report:", error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error'
        };
    }
}

/**
 * Function to test multiple location scenarios
 */
async function testLocationScenarios() {
    const locationRouter = new LocationRoutingService();

    const testCases = [
        {
            name: "Kolkata with pincode",
            location: {
                address: "Salt Lake, Kolkata, West Bengal 700091, India",
                lat: 22.5675,
                lng: 88.4344
            }
        },
        {
            name: "Howrah with pincode",
            location: {
                address: "Howrah Station, Howrah, West Bengal 711101, India",
                lat: 22.5804,
                lng: 88.3299
            }
        },
        {
            name: "Kolkata without pincode",
            location: {
                address: "Park Street, Kolkata, West Bengal, India",
                lat: 22.5448,
                lng: 88.3426
            }
        },
        {
            name: "Address with 'null' prefix (like your example)",
            location: {
                address: "null, Kolkata, West Bengal 700047, India",
                lat: 22.4829383,
                lng: 88.3691371
            }
        }
    ];

    console.log("\n=== Testing Location Routing Scenarios ===\n");

    for (const testCase of testCases) {
        console.log(`Testing: ${testCase.name}`);
        console.log(`Address: ${testCase.location.address}`);
        console.log(`Coordinates: ${testCase.location.lat}, ${testCase.location.lng}`);

        try {
            const result = await locationRouter.routeLocation(testCase.location);
            console.log(`✅ Result: ${result.stateId} → ${result.districtId}`);
            console.log(`   Confidence: ${result.confidence}, Method: ${result.method}\n`);
        } catch (error) {
            console.log(`❌ Failed: ${error instanceof Error ? error.message : 'Unknown error'}\n`);
        }
    }
}

/**
 * Function to get routing statistics
 */
async function getRoutingStatistics() {
    const locationRouter = new LocationRoutingService();

    console.log("\n=== Routing Statistics ===\n");

    try {
        // Get issues for West Bengal
        const wbIssues = await locationRouter.getIssuesForState("WB_admin");
        console.log(`Total WB issues: ${wbIssues.length}`);

        // Get issues by status
        const reportedIssues = await locationRouter.getIssuesForState("WB_admin", "Reported");
        const assignedIssues = await locationRouter.getIssuesForState("WB_admin", "Assigned");
        const resolvedIssues = await locationRouter.getIssuesForState("WB_admin", "Resolved");

        console.log(`Reported: ${reportedIssues.length}`);
        console.log(`Assigned: ${assignedIssues.length}`);
        console.log(`Resolved: ${resolvedIssues.length}`);

        // Get Kolkata district issues
        const kolkataIssues = await locationRouter.getIssuesForDistrict("WB_kolkata");
        console.log(`\nKolkata district issues: ${kolkataIssues.length}`);

        // Get Howrah district issues
        const howrahIssues = await locationRouter.getIssuesForDistrict("WB_howrah");
        console.log(`Howrah district issues: ${howrahIssues.length}`);

    } catch (error) {
        console.error("Failed to get statistics:", error);
    }
}

// Export functions for use in admin dashboard or testing
export {
    processExampleReport,
    testLocationScenarios,
    getRoutingStatistics
};

// If running directly, execute tests
if (require.main === module) {
    async function runTests() {
        console.log("🚀 CiviConnect Location Routing System Test\n");

        // Test the example report from Firebase
        await processExampleReport();

        // Test various location scenarios
        await testLocationScenarios();

        // Get current statistics
        await getRoutingStatistics();
    }

    runTests().catch(console.error);
}