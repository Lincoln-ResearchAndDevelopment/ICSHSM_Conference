// ICSHSM 2026 — One-time Admin Creator
// Run this ONCE on the Plesk server via SSH/terminal, then DELETE this file.
// Usage: node scripts/create-admin.js

const crypto = require("crypto");
const bcrypt = require("bcryptjs");

const email = "idrisahmed@lincoln.edu.my";
const password = process.argv[2] || ""; // Pass password as argument
const fullName = "Super Admin";

if (!password || password.length < 8) {
  console.error("Usage: node scripts/create-admin.js <password>");
  console.error("Password must be at least 8 characters");
  process.exit(1);
}

async function main() {
  const hashedPassword = await bcrypt.hash(password, 10);
  const userId = crypto.randomUUID();

  const { query } = require("../lib/db");

  // Check if admin exists
  const existing = await query("SELECT id FROM users WHERE email = ?", [email]);
  if (existing && existing.length > 0) {
    console.log("Admin user already exists.");
    process.exit(0);
  }

  await query(
    "INSERT INTO users (id, email, encrypted_password, raw_user_meta_data) VALUES (?, ?, ?, ?)",
    [userId, email, hashedPassword, JSON.stringify({ full_name: fullName })]
  );

  await query(
    "INSERT INTO profiles (id, email, full_name, role) VALUES (?, ?, ?, 'admin')",
    [userId, email, fullName]
  );

  console.log(`Admin user created successfully!`);
  console.log(`Email: ${email}`);
  console.log(`Note: Delete this script after use.`);
}

main().catch(console.error);
