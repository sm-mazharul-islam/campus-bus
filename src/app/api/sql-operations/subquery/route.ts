import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/sql-api-auth";
import { runSubqueryOperations } from "@/services/sql/subquery.sql";

export const dynamic = "force-dynamic";

/**
 * GET /api/sql-operations/subquery
 * Admin-only Raw SQL nested subquery endpoint (WHERE, SELECT, and EXISTS subqueries).
 */
export async function GET() {
  try {
    const authError = await requireAdminApi();
    if (authError) return authError;

    const data = await runSubqueryOperations();
    return NextResponse.json({ success: true, operation: "SUBQUERY", data });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("GET /api/sql-operations/subquery failed:", message);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
