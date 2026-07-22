"use client";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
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

export function QueueFilter({ allTags }: { allTags: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const selectedTags =
    searchParams.get("tags")?.split(",").filter(Boolean) ?? [];

  const applyTags = (next: string[]) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next.length > 0) params.set("tags", next.join(","));
    else params.delete("tags");
    router.replace(pathname + (params.toString() ? `?${params}` : ""));
  };

  const toggleTag = (tag: string) => {
    const next = selectedTags.includes(tag)
      ? selectedTags.filter((t) => t !== tag)
      : [...selectedTags, tag];
    applyTags(next);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Popover>
        <PopoverTrigger
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "shrink-0"
          )}
        >
          <SlidersHorizontal className="mr-2 h-4 w-4" />
          Filter by tag
          {selectedTags.length > 0 && (
            <Badge className="ml-2 rounded-full px-1.5 py-0 text-xs">
              {selectedTags.length}
            </Badge>
          )}
        </PopoverTrigger>
        <PopoverContent className="w-52 p-2" align="start">
          <ScrollArea className="h-64">
            <div className="space-y-0.5 pr-3">
              {allTags.map((tag) => (
                <label
                  key={tag}
                  className="flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 hover:bg-accent"
                >
                  <Checkbox
                    checked={selectedTags.includes(tag)}
                    onCheckedChange={() => toggleTag(tag)}
                  />
                  <span className="text-sm">{tag}</span>
                </label>
              ))}
            </div>
          </ScrollArea>
        </PopoverContent>
      </Popover>

      {selectedTags.map((tag) => (
        <Badge
          key={tag}
          variant="secondary"
          className="cursor-pointer gap-1"
          onClick={() => toggleTag(tag)}
        >
          {tag}
          <X className="h-3 w-3" />
        </Badge>
      ))}

      {selectedTags.length > 0 && (
        <Button variant="ghost" size="sm" onClick={() => applyTags([])}>
          Clear
        </Button>
      )}
    </div>
  );
}
