import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/sql-api-auth";
import { runSelectOperations } from "@/services/sql/select.sql";
import { runAggregateOperations } from "@/services/sql/aggregate.sql";
import { runJoinOperations } from "@/services/sql/joins.sql";
import { runSubqueryOperations } from "@/services/sql/subquery.sql";
import { runGroupByOperations } from "@/services/sql/group-by.sql";
import { runHavingOperations } from "@/services/sql/having.sql";

export const dynamic = "force-dynamic";

/**
 * GET /api/sql-operations
 *
 * Admin-only read-only overview that runs the read SQL syllabus operations
 * (SELECT, AGGREGATE, JOIN, SUBQUERY, GROUP BY, HAVING) via `pg` Raw SQL.
 * Structural DDL/DML operations (create-table, insert, update, delete) are
 * strictly separated into their dedicated endpoints under /api/sql-operations/*.
 */
export async function GET() {
  try {
    const authError = await requireAdminApi();
    if (authError) return authError;

    const [select, aggregate, joins, subquery, groupBy, having] = await Promise.all([
      runSelectOperations(),
      runAggregateOperations(),
      runJoinOperations(),
      runSubqueryOperations(),
      runGroupByOperations(),
      runHavingOperations(),
    ]);

    return NextResponse.json({
      success: true,
      executedAt: new Date().toISOString(),
      database: "Neon PostgreSQL (node-postgres pg)",
      operations: {
        select,
        aggregate,
        joins,
        subquery,
        groupBy,
        having,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("GET /api/sql-operations failed:", message);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
