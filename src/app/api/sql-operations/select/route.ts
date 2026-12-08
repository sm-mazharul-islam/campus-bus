import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/sql-api-auth";
import { runSelectOperations } from "@/services/sql/select.sql";

export const dynamic = "force-dynamic";

/**
 * GET /api/sql-operations/select
 * Admin-only Raw SQL SELECT demonstration across Bus, User, Route, Notification,
 * BoardingRecord, and DriverActivity.
 */
export async function GET(request: NextRequest) {
  try {
    const authError = await requireAdminApi();
    if (authError) return authError;

    const minCapacityParam = request.nextUrl.searchParams.get("minCapacity");
    const routeKeyword = request.nextUrl.searchParams.get("routeKeyword") ?? undefined;
    const minCapacity = minCapacityParam ? Number(minCapacityParam) : undefined;

    const data = await runSelectOperations({
      minCapacity: Number.isFinite(minCapacity) ? minCapacity : undefined,
      routeKeyword,
    });

    return NextResponse.json({ success: true, operation: "SELECT", data });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("GET /api/sql-operations/select failed:", message);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
