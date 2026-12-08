import { NextResponse } from "next/server";
import { getCurrentUser } from "@/actions/auth";

/**
 * Verifies that the current request has an authenticated ADMIN session.
 * Returns null if authorized, or a 401/403 NextResponse if denied.
 */
export async function requireAdminApi(): Promise<NextResponse | null> {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json(
      { success: false, error: "Unauthorized: Please sign in." },
      { status: 401 }
    );
  }
  if (currentUser.role !== "ADMIN") {
    return NextResponse.json(
      { success: false, error: "Forbidden: Admin access required." },
      { status: 403 }
    );
  }
  return null;
}
