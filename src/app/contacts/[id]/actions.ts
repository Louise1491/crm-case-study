"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function addActivity(formData: FormData) {
  const contactId = formData.get("contactId") as string;
  const type = formData.get("type") as string;
  const content = ((formData.get("content") as string) ?? "").trim();
  const author = ((formData.get("author") as string) ?? "Alex").trim() || "Alex";

  if (!content) return;

  await prisma.activityLog.create({
    data: {
      relatedContactId: contactId,
      type,
      content,
      author,
    },
  });

  revalidatePath(`/contacts/${contactId}`);
}

export async function updateContact(formData: FormData) {
  const id = formData.get("id") as string;
  const name = ((formData.get("name") as string) ?? "").trim();
  const company = ((formData.get("company") as string) ?? "").trim() || null;
  const title = ((formData.get("title") as string) ?? "").trim() || null;
  const assignedTo =
    ((formData.get("assignedTo") as string) ?? "").trim() || null;
  const tagsRaw = ((formData.get("tags") as string) ?? "").trim();
  const nextActionDateRaw = (
    (formData.get("nextActionDate") as string) ?? ""
  ).trim();
  const lastContactDateRaw = (
    (formData.get("lastContactDate") as string) ?? ""
  ).trim();

  const tags = tagsRaw
    ? JSON.stringify(
        tagsRaw
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      )
    : "[]";

  const emailsRaw = (formData.get("emails") as string) ?? "[]";
  const phonesRaw = (formData.get("phones") as string) ?? "[]";

  await prisma.contact.update({
    where: { id },
    data: {
      name,
      company,
      title,
      emails: emailsRaw,
      phones: phonesRaw,
      assignedTo,
      tags,
      nextActionDate: nextActionDateRaw ? new Date(nextActionDateRaw) : null,
      lastContactDate: lastContactDateRaw
        ? new Date(lastContactDateRaw)
        : null,
    },
  });

  revalidatePath(`/contacts/${id}`);
  revalidatePath("/contacts");
}

export async function linkProperty(
  contactId: string,
  propertyId: string,
  role: string,
) {
  if (!contactId || !propertyId || !role) return;
  try {
    await prisma.relationship.create({ data: { contactId, propertyId, role } });
  } catch {
    // unique constraint — already linked with this role
  }
  revalidatePath(`/contacts/${contactId}`);
  revalidatePath(`/properties/${propertyId}`);
}

export async function addContactPhone(contactId: string, phone: string) {
  const contact = await prisma.contact.findUnique({
    where: { id: contactId },
    select: { phones: true },
  });
  if (!contact) return;
  const phones = JSON.parse(contact.phones) as Array<{
    label: string;
    value: string;
  }>;
  phones.push({ label: "", value: phone });
  await prisma.contact.update({
    where: { id: contactId },
    data: { phones: JSON.stringify(phones) },
  });
  revalidatePath(`/contacts/${contactId}`);
}

export async function setContactFollowup(contactId: string, date: string) {
  await prisma.contact.update({
    where: { id: contactId },
    data: { nextActionDate: new Date(date) },
  });
  revalidatePath(`/contacts/${contactId}`);
}

export async function searchProperties(q: string): Promise<
  Array<{ id: string; address: string; city: string | null; dealStatus: string }>
> {
  if (!q.trim()) return [];
  return prisma.property.findMany({
    where: {
      OR: [{ address: { contains: q } }, { city: { contains: q } }],
    },
    select: { id: true, address: true, city: true, dealStatus: true },
    take: 8,
  });
}
