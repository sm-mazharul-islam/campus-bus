import { NextResponse } from "next/server";
import { busesService } from "@/server/modules/buses";
import { routesService } from "@/server/modules/routes";

export async function POST(req: Request) {
  try {
    const { message } = await req.json();
    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    // Fetch facts dynamically from modular backend services
    const [busesResult, routesResult] = await Promise.all([
      busesService.getAllBuses(),
      routesService.getAllRoutes(),
    ]);

    const buses = busesResult.success ? busesResult.data : [];
    const routes = routesResult.success ? routesResult.data : [];

    const lowerMsg = message.toLowerCase();
    let reply = "";

    // 1. Dynamic Search
    let matchedBus = null;
    let matchedRoute = null;

    // Search for mentioned buses (e.g., "Bus 12", "Bus 99", "Bus 07")
    for (const b of buses) {
      if (lowerMsg.includes(b.busNumber.toLowerCase())) {
        matchedBus = b;
        matchedRoute = routes.find((x) => x.busId === b.busNumber);
        break;
      }
    }

    // Search for mentioned routes (e.g., "Dhaka", "Nathullabad", "Rupatali")
    for (const r of routes) {
      if (
        lowerMsg.includes(r.name.toLowerCase()) ||
        (r.busId && lowerMsg.includes(r.busId.toLowerCase()))
      ) {
        matchedRoute = r;
        matchedBus = buses.find((x) => x.busNumber === r.busId);
        break;
      }
    }

    // Safe parsing helper functions
    const parseStops = (stops: any) => {
      if (Array.isArray(stops)) return stops;
      try {
        const parsed = typeof stops === "string" ? JSON.parse(stops) : stops;
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    };

    const parseSchedules = (schedules: any) => {
      if (Array.isArray(schedules)) return schedules.join(", ");
      try {
        const parsed = typeof schedules === "string" ? JSON.parse(schedules) : schedules;
        return Array.isArray(parsed) ? parsed.join(", ") : "N/A";
      } catch {
        return "N/A";
      }
    };

    // 2. Intelligent Transit Response Builder
    if (matchedBus) {
      const status = matchedBus.status;
      if (status === "MAINTENANCE") {
        reply = `🛠️ **${matchedBus.busNumber}** is currently under **MAINTENANCE**. It is not operating on any route today. Expected back in service soon.`;
      } else {
        const rName = matchedRoute ? matchedRoute.name : "Unassigned Route";
        const stops = matchedRoute ? parseStops(matchedRoute.stops) : [];
        const stopNames = stops.map((s: any) => s.name).join(" ➔ ");
        const schedules = matchedRoute ? parseSchedules(matchedRoute.schedules) : "N/A";

        reply = `🚍 **${matchedBus.busNumber}** is currently **${status}** (Tracking: **${matchedBus.trackingStatus}** at **${matchedBus.speedKmH} km/h**).\n\n🛣️ **Route**: ${rName}\n📍 **Stops**: ${stopNames || "N/A"}\n⏱️ **Schedules**: ${schedules}\n👤 **Driver**: ${matchedBus.driverName || "N/A"}\n🌎 **Coordinates**: Lat ${matchedBus.currentLat}, Lng ${matchedBus.currentLng}.`;
      }
    } else if (matchedRoute) {
      const stops = parseStops(matchedRoute.stops);
      const stopNames = stops.map((s: any) => s.name).join(" ➔ ");
      const schedules = parseSchedules(matchedRoute.schedules);
      const busText = matchedRoute.busId ? `${matchedRoute.busId} (Active)` : "None";

      reply = `🛣️ **Route: ${matchedRoute.name}**\n\n📍 **Stops**: ${stopNames}\n⏱️ **Schedules**: ${schedules}\n🔗 **Assigned Fleet**: ${busText}`;
    } else if (
      lowerMsg.includes("hi") ||
      lowerMsg.includes("hello") ||
      lowerMsg.includes("hey")
    ) {
      reply = `Hello! I am your **CampusBus Assistant**. 🚍\n\nI have live access to the university transit database. You can ask me things like:\n* "When does the Nathullabad route bus start?"\n* "What is the status of Bus 99?"\n* "Where are the Rupatali route stops?"`;
    } else if (
      lowerMsg.includes("status") ||
      lowerMsg.includes("active") ||
      lowerMsg.includes("buses") ||
      lowerMsg.includes("fleet")
    ) {
      const active = buses
        .filter((x) => x.status === "ACTIVE")
        .map((x) => x.busNumber)
        .join(", ");
      const maint = buses
        .filter((x) => x.status === "MAINTENANCE")
        .map((x) => x.busNumber)
        .join(", ");
      reply = `📊 **Current Transit Fleet Overview:**\n\n✅ **Active Buses:** ${active || "None"}\n🛠️ **In Maintenance:** ${maint || "None"}\n\nAsk me about a specific bus number (e.g. "Bus 12", "Bus 07", or "Bus 99") to get its live driver, route, speed, and GPS coordinates!`;
    } else {
      reply = `I processed your request, but I couldn't find a direct answer.\n\nHere is a list of what you can ask me:\n* "Where is **Bus 99**?"\n* "What is the status of **Bus 12**?"\n* "Which buses are **active**?"\n* "Show me **Rupatali Route** details."`;
    }

    return NextResponse.json({ response: reply });
  } catch (error: any) {
    console.error("AI Assistant API error:", error);
    return NextResponse.json({ error: "Failed to process message" }, { status: 500 });
  }
}
