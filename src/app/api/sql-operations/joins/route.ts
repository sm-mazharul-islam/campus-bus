import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/sql-api-auth";
import { runJoinOperations } from "@/services/sql/joins.sql";

export const dynamic = "force-dynamic";

/**
 * GET /api/sql-operations/joins
 * Admin-only Raw SQL INNER, LEFT, RIGHT, and FULL JOIN endpoint across Bus, User, and Route.
 */
export async function GET() {
  try {
    const authError = await requireAdminApi();
    if (authError) return authError;

    const data = await runJoinOperations();
    return NextResponse.json({ success: true, operation: "JOIN", data });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("GET /api/sql-operations/joins failed:", message);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
