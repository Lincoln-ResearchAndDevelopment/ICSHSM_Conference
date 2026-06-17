import { query } from "@/lib/db";
import { NextResponse } from "next/server";
import { keyMembersData } from "@/lib/data/keyMembersData";
import crypto from "crypto";

export async function GET() {
  try {
    for (const member of keyMembersData) {
      const id = crypto.randomUUID();
      await query(
        "INSERT INTO key_members (id, member_id, name, credentials, role, institution, image_url, bio) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE name = VALUES(name), credentials = VALUES(credentials), role = VALUES(role), institution = VALUES(institution), image_url = VALUES(image_url), bio = VALUES(bio)",
        [
          id,
          member.id,
          member.name,
          member.credentials || "",
          member.role,
          member.institution,
          member.imageUrl,
          member.bio
        ]
      );
    }
    return NextResponse.json({ message: "Key members seeded successfully", count: keyMembersData.length });
  } catch (error: any) {
    return NextResponse.json({ message: "Seeding failed", error: error.message }, { status: 500 });
  }
}
