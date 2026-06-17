import { query } from "@/lib/db";
import { hashPassword } from "@/lib/auth-utils";
import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";

export async function GET() {
  const email = "idrisahmed@lincoln.edu.my";
  const password = "AdminAccess2026!";
  const fullName = "Super Admin";

  try {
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

    return NextResponse.json({ message: "Signup successful", userId });
  } catch (error: any) {
    const errorLog = JSON.stringify(error, null, 2);
    fs.writeFileSync(path.join(process.cwd(), "scratch", "signup_error_idris.json"), errorLog);
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
