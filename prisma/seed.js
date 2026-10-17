require("dotenv").config();
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const { Pool } = require("pg");
const data = require("./seed-data");

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Cleaning up old database records...");
  await prisma.boardingRecord.deleteMany({});
  await prisma.notification.deleteMany({});
  await prisma.route.deleteMany({});
  await prisma.bus.deleteMany({});
  await prisma.user.deleteMany({});

  console.log("Seeding Users...");
  const createdUsers = {};
  for (const u of data.users) {
    const user = await prisma.user.create({ data: u });
    createdUsers[u.email] = user;
  }

  console.log("Seeding Buses...");
  for (const b of data.buses) {
    const driver = b.driverEmail ? createdUsers[b.driverEmail] : null;
    await prisma.bus.create({
      data: {
        busNumber: b.busNumber,
        capacity: b.capacity,
        status: b.status,
        currentLat: b.currentLat,
        currentLng: b.currentLng,
        driverId: driver ? driver.id : undefined,
        driverName: driver ? driver.name : undefined,
      },
    });
  }

  console.log("Seeding Routes...");
  for (const r of data.routes) {
    await prisma.route.create({ data: r });
  }

  console.log("Seeding Notifications...");
  for (const n of data.notifications) {
    await prisma.notification.create({ data: n });
  }

  console.log("Seeding Boarding Records...");
  for (const rec of data.boardingRecords) {
    await prisma.boardingRecord.create({ data: rec });
  }

  console.log("Seeding completed successfully!");
}

main().catch((e) => {
  console.error("Seeding failed: ", e);
  process.exit(1);
});
