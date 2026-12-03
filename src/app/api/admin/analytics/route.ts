import { NextResponse } from "next/server";
import { analyticsService } from "@/server/modules/analytics";
import { getCurrentUser } from "@/actions/auth";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/analytics
 *
 * Admin-only read-only analytics report. Runs static, parameter-safe SQL via
 * the analytics service/repository:
 *   - SELECT with filters
 *   - COUNT / SUM / AVG / MIN / MAX
 *   - GROUP BY + HAVING
 *   - INNER / LEFT / RIGHT / FULL JOINs
 *   - WHERE and SELECT subqueries
 *
 * DDL/DML showcase operations (CREATE/INSERT/UPDATE/DELETE) live in
 * prisma/sql_operations.sql and /api/sql-operations (scoped to SQLOP-only rows).
 */
export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized: Please sign in." }, { status: 401 });
    }
    if (currentUser.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden: Admin access required." }, { status: 403 });
    }

    const result = await analyticsService.getReport();
    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: result.statusCode || 500 });
    }

    return NextResponse.json({ success: true, report: result.data });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("GET /api/admin/analytics failed:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
