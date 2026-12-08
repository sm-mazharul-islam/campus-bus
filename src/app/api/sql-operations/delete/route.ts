import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/sql-api-auth";
import { deleteRecordSafely, type DeletableEntity } from "@/services/sql/delete.sql";

export const dynamic = "force-dynamic";

const ALLOWED_ENTITIES: DeletableEntity[] = ["Bus", "Route", "Notification", "BoardingRecord"];

async function handleDelete(req: Request) {
  try {
    const authError = await requireAdminApi();
    if (authError) return authError;

    const body = await req.json();
    const { entity, identifier, confirm } = body ?? {};

    if (!ALLOWED_ENTITIES.includes(entity)) {
      return NextResponse.json(
        { success: false, error: "entity must be Bus, Route, Notification, or BoardingRecord." },
        { status: 400 }
      );
    }

    if (confirm !== true) {
      return NextResponse.json(
        { success: false, error: "Confirmation (confirm: true) is required before deleting records." },
        { status: 400 }
      );
    }

    if (!identifier || !String(identifier).trim()) {
      return NextResponse.json(
        { success: false, error: "A specific record identifier is required." },
        { status: 400 }
      );
    }

    const result = await deleteRecordSafely({
      entity,
      identifier: String(identifier),
      confirm: true,
    });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, error: `${entity} record '${identifier}' not found.` },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, operation: "DELETE", data: result });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("DELETE /api/sql-operations/delete failed:", message);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  return handleDelete(req);
}

export async function POST(req: Request) {
  return handleDelete(req);
}
