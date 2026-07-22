import "dotenv/config";
import { createClient } from "@libsql/client";

const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!url || !authToken) {
  console.error("Missing TURSO_DATABASE_URL or TURSO_AUTH_TOKEN");
  process.exit(1);
}

const client = createClient({ url, authToken });

async function main() {
  // Check if migration already applied
  const cols = await client.execute(`PRAGMA table_info("Contact")`);
  const colNames = cols.rows.map((r) => r[1] as string);

  if (colNames.includes("emails")) {
    console.log("Migration already applied — emails/phones columns exist.");
    return;
  }

  console.log("Applying migration: email/phone → emails/phones JSON arrays...");

  await client.execute(`ALTER TABLE "Contact" ADD COLUMN "emails" TEXT NOT NULL DEFAULT '[]'`);
  await client.execute(`ALTER TABLE "Contact" ADD COLUMN "phones" TEXT NOT NULL DEFAULT '[]'`);

  // Migrate existing string values to JSON arrays
  await client.execute(`
    UPDATE "Contact"
    SET "emails" = json_array(json_object('label', 'Work', 'value', "email"))
    WHERE "email" IS NOT NULL AND "email" != ''
  `);
  await client.execute(`
    UPDATE "Contact"
    SET "phones" = json_array(json_object('label', 'Mobile', 'value', "phone"))
    WHERE "phone" IS NOT NULL AND "phone" != ''
  `);

  await client.execute(`ALTER TABLE "Contact" DROP COLUMN "email"`);
  await client.execute(`ALTER TABLE "Contact" DROP COLUMN "phone"`);

  console.log("Migration complete.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
