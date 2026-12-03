-- ==============================================================================
-- CampusBus Transit Telemetry Ecosystem — PostgreSQL Database Seed & DDL Script
-- Target Database: PostgreSQL 14+ / Neon Serverless Postgres
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. DROP TABLES (CLEAN SLATE IF RE-SEEDING)
DROP TABLE IF EXISTS "DriverActivity" CASCADE;
DROP TABLE IF EXISTS "BoardingRecord" CASCADE;
DROP TABLE IF EXISTS "Notification" CASCADE;
DROP TABLE IF EXISTS "Route" CASCADE;
DROP TABLE IF EXISTS "Bus" CASCADE;
DROP TABLE IF EXISTS "User" CASCADE;

-- 3. SCHEMA DDL DEFINITIONS

-- Table: User (Students, Drivers, Fleet Administrators)
CREATE TABLE "User" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "email" VARCHAR(255) UNIQUE NOT NULL,
    "password" VARCHAR(255) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "role" VARCHAR(50) NOT NULL CHECK ("role" IN ('STUDENT', 'DRIVER', 'ADMIN')),
    "studentId" VARCHAR(100) UNIQUE,
    "department" VARCHAR(100),
    "batch" VARCHAR(50),
    "phone" VARCHAR(50),
    "busNumber" VARCHAR(50),
    "profileImage" TEXT,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Table: Bus (Campus Transit Fleet Vehicles & Live Telemetry)
CREATE TABLE "Bus" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "busNumber" VARCHAR(50) UNIQUE NOT NULL,
    "driverId" UUID UNIQUE,
    "driverName" VARCHAR(255),
    "capacity" INTEGER DEFAULT 50 NOT NULL,
    "status" VARCHAR(50) DEFAULT 'ACTIVE' NOT NULL CHECK ("status" IN ('ACTIVE', 'INACTIVE', 'MAINTENANCE')),
    "currentLat" DOUBLE PRECISION DEFAULT 22.8025 NOT NULL,
    "currentLng" DOUBLE PRECISION DEFAULT 90.3522 NOT NULL,
    "isTracking" BOOLEAN DEFAULT false NOT NULL,
    "trackingStatus" VARCHAR(50) DEFAULT 'OFFLINE' NOT NULL,
    "speedKmH" DOUBLE PRECISION DEFAULT 0 NOT NULL,
    "heading" DOUBLE PRECISION DEFAULT 0,
    "lastLocationUpdate" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "emergencySosActive" BOOLEAN DEFAULT false NOT NULL,
    "emergencyIssue" TEXT,
    "emergencyReportedAt" TIMESTAMP WITH TIME ZONE,
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT "fk_bus_driver" FOREIGN KEY ("driverId") REFERENCES "User"("id") ON DELETE SET NULL
);

-- Table: Route (Transit Lines, JSON Coordinates & Schedules)
CREATE TABLE "Route" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "name" VARCHAR(255) NOT NULL,
    "stops" TEXT NOT NULL,         -- JSON array: [{ name, lat, lng, order }]
    "schedules" TEXT NOT NULL,     -- JSON array: ["7:30 AM", "8:30 AM", ...]
    "busId" VARCHAR(50)            -- References Bus(busNumber)
);

-- Table: Notification (System Alerts, Delays & Emergency SOS Broadcasts)
CREATE TABLE "Notification" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "title" VARCHAR(255) NOT NULL,
    "message" TEXT NOT NULL,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Table: BoardingRecord (Student RFID / Barcode Check-in Telemetry Logs)
CREATE TABLE "BoardingRecord" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "studentId" VARCHAR(100) NOT NULL,
    "studentName" VARCHAR(255) NOT NULL,
    "busNumber" VARCHAR(50) NOT NULL,
    "timestamp" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Table: DriverActivity (Trip telemetry used by the admin analytics dashboard)
CREATE TABLE "DriverActivity" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "driverId" VARCHAR(100) NOT NULL,        -- User id or driver code
    "driverName" VARCHAR(255) NOT NULL,
    "busNumber" VARCHAR(50) NOT NULL,
    "routeName" VARCHAR(255) NOT NULL,
    "origin" VARCHAR(255) NOT NULL,
    "destination" VARCHAR(255) NOT NULL,
    "hoursDriven" DOUBLE PRECISION DEFAULT 0.0 NOT NULL,
    "kilometers" DOUBLE PRECISION DEFAULT 0.0 NOT NULL,
    "status" VARCHAR(50) DEFAULT 'ACTIVE' NOT NULL CHECK ("status" IN ('ACTIVE', 'COMPLETED', 'STANDBY')),
    "lastActiveAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 4. PERFORMANCE & SPATIAL INDEXES
CREATE INDEX "idx_user_email" ON "User"("email");
CREATE INDEX "idx_user_studentid" ON "User"("studentId");
CREATE INDEX "idx_bus_busnumber" ON "Bus"("busNumber");
CREATE INDEX "idx_bus_telemetry" ON "Bus"("currentLat", "currentLng") WHERE "status" = 'ACTIVE';
CREATE INDEX "idx_route_busid" ON "Route"("busId");
CREATE INDEX "idx_boarding_timestamp" ON "BoardingRecord"("timestamp" DESC);
CREATE INDEX "idx_notification_created" ON "Notification"("createdAt" DESC);
CREATE INDEX "idx_driver_activity_driver" ON "DriverActivity"("driverId");
CREATE INDEX "idx_driver_activity_status" ON "DriverActivity"("status");

-- 5. INITIAL SEED DATA INSERTION

-- Seed Users: Admin, Drivers, and Students
INSERT INTO "User" ("id", "email", "password", "name", "role", "studentId", "department", "batch", "phone", "busNumber", "profileImage")
VALUES
    ('a0000000-0000-0000-0000-000000000001', 'admin@campusbus.com', 'admin123', 'Professor Mahmudul Hasan', 'ADMIN', 'ADM-999', 'Administration', NULL, '+8801999999999', NULL, NULL),
    ('d0000000-0000-0000-0000-000000000001', 'driver1@campusbus.com', 'driver123', 'Abul Kalam', 'DRIVER', 'D-101', 'Transport Section', NULL, '+8801711111111', 'Bus 12', NULL),
    ('d0000000-0000-0000-0000-000000000002', 'driver2@campusbus.com', 'driver123', 'Mofizur Rahman', 'DRIVER', 'D-102', 'Transport Section', NULL, '+8801822222222', 'Bus 07', NULL),
    ('d0000000-0000-0000-0000-000000000003', 'driver3@campusbus.com', 'driver123', 'Solaiman Khan', 'DRIVER', 'D-103', 'Transport Section', NULL, '+8801933333333', 'Bus 99', NULL),
    ('s0000000-0000-0000-0000-000000000001', 'student@campusbus.com', 'student123', 'Sadia Islam', 'STUDENT', '112233445566', 'CSE', '11th', '+8801733333333', 'Bus 12', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150'),
    ('s0000000-0000-0000-0000-000000000002', 'rahim@campusbus.com', 'student123', 'Rahim Ahmed', 'STUDENT', '223344556677', 'BBA', '12th', '+8801844444444', 'Bus 07', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150');

-- Seed Buses with Initial Real-World GPS Coordinates & Telemetry
INSERT INTO "Bus" ("id", "busNumber", "driverId", "driverName", "capacity", "status", "currentLat", "currentLng", "isTracking", "trackingStatus", "speedKmH", "heading")
VALUES
    ('b0000000-0000-0000-0000-000000000001', 'Bus 12', 'd0000000-0000-0000-0000-000000000001', 'Abul Kalam', 60, 'ACTIVE', 22.8025, 90.3522, true, 'SHARING_LIVE', 28, 45),
    ('b0000000-0000-0000-0000-000000000002', 'Bus 07', 'd0000000-0000-0000-0000-000000000002', 'Mofizur Rahman', 55, 'ACTIVE', 22.7850, 90.3420, true, 'SHARING_LIVE', 34, 120),
    ('b0000000-0000-0000-0000-000000000003', 'Bus 99', 'd0000000-0000-0000-0000-000000000003', 'Solaiman Khan', 40, 'ACTIVE', 23.7252, 90.4124, true, 'SHARING_LIVE', 26, 90),
    ('b0000000-0000-0000-0000-000000000004', 'Bus 03', NULL, NULL, 50, 'MAINTENANCE', 22.8100, 90.3600, false, 'OFFLINE', 0, 0);

-- Seed Dynamic Transit Routes with Real GPS Coordinates
INSERT INTO "Route" ("id", "name", "stops", "schedules", "busId")
VALUES
    (
        'r0000000-0000-0000-0000-000000000001',
        'Nathullabad to University Campus',
        '[{"name":"Nathullabad Bus Terminal","lat":22.7161,"lng":90.3496,"order":1},{"name":"C&B Road Crossing","lat":22.7052,"lng":90.3414,"order":2},{"name":"Choumatha Circle","lat":22.6958,"lng":90.3382,"order":3},{"name":"Rupatali Junction","lat":22.6784,"lng":90.3481,"order":4},{"name":"University Main Gate","lat":22.8025,"lng":90.3522,"order":5}]',
        '["7:30 AM", "8:30 AM", "1:30 PM", "5:15 PM"]',
        'Bus 12'
    ),
    (
        'r0000000-0000-0000-0000-000000000002',
        'Rupatali to University Campus',
        '[{"name":"Rupatali Terminal","lat":22.6784,"lng":90.3481,"order":1},{"name":"Sagardi Bridge","lat":22.6890,"lng":90.3520,"order":2},{"name":"University Main Gate","lat":22.8025,"lng":90.3522,"order":3}]',
        '["7:45 AM", "8:45 AM", "2:00 PM", "5:30 PM"]',
        'Bus 07'
    ),
    (
        'r0000000-0000-0000-0000-000000000003',
        'Dhaka Test Route (Gulistan to Science Lab)',
        '[{"name":"Gulistan Terminal","lat":23.7252,"lng":90.4124,"order":1},{"name":"Shahbagh Intersection","lat":23.7388,"lng":90.3965,"order":2},{"name":"Science Lab Crossing","lat":23.7374,"lng":90.3802,"order":3}]',
        '["8:00 AM", "10:00 AM", "2:00 PM", "6:00 PM"]',
        'Bus 99'
    );

-- Seed System Notifications
INSERT INTO "Notification" ("id", "title", "message")
VALUES
    ('n0000000-0000-0000-0000-000000000001', 'Bus 12 Delayed by 10 Minutes', 'Please note that Bus 12 is experiencing traffic delays near Choumatha. Scheduled arrival is delayed by approximately 10 minutes.'),
    ('n0000000-0000-0000-0000-000000000002', 'Semester Final Examination Special Schedule', 'An extra trip has been added to Route A at 8:00 PM starting Sunday to accommodate semester final exams.');

-- Seed Student Boarding Records
INSERT INTO "BoardingRecord" ("id", "studentId", "studentName", "busNumber")
VALUES
    ('c0000000-0000-0000-0000-000000000001', '112233445566', 'Sadia Islam', 'Bus 12'),
    ('c0000000-0000-0000-0000-000000000002', '223344556677', 'Rahim Ahmed', 'Bus 07'),
    ('c0000000-0000-0000-0000-000000000003', '102030405060', 'Tareq Jamil', 'Bus 12'),
    ('c0000000-0000-0000-0000-000000000004', '203040506070', 'Rina Begum', 'Bus 12'),
    ('c0000000-0000-0000-0000-000000000005', '304050607080', 'Jamil Hossain', 'Bus 07');

-- Seed Driver Activity Trip Telemetry
INSERT INTO "DriverActivity" ("id", "driverId", "driverName", "busNumber", "routeName", "origin", "destination", "hoursDriven", "kilometers", "status")
VALUES
    ('da000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000001', 'Abul Kalam', 'Bus 12', 'Nathullabad to University Campus', 'Nathullabad Bus Terminal', 'University Main Gate', 2.5, 18.4, 'ACTIVE'),
    ('da000000-0000-0000-0000-000000000002', 'd0000000-0000-0000-0000-000000000002', 'Mofizur Rahman', 'Bus 07', 'Rupatali to University Campus', 'Rupatali Terminal', 'University Main Gate', 1.8, 12.2, 'ACTIVE'),
    ('da000000-0000-0000-0000-000000000003', 'd0000000-0000-0000-0000-000000000003', 'Solaiman Khan', 'Bus 99', 'Dhaka Test Route', 'Gulistan Terminal', 'Science Lab Crossing', 3.1, 21.7, 'COMPLETED');

-- ==============================================================================
-- End of Seed Script
-- ==============================================================================
