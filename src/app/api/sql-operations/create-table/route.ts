import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/sql-api-auth";
import { createFleetAnalyticsSnapshotTable } from "@/services/sql/create-table.sql";

export const dynamic = "force-dynamic";

/**
 * POST /api/sql-operations/create-table
 * Admin-only setup endpoint that executes CREATE TABLE IF NOT EXISTS for FleetAnalyticsSnapshot.
 */
export async function POST() {
  try {
    const authError = await requireAdminApi();
    if (authError) return authError;

    const data = await createFleetAnalyticsSnapshotTable();
    return NextResponse.json({ success: true, operation: "CREATE TABLE", data });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("POST /api/sql-operations/create-table failed:", message);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
