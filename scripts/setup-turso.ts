/**
 * One-time script: push schema to Turso using @libsql/client directly.
 * Run: TURSO_DATABASE_URL=... TURSO_AUTH_TOKEN=... npx tsx scripts/setup-turso.ts
 */
import { createClient } from "@libsql/client";

const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!url || !authToken) {
  console.error("Missing TURSO_DATABASE_URL or TURSO_AUTH_TOKEN");
  process.exit(1);
}

const client = createClient({ url, authToken });

const statements = [
  `CREATE TABLE IF NOT EXISTS "Contact" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "company" TEXT,
    "title" TEXT,
    "tags" TEXT NOT NULL DEFAULT '[]',
    "assignedTo" TEXT,
    "lastContactDate" DATETIME,
    "nextActionDate" DATETIME,
    "createdBy" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "Property" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "address" TEXT NOT NULL,
    "city" TEXT,
    "state" TEXT,
    "zip" TEXT,
    "lat" REAL,
    "lng" REAL,
    "propertyType" TEXT,
    "assetType" TEXT,
    "dealStatus" TEXT NOT NULL DEFAULT 'MLS_Leads',
    "price" REAL,
    "units" INTEGER,
    "sqFt" REAL,
    "yearBuilt" INTEGER,
    "lotSize" REAL,
    "leadSource" TEXT,
    "assignedTo" TEXT,
    "tags" TEXT NOT NULL DEFAULT '[]',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "Relationship" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contactId" TEXT NOT NULL,
    "propertyId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY ("contactId") REFERENCES "Contact" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY ("propertyId") REFERENCES "Property" ("id") ON DELETE CASCADE ON UPDATE CASCADE
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Relationship_contactId_propertyId_role_key" ON "Relationship"("contactId", "propertyId", "role")`,
  `CREATE TABLE IF NOT EXISTS "ActivityLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "relatedContactId" TEXT,
    "relatedPropertyId" TEXT,
    "type" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "aiSummary" TEXT,
    "aiSuggestedTags" TEXT,
    "nextFollowupDate" DATETIME,
    "author" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY ("relatedContactId") REFERENCES "Contact" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    FOREIGN KEY ("relatedPropertyId") REFERENCES "Property" ("id") ON DELETE SET NULL ON UPDATE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS "ListingHistory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "propertyId" TEXT NOT NULL,
    "listingNumber" INTEGER NOT NULL,
    "sourceType" TEXT NOT NULL,
    "startDate" DATETIME NOT NULL,
    "endDate" DATETIME,
    "outcome" TEXT NOT NULL DEFAULT 'Active',
    "listPrice" REAL,
    "salePrice" REAL,
    "notes" TEXT,
    FOREIGN KEY ("propertyId") REFERENCES "Property" ("id") ON DELETE CASCADE ON UPDATE CASCADE
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "ListingHistory_propertyId_listingNumber_key" ON "ListingHistory"("propertyId", "listingNumber")`,
];

async function main() {
  console.log("Creating tables in Turso...");
  for (const sql of statements) {
    await client.execute(sql);
    const tableName = sql.match(/"(\w+)"/)?.[1] ?? "index";
    console.log(`  ✓ ${tableName}`);
  }
  console.log("Schema pushed to Turso successfully.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
