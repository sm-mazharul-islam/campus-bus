# CampusBus | Real-Time University Transit Ecosystem & SQL Backend Server

CampusBus is a modern, high-fidelity transit tracking, fleet management, and telemetry ecosystem designed for university transit networks. It is backed by a **PostgreSQL SQL Database (Neon Serverless)** and an **Enterprise Modular Backend Architecture** (Model, Repository, Service, Controller, Routes).

---

## 🏗️ Architecture & Technology Stack

- **Runtime & Framework**: Node.js v20+ / Next.js 16 (App Router, Turbopack, Dynamic SSR, Server Actions)
- **Frontend**: React 19, Tailwind CSS v4, Lucide Icons, Recharts Analytics, Leaflet Geo-Maps
- **Database Engine**: **PostgreSQL 18** hosted on **Neon Serverless SQL Cloud**
- **ORM & Driver**: **Prisma 7.8** with `@prisma/adapter-pg` and pooled connection management via `pg`
- **Real-Time Layer**: Native Browser `BroadcastChannel` for zero-latency client synchronization
- **Audio Feedback**: Native Web Audio API synthesizer for alert chimes

---

## 🏛️ Enterprise Modular Backend Architecture

All backend logic is organized under [`src/server/`](file:///f:/campusbus/src/server) following a strict **5-Layer Separation of Concerns**:

```
                       Request / Client Action
                                  │
                                  ▼
Layer 1: Routes / Actions        src/actions/* & src/app/api/*
                                  │  (Thin HTTP/RPC entrypoints)
                                  ▼
Layer 2: Controllers             src/server/modules/*/*.controller.ts
                                  │  (Input parsing, console logs, status codes)
                                  ▼
Layer 3: Services                src/server/modules/*/*.service.ts
                                  │  (Business rules, role validation, permissions)
                                  ▼
Layer 4: Repositories            src/server/modules/*/*.repository.ts
                                  │  (Prisma SQL queries, mutations, indexes)
                                  ▼
Layer 5: Models / DTOs           src/server/modules/*/*.model.ts & *.types.ts
                                  │  (Entity definitions, DTO interfaces, contracts)
                                  ▼
                     PostgreSQL Database (Neon Cloud)
            [User]   [Bus]   [Route]   [Notification]   [BoardingRecord]
```

### Module Directory Reference

| Module | Model / DTO | SQL Repository | Business Service | Controller | Entry Action / Route |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Driver Activity** | [`driver-activity.model.ts`](file:///f:/campusbus/src/server/modules/driver-activity/driver-activity.model.ts) | [`driver-activity.repository.ts`](file:///f:/campusbus/src/server/modules/driver-activity/driver-activity.repository.ts) | [`driver-activity.service.ts`](file:///f:/campusbus/src/server/modules/driver-activity/driver-activity.service.ts) | [`driver-activity.controller.ts`](file:///f:/campusbus/src/server/modules/driver-activity/driver-activity.controller.ts) | [`src/actions/driver-activity.ts`](file:///f:/campusbus/src/actions/driver-activity.ts) |
| **Buses & GPS** | [`buses.model.ts`](file:///f:/campusbus/src/server/modules/buses/buses.model.ts) | [`buses.repository.ts`](file:///f:/campusbus/src/server/modules/buses/buses.repository.ts) | [`buses.service.ts`](file:///f:/campusbus/src/server/modules/buses/buses.service.ts) | [`buses.controller.ts`](file:///f:/campusbus/src/server/modules/buses/buses.controller.ts) | [`src/actions/buses.ts`](file:///f:/campusbus/src/actions/buses.ts) & [`/api/buses/location`](file:///f:/campusbus/src/app/api/buses/location/route.ts) |
| **Transit Routes** | [`routes.model.ts`](file:///f:/campusbus/src/server/modules/routes/routes.model.ts) | [`routes.repository.ts`](file:///f:/campusbus/src/server/modules/routes/routes.repository.ts) | [`routes.service.ts`](file:///f:/campusbus/src/server/modules/routes/routes.service.ts) | [`routes.controller.ts`](file:///f:/campusbus/src/server/modules/routes/routes.controller.ts) | [`src/actions/routes.ts`](file:///f:/campusbus/src/actions/routes.ts) |
| **User Directory** | [`users.model.ts`](file:///f:/campusbus/src/server/modules/users/users.model.ts) | [`users.repository.ts`](file:///f:/campusbus/src/server/modules/users/users.repository.ts) | [`users.service.ts`](file:///f:/campusbus/src/server/modules/users/users.service.ts) | [`users.controller.ts`](file:///f:/campusbus/src/server/modules/users/users.controller.ts) | [`src/actions/users.ts`](file:///f:/campusbus/src/actions/users.ts) |
| **Authentication** | [`auth.model.ts`](file:///f:/campusbus/src/server/modules/auth/auth.model.ts) | [`auth.repository.ts`](file:///f:/campusbus/src/server/modules/auth/auth.repository.ts) | [`auth.service.ts`](file:///f:/campusbus/src/server/modules/auth/auth.service.ts) | [`auth.controller.ts`](file:///f:/campusbus/src/server/modules/auth/auth.controller.ts) | [`src/actions/auth.ts`](file:///f:/campusbus/src/actions/auth.ts) & [`src/lib/auth.ts`](file:///f:/campusbus/src/lib/auth.ts) |
| **Notifications** | [`notifications.model.ts`](file:///f:/campusbus/src/server/modules/notifications/notifications.model.ts) | [`notifications.repository.ts`](file:///f:/campusbus/src/server/modules/notifications/notifications.repository.ts) | [`notifications.service.ts`](file:///f:/campusbus/src/server/modules/notifications/notifications.service.ts) | [`notifications.controller.ts`](file:///f:/campusbus/src/server/modules/notifications/notifications.controller.ts) | [`src/actions/notifications.ts`](file:///f:/campusbus/src/actions/notifications.ts) |
| **Boarding Logs** | [`boarding.model.ts`](file:///f:/campusbus/src/server/modules/boarding/boarding.model.ts) | [`boarding.repository.ts`](file:///f:/campusbus/src/server/modules/boarding/boarding.repository.ts) | [`boarding.service.ts`](file:///f:/campusbus/src/server/modules/boarding/boarding.service.ts) | [`boarding.controller.ts`](file:///f:/campusbus/src/server/modules/boarding/boarding.controller.ts) | [`src/actions/boarding.ts`](file:///f:/campusbus/src/actions/boarding.ts) |

---

## ⚡ Real-Time Server Console Pipeline

Every database operation prints structured, colorized activity logs to your terminal so you can verify each request from Controller to SQL:

```text
🎮 [Controller: UsersController] Handling createUser('tanvir@campusbus.com', 'STUDENT')
⚙️ [Service: UsersService] Admin creating user: tanvir@campusbus.com (STUDENT)
🗄️ [SQL DB: UsersRepository] Querying SELECT * FROM User WHERE email = 'tanvir@campusbus.com'
🗄️ [SQL DB: UsersRepository] Inserting new User 'tanvir@campusbus.com' (Role: STUDENT)
✅ [Service: UsersService] Admin successfully created user: c29a00b2-...

🎮 [Controller: BusesController] Handling updateLocation for 'Bus 12'
⚙️ [Service: BusesService] Validating location update for 'Bus 12' from user role: DRIVER
🗄️ [SQL DB: BusesRepository] Updating Bus 'Bus 12' GPS -> Lat: 22.8025, Lng: 90.3522, Speed: 28km/h, Tracking: SHARING_LIVE
```

---

## 🚀 Quick Start & Database Instructions

### 1. Configure Database Connection

Check your [`.env`](file:///f:/campusbus/.env) file in the project root:

```env
DATABASE_URL="postgresql://neondb_owner:YOUR_PASSWORD@ep-snowy-credit-b49tjs8c-pooler.c-6.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
NEXTAUTH_SECRET="p6lubtGcfhxm76WMkjVtKj/tXl3jMpO/JpYp2vFFDiM="
NEXTAUTH_URL="http://localhost:3000"
```

### 2. Verify Database Health & Audit Tables

Run the automated inspection tool to verify connection to Neon and see all table counts:

```bash
npm run db:check
```

**Expected Console Output:**
```text
=======================================================
   CAMPUSBUS SQL DATABASE HEALTH & TELEMETRY CHECK     
=======================================================
📡 Connecting to PostgreSQL: postgresql://neondb_owner:****@ep-snowy-credit-...
✅ Connection established successfully!
⏰ PostgreSQL Server Time: Sun Oct 18 2026 22:56:21 GMT+0600
📦 Engine: PostgreSQL 18.6 on aarch64-unknown-linux-gnu

--- TABLE AUDIT & RECORD COUNTS ---
  📊 [Table: User            ] Count: 6 records
  📊 [Table: Bus             ] Count: 4 records
  📊 [Table: Route           ] Count: 3 records
  📊 [Table: Notification    ] Count: 2 records
  📊 [Table: BoardingRecord  ] Count: 2 records
=======================================================
   DATABASE IS HEALTHY & FULLY OPERATIONAL 🚀         
=======================================================
```

### 3. Seed / Reset Initial Data

To seed developer accounts, buses with real coordinates, routes, and notifications into your Neon PostgreSQL database:

```bash
npm run db:seed
```

### 4. Interactive Visual Database GUI (Prisma Studio)

To browse, search, and edit database records visually in your web browser:

```bash
npm run db:studio
```
Opens interactive GUI at: **`http://localhost:5555`**

### 5. Launch the Web Server

Start the local server with Turbopack:

```bash
npm run dev
```

Open your browser at: **[http://localhost:3000](http://localhost:3000)**

---

## 🛡️ Admin Capabilities & Full CRUD Guide

Log in as the **Fleet Administrator**:
- **Email**: `admin@campusbus.com`
- **Password**: `admin123`
- Or click the quick **🛡️ Fleet Admin** chip on the login page.

Navigate to **Admin Console** at [`/dashboard/admin`](http://localhost:3000/dashboard/admin):

### 1. Students & Drivers Management (CRUD)
Click on the **User Directory** tab:
- **Create (Insert)**:
  1. Click **`Insert New Student / Driver`**.
  2. Select Role (`STUDENT` or `DRIVER`).
  3. Enter Name, Email, Password.
  4. For Students: Enter **12-digit Student ID** (e.g. `112233445566`), Department, Batch, and Assigned Bus.
  5. For Drivers: Enter Driver/Staff ID (e.g. `D-105`) and Assigned Fleet Bus (e.g. `Bus 12`).
  6. Click **`Save to PostgreSQL Database`**.
- **Read**:
  - Filter accounts using quick chips: **All Accounts**, **Students**, **Drivers**, **Admins**.
  - Use the dynamic search bar to search by name, email, ID, or bus pass.
  - **Admin Self-View**: The logged-in admin account is highlighted with a gold `YOU` badge and protected from deletion.
- **Update**:
  - **Role Authority**: Change user roles anytime using the dropdown (`STUDENT` ⇄ `DRIVER` ⇄ `ADMIN`).
  - **Live Bus Assignment**: Change or assign bus passes for students or fleet assignments for drivers directly in the directory table. When a driver's bus is changed, the `Bus` table in PostgreSQL automatically synchronizes `driverId` and `driverName`!
- **Delete**:
  - Click the trash icon next to any user account to remove them permanently from PostgreSQL.

### 2. Fleet Buses Management (CRUD & Driver Assignment)
Click on the **Buses** tab:
- **Create**: Fill in Bus Number (e.g. `Bus 45`), Passenger Capacity, and Status (`ACTIVE`, `INACTIVE`, `MAINTENANCE`), then submit.
- **Read**: View all registered fleet vehicles with real-time status badges, capacity limits, and assigned drivers.
- **Assign Driver**: Select any registered driver from the live **Assigned Driver** dropdown. This updates both the `Bus` table (`driverId`, `driverName`) and the driver's `User` record (`busNumber`) in PostgreSQL simultaneously!
- **Update Status**: Change status on the fly (`ACTIVE` ⇄ `MAINTENANCE`).
- **Delete**: Remove buses no longer in service.

### 3. Transit Routes Management (CRUD & Bus Assignment)
Click on the **Routes** tab:
- **Create**:
  1. Enter Route Name (e.g. `Nathullabad to Campus`).
  2. Enter Departure Schedules (e.g. `7:30 AM, 1:30 PM, 5:15 PM`).
  3. Assign an available Fleet Bus.
  4. Click anywhere on the interactive map to place and order route stops.
  5. Save Route to PostgreSQL.
- **Read**: Visual route maps with stops and timetable previews.
- **Assign Bus**: Change or reassign the linked bus anytime directly on any existing route card via the **Bus** selector dropdown.
- **Delete**: Remove obsolete transit routes.

### 4. Announcements & Emergency SOS Alerts (CRUD)
Click on the **Notifications** tab:
- **Create / Broadcast**: Enter alert title and message. Broadcasts instantly trigger Web Audio alert chimes across all active student screens via `BroadcastChannel`.
- **Read**: View historical broadcast alerts and emergency broadcasts.
- **Delete**: Delete expired alerts.

### 5. Driver Trips & Regular Destinations Analytics (Hours & Kilometers from Database)
Click on the **Driver Trips & Destinations** tab:
- **Regular Destination Spotlight (University Campus to Kodomtoli Terminal)**:
  - Specifically spotlights the university shuttle line between University Campus and Kodomtoli Terminal.
  - Displays aggregate kilometers driven, fleet hours logged, and trip count pulled in real-time from PostgreSQL.
- **Fleet-Wide Telemetry Metrics**:
  - Total Kilometers driven across all active and completed trips.
  - Operational driving hours accumulated by drivers.
  - Active duty driver count and monitored regular destination routes.
- **Real-Time Driver Activity Log**:
  - Searchable by driver name, bus number, or destination.
  - Filterable by regular destination and trip status (`ACTIVE`, `COMPLETED`, `STANDBY`).
  - Displays driver identity, transit line, regular destination ($A \rightarrow B$), distance with progress bar, driving duration, average speed (km/h), live status indicator, and last telemetry timestamp.
  - Backed by the PostgreSQL `DriverActivity` model with live polling every 4 seconds.

---

## 🛣️ Route Simulator & Driver Telemetry System

The driver console at [`/dashboard/driver`](http://localhost:3000/dashboard/driver) provides a complete real-time transit telemetry suite:

1. **Assigned Transit Line & Active Station Coordinates**:
   - The simulator banner and steering wheel HUD display the driver's assigned transit line (e.g., *Campus Main Express*, *University Campus to Kodomtoli Terminal*).
   - Shows the active station stop name along with its live GPS latitude and longitude (e.g. `22.8025° N, 90.3522° E`).
   - Visual stop order index (e.g., `Stop 2 of 5`) and next station preview.
2. **Real-Time Speed Gauge & Odometer**:
   - Displays real-time speed in km/h with an interactive acceleration/brake pedal control.
   - Automatically computes distance traveled in kilometers and accumulated driving hours during the shift.
   - Telemetry is periodically persisted to the `DriverActivity` table in PostgreSQL.
3. **Driver "Share Live Link" Feature**:
   - The driver console includes a prominent **"Share Live Link"** button.
   - Clicking it generates and copies a direct URL:
     ```text
     https://<host>/dashboard/student?bus=Bus%2012&route=Campus%20Main%20Express
     ```
   - When students open or follow this link, the student map automatically detects the parameters, centers on that specific bus, highlights its route line, and tracks its live coordinates.

---

## 🧭 Campus Route & Pass Finder

Positioned directly **below the interactive live map** on the Student Dashboard ([`/dashboard/student`](http://localhost:3000/dashboard/student)):

1. **Origin & Destination Selector**:
   - Students can choose their starting campus stop (e.g., *University Campus Gate*, *Library Circle*) and desired regular destination (e.g., *Kodomtoli Station & Terminal*, *Medical Crossing*).
   - Quick one-click route chips (e.g., *Campus Gate ➔ Kodomtoli Terminal*).
2. **Dynamic Database Route Inspection**:
   - Fetches active routes and ordered stops directly from the PostgreSQL `Route` table.
   - Displays ordered station badges, transit distance estimates, and scheduled departure times.
3. **Instant Verified Bus Pass Generator**:
   - Students can click **"Apply for Bus Pass"** to instantly generate an authenticated digital pass for that route with validity dates, student identity, and QR verification stamp.

---

## 🚨 Emergency SOS with Custom Issue Reporting & Withdrawal Option

In event of roadside incidents or mechanical failures:

1. **Driver Emergency SOS Report**:
   - Driver clicks **"Emergency SOS"** on their console.
   - Can select common categorized issues:
     - ⚙️ *Mechanical Failure / Engine Overheating*
     - 🛞 *Tyre Puncture / Flat Tyre*
     - 🚦 *Severe Traffic Congestion / Delay*
     - ⚠️ *Collision / Minor Accident*
     - 🏥 *Medical Assistance Needed*
   - Driver can also type specific incident details into the custom issue field (e.g., *"Engine overheating near Kodomtoli Bridge"*).
   - Upon submitting, the SOS status (`emergencySosActive: true`), issue description (`emergencyIssue`), and timestamp (`emergencyReportedAt`) are saved to the `Bus` and `Notification` tables in PostgreSQL and broadcast to all connected student and admin dashboards.
2. **Withdraw SOS Option**:
   - While an SOS is active, the driver console presents a dedicated **"Withdraw / Resolve SOS"** button.
   - Once the issue is resolved or roadside assistance arrives, the driver clicks the button.
   - Status is cleared in PostgreSQL (`emergencySosActive: false`, `emergencyIssue: null`), an incident resolution notification is broadcasted, and normal transit route operations resume immediately.

---

## 🔑 Evaluator Quick Accounts

Pre-seeded accounts are stored in PostgreSQL with one-click chips on [`/login`](http://localhost:3000/login):

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **🛡️ Admin** | `admin@campusbus.com` | `admin123` | Full access to User, Bus, Route, and Alert CRUD operations |
| **🚍 Driver 1** | `driver1@campusbus.com` | `driver123` | Assigned to `Bus 12`, GPS simulator, SOS emergency trigger |
| **🚍 Driver 2** | `driver2@campusbus.com` | `driver123` | Assigned to `Bus 07`, live route navigation |
| **🚍 Driver 3** | `driver3@campusbus.com` | `driver123` | Assigned to `Bus 99`, Dhaka metro test route |
| **🎓 Student** | `student@campusbus.com` | `student123` | Assigned to `Bus 12`, live map tracking, boarding pass, AI transit chat |

---

## 🧪 Verification & Build

```bash
# Check TypeScript types across all 5 layers
npx tsc --noEmit

# Test database connection & record counts
npm run db:check

# Verify production Next.js compilation
npm run build
```
