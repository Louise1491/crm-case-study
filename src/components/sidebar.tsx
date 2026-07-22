"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Users, PhoneCall, Building2 } from "lucide-react";

const NAV = [
  { href: "/contacts", label: "Contacts", icon: Users },
  { href: "/call-queue", label: "Call Queue", icon: PhoneCall },
  { href: "/properties", label: "Properties", icon: Building2 },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="flex w-52 shrink-0 flex-col border-r bg-card px-3 py-5">
      <div className="mb-6 px-2">
        <p className="text-sm font-semibold leading-tight">
          CRE CRM
        </p>
        <p className="text-xs text-muted-foreground">CRM</p>
      </div>
      <nav className="space-y-0.5">
        {NAV.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "w-full justify-start",
              pathname.startsWith(href) &&
                "bg-accent text-accent-foreground"
            )}
          >
            <Icon />
            {label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
