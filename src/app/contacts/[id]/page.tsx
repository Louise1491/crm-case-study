import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowLeft } from "lucide-react";
import { AddActivityForm } from "./add-activity-form";
import { EditContactDialog } from "./edit-contact-dialog";
import { LinkPropertyDialog } from "./link-property-dialog";

const STATUS_LABEL: Record<string, string> = {
  MLS_Leads: "MLS Leads",
  Deal_Sourcing: "Deal Sourcing",
  Active_Leads: "Active Leads",
  Underwriting: "Underwriting",
  Offering: "Offering",
  Under_Contract: "Under Contract",
  Tracking: "Tracking",
  Archived: "Archived",
};

const STATUS_CLASS: Record<string, string> = {
  MLS_Leads: "border-gray-200 bg-gray-100 text-gray-500",
  Deal_Sourcing: "border-blue-200 bg-blue-100 text-blue-700",
  Active_Leads: "border-green-200 bg-green-100 text-green-700",
  Underwriting: "border-yellow-200 bg-yellow-100 text-yellow-700",
  Offering: "border-orange-200 bg-orange-100 text-orange-700",
  Under_Contract: "border-red-200 bg-red-100 text-red-700",
  Tracking: "border-purple-200 bg-purple-100 text-purple-700",
  Archived: "border-gray-400 bg-gray-300 text-gray-600",
};

const ROLE_LABEL: Record<string, string> = {
  listing_broker: "Listing Broker",
  buyer_broker: "Buyer Broker",
  owner: "Owner",
  tenant: "Tenant",
  consultant: "Consultant",
  lender: "Lender",
};

const TYPE_VARIANT: Record<
  string,
  "default" | "secondary" | "outline" | "destructive"
> = {
  call: "default",
  email: "secondary",
  meeting: "outline",
  note: "outline",
  mailer: "secondary",
  upload: "outline",
  status_change: "outline",
};

function fmtDate(d: Date | null | undefined): string {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export const dynamic = "force-dynamic";

export default async function ContactDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const contact = await prisma.contact.findUnique({
    where: { id: params.id },
  });

  if (!contact) notFound();

  const [activities, relationships] = await Promise.all([
    prisma.activityLog.findMany({
      where: { relatedContactId: contact.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.relationship.findMany({
      where: { contactId: contact.id },
      include: { property: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  type ContactMethod = { label: string; value: string };
  const emails = JSON.parse(contact.emails) as ContactMethod[];
  const phones = JSON.parse(contact.phones) as ContactMethod[];
  const tags = JSON.parse(contact.tags) as string[];
  const now = new Date();

  const initials = contact.name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      {/* Back nav */}
      <div className="mb-6">
        <Link
          href="/contacts"
          className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
        >
          <ArrowLeft />
          Contacts
        </Link>
      </div>

      {/* Header card */}
      <Card className="mb-4">
        <CardContent className="flex items-center gap-4 py-5">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-muted text-lg font-semibold">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-bold leading-tight">{contact.name}</h1>
            {(contact.company || contact.title) && (
              <p className="mt-0.5 text-sm text-muted-foreground">
                {[contact.company, contact.title].filter(Boolean).join(" · ")}
              </p>
            )}
          </div>
          <EditContactDialog contact={contact} />
        </CardContent>
      </Card>

      {/* Quick info */}
      <Card className="mb-4">
        <CardContent className="grid grid-cols-2 gap-x-6 gap-y-3 py-4 text-sm">
          <div className="col-span-2 space-y-1">
            <p className="text-xs text-muted-foreground">Email</p>
            {emails.length > 0 ? (
              <div className="space-y-0.5">
                {emails.map((e, i) => (
                  <div key={i} className="flex items-baseline gap-1.5">
                    <span className="text-xs text-muted-foreground w-14 shrink-0">{e.label}</span>
                    <a href={`mailto:${e.value}`} className="text-sm font-medium hover:underline">
                      {e.value}
                    </a>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm font-medium">—</p>
            )}
          </div>
          <div className="col-span-2 space-y-1">
            <p className="text-xs text-muted-foreground">Phone</p>
            {phones.length > 0 ? (
              <div className="space-y-0.5">
                {phones.map((p, i) => (
                  <div key={i} className="flex items-baseline gap-1.5">
                    <span className="text-xs text-muted-foreground w-14 shrink-0">{p.label}</span>
                    <a href={`tel:${p.value}`} className="text-sm font-medium hover:underline">
                      {p.value}
                    </a>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm font-medium">—</p>
            )}
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Assigned to</p>
            <p className="mt-0.5 font-medium">{contact.assignedTo ?? "—"}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Last contact</p>
            <p className="mt-0.5 font-medium">{fmtDate(contact.lastContactDate)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Follow-up date</p>
            <div className="mt-0.5">
              {contact.nextActionDate ? (
                <Badge
                  variant={
                    contact.nextActionDate < now ? "destructive" : "outline"
                  }
                  className="text-xs"
                >
                  {contact.nextActionDate < now && "Overdue · "}
                  {fmtDate(contact.nextActionDate)}
                </Badge>
              ) : (
                <span className="font-medium">—</span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tags */}
      {tags.length > 0 && (
        <Card className="mb-6">
          <CardContent className="py-4">
            <p className="mb-2 text-xs text-muted-foreground">Tags</p>
            <div className="flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Separator className="my-6" />

      {/* Related Properties */}
      <section className="mb-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Related Properties ({relationships.length})
          </h2>
          <LinkPropertyDialog contactId={contact.id} />
        </div>

        {relationships.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No properties linked yet.
          </p>
        ) : (
          <div className="space-y-2">
            {relationships.map((r) => (
              <Link
                key={r.id}
                href={`/properties/${r.propertyId}`}
                className="block"
              >
                <Card className="cursor-pointer transition-colors hover:bg-accent">
                  <CardContent className="flex items-center justify-between px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {r.property?.address ?? r.propertyId}
                      </p>
                      {r.property?.city && (
                        <p className="text-xs text-muted-foreground">
                          {r.property.city}
                        </p>
                      )}
                    </div>
                    <div className="ml-3 flex shrink-0 items-center gap-2">
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-xs",
                          STATUS_CLASS[r.property?.dealStatus ?? ""],
                        )}
                      >
                        {r.property
                          ? (STATUS_LABEL[r.property.dealStatus] ?? r.property.dealStatus)
                          : "—"}
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        {ROLE_LABEL[r.role] ?? r.role}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      <Separator className="my-6" />

      {/* Add activity */}
      <section className="mb-8">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Log Activity
        </h2>
        <AddActivityForm contactId={contact.id} phones={phones} />
      </section>

      <Separator className="my-6" />

      {/* Activity timeline */}
      <section>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Activity ({activities.length})
        </h2>

        {activities.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No activity logged yet.
          </p>
        ) : (
          <div className="space-y-3">
            {activities.map((a) => (
              <Card key={a.id}>
                <CardContent className="px-4 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={TYPE_VARIANT[a.type] ?? "outline"}
                        className="text-xs capitalize"
                      >
                        {a.type}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {a.author}
                      </span>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {a.createdAt.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <p className="mt-2 text-sm">{a.content}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
