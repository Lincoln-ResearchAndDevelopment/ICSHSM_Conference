import { query } from "@/lib/db";
import { hashPassword } from "@/lib/auth-utils";
import { NextResponse } from "next/server";
import crypto from "crypto";

export async function GET() {
  const email = "idrisahmed@lincoln.edu.my";
  const password = "AdminAccess2026!";
  const fullName = "Super Admin";

  console.log(`[Seed Admin] Attempting to ensure admin exists: ${email}`);

  try {
    const existing = await query("SELECT id FROM users WHERE email = ?", [email]);
    if (existing && existing.length > 0) {
      return NextResponse.json({ message: "Admin user already exists" });
    }

    const userId = crypto.randomUUID();
    const hashedPassword = await hashPassword(password);

    await query(
      "INSERT INTO users (id, email, encrypted_password, raw_user_meta_data) VALUES (?, ?, ?, ?)",
      [userId, email, hashedPassword, JSON.stringify({ full_name: fullName })]
    );

    await query(
      "INSERT INTO profiles (id, email, full_name, role) VALUES (?, ?, ?, 'admin')",
      [userId, email, fullName]
    );

    return NextResponse.json({ message: "Admin user created successfully", userId });
  } catch (err: any) {
    console.error("[Seed Admin Error]", err);
    return NextResponse.json({ message: "Signup failed", error: err.message }, { status: 500 });
  }
}
