import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/sql-api-auth";
import { runAggregateOperations } from "@/services/sql/aggregate.sql";

export const dynamic = "force-dynamic";

/**
 * GET /api/sql-operations/aggregate
 * Admin-only Raw SQL COUNT/SUM/AVG/MIN/MAX endpoint over DriverActivity and BoardingRecord.
 */
export async function GET() {
  try {
    const authError = await requireAdminApi();
    if (authError) return authError;

    const data = await runAggregateOperations();
    return NextResponse.json({ success: true, operation: "AGGREGATE FUNCTIONS", data });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("GET /api/sql-operations/aggregate failed:", message);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
