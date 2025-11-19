"use client";

import { useState, useEffect } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export function NafathLoginForm() {
  const router = useRouter();
  const [nationalId, setNationalId] = useState("");
  const [transId, setTransId] = useState("");
  const [randomNumber, setRandomNumber] = useState<number | null>(null);
  const [timer, setTimer] = useState(60);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [waitingForApproval, setWaitingForApproval] = useState(false);

  // Countdown timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (waitingForApproval && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }

    if (timer === 0 && waitingForApproval) {
      setWaitingForApproval(false);
      setError("Session expired. Please try again.");
      resetForm();
    }

    return () => clearInterval(interval);
  }, [waitingForApproval, timer]);

  // Poll for authentication status
  useEffect(() => {
    let pollInterval: NodeJS.Timeout;

    if (waitingForApproval && transId) {
      pollInterval = setInterval(async () => {
        await checkAuthStatus();
      }, 3000); // Check every 3 seconds
    }

    return () => clearInterval(pollInterval);
  }, [waitingForApproval, transId]);

  const resetForm = () => {
    setNationalId("");
    setTransId("");
    setRandomNumber(null);
    setTimer(60);
    setWaitingForApproval(false);
  };

  const handleInitiateAuth = async () => {
    if (!nationalId || nationalId.length !== 10) {
      setError("Please enter a valid 10-digit National ID or Iqama number");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/nafath/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nationalId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to initiate authentication");
      }

      setTransId(data.transId);
      setRandomNumber(data.random);
      setWaitingForApproval(true);
      setTimer(60);
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const checkAuthStatus = async () => {
    try {
      const response = await fetch(`/api/nafath/status?transId=${transId}`);
      const data = await response.json();

      console.log("Client received status:", data);

      if (data.status === "completed") {
        // Authentication successful, sign in with NextAuth
        const result = await signIn("nafath", {
          transId,
          redirect: false,
        });

        console.log("SignIn result:", result);

        if (result?.ok) {
          router.push("/");
          router.refresh();
        } else {
          setError("Authentication failed. Please try again.");
          resetForm();
        }
      } else if (data.status === "rejected" || data.rejected) {
        setError("Authentication was rejected. Please try again.");
        resetForm();
      }
      // If pending, continue polling
    } catch (err) {
      console.error("Status check error:", err);
    }
  };

  // Development only: Simulate approval
  const handleSimulateApproval = async () => {
    try {
      const response = await fetch("/api/nafath/simulate-approval", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transId }),
      });

      if (response.ok) {
        console.log("Approval simulated - will be detected in next poll");
      }
    } catch (err) {
      console.error("Simulate approval error:", err);
    }
  };

  return (
    <div className="w-full space-y-6">
      {error && (
        <div className="rounded-lg bg-red-50 p-4 dark:bg-red-900/20">
          <p className="text-sm font-medium text-red-800 dark:text-red-300">
            {error}
          </p>
        </div>
      )}

      {waitingForApproval ? (
        <div className="space-y-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Approve on Nafath App
            </h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Open your Nafath mobile app and select the number shown below
            </p>
          </div>

          <div className="rounded-lg bg-white p-8 shadow-lg dark:bg-gray-700">
            <div className="text-center">
              <div className="text-6xl font-extrabold text-blue-600 dark:text-blue-400">
                {randomNumber}
              </div>
              <p className="mt-4 text-sm font-medium text-gray-600 dark:text-gray-300">
                Select this number in your Nafath app within{" "}
                <span className="font-bold text-blue-600 dark:text-blue-400">
                  {timer}
                </span>{" "}
                seconds
              </p>
            </div>
          </div>

          <button
            onClick={resetForm}
            className="w-full rounded-lg border-2 border-gray-300 px-4 py-3 font-semibold text-gray-700 transition-all hover:border-gray-400 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            Cancel
          </button>

          {/* Development only: Simulate approval button */}
          {process.env.NODE_ENV === "development" && (
            <button
              onClick={handleSimulateApproval}
              className="w-full rounded-lg bg-green-600 px-4 py-3 font-semibold text-white transition-all hover:bg-green-700"
            >
              🧪 Simulate Approval (Dev Only)
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <label
              htmlFor="nationalId"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              National ID or Iqama Number
            </label>
            <input
              id="nationalId"
              type="text"
              maxLength={10}
              value={nationalId}
              onChange={(e) => setNationalId(e.target.value.replace(/\D/g, ""))}
              placeholder="Enter your 10-digit ID"
              className="mt-1 w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              disabled={loading}
            />
          </div>

          <button
            onClick={handleInitiateAuth}
            disabled={loading || nationalId.length !== 10}
            className="w-full rounded-lg bg-linear-to-r from-blue-600 to-indigo-600 px-4 py-3 font-semibold text-white shadow-lg transition-all hover:from-blue-700 hover:to-indigo-700 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Initiating..." : "Continue with Nafath"}
          </button>
        </div>
      )}
    </div>
  );
}
