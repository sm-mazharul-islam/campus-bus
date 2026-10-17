import { NextResponse } from "next/server";
import { getBuses, updateBusLocation, setBusTrackingStatus } from "@/actions/buses";
import { getCurrentUser } from "@/actions/auth";

export const dynamic = "force-dynamic";

// GET: Return all buses with their real-time coordinates and tracking statuses
export async function GET() {
  try {
    const buses = await getBuses();
    return NextResponse.json({ success: true, buses });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST: Update bus location or tracking status
export async function POST(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized: Sign in required." }, { status: 401 });
    }

    const body = await req.json();
    const { busNumber, lat, lng, isTracking, trackingStatus, speedKmH } = body;

    if (!busNumber) {
      return NextResponse.json({ error: "busNumber is required" }, { status: 400 });
    }

    // Role-based validation
    if (currentUser.role === "DRIVER" && currentUser.busNumber && currentUser.busNumber !== busNumber) {
      return NextResponse.json(
        { error: `Forbidden: You are assigned to ${currentUser.busNumber} and cannot modify ${busNumber}.` },
        { status: 403 }
      );
    }

    // If setting tracking status only
    if (lat === undefined || lng === undefined) {
      if (isTracking !== undefined) {
        const res = await setBusTrackingStatus(busNumber, isTracking, trackingStatus);
        return NextResponse.json(res);
      }
      return NextResponse.json({ error: "lat and lng are required" }, { status: 400 });
    }

    const res = await updateBusLocation(
      busNumber,
      parseFloat(lat),
      parseFloat(lng),
      trackingStatus || (isTracking ? "SHARING_LIVE" : "SHARING_STOPPED"),
      speedKmH || 25
    );

    return NextResponse.json(res);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
