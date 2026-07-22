import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { QueueFilter } from "./queue-filter";

type SearchParams = { tags?: string | string[] };

function str(v: string | string[] | undefined): string {
  return Array.isArray(v) ? (v[0] ?? "") : (v ?? "");
}

function daysAgo(date: Date): number {
  return Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
}

export default async function CallQueuePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const selectedTags = str(searchParams.tags).split(",").filter(Boolean);

  const raw = await prisma.contact.findMany({
    include: {
      activities: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  const allTags = Array.from(
    new Set(raw.flatMap((c) => JSON.parse(c.tags) as string[]))
  ).sort();

  const contacts = raw
    .map((c) => ({ ...c, tagList: JSON.parse(c.tags) as string[] }))
    .filter(
      (c) =>
        selectedTags.length === 0 ||
        selectedTags.some((t) => c.tagList.includes(t))
    );

  // Today boundaries (midnight UTC — consistent with date inputs)
  const todayStr = new Date().toISOString().split("T")[0];
  const startOfToday = new Date(todayStr);
  const startOfTomorrow = new Date(todayStr);
  startOfTomorrow.setDate(startOfTomorrow.getDate() + 1);

  const overdue = contacts
    .filter((c) => c.nextActionDate && c.nextActionDate < startOfToday)
    .sort((a, b) => a.nextActionDate!.getTime() - b.nextActionDate!.getTime());

  const dueToday = contacts
    .filter(
      (c) =>
        c.nextActionDate &&
        c.nextActionDate >= startOfToday &&
        c.nextActionDate < startOfTomorrow
    )
    .sort((a, b) => a.name.localeCompare(b.name));

  // No next_action_date — sorted by longest-since-contacted first, never-contacted at top
  const noDate = contacts
    .filter((c) => !c.nextActionDate)
    .sort((a, b) => {
      if (!a.lastContactDate && !b.lastContactDate)
        return a.name.localeCompare(b.name);
      if (!a.lastContactDate) return -1;
      if (!b.lastContactDate) return 1;
      return a.lastContactDate.getTime() - b.lastContactDate.getTime();
    });

  const actionableCount = overdue.length + dueToday.length;
  const hasAny = actionableCount > 0 || noDate.length > 0;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Call Queue</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {actionableCount} to call today
          {selectedTags.length > 0 ? " · filtered" : ""}
        </p>
      </div>

      <div className="mb-6">
        <QueueFilter allTags={allTags} />
      </div>

      {/* Overdue */}
      {overdue.length > 0 && (
        <section className="mb-8">
          <div className="mb-3 flex items-center gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Overdue
            </h2>
            <Badge variant="destructive">{overdue.length}</Badge>
          </div>
          <div className="space-y-2">
            {overdue.map((c) => (
              <QueueCard
                key={c.id}
                contact={c}
                badge={`${daysAgo(c.nextActionDate!)}d overdue`}
                badgeVariant="destructive"
              />
            ))}
          </div>
        </section>
      )}

      {/* Due today */}
      {dueToday.length > 0 && (
        <section className="mb-8">
          <div className="mb-3 flex items-center gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Due Today
            </h2>
            <Badge variant="outline">{dueToday.length}</Badge>
          </div>
          <div className="space-y-2">
            {dueToday.map((c) => (
              <QueueCard
                key={c.id}
                contact={c}
                badge="Today"
                badgeVariant="secondary"
              />
            ))}
          </div>
        </section>
      )}

      {/* No date — separated visually */}
      {noDate.length > 0 && actionableCount > 0 && (
        <Separator className="mb-8" />
      )}

      {noDate.length > 0 && (
        <section>
          <div className="mb-3 flex items-center gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              No Date Set
            </h2>
            <Badge variant="outline">{noDate.length}</Badge>
          </div>
          <div className="space-y-2">
            {noDate.map((c) => (
              <QueueCard
                key={c.id}
                contact={c}
                badge={
                  c.lastContactDate
                    ? `${daysAgo(c.lastContactDate)}d ago`
                    : "Never contacted"
                }
                badgeVariant="outline"
              />
            ))}
          </div>
        </section>
      )}

      {!hasAny && (
        <p className="py-16 text-center text-sm text-muted-foreground">
          {selectedTags.length > 0
            ? "No contacts match this filter."
            : "Queue is clear — all contacts have future dates set."}
        </p>
      )}
    </div>
  );
}

type ContactWithActivity = {
  id: string;
  name: string;
  company: string | null;
  tagList: string[];
  activities: Array<{ content: string }>;
  nextActionDate: Date | null;
  lastContactDate: Date | null;
};

function QueueCard({
  contact,
  badge,
  badgeVariant,
}: {
  contact: ContactWithActivity;
  badge: string;
  badgeVariant: "default" | "secondary" | "outline" | "destructive";
}) {
  const lastActivity = contact.activities[0];

  return (
    <Link href={`/contacts/${contact.id}`} className="block">
      <Card className="cursor-pointer transition-colors hover:bg-accent">
        <CardContent className="px-4 py-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-baseline gap-2">
                <span className="font-medium leading-none">{contact.name}</span>
                {contact.company && (
                  <span className="truncate text-xs text-muted-foreground">
                    {contact.company}
                  </span>
                )}
              </div>

              {contact.tagList.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {contact.tagList.slice(0, 3).map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {contact.tagList.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{contact.tagList.length - 3}
                    </Badge>
                  )}
                </div>
              )}

              {lastActivity && (
                <p className="line-clamp-1 text-xs text-muted-foreground">
                  {lastActivity.content}
                </p>
              )}
            </div>

            <Badge
              variant={badgeVariant}
              className="shrink-0 whitespace-nowrap text-xs"
            >
              {badge}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
