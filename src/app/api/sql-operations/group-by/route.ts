import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/sql-api-auth";
import { runGroupByOperations } from "@/services/sql/group-by.sql";

export const dynamic = "force-dynamic";

/**
 * GET /api/sql-operations/group-by
 * Admin-only Raw SQL GROUP BY endpoint across BoardingRecord and User.
 */
export async function GET() {
  try {
    const authError = await requireAdminApi();
    if (authError) return authError;

    const data = await runGroupByOperations();
    return NextResponse.json({ success: true, operation: "GROUP BY", data });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("GET /api/sql-operations/group-by failed:", message);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
