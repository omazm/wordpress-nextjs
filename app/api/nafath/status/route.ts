import { NextRequest, NextResponse } from "next/server";
import { NafathService } from "@/lib/nafath.service";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const transId = searchParams.get("transId");

    if (!transId) {
      return NextResponse.json(
        { error: "Transaction ID is required" },
        { status: 400 }
      );
    }

    console.log("📡 Status API called for transId:", transId);

    // Check Nafath authentication status
    const status = await NafathService.checkStatus(transId);

    console.log("📊 Status result:", status);

    return NextResponse.json(status);
  } catch (error) {
    console.error("Nafath status check error:", error);
    return NextResponse.json(
      { error: "Failed to check authentication status" },
      { status: 500 }
    );
  }
}
