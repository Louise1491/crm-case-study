"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";

export const OWNER_INTENTS = [
  { value: "Unknown", label: "Unknown" },
  { value: "Not_Selling", label: "Not Selling" },
  { value: "Open_To_Talk", label: "Open to Talk" },
  { value: "Actively_Selling", label: "Actively Selling" },
] as const;

export const DEAL_STATUSES = [
  { value: "MLS_Leads", label: "MLS Leads" },
  { value: "Deal_Sourcing", label: "Deal Sourcing" },
  { value: "Active_Leads", label: "Active Leads" },
  { value: "Underwriting", label: "Underwriting" },
  { value: "Offering", label: "Offering" },
  { value: "Under_Contract", label: "Under Contract" },
  { value: "Tracking", label: "Tracking" },
  { value: "Archived", label: "Archived" },
] as const;

export function PropertyFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  const urlQ = searchParams.get("q") ?? "";
  const selectedStatuses =
    searchParams.get("status")?.split(",").filter(Boolean) ?? [];
  const selectedIntents =
    searchParams.get("intent")?.split(",").filter(Boolean) ?? [];

  const [inputValue, setInputValue] = useState(urlQ);

  useEffect(() => {
    setInputValue(urlQ);
  }, [urlQ]);

  const applyParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (!v) params.delete(k);
        else params.set(k, v);
      }
      const qs = params.toString();
      router.replace(pathname + (qs ? `?${qs}` : ""));
    },
    [router, pathname, searchParams]
  );

  const handleSearch = (val: string) => {
    setInputValue(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(
      () => applyParams({ q: val || null }),
      300
    );
  };

  const toggleStatus = (value: string) => {
    const next = selectedStatuses.includes(value)
      ? selectedStatuses.filter((s) => s !== value)
      : [...selectedStatuses, value];
    applyParams({ status: next.join(",") || null });
  };

  const toggleIntent = (value: string) => {
    const next = selectedIntents.includes(value)
      ? selectedIntents.filter((s) => s !== value)
      : [...selectedIntents, value];
    applyParams({ intent: next.join(",") || null });
  };

  const hasFilters = !!urlQ || selectedStatuses.length > 0 || selectedIntents.length > 0;

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input
          value={inputValue}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search by address or city…"
          className="flex-1"
        />

        <Popover>
          <PopoverTrigger
            className={cn(
              buttonVariants({ variant: "outline" }),
              "shrink-0"
            )}
          >
            <SlidersHorizontal className="mr-2 h-4 w-4" />
            Status
            {selectedStatuses.length > 0 && (
              <Badge className="ml-2 rounded-full px-1.5 py-0 text-xs">
                {selectedStatuses.length}
              </Badge>
            )}
          </PopoverTrigger>
          <PopoverContent className="w-52 p-2" align="end">
            <ScrollArea className="h-64">
              <div className="space-y-0.5 pr-3">
                {DEAL_STATUSES.map(({ value, label }) => (
                  <label
                    key={value}
                    className="flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 hover:bg-accent"
                  >
                    <Checkbox
                      checked={selectedStatuses.includes(value)}
                      onCheckedChange={() => toggleStatus(value)}
                    />
                    <span className="text-sm">{label}</span>
                  </label>
                ))}
              </div>
            </ScrollArea>
          </PopoverContent>
        </Popover>

        <Popover>
          <PopoverTrigger
            className={cn(
              buttonVariants({ variant: "outline" }),
              "shrink-0"
            )}
          >
            <SlidersHorizontal className="mr-2 h-4 w-4" />
            Intent
            {selectedIntents.length > 0 && (
              <Badge className="ml-2 rounded-full px-1.5 py-0 text-xs">
                {selectedIntents.length}
              </Badge>
            )}
          </PopoverTrigger>
          <PopoverContent className="w-52 p-2" align="end">
            <div className="space-y-0.5">
              {OWNER_INTENTS.map(({ value, label }) => (
                <label
                  key={value}
                  className="flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 hover:bg-accent"
                >
                  <Checkbox
                    checked={selectedIntents.includes(value)}
                    onCheckedChange={() => toggleIntent(value)}
                  />
                  <span className="text-sm">{label}</span>
                </label>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        {hasFilters && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.replace(pathname)}
            title="Clear filters"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {selectedStatuses.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-muted-foreground">Status:</span>
          {selectedStatuses.map((s) => {
            const label =
              DEAL_STATUSES.find((d) => d.value === s)?.label ?? s;
            return (
              <Badge
                key={s}
                variant="secondary"
                className="cursor-pointer gap-1"
                onClick={() => toggleStatus(s)}
              >
                {label}
                <X className="h-3 w-3" />
              </Badge>
            );
          })}
        </div>
      )}
      {selectedIntents.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-muted-foreground">Intent:</span>
          {selectedIntents.map((s) => {
            const label =
              OWNER_INTENTS.find((d) => d.value === s)?.label ?? s;
            return (
              <Badge
                key={s}
                variant="secondary"
                className="cursor-pointer gap-1"
                onClick={() => toggleIntent(s)}
              >
                {label}
                <X className="h-3 w-3" />
              </Badge>
            );
          })}
        </div>
      )}
    </div>
  );
}
