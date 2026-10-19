const { Pool } = require("pg");
require("dotenv").config();

async function checkDatabase() {
  console.log("\n=======================================================");
  console.log("   CAMPUSBUS SQL DATABASE HEALTH & TELEMETRY CHECK     ");
  console.log("=======================================================");

  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    console.error("❌ ERROR: DATABASE_URL is not defined in your .env file!");
    process.exit(1);
  }

  // Obfuscate credentials for secure console output
  const maskedUrl = dbUrl.replace(/:([^:@]+)@/, ":****@");
  console.log(`📡 Connecting to PostgreSQL: ${maskedUrl}`);

  const pool = new Pool({
    connectionString: dbUrl,
    connectionTimeoutMillis: 10000,
  });

  try {
    const timeRes = await pool.query("SELECT NOW() as current_time, version() as pg_version");
    console.log("✅ Connection established successfully!");
    console.log(`⏰ PostgreSQL Server Time: ${timeRes.rows[0].current_time}`);
    console.log(`📦 Engine: ${timeRes.rows[0].pg_version.split(",")[0]}`);

    console.log("\n--- TABLE AUDIT & RECORD COUNTS ---");
    const tables = ["User", "Bus", "Route", "Notification", "BoardingRecord"];

    for (const table of tables) {
      const countRes = await pool.query(`SELECT COUNT(*) as total FROM "${table}"`);
      const total = countRes.rows[0].total;
      console.log(`  📊 [Table: ${table.padEnd(16)}] Count: ${total} records`);
    }

    console.log("\n--- ACTIVE FLEET TELEMETRY PREVIEW ---");
    const busRes = await pool.query(`
      SELECT "busNumber", status, "isTracking", "trackingStatus", "speedKmH", "currentLat", "currentLng"
      FROM "Bus"
      ORDER BY "busNumber" ASC
    `);
    console.table(busRes.rows);

    console.log("=======================================================");
    console.log("   DATABASE IS HEALTHY & FULLY OPERATIONAL 🚀         ");
    console.log("=======================================================\n");
  } catch (err) {
    console.error("❌ Database connection error:", err.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

checkDatabase();
