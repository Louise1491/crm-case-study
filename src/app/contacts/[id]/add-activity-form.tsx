"use client";

import { useRef, useState, useTransition } from "react";
import { addActivity, addContactPhone, setContactFollowup } from "./actions";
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
import { Sparkles, X } from "lucide-react";

type ContactMethod = { label: string; value: string };

type PhoneSuggestion = { number: string; dismissed: boolean };
type FollowupSuggestion = { date: string; dismissed: boolean };

type AISuggestions = {
  phones: PhoneSuggestion[];
  followupDate: FollowupSuggestion | null;
};

const ACTIVITY_TYPES = [
  { value: "call", label: "Call" },
  { value: "email", label: "Email" },
  { value: "meeting", label: "Meeting" },
  { value: "note", label: "Note" },
  { value: "mailer", label: "Mailer" },
] as const;

export function AddActivityForm({
  contactId,
  phones,
}: {
  contactId: string;
  phones: ContactMethod[];
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [type, setType] = useState("call");
  const [isPending, startTransition] = useTransition();
  const [isExtracting, setIsExtracting] = useState(false);
  const [suggestions, setSuggestions] = useState<AISuggestions | null>(null);

  async function handleExtract() {
    const text = textareaRef.current?.value ?? "";
    if (!text.trim()) return;
    setIsExtracting(true);
    try {
      const res = await fetch("/api/ai-extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          phones,
          currentDate: new Date().toISOString().split("T")[0],
        }),
      });
      if (!res.ok) return;
      const data = await res.json();
      setSuggestions({
        phones: ((data.newPhones ?? []) as string[]).map((n) => ({
          number: n,
          dismissed: false,
        })),
        followupDate: data.followupDate
          ? { date: data.followupDate, dismissed: false }
          : null,
      });
    } catch {
      // silent failure
    } finally {
      setIsExtracting(false);
    }
  }

  function dismissPhone(index: number) {
    setSuggestions((prev) => {
      if (!prev) return prev;
      const updated = [...prev.phones];
      updated[index] = { ...updated[index], dismissed: true };
      return { ...prev, phones: updated };
    });
  }

  function dismissFollowup() {
    setSuggestions((prev) =>
      prev && prev.followupDate
        ? { ...prev, followupDate: { ...prev.followupDate, dismissed: true } }
        : prev,
    );
  }

  function acceptPhone(index: number, phone: string) {
    startTransition(async () => {
      await addContactPhone(contactId, phone);
      dismissPhone(index);
    });
  }

  function acceptFollowup(date: string) {
    startTransition(async () => {
      await setContactFollowup(contactId, date);
      dismissFollowup();
    });
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.set("type", type);
    startTransition(async () => {
      await addActivity(formData);
      formRef.current?.reset();
      setType("call");
      setSuggestions(null);
    });
  }

  const activePhones = suggestions?.phones.filter((p) => !p.dismissed) ?? [];
  const activeFollowup =
    suggestions?.followupDate && !suggestions.followupDate.dismissed
      ? suggestions.followupDate
      : null;
  const hasSuggestions = activePhones.length > 0 || activeFollowup !== null;

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-3">
      <input type="hidden" name="contactId" value={contactId} />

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
      </div>

      <Textarea
        ref={textareaRef}
        name="content"
        placeholder="What happened? Write freely…"
        rows={3}
        required
      />

      {/* AI suggestions */}
      {hasSuggestions && (
        <div className="space-y-2">
          {activePhones.map((p, i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-3 rounded-md border bg-muted/40 px-3 py-2 text-sm"
            >
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                <span className="truncate">
                  检测到新号码 <span className="font-medium">{p.number}</span>，是否加到联系方式？
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-7 px-2 text-xs"
                  disabled={isPending}
                  onClick={() => acceptPhone(i, p.number)}
                >
                  Accept
                </Button>
                <button
                  type="button"
                  className="text-muted-foreground hover:text-foreground"
                  onClick={() => dismissPhone(i)}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}

          {activeFollowup && (
            <div className="flex items-center justify-between gap-3 rounded-md border bg-muted/40 px-3 py-2 text-sm">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                <span className="truncate">
                  是否设置 Follow-up date 为{" "}
                  <span className="font-medium">{activeFollowup.date}</span>？
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-7 px-2 text-xs"
                  disabled={isPending}
                  onClick={() => acceptFollowup(activeFollowup.date)}
                >
                  Accept
                </Button>
                <button
                  type="button"
                  className="text-muted-foreground hover:text-foreground"
                  onClick={dismissFollowup}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving…" : "Log activity"}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={isExtracting || isPending}
          onClick={handleExtract}
        >
          <Sparkles className="mr-1.5 h-3.5 w-3.5" />
          {isExtracting ? "Extracting…" : "✨ AI Extract"}
        </Button>
      </div>
    </form>
  );
}
