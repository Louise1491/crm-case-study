"use client";

import { useState, useTransition } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Plus } from "lucide-react";
import { linkProperty, searchProperties } from "./actions";

const ROLES = [
  { value: "listing_broker", label: "Listing Broker" },
  { value: "buyer_broker", label: "Buyer Broker" },
  { value: "owner", label: "Owner" },
  { value: "tenant", label: "Tenant" },
  { value: "consultant", label: "Consultant" },
  { value: "lender", label: "Lender" },
];

type PropertyResult = {
  id: string;
  address: string;
  city: string | null;
  dealStatus: string;
};

export function LinkPropertyDialog({ contactId }: { contactId: string }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PropertyResult[]>([]);
  const [selected, setSelected] = useState<PropertyResult | null>(null);
  const [role, setRole] = useState("listing_broker");
  const [isPending, startTransition] = useTransition();

  function reset() {
    setQuery("");
    setResults([]);
    setSelected(null);
    setRole("listing_broker");
  }

  function handleQuery(q: string) {
    setQuery(q);
    setSelected(null);
    startTransition(async () => {
      const res = await searchProperties(q);
      setResults(res);
    });
  }

  function handleLink() {
    if (!selected) return;
    const pid = selected.id;
    const r = role;
    setOpen(false);
    reset();
    startTransition(async () => {
      await linkProperty(contactId, pid, r);
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger
        className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
      >
        <Plus />
        Link Property
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogTitle>Link Property</DialogTitle>
        <div className="space-y-4">
          <Input
            placeholder="Search by address or city…"
            value={query}
            onChange={(e) => handleQuery(e.target.value)}
            autoFocus
          />
          {!selected && results.length > 0 && (
            <div className="max-h-48 overflow-y-auto rounded-md border">
              {results.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="w-full px-3 py-2 text-left text-sm hover:bg-accent"
                  onClick={() => setSelected(p)}
                >
                  <span className="font-medium">{p.address}</span>
                  {p.city && (
                    <span className="ml-1.5 text-xs text-muted-foreground">
                      {p.city}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
          {selected && (
            <div className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
              <span className="font-medium">{selected.address}</span>
              <button
                type="button"
                onClick={() => {
                  setSelected(null);
                  setQuery("");
                }}
                className="ml-2 text-muted-foreground hover:text-foreground"
              >
                ✕
              </button>
            </div>
          )}
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">Role</p>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            >
              {ROLES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setOpen(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              disabled={!selected || isPending}
              onClick={handleLink}
            >
              {isPending ? "Saving…" : "Link"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
