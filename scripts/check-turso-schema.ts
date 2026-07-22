import "dotenv/config";
import { createClient } from "@libsql/client";

const client = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

async function main() {
  const r = await client.execute('PRAGMA table_info("Contact")');
  const cols = r.rows.map((row) => row[1] as string);
  console.log("Contact columns:", cols.join(", "));

  // Check a sample row
  const sample = await client.execute('SELECT id, emails, phones FROM "Contact" LIMIT 1');
  console.log("Sample row:", JSON.stringify(sample.rows[0]));
}

main().catch((err) => { console.error(err); process.exit(1); });
