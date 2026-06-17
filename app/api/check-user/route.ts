import { query } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const profiles = await query("SELECT * FROM profiles");
    return NextResponse.json({ profiles });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
