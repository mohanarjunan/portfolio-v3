import { useServerFn } from "@tanstack/react-start";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { deletePosition, savePosition } from "@/lib/admin.functions";
import {
  ACCENT_BG,
  fieldErrors,
  formatCompanyLine,
  formatPeriod,
  positionInputSchema,
  toMonthValue,
  type Accent,
  type Position,
} from "@/lib/portfolio-content";
import { cn } from "@/lib/utils";

import { AccentPicker, ConfirmDelete, EmptyState, Field, useAdminWrite } from "./shared";

type FormState = {
  title: string;
  company: string;
  location: string;
  description: string;
  startMonth: string;
  endMonth: string;
  current: boolean;
  accent: Accent;
};

function toForm(position: Position | null): FormState {
  return {
    title: position?.title ?? "",
    company: position?.company ?? "",
    location: position?.location ?? "",
    description: position?.description ?? "",
    startMonth: toMonthValue(position?.startDate ?? null),
    endMonth: toMonthValue(position?.endDate ?? null),
    current: position ? position.endDate === null : true,
    accent: position?.accent ?? "accent",
  };
}

export function PositionsManager({ positions }: { positions: Position[] }) {
  // undefined = closed, null = new position
  const [editing, setEditing] = useState<Position | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<Position | null>(null);

  const remove = useAdminWrite(useServerFn(deletePosition), "Position deleted", () =>
    setDeleting(null),
  );

  return (
    <section aria-labelledby="career-heading">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
        <div className="min-w-0">
          <h2 id="career-heading" className="font-display text-2xl font-semibold">
            Career
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Shown in the Experience section, newest first.
          </p>
        </div>
        <Button onClick={() => setEditing(null)}>
          <Plus /> Add position
        </Button>
      </div>

      <div className="mt-6 grid gap-3">
        {positions.length === 0 && (
          <EmptyState>No positions yet. Add your first one to fill the Experience section.</EmptyState>
        )}
        {positions.map((position) => (
          <article
            key={position.id}
            className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 rounded-lg border border-border bg-card/70 p-5"
          >
            <div className="min-w-0">
              <p className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
                <span
                  className={cn("size-2 shrink-0 rounded-full", ACCENT_BG[position.accent])}
                  aria-hidden="true"
                />
                {formatPeriod(position.startDate, position.endDate)}
              </p>
              <h3 className="mt-2 font-display text-lg font-medium">{position.title}</h3>
              <p className="mt-1 text-sm text-accent">
                {formatCompanyLine(position.company, position.location)}
              </p>
              {position.description && (
                <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                  {position.description}
                </p>
              )}
            </div>
            <div className="flex shrink-0 items-start gap-1">
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Edit ${position.title}`}
                onClick={() => setEditing(position)}
              >
                <Pencil />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Delete ${position.title}`}
                onClick={() => setDeleting(position)}
              >
                <Trash2 />
              </Button>
            </div>
          </article>
        ))}
      </div>

      <Dialog open={editing !== undefined} onOpenChange={(open) => !open && setEditing(undefined)}>
        <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-xl">
          {editing !== undefined && (
            <PositionForm
              key={editing?.id ?? "new"}
              position={editing}
              onDone={() => setEditing(undefined)}
            />
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDelete
        open={deleting !== null}
        name={deleting?.title ?? ""}
        pending={remove.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate({ id: deleting.id })}
      />
    </section>
  );
}

function PositionForm({ position, onDone }: { position: Position | null; onDone: () => void }) {
  const [form, setForm] = useState<FormState>(() => toForm(position));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const save = useAdminWrite(
    useServerFn(savePosition),
    position ? "Position updated" : "Position added",
    onDone,
  );

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!(key in prev)) return prev;
      const { [key]: _cleared, ...rest } = prev;
      return rest;
    });
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = positionInputSchema.safeParse({
      ...(position ? { id: position.id } : {}),
      title: form.title,
      company: form.company,
      location: form.location,
      description: form.description,
      startMonth: form.startMonth,
      endMonth: form.current ? null : form.endMonth,
      accent: form.accent,
    });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    save.mutate(parsed.data);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      <DialogHeader>
        <DialogTitle>{position ? "Edit position" : "Add position"}</DialogTitle>
        <DialogDescription>
          This appears in the Experience section of your portfolio as soon as you save.
        </DialogDescription>
      </DialogHeader>

      <Field id="position-title" label="Job title" error={errors["title"]}>
        <Input
          id="position-title"
          value={form.title}
          maxLength={120}
          placeholder="Senior Software Developer — Backend"
          onChange={(event) => set("title", event.target.value)}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="position-company" label="Company" error={errors["company"]}>
          <Input
            id="position-company"
            value={form.company}
            maxLength={120}
            placeholder="FinSurge Pvt. Ltd."
            onChange={(event) => set("company", event.target.value)}
          />
        </Field>
        <Field id="position-location" label="Location" error={errors["location"]}>
          <Input
            id="position-location"
            value={form.location}
            maxLength={120}
            placeholder="Nagercoil"
            onChange={(event) => set("location", event.target.value)}
          />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="position-start" label="Start month" error={errors["startMonth"]}>
          <Input
            id="position-start"
            type="month"
            value={form.startMonth}
            onChange={(event) => set("startMonth", event.target.value)}
          />
        </Field>
        {!form.current && (
          <Field id="position-end" label="End month" error={errors["endMonth"]}>
            <Input
              id="position-end"
              type="month"
              value={form.endMonth}
              onChange={(event) => set("endMonth", event.target.value)}
            />
          </Field>
        )}
      </div>

      <div className="flex items-center gap-3">
        <Switch
          id="position-current"
          checked={form.current}
          onCheckedChange={(checked) => set("current", checked)}
        />
        <Label htmlFor="position-current">I currently work here</Label>
      </div>

      <Field
        id="position-description"
        label="What you do"
        hint={`${form.description.length}/1200`}
        error={errors["description"]}
      >
        <Textarea
          id="position-description"
          rows={5}
          maxLength={1200}
          value={form.description}
          onChange={(event) => set("description", event.target.value)}
        />
      </Field>

      <AccentPicker value={form.accent} onChange={(accent) => set("accent", accent)} />

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone} disabled={save.isPending}>
          Cancel
        </Button>
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Saving…" : "Save position"}
        </Button>
      </DialogFooter>
    </form>
  );
}
