// Nafath API Service
import { nafathStore } from "./nafath-store";

const NAFATH_BASE_URL = process.env.NAFATH_API_URL || "https://esbtest.apimanagement.sa1.hana.ondemand.com/Nafath_MISA_PRD";
const NAFATH_API_KEY = process.env.NAFATH_API_KEY || "ApiKeyVb143JD9-2a44-4293-9305-e2696ec8b201";
const HMAC_KEY = process.env.NAFATH_HMAC_KEY || "55474704c62085c3d18da2abe772ece34e6f5638d4b3f8d070fba6ef569fa889";

export interface NafathInitResponse {
  transId: string;
  random: number;
  status: string;
}

export interface NafathStatusResponse {
  status: "pending" | "completed" | "rejected";
  user?: {
    nationalId: string;
    name: string;
    email?: string;
    [key: string]: any;
  };
  rejected?: boolean;
}

export class NafathService {
  /**
   * Initiate Nafath authentication
   * @param nationalId - User's National ID or Iqama number
   */
  static async initiateAuthentication(
    nationalId: string
  ): Promise<NafathInitResponse> {
    try {
      console.log("Initiating Nafath auth for:", nationalId);
      console.log("Using URL:", NAFATH_BASE_URL);
      console.log("Using API Key:", NAFATH_API_KEY?.substring(0, 20) + "...");

      const body = {
        PlatformID: 1,
        Action: "SpRequest",
        Parameters: {
          service: "AdvancedLogin",
          id: nationalId
        }
      };

      console.log("Request body:", JSON.stringify(body, null, 2));

      const response = await fetch(NAFATH_BASE_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "API_KEY": NAFATH_API_KEY,
        },
        body: JSON.stringify(body),
      });

      console.log("Response status:", response.status);
      const responseText = await response.text();
      console.log("Response body:", responseText);

      if (!response.ok) {
        throw new Error(`API returned ${response.status}: ${responseText}`);
      }

      const data = JSON.parse(responseText);
      
      // Store the attempt for status checking
      nafathStore.storeAttempt(data.transId, nationalId, data.random);
      
      // Transform response to match our interface
      return {
        transId: data.transId,
        random: data.random,
        status: "pending"
      };
    } catch (error) {
      console.error("Nafath initiation error:", error);
      throw error;
    }
  }

  /**
   * Check authentication status
   * Note: Nafath doesn't support polling via API.
   * In production, Nafath sends callbacks to update status.
   * For now, we'll simulate the approval process.
   * @param transId - Transaction ID from initiation
   */
  static async checkStatus(transId: string): Promise<NafathStatusResponse> {
    try {
      console.log("Checking status for transId:", transId);
      
      const attempt = nafathStore.getAttempt(transId);
      
      console.log("🔍 Found attempt:", attempt);
      console.log("🗂️ All attempts in store:", Array.from(nafathStore['attempts'].entries()));
      
      if (!attempt) {
        console.log("❌ Attempt not found! Returning rejected");
        return {
          status: "rejected",
          rejected: true,
        };
      }

      console.log("📋 Attempt status:", attempt.status);

      if (attempt.status === "COMPLETED") {
        console.log("✅ Status is COMPLETED, returning completed");
        return {
          status: "completed",
          rejected: false,
          user: attempt.userData,
        };
      }

      if (attempt.status === "REJECTED") {
        console.log("❌ Status is REJECTED, returning rejected");
        return {
          status: "rejected",
          rejected: true,
        };
      }

      console.log("⏳ Status is PENDING, returning pending");
      // Still pending
      return {
        status: "pending",
        rejected: false,
      };
    } catch (error) {
      console.error("Nafath status check error:", error);
      throw error;
    }
  }

  /**
   * Get user information after successful authentication
   * @param transId - Transaction ID
   */
  static async getUserInfo(transId: string) {
    try {
      const response = await fetch(
        `${NAFATH_BASE_URL}/user/info?transId=${transId}`,
        {
          method: "GET",
          headers: {
            "apiKey": NAFATH_API_KEY,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to get user info");
      }

      return await response.json();
    } catch (error) {
      console.error("Get user info error:", error);
      throw error;
    }
  }
}
