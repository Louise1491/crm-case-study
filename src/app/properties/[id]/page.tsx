import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { ArrowLeft } from "lucide-react";
import { STATUS_LABEL, STATUS_CLASS, OWNER_INTENT_LABEL, OWNER_INTENT_CLASS } from "@/lib/property-status";
import { LinkContactDialog } from "./link-contact-dialog";
import { EditPropertyDialog } from "./edit-property-dialog";
import { AddPropertyActivityForm } from "./add-property-activity-form";
import { ListingHistorySection } from "./listing-history-section";

const ROLE_LABEL: Record<string, string> = {
  listing_broker: "Listing Broker",
  buyer_broker: "Buyer Broker",
  owner: "Owner",
  tenant: "Tenant",
  consultant: "Consultant",
  lender: "Lender",
};

const ROLE_VARIANT: Record<string, "outline"> = {
  listing_broker: "outline",
  buyer_broker: "outline",
  owner: "outline",
  tenant: "outline",
  consultant: "outline",
  lender: "outline",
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

function fmt(v: number | null | undefined, suffix = ""): string {
  if (v == null) return "—";
  return `${v.toLocaleString()}${suffix}`;
}

function fmtPrice(p: number | null): string {
  if (!p) return "—";
  if (p >= 1_000_000) return `$${(p / 1_000_000).toFixed(2)}M`;
  if (p >= 1_000) return `$${Math.round(p / 1_000).toLocaleString()}K`;
  return `$${p.toLocaleString()}`;
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="mt-0.5 text-sm font-medium">{value}</div>
    </div>
  );
}

export const dynamic = "force-dynamic";

export default async function PropertyDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const property = await prisma.property.findUnique({
    where: { id: params.id },
  });

  if (!property) notFound();

  const [relationships, activities, listings] = await Promise.all([
    prisma.relationship.findMany({
      where: { propertyId: property.id },
      include: { contact: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.activityLog.findMany({
      where: { relatedPropertyId: property.id },
      include: { contact: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.listingHistory.findMany({
      where: { propertyId: property.id },
      orderBy: { listingNumber: "asc" },
    }),
  ]);

  const tags = JSON.parse(property.tags) as string[];

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      {/* Back nav */}
      <div className="mb-6">
        <Link
          href="/properties"
          className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
        >
          <ArrowLeft />
          Properties
        </Link>
      </div>

      {/* Header */}
      <Card className="mb-4">
        <CardContent className="py-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              {property.name && (
                <p className="mb-0.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {property.name}
                </p>
              )}
              <h1 className="text-xl font-bold leading-tight">
                {property.address}
              </h1>
              {(property.city || property.state || property.zip) && (
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {[property.city, property.state, property.zip]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Badge
                variant="outline"
                className={cn(STATUS_CLASS[property.dealStatus])}
              >
                {STATUS_LABEL[property.dealStatus] ?? property.dealStatus}
              </Badge>
              <Badge
                variant="outline"
                className={cn(OWNER_INTENT_CLASS[property.ownerIntent ?? "Unknown"])}
              >
                {OWNER_INTENT_LABEL[property.ownerIntent ?? "Unknown"] ?? property.ownerIntent}
              </Badge>
              <EditPropertyDialog property={property} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Basic Info */}
      <Card className="mb-4">
        <CardContent className="py-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Basic Info
          </p>
          <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
            <Row label="Price" value={fmtPrice(property.price)} />
            <Row label="Units" value={fmt(property.units)} />
            <Row label="Sq Ft" value={fmt(property.sqFt, " sq ft")} />
            <Row label="Year Built" value={fmt(property.yearBuilt)} />
            <Row label="Lot Size" value={fmt(property.lotSize, " ac")} />
            <Row label="Asset Type" value={property.assetType ?? "—"} />
            <Row
              label="Deal Status"
              value={STATUS_LABEL[property.dealStatus] ?? property.dealStatus}
            />
            <Row
              label="Lead Source"
              value={
                property.leadSource
                  ? property.leadSource.replace(/_/g, " ")
                  : "—"
              }
            />
            <Row label="Assigned to" value={property.assignedTo ?? "—"} />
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

      {/* Related contacts */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Related Contacts ({relationships.length})
          </h2>
          <LinkContactDialog propertyId={property.id} />
        </div>

        {relationships.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No contacts linked to this property.
          </p>
        ) : (
          <div className="space-y-2">
            {relationships.map((r) => (
              <Link
                key={r.id}
                href={`/contacts/${r.contactId}`}
                className="block"
              >
                <Card className="cursor-pointer transition-colors hover:bg-accent">
                  <CardContent className="flex items-center justify-between px-4 py-3">
                    <div>
                      <span className="font-medium">{r.contact?.name ?? r.contactId}</span>
                      {r.contact?.company && (
                        <span className="ml-2 text-xs text-muted-foreground">
                          {r.contact.company}
                        </span>
                      )}
                    </div>
                    <Badge
                      variant={ROLE_VARIANT[r.role] ?? "outline"}
                      className="text-xs"
                    >
                      {ROLE_LABEL[r.role] ?? r.role}
                    </Badge>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      <Separator className="my-6" />

      {/* Log Activity */}
      <section className="mb-8">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Log Activity
        </h2>
        <AddPropertyActivityForm propertyId={property.id} />
      </section>

      <Separator className="my-6" />

      {/* Communication Notes */}
      <section>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Communication Notes ({activities.length})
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
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge
                        variant={TYPE_VARIANT[a.type] ?? "outline"}
                        className="text-xs capitalize"
                      >
                        {a.type}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {a.author}
                      </span>
                      {a.contact && (
                        <span className="text-xs text-muted-foreground">
                          · with{" "}
                          <Link
                            href={`/contacts/${a.relatedContactId}`}
                            className="font-medium text-foreground hover:underline"
                          >
                            {a.contact.name}
                          </Link>
                        </span>
                      )}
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

      <Separator className="my-6" />

      {/* Listing History */}
      <ListingHistorySection
        propertyId={property.id}
        listings={listings.map((l) => ({
          id: l.id,
          listingNumber: l.listingNumber,
          sourceType: l.sourceType,
          startDate: l.startDate.toISOString(),
          endDate: l.endDate?.toISOString() ?? null,
          outcome: l.outcome,
          listPrice: l.listPrice,
          salePrice: l.salePrice,
          notes: l.notes,
        }))}
      />
    </div>
  );
}
