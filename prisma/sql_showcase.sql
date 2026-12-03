-- ==============================================================================
-- CampusBus — PostgreSQL Feature Showcase (All 10 Required Operations)
-- ------------------------------------------------------------------------------
-- File    : prisma/sql_showcase.sql
-- Target  : PostgreSQL 14+ (Neon / Supabase / RDS / local Postgres)
-- Usage   : psql "$DATABASE_URL" -f prisma/sql_showcase.sql
--
-- SAFETY CONTRACT
--   * Additive + idempotent. No project table is ever dropped or truncated.
--   * Every CREATE uses IF NOT EXISTS.
--   * Every INSERT uses ON CONFLICT DO NOTHING.
--   * Every UPDATE / DELETE is scoped to SHOWCASE rows only (fixed ids or the
--     `SHOWCASE:` / `SHOWCASE-` prefixes). Real production rows never match.
--   * The only ALTER TABLE adds ONE nullable column to "Notification".
--     Nullable + IF NOT EXISTS means existing rows and Prisma queries are safe.
--   * Want an explicit rollback? Run inside a transaction:
--         BEGIN;
--         \i prisma/sql_showcase.sql
--         ROLLBACK;
-- ==============================================================================

-- Needed for uuid_generate_v4() defaults used by the project schema.
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ##############################################################################
-- 1. CREATE TABLE
--    Creates an admin reporting/snapshot table. IF NOT EXISTS keeps the running
--    database untouched when this file is re-run.
-- ##############################################################################
CREATE TABLE IF NOT EXISTS "FleetAnalyticsSnapshot" (
    "id"              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "snapshotLabel"   VARCHAR(100) NOT NULL UNIQUE,
    "busNumber"       VARCHAR(50)  NOT NULL,
    "totalBoardings"  INTEGER      NOT NULL DEFAULT 0,
    "totalTrips"      INTEGER      NOT NULL DEFAULT 0,
    "totalKilometers" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "averageHours"    DOUBLE PRECISION NOT NULL DEFAULT 0,
    "generatedAt"     TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "chk_fleet_snapshot_counts"
        CHECK ("totalBoardings" >= 0 AND "totalTrips" >= 0)
);

CREATE INDEX IF NOT EXISTS "idx_fleet_snapshot_generated"
    ON "FleetAnalyticsSnapshot" ("generatedAt" DESC);

COMMENT ON TABLE "FleetAnalyticsSnapshot" IS
    'Admin analytics snapshots produced by prisma/sql_showcase.sql and the analytics report service.';

-- ##############################################################################
-- 2. INSERT
--    ON CONFLICT DO NOTHING everywhere, so re-running never duplicates rows or
--    throws unique-key errors. All showcase rows use the real project tables.
-- ##############################################################################

-- 2a. Showcase driver account (actual "User" table).
INSERT INTO "User" (
    "id", "email", "password", "name", "role",
    "studentId", "department", "phone", "busNumber"
)
VALUES (
    'f0000000-0000-0000-0000-000000000001',
    'showcase.analytics@campusbus.local',
    'showcase-only-not-for-login',
    'Showcase Analytics Driver',
    'DRIVER',
    'SHOWCASE-D-001',
    'Analytics Showcase',
    '+8801000000001',
    'SHOWCASE-AN'
)
ON CONFLICT DO NOTHING;

-- 2b. Showcase bus (actual "Bus" table). driverId stays NULL so this insert
--     cannot fail if the showcase user was skipped by a conflict.
INSERT INTO "Bus" (
    "id", "busNumber", "driverId", "driverName", "capacity",
    "status", "isTracking", "trackingStatus"
)
VALUES (
    'f0000000-0000-0000-0000-000000000002',
    'SHOWCASE-AN',
    NULL,
    'Showcase Analytics Driver',
    45,
    'ACTIVE',
    FALSE,
    'OFFLINE'
)
ON CONFLICT DO NOTHING;

-- 2c. Showcase route (actual "Route" table).
INSERT INTO "Route" ("id", "name", "stops", "schedules", "busId")
VALUES (
    'f0000000-0000-0000-0000-000000000003',
    'SHOWCASE: Analytics Demo Route',
    '[{"name":"Showcase Stop A","lat":22.8025,"lng":90.3522,"order":1}]',
    '["9:00 AM"]',
    'SHOWCASE-AN'
)
ON CONFLICT DO NOTHING;

-- 2d. Showcase boarding log (actual "BoardingRecord" table).
INSERT INTO "BoardingRecord" ("id", "studentId", "studentName", "busNumber")
VALUES (
    'f0000000-0000-0000-0000-000000000004',
    'SHOWCASE-S-001',
    'Showcase Student A',
    'SHOWCASE-AN'
)
ON CONFLICT DO NOTHING;

-- 2e. Showcase trip telemetry (actual "DriverActivity" table).
INSERT INTO "DriverActivity" (
    "id", "driverId", "driverName", "busNumber", "routeName",
    "origin", "destination", "hoursDriven", "kilometers", "status"
)
VALUES (
    'f0000000-0000-0000-0000-000000000005',
    'showcase-analytics-driver',
    'Showcase Analytics Driver',
    'SHOWCASE-AN',
    'SHOWCASE: Analytics Demo Route',
    'Showcase Stop A',
    'University Main Gate',
    1.25,
    7.5,
    'STANDBY'
)
ON CONFLICT DO NOTHING;

-- 2f. Two showcase notifications (used by the multi-row UPDATE / DELETE demos).
INSERT INTO "Notification" ("id", "title", "message")
VALUES
    (
        'f0000000-0000-0000-0000-000000000006',
        'SHOWCASE: Analytics Notification A',
        'Temporary notification created by prisma/sql_showcase.sql.'
    ),
    (
        'f0000000-0000-0000-0000-000000000007',
        'SHOWCASE: Analytics Notification B',
        'Temporary notification created by prisma/sql_showcase.sql.'
    )
ON CONFLICT DO NOTHING;

-- 2g. Snapshot seeds for the reporting table from section 1.
INSERT INTO "FleetAnalyticsSnapshot" (
    "snapshotLabel", "busNumber", "totalBoardings",
    "totalTrips", "totalKilometers", "averageHours"
)
VALUES
    ('SHOWCASE-BUS-12', 'Bus 12', 0, 0, 0, 0),
    ('SHOWCASE-BUS-07', 'Bus 07', 0, 0, 0, 0),
    ('SHOWCASE-STALE',  'Bus 03', 0, 0, 0, 0)
ON CONFLICT ("snapshotLabel") DO NOTHING;

-- ##############################################################################
-- 3. UPDATE
-- ##############################################################################

-- 3a. ROW UPDATE — exactly one row, targeted by both id and email.
UPDATE "User"
SET "phone"      = '+8801000000099',
    "department" = 'Analytics Showcase'
WHERE "id" = 'f0000000-0000-0000-0000-000000000001'
  AND "email" = 'showcase.analytics@campusbus.local';

-- 3b. TABLE UPDATE — many rows, targeted ONLY by the SHOWCASE-% label prefix.
--     Recomputes each snapshot from the real telemetry tables via scalar
--     subqueries (also demonstrates feature 8).
UPDATE "FleetAnalyticsSnapshot" AS s
SET "totalBoardings" = (
        SELECT COUNT(*)::int
        FROM "BoardingRecord" br
        WHERE br."busNumber" = s."busNumber"
    ),
    "totalTrips" = (
        SELECT COUNT(*)::int
        FROM "DriverActivity" da
        WHERE da."busNumber" = s."busNumber"
    ),
    "totalKilometers" = (
        SELECT COALESCE(SUM(da."kilometers"), 0)::double precision
        FROM "DriverActivity" da
        WHERE da."busNumber" = s."busNumber"
    ),
    "averageHours" = (
        SELECT COALESCE(AVG(da."hoursDriven"), 0)::double precision
        FROM "DriverActivity" da
        WHERE da."busNumber" = s."busNumber"
    ),
    "generatedAt" = CURRENT_TIMESTAMP
WHERE s."snapshotLabel" LIKE 'SHOWCASE-%';

-- 3c. COLUMN UPDATE — add a nullable column (safe) then populate it for the
--     showcase notification rows only. Real notifications keep NULL.
ALTER TABLE "Notification"
    ADD COLUMN IF NOT EXISTS "showcaseCategory" VARCHAR(50);

UPDATE "Notification"
SET "showcaseCategory" = 'ANALYTICS_DEMO'
WHERE "title" LIKE 'SHOWCASE:%'
  AND "showcaseCategory" IS DISTINCT FROM 'ANALYTICS_DEMO';

-- ##############################################################################
-- 4. DELETE
--    Strict WHERE clauses: fixed id + exact SHOWCASE title + timestamp guard.
--    No production/real row can match these predicates.
-- ##############################################################################
DELETE FROM "Notification"
WHERE "id" = 'f0000000-0000-0000-0000-000000000007'
  AND "title" = 'SHOWCASE: Analytics Notification B'
  AND "createdAt" <= CURRENT_TIMESTAMP;

DELETE FROM "FleetAnalyticsSnapshot"
WHERE "snapshotLabel" = 'SHOWCASE-STALE'
  AND "busNumber" = 'Bus 03'
  AND "generatedAt" <= CURRENT_TIMESTAMP;

-- ##############################################################################
-- 5. SELECT
--    Retrieve + filter real fleet/user data. Read-only.
-- ##############################################################################
SELECT
    "busNumber",
    "status",
    "capacity",
    "trackingStatus",
    "speedKmH"
FROM "Bus"
WHERE "status" = 'ACTIVE'
  AND "capacity" >= 40
ORDER BY "busNumber" ASC;

-- Second filtered SELECT across the shared User table.
SELECT "name", "email", "role", "busNumber"
FROM "User"
WHERE "role" IN ('DRIVER', 'STUDENT')
ORDER BY "role" ASC, "name" ASC;

-- ##############################################################################
-- 6. AGGREGATE FUNCTIONS (COUNT, SUM, AVG, MIN, MAX)
--    Global fleet analytics from the real DriverActivity telemetry table.
-- ##############################################################################
SELECT
    COUNT(*)::int                                         AS "totalTripRecords",
    COUNT(DISTINCT "driverId")::int                       AS "uniqueDrivers",
    ROUND(SUM("kilometers")::numeric, 2)::double precision  AS "totalKilometers",
    ROUND(AVG("kilometers")::numeric, 2)::double precision  AS "avgKilometers",
    ROUND(MIN("kilometers")::numeric, 2)::double precision  AS "minKilometers",
    ROUND(MAX("kilometers")::numeric, 2)::double precision  AS "maxKilometers",
    ROUND(SUM("hoursDriven")::numeric, 2)::double precision AS "totalHoursDriven"
FROM "DriverActivity";

-- ##############################################################################
-- 7. JOIN (INNER, LEFT, RIGHT, FULL)
--    Related tables: Bus <-> User (driverId), Bus <-> Route (busNumber/busId).
-- ##############################################################################

-- 7a. INNER JOIN — only buses that have a matching driver record.
SELECT
    b."busNumber",
    b."status",
    u."name"  AS "driverName",
    u."email" AS "driverEmail"
FROM "Bus" b
INNER JOIN "User" u ON u."id" = b."driverId"
ORDER BY b."busNumber" ASC;

-- 7b. LEFT JOIN — every bus, plus its route when one exists.
SELECT
    b."busNumber",
    b."status",
    r."name" AS "routeName"
FROM "Bus" b
LEFT JOIN "Route" r ON r."busId" = b."busNumber"
ORDER BY b."busNumber" ASC;

-- 7c. RIGHT JOIN — every route, plus its assigned bus when one exists.
SELECT
    r."name" AS "routeName",
    b."busNumber",
    b."status"
FROM "Bus" b
RIGHT JOIN "Route" r ON b."busNumber" = r."busId"
ORDER BY r."name" ASC;

-- 7d. FULL JOIN — every bus and every user, matched where a driver link exists.
SELECT
    b."busNumber",
    b."status" AS "busStatus",
    u."name"   AS "driverName",
    u."role"   AS "driverRole"
FROM "Bus" b
FULL JOIN "User" u ON u."id" = b."driverId"
ORDER BY b."busNumber" ASC NULLS LAST, u."name" ASC NULLS LAST;

-- ##############################################################################
-- 8. SUB QUERY (nested query inside WHERE / SELECT)
-- ##############################################################################

-- 8a. Subquery in WHERE — buses larger than the fleet average capacity.
SELECT "busNumber", "capacity", "status"
FROM "Bus"
WHERE "capacity" > (SELECT AVG("capacity") FROM "Bus")
ORDER BY "capacity" DESC;

-- 8b. Subqueries in SELECT — per-bus boarding and trip counts.
SELECT
    b."busNumber",
    (
        SELECT COUNT(*)::int
        FROM "BoardingRecord" br
        WHERE br."busNumber" = b."busNumber"
    ) AS "boardingCount",
    (
        SELECT COUNT(*)::int
        FROM "DriverActivity" da
        WHERE da."busNumber" = b."busNumber"
    ) AS "tripCount"
FROM "Bus" b
ORDER BY b."busNumber" ASC;

-- 8c. EXISTS subquery — drivers who are actually assigned to a bus.
SELECT u."name", u."email", u."role"
FROM "User" u
WHERE u."role" = 'DRIVER'
  AND EXISTS (
      SELECT 1
      FROM "Bus" b
      WHERE b."driverId" = u."id"
  )
ORDER BY u."name" ASC;

-- ##############################################################################
-- 9. GROUP BY
--    Group boarding records by bus to produce per-bus analytics.
-- ##############################################################################
SELECT
    "busNumber",
    COUNT(*)::int                    AS "boardingCount",
    COUNT(DISTINCT "studentId")::int AS "uniqueStudents",
    MIN("timestamp")                 AS "firstBoarding",
    MAX("timestamp")                 AS "lastBoarding"
FROM "BoardingRecord"
GROUP BY "busNumber"
ORDER BY "boardingCount" DESC, "busNumber" ASC;

-- ##############################################################################
-- 10. HAVING
--     Filter the aggregated groups (not individual rows).
-- ##############################################################################

-- 10a. Only buses with at least two boarding events.
SELECT
    "busNumber",
    COUNT(*)::int AS "boardingCount"
FROM "BoardingRecord"
GROUP BY "busNumber"
HAVING COUNT(*) >= 2
ORDER BY "boardingCount" DESC, "busNumber" ASC;

-- 10b. Only buses whose recorded distance is positive.
SELECT
    "busNumber",
    COUNT(*)::int                                          AS "tripCount",
    ROUND(SUM("kilometers")::numeric, 2)::double precision AS "totalKilometers"
FROM "DriverActivity"
GROUP BY "busNumber"
HAVING SUM("kilometers") > 0
   AND COUNT(*) >= 1
ORDER BY "totalKilometers" DESC;

-- ==============================================================================
-- OPTIONAL CLEANUP — commented out by default.
-- Removes only the showcase rows created by this file. Keep the snapshot
-- table itself unless you intentionally want to drop it.
-- ==============================================================================
-- DELETE FROM "Notification"       WHERE "title" LIKE 'SHOWCASE:%';
-- DELETE FROM "BoardingRecord"     WHERE "id" = 'f0000000-0000-0000-0000-000000000004';
-- DELETE FROM "DriverActivity"     WHERE "id" = 'f0000000-0000-0000-0000-000000000005';
-- DELETE FROM "Route"              WHERE "id" = 'f0000000-0000-0000-0000-000000000003';
-- DELETE FROM "Bus"                WHERE "id" = 'f0000000-0000-0000-0000-000000000002';
-- DELETE FROM "User"               WHERE "id" = 'f0000000-0000-0000-0000-000000000001';
-- DELETE FROM "FleetAnalyticsSnapshot" WHERE "snapshotLabel" LIKE 'SHOWCASE-%';
-- ALTER TABLE "Notification" DROP COLUMN IF EXISTS "showcaseCategory";

-- ==============================================================================
-- End of SQL showcase.
-- ==============================================================================
