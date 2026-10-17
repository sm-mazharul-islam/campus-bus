// Utility to parse Google Maps location URLs, queries, and coordinates

export interface ParsedGoogleMapsLocation {
  isValid: boolean;
  lat: number;
  lng: number;
  placeName?: string;
  sourceType: "google_maps_url" | "coordinates" | "dms" | "unknown";
  formattedCoords: string;
  distanceFromCampusKm: number;
  googleMapsUrl: string;
  openStreetMapUrl: string;
  error?: string;
}

// Campus Center: Bangladesh University Main Gate
const CAMPUS_LAT = 22.8025;
const CAMPUS_LNG = 90.3522;

function haversineDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in KM
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(2));
}

// Convert DMS (Degrees Minutes Seconds, e.g. 22°42'18.7"N 90°20'58.6"E) to decimal
function parseDMS(input: string): { lat: number; lng: number } | null {
  const dmsRegex = /([0-9.]+)[°\s]+([0-9.]+)?['′\s]*([0-9.]+)?[″"]?\s*([NSEWnsew])[\s,]+([0-9.]+)[°\s]+([0-9.]+)?['′\s]*([0-9.]+)?[″"]?\s*([NSEWnsew])/;
  const match = input.match(dmsRegex);
  if (!match) return null;

  const latDeg = parseFloat(match[1]) || 0;
  const latMin = parseFloat(match[2]) || 0;
  const latSec = parseFloat(match[3]) || 0;
  const latDir = match[4].toUpperCase();

  const lngDeg = parseFloat(match[5]) || 0;
  const lngMin = parseFloat(match[6]) || 0;
  const lngSec = parseFloat(match[7]) || 0;
  const lngDir = match[8].toUpperCase();

  let lat = latDeg + latMin / 60 + latSec / 3600;
  let lng = lngDeg + lngMin / 60 + lngSec / 3600;

  if (latDir === "S") lat = -lat;
  if (lngDir === "W") lng = -lng;

  return { lat, lng };
}

export function parseGoogleMapsLocation(input: string): ParsedGoogleMapsLocation {
  const trimmed = input.trim();

  if (!trimmed) {
    return {
      isValid: false,
      lat: 0,
      lng: 0,
      sourceType: "unknown",
      formattedCoords: "0.00000, 0.00000",
      distanceFromCampusKm: 0,
      googleMapsUrl: "",
      openStreetMapUrl: "",
      error: "Please enter a valid Google Maps URL or coordinates.",
    };
  }

  let lat: number | null = null;
  let lng: number | null = null;
  let placeName: string | undefined = undefined;
  let sourceType: ParsedGoogleMapsLocation["sourceType"] = "unknown";

  // 1. Check for DMS coordinates
  const dmsResult = parseDMS(trimmed);
  if (dmsResult) {
    lat = dmsResult.lat;
    lng = dmsResult.lng;
    sourceType = "dms";
  }

  // 2. Check for @lat,lng in URL (e.g. google.com/maps/@22.7052,90.3414,16z)
  if (lat === null) {
    const atCoordMatch = trimmed.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (atCoordMatch) {
      lat = parseFloat(atCoordMatch[1]);
      lng = parseFloat(atCoordMatch[2]);
      sourceType = "google_maps_url";
    }
  }

  // 3. Check for query parameter q=lat,lng or query=lat,lng
  if (lat === null) {
    const queryMatch = trimmed.match(/[?&](?:q|query|ll)=(-?\d+\.\d+)[,\s]+(-?\d+\.\d+)/);
    if (queryMatch) {
      lat = parseFloat(queryMatch[1]);
      lng = parseFloat(queryMatch[2]);
      sourceType = "google_maps_url";
    }
  }

  // 4. Check for /place/Name/@lat,lng or /place/lat,lng
  if (lat === null) {
    const placeMatch = trimmed.match(/\/place\/([^/@]+)(?:\/@(-?\d+\.\d+),(-?\d+\.\d+))?/);
    if (placeMatch) {
      placeName = decodeURIComponent(placeMatch[1].replace(/\+/g, " "));
      if (placeMatch[2] && placeMatch[3]) {
        lat = parseFloat(placeMatch[2]);
        lng = parseFloat(placeMatch[3]);
        sourceType = "google_maps_url";
      }
    }
  }

  // 5. Check for plain comma-separated or space-separated decimal coordinates (e.g. 22.7052, 90.3414)
  if (lat === null) {
    const rawCoordsMatch = trimmed.match(/^(-?\d{1,2}(?:\.\d+)?)[,\s]+(-?\d{1,3}(?:\.\d+)?)$/);
    if (rawCoordsMatch) {
      lat = parseFloat(rawCoordsMatch[1]);
      lng = parseFloat(rawCoordsMatch[2]);
      sourceType = "coordinates";
    }
  }

  // 6. Generic regex for any lat, lng sequence in text
  if (lat === null) {
    const fallbackMatch = trimmed.match(/(-?\d{1,2}\.\d{3,})[,\s]+(-?\d{1,3}\.\d{3,})/);
    if (fallbackMatch) {
      lat = parseFloat(fallbackMatch[1]);
      lng = parseFloat(fallbackMatch[2]);
      sourceType = "google_maps_url";
    }
  }

  // Validation
  if (lat === null || lng === null || isNaN(lat) || isNaN(lng)) {
    return {
      isValid: false,
      lat: 0,
      lng: 0,
      sourceType: "unknown",
      formattedCoords: "Invalid",
      distanceFromCampusKm: 0,
      googleMapsUrl: "",
      openStreetMapUrl: "",
      error: "Could not extract latitude and longitude from the provided URL. Ensure it contains coordinates (e.g. @22.7052,90.3414 or ?q=22.7052,90.3414).",
    };
  }

  // Bounds validation (-90 to 90 lat, -180 to 180 lng)
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return {
      isValid: false,
      lat,
      lng,
      sourceType,
      formattedCoords: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
      distanceFromCampusKm: 0,
      googleMapsUrl: "",
      openStreetMapUrl: "",
      error: "Coordinates out of bounds. Latitude must be between -90 and 90, longitude between -180 and 180.",
    };
  }

  const roundedLat = parseFloat(lat.toFixed(5));
  const roundedLng = parseFloat(lng.toFixed(5));
  const distance = haversineDistanceKm(CAMPUS_LAT, CAMPUS_LNG, roundedLat, roundedLng);

  return {
    isValid: true,
    lat: roundedLat,
    lng: roundedLng,
    placeName,
    sourceType,
    formattedCoords: `${roundedLat.toFixed(5)}°, ${roundedLng.toFixed(5)}°`,
    distanceFromCampusKm: distance,
    googleMapsUrl: `https://www.google.com/maps?q=${roundedLat},${roundedLng}`,
    openStreetMapUrl: `https://www.openstreetmap.org/?mlat=${roundedLat}&mlon=${roundedLng}#map=16/${roundedLat}/${roundedLng}`,
  };
}
