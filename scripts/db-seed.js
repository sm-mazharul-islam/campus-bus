const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const { Pool } = require("pg");
require("dotenv").config();

async function seed() {
  console.log("\n=======================================================");
  console.log("   CAMPUSBUS SQL DATABASE SEEDING ENGINE (PRISMA)      ");
  console.log("=======================================================");

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    console.log("🧹 Clearing old records (if any)...");
    await prisma.boardingRecord.deleteMany();
    await prisma.notification.deleteMany();
    await prisma.route.deleteMany();
    await prisma.bus.deleteMany();
    await prisma.user.deleteMany();

    console.log("👥 Seeding Users...");
    const admin = await prisma.user.create({
      data: {
        email: "admin@campusbus.com",
        password: "admin123",
        name: "Professor Mahmudul Hasan",
        role: "ADMIN",
        studentId: "ADM-999",
        department: "Administration",
        phone: "+8801999999999",
      },
    });

    const driver1 = await prisma.user.create({
      data: {
        email: "driver1@campusbus.com",
        password: "driver123",
        name: "Abul Kalam",
        role: "DRIVER",
        studentId: "D-101",
        department: "Transport Section",
        phone: "+8801711111111",
        busNumber: "Bus 12",
      },
    });

    const driver2 = await prisma.user.create({
      data: {
        email: "driver2@campusbus.com",
        password: "driver123",
        name: "Mofizur Rahman",
        role: "DRIVER",
        studentId: "D-102",
        department: "Transport Section",
        phone: "+8801822222222",
        busNumber: "Bus 07",
      },
    });

    const driver3 = await prisma.user.create({
      data: {
        email: "driver3@campusbus.com",
        password: "driver123",
        name: "Solaiman Khan",
        role: "DRIVER",
        studentId: "D-103",
        department: "Transport Section",
        phone: "+8801933333333",
        busNumber: "Bus 99",
      },
    });

    const student1 = await prisma.user.create({
      data: {
        email: "student@campusbus.com",
        password: "student123",
        name: "Sadia Islam",
        role: "STUDENT",
        studentId: "112233445566",
        department: "CSE",
        batch: "11th",
        phone: "+8801733333333",
        busNumber: "Bus 12",
        profileImage: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150",
      },
    });

    const student2 = await prisma.user.create({
      data: {
        email: "rahim@campusbus.com",
        password: "student123",
        name: "Rahim Ahmed",
        role: "STUDENT",
        studentId: "223344556677",
        department: "BBA",
        batch: "12th",
        phone: "+8801844444444",
        busNumber: "Bus 07",
        profileImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
      },
    });

    console.log("🚍 Seeding Buses with GPS Telemetry...");
    await prisma.bus.create({
      data: {
        busNumber: "Bus 12",
        driverId: driver1.id,
        driverName: driver1.name,
        capacity: 60,
        status: "ACTIVE",
        currentLat: 22.8025,
        currentLng: 90.3522,
        isTracking: true,
        trackingStatus: "SHARING_LIVE",
        speedKmH: 28,
        heading: 45,
      },
    });

    await prisma.bus.create({
      data: {
        busNumber: "Bus 07",
        driverId: driver2.id,
        driverName: driver2.name,
        capacity: 55,
        status: "ACTIVE",
        currentLat: 22.7850,
        currentLng: 90.3420,
        isTracking: true,
        trackingStatus: "SHARING_LIVE",
        speedKmH: 34,
        heading: 120,
      },
    });

    await prisma.bus.create({
      data: {
        busNumber: "Bus 99",
        driverId: driver3.id,
        driverName: driver3.name,
        capacity: 40,
        status: "ACTIVE",
        currentLat: 23.7252,
        currentLng: 90.4124,
        isTracking: true,
        trackingStatus: "SHARING_LIVE",
        speedKmH: 26,
        heading: 90,
      },
    });

    await prisma.bus.create({
      data: {
        busNumber: "Bus 03",
        driverId: null,
        driverName: null,
        capacity: 50,
        status: "MAINTENANCE",
        currentLat: 22.8100,
        currentLng: 90.3600,
        isTracking: false,
        trackingStatus: "OFFLINE",
        speedKmH: 0,
        heading: 0,
      },
    });

    console.log("🛣️ Seeding Routes...");
    await prisma.route.create({
      data: {
        name: "Nathullabad to University Campus",
        stops: JSON.stringify([
          { name: "Nathullabad Bus Terminal", lat: 22.7161, lng: 90.3496, order: 1 },
          { name: "C&B Road Crossing", lat: 22.7052, lng: 90.3414, order: 2 },
          { name: "Choumatha Circle", lat: 22.6958, lng: 90.3382, order: 3 },
          { name: "Rupatali Junction", lat: 22.6784, lng: 90.3481, order: 4 },
          { name: "University Main Gate", lat: 22.8025, lng: 90.3522, order: 5 },
        ]),
        schedules: JSON.stringify(["7:30 AM", "8:30 AM", "1:30 PM", "5:15 PM"]),
        busId: "Bus 12",
      },
    });

    await prisma.route.create({
      data: {
        name: "Rupatali to University Campus",
        stops: JSON.stringify([
          { name: "Rupatali Terminal", lat: 22.6784, lng: 90.3481, order: 1 },
          { name: "Sagardi Bridge", lat: 22.6890, lng: 90.3520, order: 2 },
          { name: "University Main Gate", lat: 22.8025, lng: 90.3522, order: 3 },
        ]),
        schedules: JSON.stringify(["7:45 AM", "8:45 AM", "2:00 PM", "5:30 PM"]),
        busId: "Bus 07",
      },
    });

    await prisma.route.create({
      data: {
        name: "Dhaka Test Route (Gulistan to Science Lab)",
        stops: JSON.stringify([
          { name: "Gulistan Terminal", lat: 23.7252, lng: 90.4124, order: 1 },
          { name: "Shahbagh Intersection", lat: 23.7388, lng: 90.3965, order: 2 },
          { name: "Science Lab Crossing", lat: 23.7374, lng: 90.3802, order: 3 },
        ]),
        schedules: JSON.stringify(["8:00 AM", "10:00 AM", "2:00 PM", "6:00 PM"]),
        busId: "Bus 99",
      },
    });

    console.log("🔔 Seeding Notifications...");
    await prisma.notification.create({
      data: {
        title: "Bus 12 Delayed by 10 Minutes",
        message: "Please note that Bus 12 is experiencing traffic delays near Choumatha. Scheduled arrival is delayed by approximately 10 minutes.",
      },
    });

    await prisma.notification.create({
      data: {
        title: "Semester Final Examination Special Schedule",
        message: "An extra trip has been added to Route A at 8:00 PM starting Sunday to accommodate semester final exams.",
      },
    });

    console.log("🎫 Seeding Boarding Records...");
    await prisma.boardingRecord.create({
      data: {
        studentId: student1.studentId,
        studentName: student1.name,
        busNumber: "Bus 12",
      },
    });

    await prisma.boardingRecord.create({
      data: {
        studentId: student2.studentId,
        studentName: student2.name,
        busNumber: "Bus 07",
      },
    });

    console.log("\n✅ ALL SEED DATA SUCCESSFULLY WRITTEN TO POSTGRESQL!");
    console.log("=======================================================\n");
  } catch (err) {
    console.error("❌ Seeding error:", err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

seed();
