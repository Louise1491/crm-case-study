import "dotenv/config";
import { createClient } from "@libsql/client";

const client = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

async function main() {
  const info = await client.execute('PRAGMA table_info("Property")');
  const cols = info.rows.map((r) => r[1] as string);

  if (cols.includes("name")) {
    console.log("Column 'name' already exists — skipping.");
    return;
  }

  await client.execute('ALTER TABLE "Property" ADD COLUMN "name" TEXT');
  console.log("Added 'name' column to Property table.");
}

main().catch((err) => { console.error(err); process.exit(1); });
