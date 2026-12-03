-- ==============================================================================
-- CampusBus — PostgreSQL Table Control Script (DDL)
-- ------------------------------------------------------------------------------
-- Purpose : Create / control every table used by the CampusBus application.
-- Target  : PostgreSQL 14+ (Neon, Supabase, RDS, local Postgres)
-- Usage   : psql "$DATABASE_URL" -f prisma/schema.sql
--
-- Notes for developers:
--   * This file is the SQL mirror of prisma/schema.prisma.
--   * Table and column names are quoted with double quotes because Prisma
--     preserves camelCase names (e.g. "busNumber", "createdAt").
--   * Re-running this script is safe: every object uses IF NOT EXISTS or
--     CREATE OR REPLACE. Uncomment the DROP block at the bottom only when you
--     intentionally want to wipe and rebuild the database.
-- ==============================================================================

-- Needed for uuid_generate_v4() primary keys.
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==============================================================================
-- 1. USERS  (Students, Drivers and Administrators share one auth table)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS "User" (
    "id"           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "email"        VARCHAR(255) NOT NULL UNIQUE,          -- Login identifier
    "password"     VARCHAR(255) NOT NULL,                 -- Hashed password (never store plain text in production)
    "name"         VARCHAR(255) NOT NULL,                 -- Display name
    "role"         VARCHAR(50)  NOT NULL DEFAULT 'STUDENT',
    "studentId"    VARCHAR(100) UNIQUE,                   -- Used by students and drivers
    "department"   VARCHAR(100),
    "batch"        VARCHAR(50),
    "phone"        VARCHAR(50),
    "busNumber"    VARCHAR(50),                           -- Student's claimed bus pass / driver's assigned bus
    "profileImage" TEXT,
    "createdAt"    TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Only three application roles are allowed. Adjust here if roles change.
    CONSTRAINT "chk_user_role" CHECK ("role" IN ('STUDENT', 'DRIVER', 'ADMIN'))
);

COMMENT ON TABLE  "User" IS 'Authentication + profile records for every actor in the system.';
COMMENT ON COLUMN "User"."role"      IS 'Access level: STUDENT | DRIVER | ADMIN.';
COMMENT ON COLUMN "User"."studentId" IS 'University ID for students, driver licence/ID for drivers.';
COMMENT ON COLUMN "User"."busNumber" IS 'Student bus pass or the bus a driver is assigned to.';

-- ==============================================================================
-- 2. BUSES  (Campus fleet + live GPS telemetry + emergency SOS state)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS "Bus" (
    "id"                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "busNumber"           VARCHAR(50) NOT NULL UNIQUE,     -- Human friendly code, e.g. "Bus 12"
    "driverId"            UUID UNIQUE,                     -- One driver per bus (nullable)
    "driverName"          VARCHAR(255),
    "capacity"            INTEGER NOT NULL DEFAULT 50,
    "status"              VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
    "currentLat"          DOUBLE PRECISION NOT NULL DEFAULT 22.8025, -- Barishal default
    "currentLng"          DOUBLE PRECISION NOT NULL DEFAULT 90.3522,
    "isTracking"          BOOLEAN NOT NULL DEFAULT FALSE,  -- Is GPS broadcasting now?
    "trackingStatus"      VARCHAR(50) NOT NULL DEFAULT 'OFFLINE',
    "speedKmH"            DOUBLE PRECISION NOT NULL DEFAULT 0,
    "heading"             DOUBLE PRECISION DEFAULT 0,      -- Compass heading in degrees
    "lastLocationUpdate"  TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "emergencySosActive"  BOOLEAN NOT NULL DEFAULT FALSE,  -- TRUE while driver SOS is active
    "emergencyIssue"      TEXT,                            -- Category + free-text details
    "emergencyReportedAt" TIMESTAMP WITH TIME ZONE,        -- When the SOS was raised
    "updatedAt"           TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "chk_bus_status" CHECK ("status" IN ('ACTIVE', 'INACTIVE', 'MAINTENANCE')),
    CONSTRAINT "chk_bus_tracking_status" CHECK ("trackingStatus" IN ('SHARING_LIVE', 'SHARING_STOPPED', 'OFFLINE')),
    CONSTRAINT "fk_bus_driver" FOREIGN KEY ("driverId") REFERENCES "User"("id") ON DELETE SET NULL
);

COMMENT ON TABLE  "Bus" IS 'Fleet inventory and the latest known GPS/emergency telemetry per vehicle.';
COMMENT ON COLUMN "Bus"."status"             IS 'Operational state: ACTIVE | INACTIVE | MAINTENANCE.';
COMMENT ON COLUMN "Bus"."trackingStatus"     IS 'Live GPS state: SHARING_LIVE | SHARING_STOPPED | OFFLINE.';
COMMENT ON COLUMN "Bus"."emergencySosActive" IS 'Set TRUE by the driver SOS panel; cleared on withdraw/resolve.';

-- ==============================================================================
-- 3. ROUTES  (Transit lines with JSON stops + timetable)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS "Route" (
    "id"        UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "name"      VARCHAR(255) NOT NULL,
    "stops"     TEXT NOT NULL,       -- JSON array: [{ "name", "lat", "lng", "order" }]
    "schedules" TEXT NOT NULL,       -- JSON array: ["7:30 AM", "8:30 AM", ...]
    "busId"     VARCHAR(50)          -- Loose reference to Bus("busNumber"); kept unconstrained
                                     -- so a route can be prepared before a bus is assigned.
);

COMMENT ON TABLE  "Route" IS 'Named transit line. Stops and schedules are stored as JSON text.';
COMMENT ON COLUMN "Route"."stops"     IS 'JSON array of ordered stops: [{"name","lat","lng","order"}].';
COMMENT ON COLUMN "Route"."schedules" IS 'JSON array of departure times, e.g. ["7:30 AM","1:30 PM"].';
COMMENT ON COLUMN "Route"."busId"     IS 'The bus currently serving this route (Bus.busNumber).';

-- ==============================================================================
-- 4. NOTIFICATIONS  (Admin broadcasts, delays, emergency alerts)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS "Notification" (
    "id"        UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "title"     VARCHAR(255) NOT NULL,
    "message"   TEXT NOT NULL,
    "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE "Notification" IS 'System announcements shown to students and admins.';

-- ==============================================================================
-- 5. BOARDING RECORDS  (Student check-in / RFID logs)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS "BoardingRecord" (
    "id"          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "studentId"   VARCHAR(100) NOT NULL,
    "studentName" VARCHAR(255) NOT NULL,
    "busNumber"   VARCHAR(50)  NOT NULL,
    "timestamp"   TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE  "BoardingRecord" IS 'Historical log of students boarding buses.';
COMMENT ON COLUMN "BoardingRecord"."timestamp" IS 'Server time at which the boarding event was recorded.';

-- ==============================================================================
-- 6. DRIVER ACTIVITY  (Trips, hours, distance for admin analytics)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS "DriverActivity" (
    "id"           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "driverId"     VARCHAR(100) NOT NULL,   -- User id or driver code
    "driverName"   VARCHAR(255) NOT NULL,
    "busNumber"    VARCHAR(50)  NOT NULL,
    "routeName"    VARCHAR(255) NOT NULL,
    "origin"       VARCHAR(255) NOT NULL,
    "destination"  VARCHAR(255) NOT NULL,
    "hoursDriven"  DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "kilometers"   DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "status"       VARCHAR(50)  NOT NULL DEFAULT 'ACTIVE',
    "lastActiveAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt"    TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "chk_driver_activity_status" CHECK ("status" IN ('ACTIVE', 'COMPLETED', 'STANDBY'))
);

COMMENT ON TABLE  "DriverActivity" IS 'Aggregated trip telemetry used by the admin driver-trips dashboard.';
COMMENT ON COLUMN "DriverActivity"."status"       IS 'Trip state: ACTIVE | COMPLETED | STANDBY.';
COMMENT ON COLUMN "DriverActivity"."kilometers"   IS 'Distance accumulated during the trip, in km.';
COMMENT ON COLUMN "DriverActivity"."hoursDriven"  IS 'Driving time accumulated during the trip, in hours.';

-- ==============================================================================
-- 7. INDEXES  (Query acceleration for dashboards & live telemetry)
-- ==============================================================================
CREATE INDEX IF NOT EXISTS "idx_user_email"            ON "User"("email");
CREATE INDEX IF NOT EXISTS "idx_user_studentid"        ON "User"("studentId");
CREATE INDEX IF NOT EXISTS "idx_user_role"             ON "User"("role");
CREATE INDEX IF NOT EXISTS "idx_bus_busnumber"         ON "Bus"("busNumber");
CREATE INDEX IF NOT EXISTS "idx_bus_status"            ON "Bus"("status");
CREATE INDEX IF NOT EXISTS "idx_bus_telemetry"         ON "Bus"("currentLat", "currentLng") WHERE "status" = 'ACTIVE';
CREATE INDEX IF NOT EXISTS "idx_route_busid"           ON "Route"("busId");
CREATE INDEX IF NOT EXISTS "idx_boarding_timestamp"    ON "BoardingRecord"("timestamp" DESC);
CREATE INDEX IF NOT EXISTS "idx_notification_created"  ON "Notification"("createdAt" DESC);
CREATE INDEX IF NOT EXISTS "idx_driver_activity_driver" ON "DriverActivity"("driverId");
CREATE INDEX IF NOT EXISTS "idx_driver_activity_status" ON "DriverActivity"("status");
CREATE INDEX IF NOT EXISTS "idx_driver_activity_active" ON "DriverActivity"("lastActiveAt" DESC);

-- ==============================================================================
-- 8. TRIGGER  (Keep Bus."updatedAt" accurate on every UPDATE)
-- ==============================================================================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW."updatedAt" = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS "trg_bus_updated_at" ON "Bus";
CREATE TRIGGER "trg_bus_updated_at"
    BEFORE UPDATE ON "Bus"
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

-- ==============================================================================
-- 9. OPTIONAL CLEAN-SLATE BLOCK
-- ------------------------------------------------------------------------------
-- Uncomment ONLY when you want to recreate all tables from scratch.
-- Order matters because of foreign keys.
-- ==============================================================================
-- DROP TABLE IF EXISTS "DriverActivity" CASCADE;
-- DROP TABLE IF EXISTS "BoardingRecord" CASCADE;
-- DROP TABLE IF EXISTS "Notification" CASCADE;
-- DROP TABLE IF EXISTS "Route" CASCADE;
-- DROP TABLE IF EXISTS "Bus" CASCADE;
-- DROP TABLE IF EXISTS "User" CASCADE;

-- ==============================================================================
-- End of table control script.
-- ==============================================================================
