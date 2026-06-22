"use server";

import { query } from "@/lib/db";
import { cookies } from "next/headers";
import { verifySessionToken } from "@/lib/auth-utils";

async function checkAuth(): Promise<string> {
  const cookieStore = await cookies();
  const token = cookieStore.get("session_token")?.value;
  if (!token) throw new Error("Unauthorized");
  const payload = await verifySessionToken(token);
  if (!payload || payload.role !== "admin") throw new Error("Forbidden");
  return payload.userId;
}

export async function getDashboardStats() {
  try {
    await checkAuth();
    const [
      totalRegsResult,
      paidRegsResult,
      totalAbsResult,
      totalGalResult,
      recentRegsResult,
      irregCountResult,
      recentIrregResult
    ] = await Promise.all([
      // 1. Total Registrations
      query("SELECT COUNT(*) as count FROM registrations"),
      // 2. Paid Submissions
      query("SELECT COUNT(*) as count FROM registrations WHERE status = 'Paid'"),
      // 3. Abstracts
      query("SELECT COUNT(*) as count FROM abstract_submissions"),
      // 4. Gallery Items
      query("SELECT COUNT(*) as count FROM gallery_items"),
      // 5. Recent Registrations
      query("SELECT * FROM registrations ORDER BY created_at DESC LIMIT 5"),
      // 6. Security Irregularities
      query("SELECT COUNT(*) as count FROM security_events WHERE event_type = 'IrregularityDetected'"),
      // 7. Recent Irregularities
      query("SELECT * FROM security_events WHERE event_type = 'IrregularityDetected' ORDER BY created_at DESC LIMIT 5")
    ]);

    // Format metadata and other values if returned as string
    const formatMetadata = (list: any[]) => {
      return (list || []).map(item => {
        const formatted = { ...item };
        if (typeof formatted.metadata === 'string') {
          try {
            formatted.metadata = JSON.parse(formatted.metadata);
          } catch (e) {}
        }
        if (typeof formatted.details === 'string') {
          try {
            formatted.details = JSON.parse(formatted.details);
          } catch (e) {}
        }
        return formatted;
      });
    };

    return {
      stats: {
        totalRegistrations: totalRegsResult[0]?.count || 0,
        paidSubmissions: paidRegsResult[0]?.count || 0,
        totalAbstracts: totalAbsResult[0]?.count || 0,
        totalGallery: totalGalResult[0]?.count || 0,
        irregularityCount: irregCountResult[0]?.count || 0,
      },
      recentRegistrations: formatMetadata(recentRegsResult),
      recentIrregularities: formatMetadata(recentIrregResult),
      errors: {}
    };
  } catch (error: any) {
    console.error("Failed to load dashboard stats:", error);
    return {
      stats: {
        totalRegistrations: 0,
        paidSubmissions: 0,
        totalAbstracts: 0,
        totalGallery: 0,
        irregularityCount: 0,
      },
      recentRegistrations: [],
      recentIrregularities: [],
      errors: { mainError: error.message }
    };
  }
}

export async function getConferenceSettings() {
  try {
    await checkAuth();
    const data = await query("SELECT * FROM conference_settings");
    return (data || []).map((s: any) => ({
      id: s.id,
      key: s.key_name,
      value: typeof s.value === 'string' ? JSON.parse(s.value) : s.value,
      updated_at: s.updated_at
    }));
  } catch (error) {
    console.error("Failed to load conference settings:", error);
    return [];
  }
}
