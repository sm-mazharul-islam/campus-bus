-- ==============================================================================
-- CampusBus — Complete PostgreSQL 10-Operations Script (Neon DB)
-- ------------------------------------------------------------------------------
-- File    : prisma/sql_operations.sql
-- Target  : PostgreSQL 14+ / Neon Serverless Postgres (DATABASE_URL)
-- Usage   : psql "$DATABASE_URL" -f prisma/sql_operations.sql
--
-- Safety Guarantees:
--   * Preserves all existing tables and production records.
--   * Uses CREATE TABLE IF NOT EXISTS, ON CONFLICT DO NOTHING, and strict WHERE.
--   * Temporary demo records inserted in "User" and "Notification" are scoped
--     to fixed SQLOP test IDs/prefixes and safely cleaned up in section 4.
-- ==============================================================================

-- === 1. CREATE TABLE ===
-- Creates an analytics snapshot table if it does not already exist.
CREATE TABLE IF NOT EXISTS "FleetAnalyticsSnapshot" (
    "id"              TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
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

-- === 2. INSERT ===
-- Inserts safe test/snapshot rows using ON CONFLICT DO NOTHING so re-runs never fail.

-- 2a. Temporary driver test row in actual "User" table (cleaned up in Section 4).
INSERT INTO "User" (
    "id", "email", "password", "name", "role",
    "studentId", "department", "phone", "busNumber"
)
VALUES (
    'e0000000-0000-0000-0000-000000000001',
    'sqlop.temp@campusbus.local',
    'sqlop-demo-not-for-login',
    'SQLOP Temp Driver',
    'DRIVER',
    'SQLOP-D-001',
    'Transport Operations',
    '+8801000000000',
    'Bus 12'
)
ON CONFLICT DO NOTHING;

-- 2b. Temporary alert rows in actual "Notification" table (cleaned up in Section 4).
INSERT INTO "Notification" ("id", "title", "message")
VALUES
    (
        'e0000000-0000-0000-0000-000000000011',
        'SQLOP: Temp Verification Alert A',
        'Temporary verification alert inserted by sql_operations.sql.'
    ),
    (
        'e0000000-0000-0000-0000-000000000012',
        'SQLOP: Temp Verification Alert B',
        'Temporary verification alert inserted by sql_operations.sql.'
    )
ON CONFLICT DO NOTHING;

-- 2c. Snapshot rows in "FleetAnalyticsSnapshot" referencing real CampusBus fleet numbers.
INSERT INTO "FleetAnalyticsSnapshot" (
    "snapshotLabel", "busNumber", "totalBoardings",
    "totalTrips", "totalKilometers", "averageHours"
)
VALUES
    ('SQLOP-BUS-12',   'Bus 12', 0, 0, 0, 0),
    ('SQLOP-BUS-07',   'Bus 07', 0, 0, 0, 0),
    ('SQLOP-BUS-99',   'Bus 99', 0, 0, 0, 0),
    ('SQLOP-TEMP-ROW', 'Bus 03', 0, 0, 0, 0)
ON CONFLICT ("snapshotLabel") DO NOTHING;

-- === 3. UPDATE ===

-- 3a. Row Update: updating a single specific row using WHERE id = ... AND email = ...
UPDATE "User"
SET "phone"      = '+8801000000099',
    "department" = 'Verified Transport Operations'
WHERE "id" = 'e0000000-0000-0000-0000-000000000001'
  AND "email" = 'sqlop.temp@campusbus.local';

-- 3b. Table Update: updating multiple rows conditionally across the table using WHERE.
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
        SELECT COALESCE(ROUND(SUM(da."kilometers")::numeric, 2)::double precision, 0)
        FROM "DriverActivity" da
        WHERE da."busNumber" = s."busNumber"
    ),
    "averageHours" = (
        SELECT COALESCE(ROUND(AVG(da."hoursDriven")::numeric, 2)::double precision, 0)
        FROM "DriverActivity" da
        WHERE da."busNumber" = s."busNumber"
    ),
    "generatedAt" = CURRENT_TIMESTAMP
WHERE s."snapshotLabel" LIKE 'SQLOP-%';

UPDATE "Notification"
SET "message" = 'Updated conditionally by SQLOP Table Update.'
WHERE "title" LIKE 'SQLOP:%';

-- 3c. Column Update: altering/adding a column with ADD COLUMN IF NOT EXISTS / ALTER COLUMN and updating values.
ALTER TABLE "FleetAnalyticsSnapshot"
    ADD COLUMN IF NOT EXISTS "auditStatus" VARCHAR(50);

ALTER TABLE "FleetAnalyticsSnapshot"
    ALTER COLUMN "auditStatus" SET DEFAULT 'PENDING';

UPDATE "FleetAnalyticsSnapshot"
SET "auditStatus" = 'VERIFIED'
WHERE "snapshotLabel" LIKE 'SQLOP-%';

-- === 4. DELETE ===
-- Safely deletes ONLY temporary test records using strict WHERE clauses.
DELETE FROM "Notification"
WHERE "id" IN (
    'e0000000-0000-0000-0000-000000000011',
    'e0000000-0000-0000-0000-000000000012'
)
  AND "title" LIKE 'SQLOP:%';

DELETE FROM "User"
WHERE "id" = 'e0000000-0000-0000-0000-000000000001'
  AND "email" = 'sqlop.temp@campusbus.local';

DELETE FROM "FleetAnalyticsSnapshot"
WHERE "snapshotLabel" = 'SQLOP-TEMP-ROW'
  AND "busNumber" = 'Bus 03';

-- === 5. SELECT ===
-- Retrieving and filtering records from real project tables.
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

SELECT
    "name",
    "email",
    "role",
    "busNumber"
FROM "User"
WHERE "role" IN ('DRIVER', 'STUDENT')
ORDER BY "role" ASC, "name" ASC;

-- === 6. AGGREGATE FUNCTIONS ===
-- COUNT(), SUM(), AVG(), MIN(), MAX() alongside GROUP BY and HAVING.
SELECT
    "busNumber",
    COUNT(*)::int                                           AS "tripCount",
    COALESCE(ROUND(SUM("kilometers")::numeric, 2)::double precision, 0)  AS "totalKilometers",
    COALESCE(ROUND(AVG("kilometers")::numeric, 2)::double precision, 0)  AS "avgKilometers",
    COALESCE(ROUND(MIN("kilometers")::numeric, 2)::double precision, 0)  AS "minKilometers",
    COALESCE(ROUND(MAX("kilometers")::numeric, 2)::double precision, 0)  AS "maxKilometers",
    COALESCE(ROUND(SUM("hoursDriven")::numeric, 2)::double precision, 0) AS "totalHoursDriven"
FROM "DriverActivity"
GROUP BY "busNumber"
HAVING COUNT(*) >= 1
   AND SUM("kilometers") > 0
ORDER BY "totalKilometers" DESC, "busNumber" ASC;

-- === 7. JOIN ===

-- 7a. INNER JOIN: Buses matched with their assigned Driver users.
SELECT
    b."busNumber",
    b."status",
    u."name"  AS "driverName",
    u."email" AS "driverEmail"
FROM "Bus" b
INNER JOIN "User" u ON u."id" = b."driverId"
ORDER BY b."busNumber" ASC;

-- 7b. LEFT JOIN: All Buses and their assigned Routes (if any).
SELECT
    b."busNumber",
    b."status",
    r."name"      AS "routeName",
    r."schedules" AS "schedules"
FROM "Bus" b
LEFT JOIN "Route" r ON r."busId" = b."busNumber"
ORDER BY b."busNumber" ASC;

-- 7c. RIGHT JOIN: All Routes and their assigned Bus (if any).
SELECT
    r."name" AS "routeName",
    b."busNumber",
    b."status"
FROM "Bus" b
RIGHT JOIN "Route" r ON b."busNumber" = r."busId"
ORDER BY r."name" ASC;

-- 7d. FULL JOIN: All Buses and all Users, matched where a driver link exists.
SELECT
    b."busNumber",
    b."status" AS "busStatus",
    u."name"   AS "userName",
    u."role"   AS "userRole"
FROM "Bus" b
FULL JOIN "User" u ON u."id" = b."driverId"
ORDER BY b."busNumber" ASC NULLS LAST, u."name" ASC NULLS LAST;

-- === 8. SUB QUERY ===

-- 8a. Nested SELECT subquery inside WHERE: Buses with capacity above fleet average.
SELECT "busNumber", "capacity", "status"
FROM "Bus"
WHERE "capacity" > (SELECT AVG("capacity") FROM "Bus")
ORDER BY "capacity" DESC;

-- 8b. Nested SELECT subqueries inside SELECT: Per-bus boarding and trip counts.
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

-- === 9. GROUP BY ===
-- Grouping records by specific columns across BoardingRecord and DriverActivity.
SELECT
    "busNumber",
    COUNT(*)::int                    AS "boardingCount",
    COUNT(DISTINCT "studentId")::int AS "uniqueStudents",
    MIN("timestamp")                 AS "firstBoarding",
    MAX("timestamp")                 AS "lastBoarding"
FROM "BoardingRecord"
GROUP BY "busNumber"
ORDER BY "boardingCount" DESC, "busNumber" ASC;

SELECT
    "role",
    COUNT(*)::int AS "userCount"
FROM "User"
GROUP BY "role"
ORDER BY "userCount" DESC;

-- === 10. HAVING ===
-- Filtering grouped aggregate results with HAVING.
SELECT
    "busNumber",
    COUNT(*)::int                                           AS "tripCount",
    COALESCE(ROUND(SUM("kilometers")::numeric, 2)::double precision, 0) AS "totalKilometers"
FROM "DriverActivity"
GROUP BY "busNumber"
HAVING COUNT(*) >= 1
   AND SUM("kilometers") > 0
ORDER BY "totalKilometers" DESC, "busNumber" ASC;

SELECT
    "role",
    COUNT(*)::int AS "userCount"
FROM "User"
GROUP BY "role"
HAVING COUNT(*) >= 2
ORDER BY "userCount" DESC;
