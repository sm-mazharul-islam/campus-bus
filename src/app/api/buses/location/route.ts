import { NextResponse } from "next/server";
import { busesService } from "@/server/modules/buses";
import { getCurrentUser } from "@/actions/auth";

export const dynamic = "force-dynamic";

/**
 * GET /api/buses/location
 * Fetches all buses and their live telemetry from the modular backend service.
 */
export async function GET() {
  const result = await busesService.getAllBuses();
  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: result.statusCode || 500 });
  }
  return NextResponse.json({ success: true, buses: result.data });
}

/**
 * POST /api/buses/location
 * Updates bus GPS coordinates, speed, and live tracking status via busesService.
 */
export async function POST(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized: Please sign in." }, { status: 401 });
    }

    const body = await req.json();
    const { busNumber, lat, lng, isTracking, trackingStatus, speedKmH, heading } = body;

    if (!busNumber) {
      return NextResponse.json({ error: "busNumber is required." }, { status: 400 });
    }

    // If only toggling tracking status without coordinates
    if (lat === undefined || lng === undefined) {
      if (isTracking !== undefined) {
        const toggleResult = await busesService.setTrackingStatus(
          { busNumber, isTracking: Boolean(isTracking), status: trackingStatus },
          { role: currentUser.role, busNumber: currentUser.busNumber }
        );

        if (!toggleResult.success) {
          return NextResponse.json({ error: toggleResult.error }, { status: toggleResult.statusCode || 400 });
        }
        return NextResponse.json({ success: true, isTracking, trackingStatus, bus: toggleResult.data });
      }
      return NextResponse.json({ error: "Latitude and longitude are required to update bus position." }, { status: 400 });
    }

    const parsedLat = parseFloat(lat);
    const parsedLng = parseFloat(lng);
    const parsedSpeed = typeof speedKmH === "number" ? speedKmH : parseFloat(speedKmH || "0") || 0;
    const parsedHeading = typeof heading === "number" ? heading : parseFloat(heading || "0") || 0;
    const resolvedStatus = trackingStatus || (isTracking === false ? "SHARING_STOPPED" : "SHARING_LIVE");

    const updateResult = await busesService.updateLocation(
      {
        busNumber,
        lat: parsedLat,
        lng: parsedLng,
        speedKmH: parsedSpeed,
        trackingStatus: resolvedStatus,
        heading: parsedHeading,
      },
      { role: currentUser.role, busNumber: currentUser.busNumber }
    );

    if (!updateResult.success) {
      return NextResponse.json({ error: updateResult.error }, { status: updateResult.statusCode || 400 });
    }

    return NextResponse.json({ success: true, bus: updateResult.data });
  } catch (err: any) {
    console.error("POST /api/buses/location failed:", err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
