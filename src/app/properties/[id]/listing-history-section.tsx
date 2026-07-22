"use client";

import { useState, useTransition } from "react";
import { ChevronDown, ChevronRight, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { addListing } from "./actions";

export interface ListingEntry {
  id: string;
  listingNumber: number;
  sourceType: string;
  startDate: string; // ISO
  endDate: string | null;
  outcome: string;
  listPrice: number | null;
  salePrice: number | null;
  notes: string | null;
}

const OUTCOME_CLASS: Record<string, string> = {
  Active: "border-green-200 bg-green-100 text-green-700",
  Sold: "border-blue-200 bg-blue-100 text-blue-700",
  Withdrawn: "border-yellow-200 bg-yellow-100 text-yellow-700",
  Passed: "border-gray-200 bg-gray-100 text-gray-500",
};

const SOURCE_LABEL: Record<string, string> = {
  Listing: "Listing",
  Off_Market_Lead: "Off Market Lead",
};

function fmtPrice(p: number | null): string {
  if (!p) return "—";
  if (p >= 1_000_000) return `$${(p / 1_000_000).toFixed(2).replace(/\.?0+$/, "")}M`;
  if (p >= 1_000) return `$${Math.round(p / 1_000)}K`;
  return `$${p.toLocaleString()}`;
}

function fmtDate(iso: string | null): string {
  if (!iso) return "Present";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function year(iso: string): number {
  return new Date(iso).getFullYear();
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="mt-0.5 text-sm font-medium">{value}</div>
    </div>
  );
}

function ListingCard({ entry, defaultOpen }: { entry: ListingEntry; defaultOpen: boolean }) {
  const [open, setOpen] = useState(defaultOpen);

  const summaryPrice =
    entry.outcome === "Sold" ? entry.salePrice ?? entry.listPrice : entry.listPrice;

  return (
    <Card>
      <CardContent className="px-4 py-3">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="flex w-full items-center justify-between gap-3 text-left"
        >
          <div className="flex items-center gap-2">
            {open ? (
              <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            )}
            <span className="text-sm font-semibold">#{entry.listingNumber}</span>
            <span className="text-sm text-muted-foreground">
              {year(entry.startDate)}
              {entry.endDate && year(entry.endDate) !== year(entry.startDate)
                ? `–${year(entry.endDate)}`
                : ""}
            </span>
            <span className="text-sm font-medium">{fmtPrice(summaryPrice)}</span>
          </div>
          <Badge
            variant="outline"
            className={cn("shrink-0 text-xs", OUTCOME_CLASS[entry.outcome])}
          >
            {entry.outcome}
          </Badge>
        </button>

        {open && (
          <div className="mt-3 border-t pt-3">
            <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
              <Row label="Source" value={SOURCE_LABEL[entry.sourceType] ?? entry.sourceType} />
              <Row label="Start" value={fmtDate(entry.startDate)} />
              <Row label="End" value={fmtDate(entry.endDate)} />
              <Row label="List Price" value={fmtPrice(entry.listPrice)} />
              <Row label="Sale Price" value={fmtPrice(entry.salePrice)} />
              <Row label="Outcome" value={entry.outcome} />
            </div>
            {entry.notes && (
              <p className="mt-3 text-sm text-muted-foreground">{entry.notes}</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

const OUTCOME_OPTIONS = ["Active", "Sold", "Withdrawn", "Passed"];
const SOURCE_OPTIONS = [
  { value: "Listing", label: "Listing" },
  { value: "Off_Market_Lead", label: "Off Market Lead" },
];

function AddListingDialog({ propertyId }: { propertyId: string }) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.set("propertyId", propertyId);
    startTransition(async () => {
      await addListing(fd);
      setOpen(false);
    });
  }

  const selectClass =
    "h-9 w-full rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Plus className="mr-1.5 h-3.5 w-3.5" />
        Add Listing
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Listing</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="lh-source">Source</Label>
                <select id="lh-source" name="sourceType" className={selectClass}>
                  {SOURCE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lh-outcome">Outcome</Label>
                <select id="lh-outcome" name="outcome" className={selectClass}>
                  {OUTCOME_OPTIONS.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lh-start">Start Date</Label>
                <Input id="lh-start" name="startDate" type="date" required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lh-end">
                  End Date{" "}
                  <span className="text-xs font-normal text-muted-foreground">
                    optional
                  </span>
                </Label>
                <Input id="lh-end" name="endDate" type="date" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lh-list">List Price</Label>
                <Input
                  id="lh-list"
                  name="listPrice"
                  type="number"
                  min="0"
                  step="1000"
                  placeholder="e.g. 2900000"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lh-sale">Sale Price</Label>
                <Input
                  id="lh-sale"
                  name="salePrice"
                  type="number"
                  min="0"
                  step="1000"
                  placeholder="e.g. 3100000"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="lh-notes">
                Notes{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  optional
                </span>
              </Label>
              <Input id="lh-notes" name="notes" placeholder="e.g. Pulled after 6 months" />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Saving…" : "Add listing"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function ListingHistorySection({
  propertyId,
  listings,
}: {
  propertyId: string;
  listings: ListingEntry[];
}) {
  // Newest first; the Active listing (if any) expanded by default
  const sorted = [...listings].sort((a, b) => b.listingNumber - a.listingNumber);

  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Listing History ({listings.length})
        </h2>
        <AddListingDialog propertyId={propertyId} />
      </div>

      {sorted.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No listing history recorded.
        </p>
      ) : (
        <div className="space-y-2">
          {sorted.map((entry) => (
            <ListingCard
              key={entry.id}
              entry={entry}
              defaultOpen={entry.outcome === "Active"}
            />
          ))}
        </div>
      )}
    </section>
  );
}
