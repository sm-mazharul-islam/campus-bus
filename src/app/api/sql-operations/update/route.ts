import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/sql-api-auth";
import {
  applySnapshotAuditColumnUpdate,
  updateBusRowById,
  updateMatchingBusesTable,
  updateUserRowById,
} from "@/services/sql/update.sql";

export const dynamic = "force-dynamic";

async function handleUpdate(req: Request) {
  try {
    const authError = await requireAdminApi();
    if (authError) return authError;

    const body = await req.json();
    const { type } = body ?? {};

    if (type === "row") {
      if (body.entity === "User") {
        if (!body.id) {
          return NextResponse.json({ success: false, error: "User 'id' is required." }, { status: 400 });
        }
        const row = await updateUserRowById(body.id, body.updates ?? {});
        if (!row) {
          return NextResponse.json({ success: false, error: "User not found." }, { status: 404 });
        }
        return NextResponse.json({ success: true, operation: "ROW UPDATE", data: row });
      }

      if (!body.id) {
        return NextResponse.json({ success: false, error: "Bus 'id' is required." }, { status: 400 });
      }
      const row = await updateBusRowById(body.id, body.updates ?? {});
      if (!row) {
        return NextResponse.json({ success: false, error: "Bus not found." }, { status: 404 });
      }
      return NextResponse.json({ success: true, operation: "ROW UPDATE", data: row });
    }

    if (type === "table") {
      const { targetStatus, newTrackingStatus } = body ?? {};
      if (!targetStatus || !newTrackingStatus) {
        return NextResponse.json(
          { success: false, error: "targetStatus and newTrackingStatus are required for table update." },
          { status: 400 }
        );
      }
      const data = await updateMatchingBusesTable(targetStatus, newTrackingStatus);
      return NextResponse.json({ success: true, operation: "TABLE UPDATE", data });
    }

    if (type === "column") {
      const data = await applySnapshotAuditColumnUpdate();
      return NextResponse.json({ success: true, operation: "COLUMN UPDATE", data });
    }

    return NextResponse.json(
      { success: false, error: "Invalid update 'type'. Must be 'row', 'table', or 'column'." },
      { status: 400 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("UPDATE /api/sql-operations/update failed:", message);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  return handleUpdate(req);
}

export async function POST(req: Request) {
  return handleUpdate(req);
}
