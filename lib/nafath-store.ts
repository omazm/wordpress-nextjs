// In-memory store for Nafath authentication attempts
// In production, this should be a database table

interface NafathAttempt {
  transId: string;
  nationalId: string;
  randomNumber: number;
  status: "PENDING" | "COMPLETED" | "REJECTED";
  createdAt: Date;
  userData?: {
    nationalId: string;
    name: string;
    email?: string;
  };
}

class NafathStore {
  private attempts: Map<string, NafathAttempt> = new Map();

  storeAttempt(transId: string, nationalId: string, randomNumber: number) {
    this.attempts.set(transId, {
      transId,
      nationalId,
      randomNumber,
      status: "PENDING",
      createdAt: new Date(),
    });
    console.log('📦 Stored attempt for transId:', transId);
    console.log('📊 Total attempts in store:', this.attempts.size);
  }

  getAttempt(transId: string): NafathAttempt | undefined {
    console.log('🔍 Getting attempt for transId:', transId);
    console.log('📊 Total attempts in store:', this.attempts.size);
    console.log('🗂️ All transIds:', Array.from(this.attempts.keys()));
    return this.attempts.get(transId);
  }

  updateStatus(
    transId: string,
    status: "COMPLETED" | "REJECTED",
    userData?: NafathAttempt["userData"]
  ) {
    const attempt = this.attempts.get(transId);
    console.log("🔄 Updating status for transId:", transId);
    console.log("📊 Total attempts in store:", this.attempts.size);
    console.log("📝 Current attempt:", attempt);
    console.log("🎯 New status:", status);
    console.log("👤 User data:", userData);
    
    if (attempt) {
      attempt.status = status;
      if (userData) {
        attempt.userData = userData;
      }
      console.log("✅ Updated attempt:", attempt);
    } else {
      console.log("❌ Attempt not found in store!");
    }
  }

  // Simulate approval for testing
  simulateApproval(transId: string, nationalId: string) {
    this.updateStatus(transId, "COMPLETED", {
      nationalId: nationalId,
      name: `Test User ${nationalId}`,
      email: `user${nationalId}@example.com`,
    });
  }

  // Clean up old attempts (older than 2 minutes)
  cleanup() {
    const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000);
    for (const [transId, attempt] of this.attempts.entries()) {
      if (attempt.createdAt < twoMinutesAgo) {
        this.attempts.delete(transId);
      }
    }
  }
}

// Use globalThis to ensure singleton across module reloads in development
const globalForNafath = globalThis as unknown as {
  nafathStore: NafathStore | undefined;
};

export const nafathStore = globalForNafath.nafathStore ?? new NafathStore();

if (process.env.NODE_ENV !== 'production') {
  globalForNafath.nafathStore = nafathStore;
}

// Cleanup old attempts every minute
if (typeof setInterval !== "undefined") {
  setInterval(() => nafathStore.cleanup(), 60 * 1000);
}
