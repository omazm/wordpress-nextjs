import { NextRequest, NextResponse } from "next/server";
import { NafathService } from "@/lib/nafath.service";
import { nafathStore } from "@/lib/nafath-store";
import testData from "../simulate-approval/test.json";

export async function POST(request: NextRequest) {
  try {
    const { nationalId } = await request.json();

    if (!nationalId) {
      return NextResponse.json(
        { error: "National ID is required" },
        { status: 400 }
      );
    }

    // Validate National ID format (10 digits)
    if (!/^\d{10}$/.test(nationalId)) {
      return NextResponse.json(
        { error: "Invalid National ID format. Must be 10 digits." },
        { status: 400 }
      );
    }

    // Initiate Nafath authentication
    const result = await NafathService.initiateAuthentication(nationalId);

    // Auto-approve if National ID is in test data
    const testUser = testData.find(
      (item) => item.login.national_id === nationalId
    );

    if (testUser) {
      console.log("🎯 Test user detected! Auto-approving in 2 seconds...");
      
      // Simulate real-world delay before approval
      setTimeout(() => {
        console.log("✅ Auto-approving test user:", testUser.login.name);
        nafathStore.updateStatus(result.transId, "COMPLETED", {
          nationalId: testUser.login.national_id,
          name: testUser.login.name,
          email: testUser.login.email,
        });
      }, 2000); // 2 second delay to simulate user approving on mobile app
    } else {
      console.log("ℹ️ Non-test user. Use 'Simulate Approval' button to approve.");
    }

    return NextResponse.json({
      transId: result.transId,
      random: result.random,
      status: result.status,
    });
  } catch (error) {
    console.error("Nafath login error:", error);
    return NextResponse.json(
      { error: "Failed to initiate Nafath authentication" },
      { status: 500 }
    );
  }
}
