"use server";

import { query } from "@/lib/db";
import { verifyPassword, hashPassword, createSessionToken } from "@/lib/auth-utils";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import crypto from "crypto";

export async function login(formData: FormData) {
  let hasError = false;
  let errorMessage = "";

  try {
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    console.log(`[Login] Attempting login for ${email}`);
    
    // 1. Fetch user from database
    const users = await query(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );

    if (!users || users.length === 0) {
      console.warn(`[Login] User not found: ${email}`);
      return { error: "Invalid email or password." };
    }

    const user = users[0];

    // 2. Verify password hash (standard bcrypt)
    const isValid = await verifyPassword(password, user.encrypted_password);
    if (!isValid) {
      console.warn(`[Login] Invalid password for: ${email}`);
      return { error: "Invalid email or password." };
    }

    // 3. Fetch role from profile
    const profiles = await query(
      "SELECT role FROM profiles WHERE id = ?",
      [user.id]
    );

    const profile = profiles[0];
    if (!profile || profile.role !== "admin") {
      console.warn(`[Login] Access denied for non-admin user: ${email}`);
      return { error: "Access denied. Administrative privileges required." };
    }

    // 4. Generate Session Token
    const sessionToken = await createSessionToken({
      userId: user.id,
      email: user.email,
      role: profile.role
    });

    // 5. Store Session Token in Cookies
    const cookieStore = await cookies();
    cookieStore.set("session_token", sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/"
    });

    console.log(`[Login] Successful custom login for ${email}`);
  } catch (err: any) {
    console.error("[Login Action Exception] Unexpected error:", err);
    hasError = true;
    errorMessage = "An unexpected error occurred during login.";
  }

  if (hasError) {
    return { error: errorMessage };
  }

  revalidatePath("/admin", "layout");
  redirect("/admin/dashboard");
}

export async function signup(formData: FormData) {
  try {
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const fullName = formData.get("fullName") as string;

    console.log(`[Signup] Attempting signup for ${email}`);

    // Enforce strict password complexity rules (addressing Warning 13)
    if (password.length < 8) {
      return { error: "Password must be at least 8 characters long." };
    }
    if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
      return { error: "Password must contain uppercase, lowercase, and numeric characters." };
    }

    // Check if user already exists
    const existing = await query("SELECT id FROM users WHERE email = ?", [email]);
    if (existing && existing.length > 0) {
      return { error: "An account with this email already exists." };
    }

    const userId = crypto.randomUUID();
    const hashedPassword = await hashPassword(password);

    // Count existing users to determine role (first user = admin, others = pending)
    const countResult = await query("SELECT COUNT(*) as count FROM profiles");
    const userCount = countResult[0]?.count || 0;
    const role = userCount === 0 ? "admin" : "pending";

    // Insert user and profile
    await query(
      "INSERT INTO users (id, email, encrypted_password, raw_user_meta_data) VALUES (?, ?, ?, ?)",
      [userId, email, hashedPassword, JSON.stringify({ full_name: fullName })]
    );

    await query(
      "INSERT INTO profiles (id, email, full_name, role) VALUES (?, ?, ?, ?)",
      [userId, email, fullName, role]
    );

    console.log(`[Signup] Successful signup for ${email} with role: ${role}`);
    revalidatePath("/admin", "layout");
    
    if (role === "admin") {
      return { success: "Account created successfully. You can now login." };
    } else {
      return { success: "Account created successfully. Access is pending admin approval." };
    }
  } catch (err: any) {
    console.error("[Signup Action Exception] Unexpected error:", err);
    return { error: "An unexpected error occurred during signup." };
  }
}

export async function signOut() {
  const cookieStore = await cookies();
  cookieStore.delete("session_token");
  
  revalidatePath("/", "layout");
  redirect("/admin/login");
}
