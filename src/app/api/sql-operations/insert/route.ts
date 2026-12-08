import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/sql-api-auth";
import {
  insertBoardingRecord,
  insertBus,
  insertNotification,
  insertRoute,
  insertUser,
} from "@/services/sql/insert.sql";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * POST /api/sql-operations/insert
 * Admin-only Raw SQL INSERT endpoint for Bus, User, Route, Notification, or BoardingRecord.
 */
export async function POST(req: Request) {
  try {
    const authError = await requireAdminApi();
    if (authError) return authError;

    const body = await req.json();
    const { entity, payload } = body ?? {};

    if (!entity || !payload) {
      return NextResponse.json(
        { success: false, error: "Request body must include 'entity' and 'payload'." },
        { status: 400 }
      );
    }

    switch (entity) {
      case "Bus": {
        if (!payload.busNumber?.trim()) {
          return NextResponse.json({ success: false, error: "busNumber is required." }, { status: 400 });
        }
        const row = await insertBus(payload);
        return NextResponse.json({ success: true, operation: "INSERT", entity, data: row }, { status: 201 });
      }

      case "User": {
        const { name, email, password, role, studentId } = payload;
        if (!name || !email || !password || !role) {
          return NextResponse.json(
            { success: false, error: "name, email, password, and role are required." },
            { status: 400 }
          );
        }
        if (!["STUDENT", "DRIVER", "ADMIN"].includes(role)) {
          return NextResponse.json({ success: false, error: "Invalid user role." }, { status: 400 });
        }
        if (role === "STUDENT" && (!studentId || studentId.length !== 12 || !/^\d+$/.test(studentId))) {
          return NextResponse.json(
            { success: false, error: "Student ID must be exactly 12 numeric digits." },
            { status: 400 }
          );
        }

        const existing = await query(`SELECT "id" FROM "User" WHERE "email" = $1 LIMIT 1`, [
          String(email).toLowerCase().trim(),
        ]);
        if (existing.rows.length > 0) {
          return NextResponse.json({ success: false, error: "Email already exists." }, { status: 409 });
        }

        const row = await insertUser(payload);
        return NextResponse.json({ success: true, operation: "INSERT", entity, data: row }, { status: 201 });
      }

      case "Route": {
        if (!payload.name?.trim() || !payload.stops || !payload.schedules) {
          return NextResponse.json(
            { success: false, error: "name, stops, and schedules are required." },
            { status: 400 }
          );
        }
        const row = await insertRoute(payload);
        return NextResponse.json({ success: true, operation: "INSERT", entity, data: row }, { status: 201 });
      }

      case "Notification": {
        if (!payload.title?.trim() || !payload.message?.trim()) {
          return NextResponse.json(
            { success: false, error: "title and message are required." },
            { status: 400 }
          );
        }
        const row = await insertNotification(payload);
        return NextResponse.json({ success: true, operation: "INSERT", entity, data: row }, { status: 201 });
      }

      case "BoardingRecord": {
        if (!payload.studentId?.trim() || !payload.studentName?.trim() || !payload.busNumber?.trim()) {
          return NextResponse.json(
            { success: false, error: "studentId, studentName, and busNumber are required." },
            { status: 400 }
          );
        }
        const row = await insertBoardingRecord(payload);
        return NextResponse.json({ success: true, operation: "INSERT", entity, data: row }, { status: 201 });
      }

      default:
        return NextResponse.json(
          { success: false, error: `Unsupported entity '${entity}'.` },
          { status: 400 }
        );
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("POST /api/sql-operations/insert failed:", message);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
