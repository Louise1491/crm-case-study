"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function addPropertyActivity(formData: FormData) {
  const propertyId = formData.get("propertyId") as string;
  const contactId = (formData.get("contactId") as string | null) || null;
  const type = formData.get("type") as string;
  const content = ((formData.get("content") as string) ?? "").trim();
  const author = ((formData.get("author") as string) ?? "Alex").trim() || "Alex";

  if (!content) return;

  await prisma.activityLog.create({
    data: {
      relatedPropertyId: propertyId,
      relatedContactId: contactId || null,
      type,
      content,
      author,
    },
  });

  revalidatePath(`/properties/${propertyId}`);
}

function numOrNull(v: FormDataEntryValue | null): number | null {
  const s = (v as string)?.trim();
  if (!s) return null;
  const n = Number(s);
  return isNaN(n) ? null : n;
}

export async function updateProperty(formData: FormData) {
  const id = formData.get("id") as string;
  await prisma.property.update({
    where: { id },
    data: {
      name: (formData.get("name") as string).trim() || null,
      price: numOrNull(formData.get("price")),
      units: numOrNull(formData.get("units")),
      sqFt: numOrNull(formData.get("sqFt")),
      yearBuilt: numOrNull(formData.get("yearBuilt")),
      lotSize: numOrNull(formData.get("lotSize")),
      assetType: (formData.get("assetType") as string).trim() || null,
      dealStatus: (formData.get("dealStatus") as string) || "MLS_Leads",
      ownerIntent: (formData.get("ownerIntent") as string) || "Unknown",
      leadSource: (formData.get("leadSource") as string).trim() || null,
      assignedTo: (formData.get("assignedTo") as string).trim() || null,
    },
  });
  revalidatePath(`/properties/${id}`);
  revalidatePath("/properties");
}

export async function linkContact(
  propertyId: string,
  contactId: string,
  role: string,
) {
  if (!contactId || !propertyId || !role) return;
  try {
    await prisma.relationship.create({ data: { contactId, propertyId, role } });
  } catch {
    // unique constraint — already linked with this role
  }
  revalidatePath(`/properties/${propertyId}`);
  revalidatePath(`/contacts/${contactId}`);
}

export async function addListing(formData: FormData) {
  const propertyId = formData.get("propertyId") as string;
  const sourceType = (formData.get("sourceType") as string) || "Listing";
  const startDate = (formData.get("startDate") as string)?.trim();
  const endDate = (formData.get("endDate") as string)?.trim();
  const outcome = (formData.get("outcome") as string) || "Active";
  const notes = ((formData.get("notes") as string) ?? "").trim();

  if (!propertyId || !startDate) return;

  const last = await prisma.listingHistory.findFirst({
    where: { propertyId },
    orderBy: { listingNumber: "desc" },
    select: { listingNumber: true },
  });

  await prisma.listingHistory.create({
    data: {
      propertyId,
      listingNumber: (last?.listingNumber ?? 0) + 1,
      sourceType,
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : null,
      outcome,
      listPrice: numOrNull(formData.get("listPrice")),
      salePrice: numOrNull(formData.get("salePrice")),
      notes: notes || null,
    },
  });

  revalidatePath(`/properties/${propertyId}`);
}

export async function searchContacts(q: string): Promise<
  Array<{ id: string; name: string; company: string | null }>
> {
  if (!q.trim()) return [];
  return prisma.contact.findMany({
    where: {
      OR: [{ name: { contains: q } }, { company: { contains: q } }],
    },
    select: { id: true, name: true, company: true },
    take: 8,
  });
}
