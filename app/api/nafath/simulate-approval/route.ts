import { NextRequest, NextResponse } from "next/server";
import { nafathStore } from "@/lib/nafath-store";
import testData from "./test.json";

/**
 * Development endpoint to simulate Nafath approval
 * In production, this would be replaced by a webhook from Nafath
 */
export async function POST(request: NextRequest) {
  try {
    const { transId } = await request.json();

    if (!transId) {
      return NextResponse.json(
        { error: "Transaction ID is required" },
        { status: 400 }
      );
    }

    const attempt = nafathStore.getAttempt(transId);

    if (!attempt) {
      return NextResponse.json(
        { error: "Transaction not found" },
        { status: 404 }
      );
    }

    // Check if the National ID exists in test data
    const testUser = testData.find(
      (item) => item.login.national_id === attempt.nationalId
    );

    console.log("🔍 Looking for National ID:", attempt.nationalId);
    console.log("📋 Test user found:", testUser ? testUser.login.name : "No match");

    if (testUser) {
      // Simulate approval with real test user data
      nafathStore.updateStatus(transId, "COMPLETED", {
        nationalId: testUser.login.national_id,
        name: testUser.login.name,
        email: testUser.login.email,
      });

      console.log("✅ Status updated to COMPLETED for transId:", transId);
      console.log("👤 User data:", testUser.login);

      return NextResponse.json({
        message: "Approval simulated successfully with test user data",
        transId,
        user: testUser.login.name,
      });
    } else {
      // Generic approval for any National ID not in test data
      nafathStore.simulateApproval(transId, attempt.nationalId);

      console.log("✅ Generic approval for transId:", transId);

      return NextResponse.json({
        message: "Approval simulated successfully",
        transId,
      });
    }
  } catch (error) {
    console.error("Simulate approval error:", error);
    return NextResponse.json(
      { error: "Failed to simulate approval" },
      { status: 500 }
    );
  }
}
