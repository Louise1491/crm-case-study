"use client";

import { useState, useTransition } from "react";
import { updateContact } from "./actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Pencil, Plus, X } from "lucide-react";
import type { Contact } from "@/generated/prisma/client";

type ContactMethod = { label: string; value: string };

const EMAIL_LABELS = ["Work", "Personal", "Other"] as const;
const PHONE_LABELS = ["Mobile", "Work", "Other"] as const;

function fmtDate(d: Date | null): string {
  if (!d) return "";
  return new Date(d).toISOString().split("T")[0];
}

function MethodList({
  entries,
  onChange,
  labels,
  inputType,
  placeholder,
}: {
  entries: ContactMethod[];
  onChange: (next: ContactMethod[]) => void;
  labels: readonly string[];
  inputType: string;
  placeholder: string;
}) {
  function update(i: number, field: keyof ContactMethod, val: string) {
    const next = entries.map((e, idx) =>
      idx === i ? { ...e, [field]: val } : e
    );
    onChange(next);
  }

  function remove(i: number) {
    onChange(entries.filter((_, idx) => idx !== i));
  }

  function add() {
    onChange([...entries, { label: labels[0], value: "" }]);
  }

  return (
    <div className="space-y-2">
      {entries.map((entry, i) => (
        <div key={i} className="flex items-center gap-2">
          <select
            value={entry.label}
            onChange={(e) => update(i, "label", e.target.value)}
            className="h-9 rounded-md border border-input bg-background px-2 text-sm"
          >
            {labels.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
          <Input
            type={inputType}
            value={entry.value}
            onChange={(e) => update(i, "value", e.target.value)}
            placeholder={placeholder}
            className="flex-1"
          />
          <button
            type="button"
            onClick={() => remove(i)}
            className="shrink-0 text-muted-foreground hover:text-destructive"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={add}
        className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
      >
        <Plus className="h-3 w-3" />
        Add
      </button>
    </div>
  );
}

export function EditContactDialog({ contact }: { contact: Contact }) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [emails, setEmails] = useState<ContactMethod[]>(() =>
    JSON.parse(contact.emails)
  );
  const [phones, setPhones] = useState<ContactMethod[]>(() =>
    JSON.parse(contact.phones)
  );

  const tags = JSON.parse(contact.tags) as string[];

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.set("emails", JSON.stringify(emails.filter((e) => e.value.trim())));
    formData.set("phones", JSON.stringify(phones.filter((p) => p.value.trim())));
    startTransition(async () => {
      await updateContact(formData);
      setOpen(false);
    });
  }

  function handleOpenChange(next: boolean) {
    if (next) {
      setEmails(JSON.parse(contact.emails));
      setPhones(JSON.parse(contact.phones));
    }
    setOpen(next);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
      >
        <Pencil />
        Edit
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Edit Contact</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="hidden" name="id" value={contact.id} />

          <div className="space-y-1.5">
            <Label htmlFor="edit-name">Name</Label>
            <Input
              id="edit-name"
              name="name"
              defaultValue={contact.name}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="edit-company">Company</Label>
              <Input
                id="edit-company"
                name="company"
                defaultValue={contact.company ?? ""}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-title">Title</Label>
              <Input
                id="edit-title"
                name="title"
                defaultValue={contact.title ?? ""}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Email</Label>
            <MethodList
              entries={emails}
              onChange={setEmails}
              labels={EMAIL_LABELS}
              inputType="email"
              placeholder="email@example.com"
            />
          </div>

          <div className="space-y-1.5">
            <Label>Phone</Label>
            <MethodList
              entries={phones}
              onChange={setPhones}
              labels={PHONE_LABELS}
              inputType="tel"
              placeholder="213-555-0000"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-assigned">Assigned to</Label>
            <Input
              id="edit-assigned"
              name="assignedTo"
              defaultValue={contact.assignedTo ?? ""}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-tags">Tags (comma-separated)</Label>
            <Input
              id="edit-tags"
              name="tags"
              defaultValue={tags.join(", ")}
              placeholder="Broker, Multifamily, LA"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="edit-next-action">Follow-up date</Label>
              <Input
                id="edit-next-action"
                name="nextActionDate"
                type="date"
                defaultValue={fmtDate(contact.nextActionDate)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-last-contact">Last contact date</Label>
              <Input
                id="edit-last-contact"
                name="lastContactDate"
                type="date"
                defaultValue={fmtDate(contact.lastContactDate)}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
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
  );
}
