"use client";

import { useRef, useState, useTransition } from "react";
import { addPropertyActivity, searchContacts } from "./actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UserPlus, X } from "lucide-react";

const ACTIVITY_TYPES = [
  { value: "call", label: "Call" },
  { value: "email", label: "Email" },
  { value: "meeting", label: "Meeting" },
  { value: "note", label: "Note" },
  { value: "mailer", label: "Mailer" },
] as const;

type ContactResult = { id: string; name: string; company: string | null };

export function AddPropertyActivityForm({ propertyId }: { propertyId: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [type, setType] = useState("note");
  const [isPending, startTransition] = useTransition();

  // optional contact link
  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ContactResult[]>([]);
  const [selectedContact, setSelectedContact] = useState<ContactResult | null>(null);

  function handleQuery(q: string) {
    setQuery(q);
    setSelectedContact(null);
    startTransition(async () => {
      const res = await searchContacts(q);
      setResults(res);
    });
  }

  function clearContact() {
    setSelectedContact(null);
    setQuery("");
    setResults([]);
    setShowSearch(false);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.set("type", type);
    if (selectedContact) formData.set("contactId", selectedContact.id);
    startTransition(async () => {
      await addPropertyActivity(formData);
      formRef.current?.reset();
      setType("note");
      clearContact();
    });
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-3">
      <input type="hidden" name="propertyId" value={propertyId} />

      {/* Type + Author row */}
      <div className="flex gap-2">
        <Select value={type} onValueChange={(v) => v && setType(v)}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ACTIVITY_TYPES.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Input
          name="author"
          placeholder="Author"
          defaultValue="Alex"
          className="w-28"
        />

        {/* Contact link toggle */}
        {!selectedContact && !showSearch && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="ml-auto text-xs text-muted-foreground"
            onClick={() => setShowSearch(true)}
          >
            <UserPlus className="mr-1 h-3.5 w-3.5" />
            Link contact
          </Button>
        )}
      </div>

      {/* Contact search */}
      {showSearch && !selectedContact && (
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Input
              placeholder="Search contacts…"
              value={query}
              onChange={(e) => handleQuery(e.target.value)}
              autoFocus
              className="flex-1 text-sm"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="shrink-0"
              onClick={clearContact}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          {results.length > 0 && (
            <div className="max-h-40 overflow-y-auto rounded-md border">
              {results.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="w-full px-3 py-2 text-left text-sm hover:bg-accent"
                  onClick={() => {
                    setSelectedContact(c);
                    setResults([]);
                  }}
                >
                  <span className="font-medium">{c.name}</span>
                  {c.company && (
                    <span className="ml-1.5 text-xs text-muted-foreground">
                      {c.company}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Selected contact chip */}
      {selectedContact && (
        <div className="flex items-center gap-2 rounded-md border bg-muted/40 px-3 py-1.5 text-sm">
          <span className="text-xs text-muted-foreground">with</span>
          <span className="font-medium">{selectedContact.name}</span>
          {selectedContact.company && (
            <span className="text-xs text-muted-foreground">
              · {selectedContact.company}
            </span>
          )}
          <button
            type="button"
            onClick={clearContact}
            className="ml-auto text-muted-foreground hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <Textarea
        name="content"
        placeholder="What happened? Write freely…"
        rows={3}
        required
      />

      <Button type="submit" disabled={isPending}>
        {isPending ? "Saving…" : "Log activity"}
      </Button>
    </form>
  );
}
