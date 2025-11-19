import { NextRequest, NextResponse } from "next/server";
import { nafathStore } from "@/lib/nafath-store";
import crypto from "crypto";

/**
 * Webhook endpoint to receive Nafath authentication callbacks
 * Nafath will POST to this endpoint when user approves/rejects
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log("Nafath webhook received:", JSON.stringify(body, null, 2));

    // Verify HMAC signature if present
    const signature = request.headers.get("x-nafath-signature");
    if (signature && process.env.NAFATH_HMAC_KEY) {
      const hmac = crypto.createHmac("sha256", process.env.NAFATH_HMAC_KEY);
      const calculatedSignature = hmac.update(JSON.stringify(body)).digest("hex");
      
      if (signature !== calculatedSignature) {
        console.error("Invalid HMAC signature");
        return NextResponse.json(
          { error: "Invalid signature" },
          { status: 401 }
        );
      }
    }

    // Extract data from Nafath callback
    // The structure may vary, adjust based on actual Nafath webhook format
    const {
      transId,
      status,
      id,
      nationalId,
      name,
      email,
      payload,
      response,
    } = body;

    const actualTransId = transId || body.transactionId || body.trans_id;
    const actualStatus = status || body.Status || payload?.status || response?.payload?.status;
    const userId = id || nationalId || body.userId || payload?.userId || response?.payload?.userId;

    if (!actualTransId) {
      console.error("No transId in webhook payload");
      return NextResponse.json(
        { error: "Missing transId" },
        { status: 400 }
      );
    }

    console.log("Processing webhook for transId:", actualTransId);
    console.log("Status:", actualStatus);
    console.log("User ID:", userId);

    const attempt = nafathStore.getAttempt(actualTransId);

    if (!attempt) {
      console.warn("Transaction not found in store:", actualTransId);
      // Still return 200 to acknowledge receipt
      return NextResponse.json({
        message: "Transaction not found but acknowledged",
      });
    }

    // Update status based on Nafath response
    if (actualStatus === "COMPLETED" || actualStatus === "Completed" || actualStatus === "Approved") {
      nafathStore.updateStatus(actualTransId, "COMPLETED", {
        nationalId: userId || attempt.nationalId,
        name: name || body.name || payload?.details?.name || response?.payload?.details?.name || `User ${userId}`,
        email: email || body.email || payload?.details?.email || response?.payload?.details?.email,
      });
      console.log("✅ Authentication approved for:", actualTransId);
    } else if (actualStatus === "REJECTED" || actualStatus === "Rejected" || actualStatus === "Denied") {
      nafathStore.updateStatus(actualTransId, "REJECTED");
      console.log("❌ Authentication rejected for:", actualTransId);
    } else {
      console.log("⏳ Status still pending or unknown:", actualStatus);
    }

    // Always return 200 to acknowledge receipt
    return NextResponse.json({
      message: "Webhook received successfully",
      transId: actualTransId,
      processed: true,
    });
  } catch (error) {
    console.error("Nafath webhook error:", error);
    // Return 200 even on error to prevent Nafath from retrying
    return NextResponse.json(
      {
        message: "Webhook received but processing failed",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 200 }
    );
  }
}

// Also support GET for webhook verification (some services require this)
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const challenge = searchParams.get("challenge");

  if (challenge) {
    // Echo back the challenge for verification
    return NextResponse.json({ challenge });
  }

  return NextResponse.json({
    message: "Nafath webhook endpoint is active",
    timestamp: new Date().toISOString(),
  });
}
