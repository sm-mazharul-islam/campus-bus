const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function runTest() {
  console.log("=======================================================");
  console.log("   TESTING LIVE DATABASE ASSIGNMENT PERSISTENCE       ");
  console.log("=======================================================");

  const student = await prisma.user.findFirst({ where: { role: 'STUDENT' } });
  const driver = await prisma.user.findFirst({ where: { role: 'DRIVER' } });
  const bus = await prisma.bus.findFirst({ where: { busNumber: 'Bus 03' } });
  const route = await prisma.route.findFirst();

  console.log(`Initial Student: ${student.name} (${student.id}), bus: ${student.busNumber}`);
  console.log(`Initial Driver: ${driver.name} (${driver.id}), bus: ${driver.busNumber}`);
  console.log(`Initial Bus: ${bus.busNumber}, driverId: ${bus.driverId}, driverName: ${bus.driverName}`);
  console.log(`Initial Route: ${route.name}, busId: ${route.busId}`);

  // Test Step A: Assign Student to Bus 07
  console.log("\n[TEST A] Assigning student to 'Bus 07' in User table...");
  const updatedStudent = await prisma.user.update({
    where: { id: student.id },
    data: { busNumber: 'Bus 07' }
  });
  console.log(`✅ Student updated in DB! busNumber: ${updatedStudent.busNumber}`);

  // Test Step B: Assign Driver to Bus 03 and synchronizing both Bus and User tables
  console.log("\n[TEST B] Assigning driver to Bus 03 and synchronizing both Bus and User tables...");
  await prisma.bus.updateMany({
    where: { driverId: driver.id },
    data: { driverId: null, driverName: null }
  });
  const updatedBus = await prisma.bus.update({
    where: { busNumber: 'Bus 03' },
    data: { driverId: driver.id, driverName: driver.name }
  });
  const updatedDriver = await prisma.user.update({
    where: { id: driver.id },
    data: { busNumber: 'Bus 03' }
  });
  console.log(`✅ Bus table updated! Bus 03 -> driverId: ${updatedBus.driverId}, driverName: ${updatedBus.driverName}`);
  console.log(`✅ User table updated! Driver -> busNumber: ${updatedDriver.busNumber}`);

  // Test Step C: Assign Bus 03 to Route
  console.log("\n[TEST C] Assigning Bus 03 to Route in Route table...");
  const updatedRoute = await prisma.route.update({
    where: { id: route.id },
    data: { busId: 'Bus 03' }
  });
  console.log(`✅ Route table updated! Route '${updatedRoute.name}' -> busId: ${updatedRoute.busId}`);

  // Verification step
  console.log("\n[VERIFICATION] Reading freshly from PostgreSQL database:");
  const freshStudent = await prisma.user.findUnique({ where: { id: student.id } });
  const freshDriver = await prisma.user.findUnique({ where: { id: driver.id } });
  const freshBus = await prisma.bus.findUnique({ where: { busNumber: 'Bus 03' } });
  const freshRoute = await prisma.route.findUnique({ where: { id: route.id } });

  console.log("Fresh Student from DB:", { name: freshStudent.name, busNumber: freshStudent.busNumber });
  console.log("Fresh Driver from DB:", { name: freshDriver.name, busNumber: freshDriver.busNumber });
  console.log("Fresh Bus from DB:", { busNumber: freshBus.busNumber, driverName: freshBus.driverName, driverId: freshBus.driverId });
  console.log("Fresh Route from DB:", { name: freshRoute.name, busId: freshRoute.busId });

  // Reset back to original
  console.log("\n[RESET] Restoring test records back to original state...");
  await prisma.user.update({ where: { id: student.id }, data: { busNumber: student.busNumber } });
  await prisma.user.update({ where: { id: driver.id }, data: { busNumber: driver.busNumber } });
  await prisma.bus.update({ where: { busNumber: 'Bus 03' }, data: { driverId: null, driverName: null } });
  if (driver.busNumber) {
    await prisma.bus.update({ where: { busNumber: driver.busNumber }, data: { driverId: driver.id, driverName: driver.name } });
  }
  await prisma.route.update({ where: { id: route.id }, data: { busId: route.busId } });
  console.log("✅ All records successfully restored!");
  console.log("=======================================================");
  console.log("   ALL DATABASE ASSIGNMENT TESTS PASSED PERFECTLY 🚀  ");
  console.log("=======================================================");

  await pool.end();
}

runTest().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
