import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ContactFilter } from "./contact-filter";

// Next.js 14: searchParams is synchronous
type SearchParams = { q?: string | string[]; tags?: string | string[] };

function str(v: string | string[] | undefined): string {
  return Array.isArray(v) ? (v[0] ?? "") : (v ?? "");
}

export default async function ContactsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const q = str(searchParams.q).trim();
  const selectedTags = str(searchParams.tags)
    .split(",")
    .filter(Boolean);

  const now = new Date();

  // Text search in DB; tag filter in JS (SQLite has no native JSON array query)
  const raw = await prisma.contact.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q } },
            { company: { contains: q } },
            { emails: { contains: q } },
          ],
        }
      : undefined,
  });

  type CM = { label: string; value: string };
  const contacts = raw
    .map((c) => ({
      ...c,
      tagList: JSON.parse(c.tags) as string[],
      firstEmail: (JSON.parse(c.emails) as CM[])[0]?.value ?? null,
      firstPhone: (JSON.parse(c.phones) as CM[])[0]?.value ?? null,
    }))
    .filter(
      (c) =>
        selectedTags.length === 0 ||
        selectedTags.some((t) => c.tagList.includes(t))
    )
    // Overdue/soonest first; nulls last; then alpha
    .sort((a, b) => {
      const aMs = a.nextActionDate?.getTime() ?? Infinity;
      const bMs = b.nextActionDate?.getTime() ?? Infinity;
      return aMs !== bMs ? aMs - bMs : a.name.localeCompare(b.name);
    });

  // All unique tags across ALL contacts (for the filter dropdown)
  const allTags = Array.from(
    new Set(raw.flatMap((c) => JSON.parse(c.tags) as string[]))
  ).sort();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Contacts</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {contacts.length}
          {contacts.length !== raw.length ? ` of ${raw.length}` : ""}{" "}
          contact{contacts.length !== 1 ? "s" : ""}
        </p>
      </div>

      {/* Search + tag filter */}
      <ContactFilter allTags={allTags} />

      {/* Contact list */}
      <div className="mt-6 space-y-2">
        {contacts.length === 0 && (
          <p className="py-16 text-center text-sm text-muted-foreground">
            No contacts found.
          </p>
        )}

        {contacts.map((c) => {
          const overdue = !!c.nextActionDate && c.nextActionDate < now;
          const initials = c.name
            .split(" ")
            .map((n) => n[0])
            .slice(0, 2)
            .join("")
            .toUpperCase();

          return (
            <Link key={c.id} href={`/contacts/${c.id}`} className="block">
            <Card className="hover:bg-accent transition-colors cursor-pointer">
              <CardContent className="flex items-start gap-3 px-4 py-3">
                {/* Avatar: initials circle */}
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold">
                  {initials}
                </div>

                {/* Name · company · tags */}
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2 leading-none">
                    <span className="font-medium">{c.name}</span>
                    {c.assignedTo && (
                      <span className="text-xs text-muted-foreground">
                        → {c.assignedTo}
                      </span>
                    )}
                  </div>

                  {(c.company || c.title) && (
                    <p className="truncate text-sm text-muted-foreground">
                      {[c.company, c.title].filter(Boolean).join(" · ")}
                    </p>
                  )}
                  {(c.firstEmail || c.firstPhone) && (
                    <p className="truncate text-xs text-muted-foreground">
                      {[c.firstEmail, c.firstPhone].filter(Boolean).join(" · ")}
                    </p>
                  )}

                  {c.tagList.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {c.tagList.slice(0, 3).map((tag) => (
                        <Badge
                          key={tag}
                          variant="secondary"
                          className="text-xs"
                        >
                          {tag}
                        </Badge>
                      ))}
                      {c.tagList.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{c.tagList.length - 3}
                        </Badge>
                      )}
                    </div>
                  )}
                </div>

                {/* Next action date */}
                <div className="shrink-0">
                  {c.nextActionDate && (
                    <Badge
                      variant={overdue ? "destructive" : "outline"}
                      className="text-xs"
                    >
                      {overdue && "Overdue · "}
                      {c.nextActionDate.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
