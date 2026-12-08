import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/sql-api-auth";
import { runHavingOperations } from "@/services/sql/having.sql";

export const dynamic = "force-dynamic";

/**
 * GET /api/sql-operations/having
 * Admin-only Raw SQL HAVING endpoint filtering grouped DriverActivity and User results.
 */
export async function GET(request: NextRequest) {
  try {
    const authError = await requireAdminApi();
    if (authError) return authError;

    const minTripsParam = request.nextUrl.searchParams.get("minTrips");
    const minKmParam = request.nextUrl.searchParams.get("minKilometers");
    const minUsersParam = request.nextUrl.searchParams.get("minUsersPerRole");

    const data = await runHavingOperations({
      minTrips: minTripsParam ? Number(minTripsParam) : undefined,
      minKilometers: minKmParam ? Number(minKmParam) : undefined,
      minUsersPerRole: minUsersParam ? Number(minUsersParam) : undefined,
    });

    return NextResponse.json({ success: true, operation: "HAVING", data });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("GET /api/sql-operations/having failed:", message);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
