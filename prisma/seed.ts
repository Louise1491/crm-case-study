import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const dbUrl = process.env.TURSO_DATABASE_URL ?? process.env.DATABASE_URL ?? "file:./dev.db";
const authToken = process.env.TURSO_AUTH_TOKEN;
const adapter = new PrismaLibSql({ url: dbUrl, authToken });
const prisma = new PrismaClient({ adapter });

const t = (tags: string[]) => JSON.stringify(tags);
const em = (v: string, label = "Work") => JSON.stringify([{ label, value: v }]);
const ph = (v: string, label = "Mobile") => JSON.stringify([{ label, value: v }]);

// Dates relative to 2026-07-20
const daysAgo = (n: number) => new Date(Date.now() - n * 864e5);
const daysFromNow = (n: number) => new Date(Date.now() + n * 864e5);

// ─── Seed data ────────────────────────────────────────────────────────────────

const contactsData = [
  // Brokers
  {
    name: "Ken Schwartz",
    emails: em("ken.schwartz@example-brokerage.com"),
    phones: ph("213-555-0142"),
    company: "Marcus & Millichap",
    title: "Senior Vice President",
    tags: t(["Broker", "Multifamily", "LA", "Active"]),
    assignedTo: "Alex",
    lastContactDate: daysAgo(3),
    nextActionDate: daysFromNow(4),
    createdBy: "Alex",
  },
  {
    name: "Grace Liu",
    emails: em("grace.liu@example-brokerage.com"),
    phones: ph("310-555-0287"),
    company: "Cushman & Wakefield",
    title: "Director, Investment Sales",
    tags: t(["Broker", "Multifamily", "LA", "Active"]),
    assignedTo: "Alex",
    lastContactDate: daysAgo(7),
    nextActionDate: daysFromNow(7),
    createdBy: "Alex",
  },
  {
    name: "James Wilson",
    emails: em("james.wilson@example-brokerage.com"),
    phones: ph("213-555-0391"),
    company: "Newmark",
    title: "Senior Director",
    tags: t(["Broker", "Commercial", "Industrial", "LA"]),
    assignedTo: "Alex",
    lastContactDate: daysAgo(14),
    nextActionDate: daysFromNow(2),
    createdBy: "Alex",
  },
  {
    name: "David Kim",
    emails: em("david.kim@example-brokerage.com"),
    phones: ph("626-555-0174"),
    company: "KW Commercial",
    title: "Commercial Advisor",
    tags: t(["Broker", "Multifamily", "San Gabriel", "Downtown"]),
    assignedTo: "Alex",
    lastContactDate: daysAgo(21),
    nextActionDate: daysFromNow(14),
    createdBy: "Jordan",
  },
  {
    name: "Sarah Chen",
    emails: em("sarah.chen@example-brokerage.com"),
    phones: ph("213-555-0563"),
    company: "CBRE",
    title: "Senior Associate",
    tags: t(["Broker", "Commercial", "LA", "Industrial"]),
    assignedTo: "Alex",
    lastContactDate: daysAgo(30),
    nextActionDate: null,
    createdBy: "Alex",
  },
  {
    name: "Steve Park",
    emails: em("steve.park@example-brokerage.com"),
    phones: ph("310-555-0618"),
    company: "Colliers International",
    title: "Vice President",
    tags: t(["Broker", "Industrial", "LA", "Active"]),
    assignedTo: "Jordan",
    lastContactDate: daysAgo(5),
    nextActionDate: daysFromNow(10),
    createdBy: "Jordan",
  },
  {
    name: "Nancy Chen",
    emails: em("nancy.chen@example-brokerage.com"),
    phones: ph("213-555-0729"),
    company: "JLL",
    title: "Managing Director",
    tags: t(["Broker", "Commercial", "LA", "Dormant"]),
    assignedTo: "Alex",
    lastContactDate: daysAgo(62),
    nextActionDate: null,
    createdBy: "Alex",
  },
  // Investors
  {
    name: "Linda Park",
    emails: em("linda.park@example-capital.com"),
    phones: ph("818-555-0334"),
    company: "Park Equities Group",
    title: "Principal",
    tags: t(["Investor", "Multifamily", "LA", "Active", "Qualified"]),
    assignedTo: "Jordan",
    lastContactDate: daysAgo(2),
    nextActionDate: daysFromNow(1),
    createdBy: "Jordan",
  },
  {
    name: "Robert Zhang",
    emails: em("rzhang@example-capital.com"),
    phones: ph("626-555-0451"),
    company: "Zhang Capital Partners",
    title: "Managing Partner",
    tags: t(["Investor", "Developer", "Multifamily", "LA", "Rosemead"]),
    assignedTo: "Jordan",
    lastContactDate: daysAgo(10),
    nextActionDate: daysFromNow(21),
    createdBy: "Jordan",
  },
  {
    name: "Priya Patel",
    emails: em("priya@example-capital.com"),
    phones: ph("310-555-0572"),
    company: "Patel Ventures",
    title: "Founder & CEO",
    tags: t(["Investor", "Multifamily", "Active", "Qualified"]),
    assignedTo: "Jordan",
    lastContactDate: daysAgo(4),
    nextActionDate: daysFromNow(3),
    createdBy: "Alex",
  },
  {
    name: "Helen Wong",
    emails: em("helen.wong@example-mail.com"),
    phones: ph("213-555-0683"),
    company: "Independent",
    title: "Private Investor",
    tags: t(["Investor", "Multifamily", "Mailer Target", "Active"]),
    assignedTo: "Sam",
    lastContactDate: daysAgo(45),
    nextActionDate: daysFromNow(5),
    createdBy: "Sam",
  },
  {
    name: "Richard Tanaka",
    emails: em("rtanaka@example-capital.com"),
    phones: ph("213-555-0744"),
    company: "Sunset Investment Group",
    title: "Director of Acquisitions",
    tags: t(["Investor", "Multifamily", "LA", "Mailer Target"]),
    assignedTo: "Sam",
    lastContactDate: null,
    nextActionDate: null,
    createdBy: "Sam",
  },
  // Owners
  {
    name: "Jeffrey Hall",
    emails: em("jeff.hall@example-realty.com"),
    phones: ph("323-555-0198"),
    company: "Hall Properties LLC",
    title: "Owner",
    tags: t(["Owner", "Multifamily", "LA", "Off-Market"]),
    assignedTo: "Alex",
    lastContactDate: daysAgo(8),
    nextActionDate: daysFromNow(22),
    createdBy: "Alex",
  },
  {
    name: "Thomas Nguyen",
    emails: em("tnguyen@example-realty.com"),
    phones: ph("213-555-0357"),
    company: "Nguyen Realty Group",
    title: "Owner",
    tags: t(["Owner", "Multifamily", "LA", "Tracking"]),
    assignedTo: "Alex",
    lastContactDate: daysAgo(35),
    nextActionDate: daysFromNow(30),
    createdBy: "Alex",
  },
  {
    name: "Frank Martinez",
    emails: em("frank.martinez@example-realty.com"),
    phones: ph("323-555-0415"),
    company: "FM Development",
    title: "Principal",
    tags: t(["Owner", "Developer", "Mixed", "LA"]),
    assignedTo: "Alex",
    lastContactDate: daysAgo(6),
    nextActionDate: daysFromNow(14),
    createdBy: "Alex",
  },
  {
    name: "Mark Davis",
    emails: em("mark.davis@example-realty.com"),
    phones: ph("310-555-0529"),
    company: "Davis Property Management",
    title: "Owner/Operator",
    tags: t(["Owner", "Multifamily", "LA", "Dormant", "Mailer Target"]),
    assignedTo: "Sam",
    lastContactDate: daysAgo(90),
    nextActionDate: null,
    createdBy: "Sam",
  },
  // Lenders
  {
    name: "Amy Johnson",
    emails: em("amy.johnson@example-bank.com"),
    phones: ph("949-555-0261"),
    company: "Pacific Premier Bank",
    title: "VP Commercial Real Estate",
    tags: t(["Lender", "Active"]),
    assignedTo: "Alex",
    lastContactDate: daysAgo(18),
    nextActionDate: daysFromNow(30),
    createdBy: "Alex",
  },
  {
    name: "Kevin Lee",
    emails: em("kevin.lee@example-bank.com"),
    phones: ph("213-555-0834"),
    company: "City National Bank",
    title: "Senior Relationship Manager",
    tags: t(["Lender", "Active"]),
    assignedTo: "Jordan",
    lastContactDate: daysAgo(25),
    nextActionDate: null,
    createdBy: "Jordan",
  },
  // Consultants / Other
  {
    name: "Rachel Kim",
    emails: em("rachel.kim@example-consulting.com"),
    phones: ph("310-555-0967"),
    company: "RK Consulting",
    title: "Real Estate Consultant",
    tags: t(["Consultant", "Investor", "LA", "Active"]),
    assignedTo: "Jordan",
    lastContactDate: daysAgo(12),
    nextActionDate: daysFromNow(7),
    createdBy: "Jordan",
  },
  {
    name: "Carlos Rivera",
    emails: em("carlos.rivera@example-realty.com"),
    phones: ph("323-555-0046"),
    company: "Rivera Commercial Properties",
    title: "Owner / Tenant Rep",
    tags: t(["Tenant", "Retail", "LA", "Active"]),
    assignedTo: "Alex",
    lastContactDate: daysAgo(20),
    nextActionDate: daysFromNow(28),
    createdBy: "Alex",
  },
];

const propertiesData = [
  {
    address: "100 Main St",
    city: "Los Angeles",
    state: "CA",
    zip: "90037",
    lat: 34.0089,
    lng: -118.2866,
    propertyType: "Multifamily",
    assetType: "Garden Apartment",
    dealStatus: "Active_Leads",
    ownerIntent: "Open_To_Talk",
    price: 2_850_000,
    units: 12,
    sqFt: 8_400,
    yearBuilt: 1962,
    lotSize: 6_750,
    leadSource: "Off_Market_Lead",
    assignedTo: "Alex",
    tags: t(["Multifamily", "LA", "Off-Market", "Active"]),
  },
  {
    address: "200 Broadway",
    city: "Los Angeles",
    state: "CA",
    zip: "90007",
    lat: 34.0337,
    lng: -118.2995,
    propertyType: "Multifamily",
    assetType: "Walk-Up",
    dealStatus: "Deal_Sourcing",
    ownerIntent: "Not_Selling",
    price: 1_650_000,
    units: 8,
    sqFt: 5_200,
    yearBuilt: 1955,
    lotSize: 5_000,
    leadSource: "Off_Market_Lead",
    assignedTo: "Alex",
    tags: t(["Multifamily", "LA", "Off-Market"]),
  },
  {
    address: "300 Wilshire Blvd",
    city: "Los Angeles",
    state: "CA",
    zip: "90057",
    lat: 34.0505,
    lng: -118.2796,
    propertyType: "Multifamily",
    assetType: "Mid-Rise",
    dealStatus: "Underwriting",
    ownerIntent: "Actively_Selling",
    price: 7_200_000,
    units: 28,
    sqFt: 22_400,
    yearBuilt: 1971,
    lotSize: 12_500,
    leadSource: "Listing",
    assignedTo: "Casey",
    tags: t(["Multifamily", "LA", "MacArthur Park", "Active"]),
  },
  {
    address: "400 Grand Ave",
    city: "Los Angeles",
    state: "CA",
    zip: "90013",
    lat: 34.1484,
    lng: -118.0674,
    propertyType: "Mixed",
    assetType: "Mixed-Use Retail + Residential",
    dealStatus: "MLS_Leads",
    ownerIntent: "Actively_Selling",
    price: 3_400_000,
    units: 6,
    sqFt: 11_200,
    yearBuilt: 1948,
    lotSize: 8_200,
    leadSource: "Listing",
    assignedTo: "Alex",
    tags: t(["Mixed", "Downtown", "Retail", "Multifamily"]),
  },
  {
    address: "500 Spring St",
    city: "Los Angeles",
    state: "CA",
    zip: "90018",
    lat: 34.0147,
    lng: -118.3096,
    propertyType: "Multifamily",
    assetType: "Garden Apartment",
    dealStatus: "Tracking",
    ownerIntent: "Unknown",
    price: 4_100_000,
    units: 16,
    sqFt: 13_600,
    yearBuilt: 1968,
    lotSize: 9_800,
    leadSource: "Off_Market_Lead",
    assignedTo: "Alex",
    tags: t(["Multifamily", "LA", "Tracking"]),
  },
];

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log("🌱 Clearing existing data...");
  await prisma.relationship.deleteMany();
  await prisma.activityLog.deleteMany();
  await prisma.listingHistory.deleteMany();
  await prisma.contact.deleteMany();
  await prisma.property.deleteMany();

  console.log("👤 Creating 20 contacts...");
  const contacts = await Promise.all(
    contactsData.map((c) => prisma.contact.create({ data: c }))
  );

  const byName = (name: string) => {
    const c = contacts.find((c) => c.name === name);
    if (!c) throw new Error(`Contact not found: ${name}`);
    return c.id;
  };

  console.log("🏢 Creating 5 properties...");
  const properties = await Promise.all(
    propertiesData.map((p) => prisma.property.create({ data: p }))
  );

  const prop = (idx: number) => properties[idx].id;

  console.log("🔗 Creating 10 relationships...");
  const relationshipsData = [
    // 100 Main St
    { contactId: byName("Ken Schwartz"),    propertyId: prop(0), role: "listing_broker", notes: "Lead broker, been working this deal for 3 months" },
    { contactId: byName("Jeffrey Hall"),    propertyId: prop(0), role: "owner",          notes: "Owner since 1989, open to off-market offers" },
    // 200 Broadway
    { contactId: byName("Grace Liu"),       propertyId: prop(1), role: "listing_broker", notes: "Exclusive listing, asking $1.65M" },
    { contactId: byName("Thomas Nguyen"),   propertyId: prop(1), role: "owner",          notes: "Second-generation owner, inheriting from father" },
    { contactId: byName("Amy Johnson"),     propertyId: prop(1), role: "lender",         notes: "Pre-approved bridge loan at 65% LTV" },
    // 300 Wilshire Blvd
    { contactId: byName("James Wilson"),    propertyId: prop(2), role: "listing_broker", notes: "Listed via MLS, 28 units" },
    { contactId: byName("Frank Martinez"),  propertyId: prop(2), role: "owner",          notes: "Selling to reinvest in development project" },
    { contactId: byName("Linda Park"),      propertyId: prop(2), role: "buyer_broker",   notes: "Representing buyer, in LOI stage" },
    // 400 Grand Ave
    { contactId: byName("David Kim"),       propertyId: prop(3), role: "listing_broker", notes: "Mixed-use downtown, ground floor retail + 6 units above" },
    { contactId: byName("Robert Zhang"),    propertyId: prop(3), role: "owner",          notes: "Long-term hold, finally ready to sell" },
  ];

  await Promise.all(
    relationshipsData.map((r) => prisma.relationship.create({ data: r }))
  );

  console.log("📜 Creating listing history for 100 Main St...");
  const listingHistoryData = [
    {
      propertyId: prop(0),
      listingNumber: 1,
      sourceType: "Listing",
      startDate: new Date("2020-03-10"),
      endDate: new Date("2020-09-22"),
      outcome: "Withdrawn",
      listPrice: 2_800_000,
      salePrice: null,
      notes: "Listed with previous broker, pulled after 6 months without offers at asking",
    },
    {
      propertyId: prop(0),
      listingNumber: 2,
      sourceType: "Listing",
      startDate: new Date("2023-02-18"),
      endDate: new Date("2023-08-04"),
      outcome: "Sold",
      listPrice: 2_950_000,
      salePrice: 3_100_000,
      notes: "Multiple offers, closed over asking",
    },
    {
      propertyId: prop(0),
      listingNumber: 3,
      sourceType: "Off_Market_Lead",
      startDate: new Date("2026-05-12"),
      endDate: null,
      outcome: "Active",
      listPrice: 2_900_000,
      salePrice: null,
      notes: "Current owner open to off-market conversation",
    },
  ];
  await Promise.all(
    listingHistoryData.map((l) => prisma.listingHistory.create({ data: l }))
  );

  console.log("\n✅ Seed complete:");
  console.log(`   ${contacts.length} contacts`);
  console.log(`   ${properties.length} properties`);
  console.log(`   ${relationshipsData.length} relationships`);
  console.log("\nSample — contacts with next follow-up:");
  const due = contacts
    .filter((c) => c.nextActionDate)
    .sort((a, b) => (a.nextActionDate! > b.nextActionDate! ? 1 : -1))
    .slice(0, 5);
  due.forEach((c) =>
    console.log(
      `   ${c.nextActionDate!.toISOString().slice(0, 10)}  ${c.name}  (${c.company})`
    )
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
