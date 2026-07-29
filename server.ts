import express from "express";
import path from "path";
import fs from "fs";
import { processWarriorPlusWebhook } from "./server/webhookService.js";
import { checkUserCredits, consumeUserCreditAtomic } from "./server/creditService.js";
import { adminDb } from "./server/firebaseAdmin.js";
import { logSystemEvent } from "./server/loggerService.js";
import { ensureAdminAccountExists, ensureUserAccountExists, setAdminPassword, createAdminCustomToken, getUserSyncDiagnostics, repairUserSync, createNewUserByAdmin } from "./server/adminService.js";
import { handleServerLogin, handleServerRegister, handleServerResetPassword } from "./server/authService.js";

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Enable CORS for external webhook/IPN testing
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS, PUT, PATCH, DELETE, HEAD");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization, WP_SECURITY_KEY");
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }
  next();
});

// Helper to determine base URL
function getAppUrl(req: express.Request): string {
  if (process.env.APP_URL) return process.env.APP_URL;
  const host = req.get("host") || "localhost:3000";
  const protocol = req.get("x-forwarded-proto") || req.protocol || "http";
  return `${protocol}://${host}`;
}

// ==================================================
// 1. WARRIORPLUS IPN WEBHOOK ENDPOINT
// ==================================================
app.all(["/api/ipn/warriorplus", "/api/webhooks/warriorplus"], async (req, res) => {
  if (req.method === "GET" || req.method === "HEAD") {
    return res.status(200).send("WarriorPlus IPN Webhook Endpoint Active & Ready");
  }

  try {
    const appUrl = getAppUrl(req);
    // Support payloads sent as JSON body, URL-encoded body, or Query parameters
    const payload = { ...req.query, ...req.body };
    const result = await processWarriorPlusWebhook(payload, appUrl);
    // WarriorPlus requires HTTP 200 OK
    return res.status(200).send(result.message || "OK");
  } catch (err: any) {
    console.error("Error processing WarriorPlus IPN webhook:", err);
    await logSystemEvent('ERROR', `Webhook error: ${err.message}`, undefined, undefined, { error: err.stack });
    return res.status(200).send("OK (Logged with error)");
  }
});

// ==================================================
// 17. TEST MODE ENDPOINT (/api/admin/test-warriorplus)
// ==================================================
app.post("/api/admin/test-warriorplus", async (req, res) => {
  try {
    const appUrl = getAppUrl(req);
    const testEmail = req.body.email || `testbuyer_${Date.now()}@example.com`;
    const testName = req.body.name || "Test WarriorPlus Buyer";
    const testTxnId = req.body.txnId || `WP-TEST-${Date.now()}`;

    const mockPayload = {
      WP_ACTION: "sale",
      WP_BUYER_EMAIL: testEmail,
      WP_BUYER_NAME: testName,
      WP_TXN_ID: testTxnId,
      WP_ITEM_NAME: "Number Search Studio Pro",
      WP_ITEM_PRICE: "17.00",
      WP_CURRENCY: "USD"
    };

    const result = await processWarriorPlusWebhook(mockPayload, appUrl);

    return res.json({
      success: result.success,
      message: result.message,
      simulatedTransaction: {
        email: testEmail,
        name: testName,
        transactionId: testTxnId,
        creditsGranted: 100,
        status: 'active',
        appUrl
      },
      duplicate: result.duplicate
    });
  } catch (err: any) {
    console.error("Test WarriorPlus endpoint error:", err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ==================================================
// SERVER-SIDE CREDIT CHECK & ATOMIC DEDUCTION
// ==================================================

app.post("/api/credits/check", async (req, res) => {
  try {
    const { uid, projectId } = req.body;
    const result = await checkUserCredits(uid, projectId);
    return res.json(result);
  } catch (err: any) {
    return res.status(500).json({ allowed: false, message: err.message });
  }
});

app.post("/api/credits/consume", async (req, res) => {
  try {
    const { uid, projectId, title } = req.body;
    if (!uid || !projectId) {
      return res.status(400).json({ success: false, error: "UID and projectId are required." });
    }
    const result = await consumeUserCreditAtomic(uid, projectId, title);
    return res.json(result);
  } catch (err: any) {
    return res.status(403).json({ success: false, error: err.message });
  }
});

// ==================================================
// 14. ADMIN PANEL APIs
// ==================================================

// Search users and transactions
app.get("/api/admin/users", async (req, res) => {
  try {
    const queryStr = ((req.query.q as string) || "").trim().toLowerCase();
    const usersRef = adminDb.collection("users");
    const snap = await usersRef.get();

    const usersList: any[] = [];
    snap.forEach((doc) => {
      const data = doc.data();
      const match = !queryStr ||
        (data.email && data.email.toLowerCase().includes(queryStr)) ||
        (data.name && data.name.toLowerCase().includes(queryStr)) ||
        (data.transactionId && data.transactionId.toLowerCase().includes(queryStr)) ||
        (doc.id && doc.id.toLowerCase().includes(queryStr));

      if (match) {
        usersList.push({ id: doc.id, ...data });
      }
    });

    return res.json({ users: usersList });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Admin User Actions (Add Credits, Reset, Suspend, Reactivate)
app.post("/api/admin/user-action", async (req, res) => {
  try {
    const { userId, action, amount } = req.body;
    if (!userId || !action) {
      return res.status(400).json({ error: "userId and action are required." });
    }

    const userRef = adminDb.collection("users").doc(userId);
    const userSnap = await userRef.get();

    if (!userSnap.exists) {
      return res.status(404).json({ error: "User not found." });
    }

    const currentData = userSnap.data() || {};
    let newRemaining = currentData.creditsRemaining ?? 100;
    let newUsed = currentData.creditsUsed ?? 0;
    let newStatus = currentData.status ?? 'active';

    if (action === 'ADD_CREDITS') {
      const qty = Number(amount) || 10;
      newRemaining += qty;
      await logSystemEvent('CREDIT_DEDUCTED', `Admin added +${qty} credits to ${currentData.email}`, currentData.email, currentData.transactionId);
    } else if (action === 'RESET_CREDITS') {
      newRemaining = 100;
      newUsed = 0;
      await logSystemEvent('CREDIT_DEDUCTED', `Admin reset credits for ${currentData.email} to 100`, currentData.email, currentData.transactionId);
    } else if (action === 'SUSPEND') {
      newStatus = 'suspended';
      await logSystemEvent('REFUND', `Admin manually suspended account ${currentData.email}`, currentData.email, currentData.transactionId);
    } else if (action === 'REACTIVATE') {
      newStatus = 'active';
      await logSystemEvent('ACCOUNT_CREATED', `Admin reactivated account ${currentData.email}`, currentData.email, currentData.transactionId);
    }

    await userRef.update({
      creditsRemaining: newRemaining,
      creditsUsed: newUsed,
      status: newStatus,
      updatedAt: new Date().toISOString()
    });

    return res.json({
      success: true,
      userId,
      email: currentData.email,
      creditsRemaining: newRemaining,
      creditsUsed: newUsed,
      status: newStatus
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Get System Logs
app.get("/api/admin/system-logs", async (req, res) => {
  try {
    const logsSnap = await adminDb.collection("systemLogs").orderBy("timestamp", "desc").limit(50).get();
    const logs: any[] = [];
    logsSnap.forEach(doc => logs.push({ id: doc.id, ...doc.data() }));
    return res.json({ logs });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Get Transactions List
app.get("/api/admin/transactions", async (req, res) => {
  try {
    const txSnap = await adminDb.collection("transactions").limit(100).get();
    const transactions: any[] = [];
    txSnap.forEach(doc => transactions.push({ id: doc.id, ...doc.data() }));
    transactions.sort((a, b) => new Date(b.purchaseDate || 0).getTime() - new Date(a.purchaseDate || 0).getTime());
    return res.json({ transactions });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Admin Direct Password Reset Endpoint
app.post("/api/admin/set-password", async (req, res) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters long." });
    }
    const result = await setAdminPassword(password);
    if (result.success) {
      return res.json({ success: true, message: "Admin password updated successfully in Firebase Auth!" });
    } else {
      return res.status(500).json({ error: result.error });
    }
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Auth Endpoints (Handles auth server-side to guarantee sign in even if Firebase client auth providers are disabled)
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email is required." });
    }
    const result = await handleServerLogin(email, password);
    if (result.success) {
      return res.json(result);
    } else {
      return res.status(400).json({ error: result.error });
    }
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.post("/api/auth/register", async (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email is required." });
    }
    const result = await handleServerRegister(email, password, name);
    if (result.success) {
      return res.json(result);
    } else {
      return res.status(400).json({ error: result.error });
    }
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.post("/api/auth/reset-password", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email is required." });
    }
    const result = await handleServerResetPassword(email);
    if (result.success) {
      return res.json(result);
    } else {
      return res.status(400).json({ error: result.error });
    }
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Admin User Sync Diagnostics Endpoint
app.get("/api/admin/sync-diagnostics", async (req, res) => {
  try {
    const diag = await getUserSyncDiagnostics();
    return res.json(diag);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Admin Repair User Sync Endpoint
app.post("/api/admin/repair-user-sync", async (req, res) => {
  try {
    const result = await repairUserSync();
    if (result.success) {
      return res.json(result);
    } else {
      return res.status(500).json({ error: result.error });
    }
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Admin Create New User Endpoint (Creates in both Auth & Firestore)
app.post("/api/admin/create-user", async (req, res) => {
  try {
    const result = await createNewUserByAdmin(req.body);
    if (result.success) {
      return res.json(result);
    } else {
      return res.status(400).json({ error: result.error });
    }
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Admin Custom Token Sign-in Generator
app.post("/api/admin/generate-admin-token", async (req, res) => {
  try {
    const result = await createAdminCustomToken();
    if (result.success) {
      return res.json({ success: true, token: result.token });
    } else {
      return res.status(500).json({ error: result.error });
    }
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Fallback legacy credit check endpoints for local sync
const DB_FILE = path.join(process.cwd(), "server_db.json");
interface ServerState {
  user: any;
  creditLogs: any[];
  consumedProjects: Record<string, boolean>;
}

function loadState(): ServerState {
  try {
    if (fs.existsSync(DB_FILE)) {
      return JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
    }
  } catch (e) {}
  return { user: { book_credits_total: 100, book_credits_used: 0 }, creditLogs: [], consumedProjects: {} };
}

app.get("/api/user", (req, res) => {
  const db = loadState();
  res.json(db.user);
});

// Start Express server & Vite middleware
async function startServer() {
  // Ensure Admin account exists for md.fahim.sa6@gmail.com
  ensureAdminAccountExists().catch(err => console.warn("Error running ensureAdminAccountExists:", err));
  // Ensure user account exists for aj.fahim@yahoo.com
  ensureUserAccountExists('aj.fahim@yahoo.com', 'User123!@#', 'AJ Fahim', 100).catch(err => console.warn("Error running ensureUserAccountExists:", err));

  if (process.env.NODE_ENV !== "production" && !process.env.VERCEL) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else if (!process.env.VERCEL) {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Number Search Studio Server running on http://0.0.0.0:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer();
} else {
  // In Vercel serverless functions, run initializers once
  ensureAdminAccountExists().catch(err => console.warn("Error running ensureAdminAccountExists:", err));
  ensureUserAccountExists('aj.fahim@yahoo.com', 'User123!@#', 'AJ Fahim', 100).catch(err => console.warn("Error running ensureUserAccountExists:", err));
}

export default app;

