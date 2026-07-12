import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import cron from "node-cron";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// API Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Mock database for Profile & Settings (to support the requested API structure)
let mockProfile = {
  id: "user-1",
  fullName: "Admin User",
  email: "admin@transitops.com",
  phone: "+1 234 567 8900",
  employeeId: "EMP-001",
  department: "Operations",
  role: "Admin",
  status: "Active",
  dateJoined: "2023-01-15T00:00:00.000Z",
  lastLogin: new Date().toISOString(),
  avatar: ""
};

let mockSettings = {
  general: { language: "en", timezone: "UTC", dateFormat: "YYYY-MM-DD" },
  appearance: { theme: "system", compactMode: false, fontSize: "medium" },
  notifications: { email: true, sms: false, push: true, maintenance: true, trips: true, expenses: false },
  security: { twoFactor: false }
};

app.get("/api/profile", (req, res) => {
  res.json(mockProfile);
});

app.put("/api/profile", (req, res) => {
  const { passwordConfirm, email, ...rest } = req.body;
  
  if (email && email !== mockProfile.email) {
    if (!passwordConfirm || passwordConfirm !== 'admin123') { // simple simulation
      return res.status(400).json({ error: "Invalid password for email change" });
    }
  }

  mockProfile = { ...mockProfile, ...rest, email: email || mockProfile.email };
  res.json({ success: true, profile: mockProfile });
});

app.get("/api/settings", (req, res) => {
  res.json(mockSettings);
});

app.put("/api/settings", (req, res) => {
  mockSettings = { ...mockSettings, ...req.body };
  res.json({ success: true, settings: mockSettings });
});

app.post("/api/change-password", (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: "Missing fields" });
  }
  // In a real app, verify current password and hash new one
  res.json({ success: true, message: "Password updated successfully" });
});

// Setup NodeMailer Transporter (Mock config, waiting for user secrets)
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.example.com",
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Basic Email Reminder Cron Job (Runs every day at 8 AM)
cron.schedule("0 8 * * *", async () => {
  console.log("Running daily background job: Checking document expirations...");
  // In a real database environment, we would fetch vehicles/drivers nearing expiration here.
  // For the purpose of the client-side localstorage app, the backend cannot easily read the user's localStorage.
  // We provide an endpoint instead to trigger the email logic from the client, or we would migrate to Postgres.
});

// Trigger email reminder from client manually (since data lives in localStorage)
app.post("/api/reminders/send", async (req, res) => {
  const { emails, subject, html } = req.body;
  try {
    if (!process.env.SMTP_USER) {
      console.log("Mock sending email (SMTP not configured):", subject);
      return res.json({ success: true, message: "Email logged to console (SMTP not configured)." });
    }

    await transporter.sendMail({
      from: `"TransitOps" <${process.env.SMTP_USER}>`,
      to: emails.join(", "),
      subject,
      html,
    });
    
    res.json({ success: true });
  } catch (error: any) {
    console.error("Error sending email:", error);
    res.status(500).json({ error: "Failed to send email", details: error.message });
  }
});

// Integrate Vite middleware in Dev, Serve static files in Prod
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`TransitOps Full-Stack Server running on port ${PORT}`);
  });
}

startServer();
