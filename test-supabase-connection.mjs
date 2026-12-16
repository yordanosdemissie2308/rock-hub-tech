import fs from "node:fs";
import pg from "./rock-hub-user/node_modules/pg/lib/index.js";

const env = fs.readFileSync("./rock-hub-user/.env", "utf8");
const line = env.split(/\r?\n/).find(x => x.startsWith("DATABASE_URL="));
const connectionString = line?.slice("DATABASE_URL=".length).trim();

if (!connectionString) {
  console.log("DATABASE_URL missing");
  process.exit(1);
}

const client = new pg.Client({
  connectionString,
  connectionTimeoutMillis: 15000,
  ssl: { rejectUnauthorized: false }
});

try {
  await client.connect();
  const result = await client.query(
    "SELECT current_database() AS database, current_schema() AS schema"
  );
  console.log("SUPABASE POSTGRES CONNECTION SUCCESSFUL");
  console.log(result.rows[0]);
} catch (error) {
  console.log("CONNECTION FAILED:", error.message);
} finally {
  await client.end().catch(() => {});
}
