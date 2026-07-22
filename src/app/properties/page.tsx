import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { PropertyFilter } from "./property-filter";
import { STATUS_LABEL, STATUS_CLASS } from "@/lib/property-status";

type SearchParams = { q?: string | string[]; status?: string | string[]; intent?: string | string[] };

function str(v: string | string[] | undefined): string {
  return Array.isArray(v) ? (v[0] ?? "") : (v ?? "");
}

// Sort active pipeline stages first, then branch states
const STATUS_ORDER: Record<string, number> = {
  Under_Contract: 0,
  Offering: 1,
  Underwriting: 2,
  Active_Leads: 3,
  Deal_Sourcing: 4,
  MLS_Leads: 5,
  Tracking: 6,
  Archived: 7,
};

function formatPrice(p: number | null): string {
  if (!p) return "—";
  if (p >= 1_000_000) return `$${(p / 1_000_000).toFixed(1)}M`;
  if (p >= 1_000) return `$${Math.round(p / 1_000)}K`;
  return `$${p.toLocaleString()}`;
}

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const q = str(searchParams.q).trim();
  const selectedStatuses = str(searchParams.status).split(",").filter(Boolean);
  const selectedIntents = str(searchParams.intent).split(",").filter(Boolean);

  const properties = await prisma.property.findMany({
    where: {
      AND: [
        q
          ? {
              OR: [
                { address: { contains: q } },
                { city: { contains: q } },
              ],
            }
          : {},
        selectedStatuses.length > 0
          ? { dealStatus: { in: selectedStatuses } }
          : {},
        selectedIntents.length > 0
          ? { ownerIntent: { in: selectedIntents } }
          : {},
      ],
    },
  });

  const sorted = [...properties].sort((a, b) => {
    const orderDiff =
      (STATUS_ORDER[a.dealStatus] ?? 9) - (STATUS_ORDER[b.dealStatus] ?? 9);
    if (orderDiff !== 0) return orderDiff;
    return b.updatedAt.getTime() - a.updatedAt.getTime();
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Properties</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {sorted.length} propert{sorted.length !== 1 ? "ies" : "y"}
        </p>
      </div>

      <PropertyFilter />

      <div className="mt-6 space-y-2">
        {sorted.length === 0 && (
          <p className="py-16 text-center text-sm text-muted-foreground">
            No properties found.
          </p>
        )}

        {sorted.map((p) => (
          <Link key={p.id} href={`/properties/${p.id}`} className="block">
            <Card className="cursor-pointer transition-colors hover:bg-accent">
              <CardContent className="flex items-start justify-between gap-3 px-4 py-3">
                <div className="min-w-0 flex-1 space-y-1">
                  {p.name && (
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {p.name}
                    </p>
                  )}
                  <div className="flex items-baseline gap-2">
                    <span className="font-medium leading-none">
                      {p.address}
                    </span>
                    {(p.city || p.state) && (
                      <span className="text-xs text-muted-foreground">
                        {[p.city, p.state].filter(Boolean).join(", ")}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    {p.propertyType && <span>{p.propertyType}</span>}
                    {p.units != null && <span>{p.units} units</span>}
                    {p.price && (
                      <span className="font-medium text-foreground">
                        {formatPrice(p.price)}
                      </span>
                    )}
                    {p.assignedTo && <span>→ {p.assignedTo}</span>}
                  </div>
                </div>

                <Badge
                  variant="outline"
                  className={cn("shrink-0 text-xs", STATUS_CLASS[p.dealStatus])}
                >
                  {STATUS_LABEL[p.dealStatus] ?? p.dealStatus}
                </Badge>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
