import "dotenv/config";
import { createClient } from "@libsql/client";

const url = process.env.TURSO_DATABASE_URL!;
const authToken = process.env.TURSO_AUTH_TOKEN;
const db = createClient({ url, authToken });

async function main() {
  await db.execute(`ALTER TABLE "Property" ADD COLUMN "ownerIntent" TEXT NOT NULL DEFAULT 'Unknown'`);
  console.log("✅ Turso: ownerIntent column added");
}

main().catch(e => { console.error(e); process.exit(1); });
