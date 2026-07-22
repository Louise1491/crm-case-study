"use client";

import { useState, useTransition } from "react";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { updateProperty } from "./actions";

const OWNER_INTENT_OPTIONS = [
  { value: "Unknown", label: "Unknown" },
  { value: "Not_Selling", label: "Not Selling" },
  { value: "Open_To_Talk", label: "Open to Talk" },
  { value: "Actively_Selling", label: "Actively Selling" },
];

const DEAL_STATUS_OPTIONS = [
  { value: "MLS_Leads", label: "MLS Leads" },
  { value: "Deal_Sourcing", label: "Deal Sourcing" },
  { value: "Active_Leads", label: "Active Leads" },
  { value: "Underwriting", label: "Underwriting" },
  { value: "Offering", label: "Offering" },
  { value: "Under_Contract", label: "Under Contract" },
  { value: "Tracking", label: "Tracking" },
  { value: "Archived", label: "Archived" },
];

const LEAD_SOURCE_OPTIONS = [
  { value: "", label: "— none —" },
  { value: "Listing", label: "Listing" },
  { value: "Off_Market_Lead", label: "Off Market Lead" },
];

interface PropertyFields {
  id: string;
  name: string | null;
  price: number | null;
  units: number | null;
  sqFt: number | null;
  yearBuilt: number | null;
  lotSize: number | null;
  assetType: string | null;
  dealStatus: string;
  ownerIntent: string;
  leadSource: string | null;
  assignedTo: string | null;
}

interface Props {
  property: PropertyFields;
}

function str(v: number | null | undefined): string {
  return v == null ? "" : String(v);
}

export function EditPropertyDialog({ property }: Props) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  // form state
  const [name, setName] = useState(property.name ?? "");
  const [price, setPrice] = useState(str(property.price));
  const [units, setUnits] = useState(str(property.units));
  const [sqFt, setSqFt] = useState(str(property.sqFt));
  const [yearBuilt, setYearBuilt] = useState(str(property.yearBuilt));
  const [lotSize, setLotSize] = useState(str(property.lotSize));
  const [assetType, setAssetType] = useState(property.assetType ?? "");
  const [dealStatus, setDealStatus] = useState(property.dealStatus);
  const [ownerIntent, setOwnerIntent] = useState(property.ownerIntent ?? "Unknown");
  const [leadSource, setLeadSource] = useState(property.leadSource ?? "");
  const [assignedTo, setAssignedTo] = useState(property.assignedTo ?? "");

  function handleOpenChange(next: boolean) {
    if (next) {
      setName(property.name ?? "");
      setPrice(str(property.price));
      setUnits(str(property.units));
      setSqFt(str(property.sqFt));
      setYearBuilt(str(property.yearBuilt));
      setLotSize(str(property.lotSize));
      setAssetType(property.assetType ?? "");
      setDealStatus(property.dealStatus);
      setOwnerIntent(property.ownerIntent ?? "Unknown");
      setLeadSource(property.leadSource ?? "");
      setAssignedTo(property.assignedTo ?? "");
    }
    setOpen(next);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData();
    fd.set("id", property.id);
    fd.set("name", name);
    fd.set("price", price);
    fd.set("units", units);
    fd.set("sqFt", sqFt);
    fd.set("yearBuilt", yearBuilt);
    fd.set("lotSize", lotSize);
    fd.set("assetType", assetType);
    fd.set("dealStatus", dealStatus);
    fd.set("ownerIntent", ownerIntent);
    fd.set("leadSource", leadSource);
    fd.set("assignedTo", assignedTo);
    startTransition(async () => {
      await updateProperty(fd);
      setOpen(false);
    });
  }

  const selectClass =
    "h-9 w-full rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Pencil className="mr-1.5 h-3.5 w-3.5" />
        Edit
      </Button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Property</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            {/* Name */}
            <div className="space-y-1.5">
              <Label htmlFor="prop-name">
                Name{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  optional
                </span>
              </Label>
              <Input
                id="prop-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sunset Apartments"
              />
            </div>

            {/* Numeric fields — 2 column grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="prop-price">Price</Label>
                <Input
                  id="prop-price"
                  type="number"
                  min="0"
                  step="1000"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g. 2850000"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prop-units">Units</Label>
                <Input
                  id="prop-units"
                  type="number"
                  min="0"
                  step="1"
                  value={units}
                  onChange={(e) => setUnits(e.target.value)}
                  placeholder="e.g. 12"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prop-sqft">Sq Ft</Label>
                <Input
                  id="prop-sqft"
                  type="number"
                  min="0"
                  step="100"
                  value={sqFt}
                  onChange={(e) => setSqFt(e.target.value)}
                  placeholder="e.g. 8400"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prop-year">Year Built</Label>
                <Input
                  id="prop-year"
                  type="number"
                  min="1800"
                  max="2100"
                  step="1"
                  value={yearBuilt}
                  onChange={(e) => setYearBuilt(e.target.value)}
                  placeholder="e.g. 1962"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prop-lot">Lot Size (ac)</Label>
                <Input
                  id="prop-lot"
                  type="number"
                  min="0"
                  step="0.01"
                  value={lotSize}
                  onChange={(e) => setLotSize(e.target.value)}
                  placeholder="e.g. 6750"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prop-asset">Asset Type</Label>
                <Input
                  id="prop-asset"
                  value={assetType}
                  onChange={(e) => setAssetType(e.target.value)}
                  placeholder="e.g. Garden Apartment"
                />
              </div>
            </div>

            {/* Select fields */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="prop-status">Deal Status</Label>
                <select
                  id="prop-status"
                  value={dealStatus}
                  onChange={(e) => setDealStatus(e.target.value)}
                  className={selectClass}
                >
                  {DEAL_STATUS_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prop-lead">Lead Source</Label>
                <select
                  id="prop-lead"
                  value={leadSource}
                  onChange={(e) => setLeadSource(e.target.value)}
                  className={selectClass}
                >
                  {LEAD_SOURCE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prop-intent">Owner Intent</Label>
                <select
                  id="prop-intent"
                  value={ownerIntent}
                  onChange={(e) => setOwnerIntent(e.target.value)}
                  className={selectClass}
                >
                  {OWNER_INTENT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Assigned to */}
            <div className="space-y-1.5">
              <Label htmlFor="prop-assigned">Assigned To</Label>
              <Input
                id="prop-assigned"
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                placeholder="e.g. Alex"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Saving…" : "Save changes"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
