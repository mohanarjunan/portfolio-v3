import { useServerFn } from "@tanstack/react-start";
import { ArrowDown, ArrowUp, Award, Pencil, Plus, Trash2, Trophy } from "lucide-react";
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
import { deleteAchievement, moveAchievement, saveAchievement } from "@/lib/admin.functions";
import {
  ACCENT_TEXT,
  achievementInputSchema,
  fieldErrors,
  formatAwardDate,
  type Accent,
  type Achievement,
} from "@/lib/portfolio-content";
import { cn } from "@/lib/utils";

import { AccentPicker, ConfirmDelete, EmptyState, Field, useAdminWrite } from "./shared";

type FormState = {
  featured: boolean;
  eyebrow: string;
  title: string;
  titleHighlight: string;
  description: string;
  awardedOn: string;
  accent: Accent;
};

function toForm(achievement: Achievement | null): FormState {
  return {
    featured: achievement?.featured ?? false,
    eyebrow: achievement?.eyebrow ?? "",
    title: achievement?.title ?? "",
    titleHighlight: achievement?.titleHighlight ?? "",
    description: achievement?.description ?? "",
    awardedOn: achievement?.awardedOn ?? "",
    accent: achievement?.accent ?? "accent",
  };
}

export function AchievementsManager({ achievements }: { achievements: Achievement[] }) {
  // undefined = closed, null = new achievement
  const [editing, setEditing] = useState<Achievement | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<Achievement | null>(null);

  const remove = useAdminWrite(useServerFn(deleteAchievement), "Achievement deleted", () =>
    setDeleting(null),
  );
  const move = useAdminWrite(useServerFn(moveAchievement), "Order updated");

  return (
    <section aria-labelledby="achievements-heading">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
        <div className="min-w-0">
          <h2 id="achievements-heading" className="font-display text-2xl font-semibold">
            Achievements
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Shown in the Recognition section. Featured awards get the large panel at the top.
          </p>
        </div>
        <Button onClick={() => setEditing(null)}>
          <Plus /> Add achievement
        </Button>
      </div>

      <div className="mt-6 grid gap-3">
        {achievements.length === 0 && (
          <EmptyState>No achievements yet. Add one to fill the Recognition section.</EmptyState>
        )}
        {achievements.map((achievement, index) => {
          const tone = achievement.featured ? "text-amber" : ACCENT_TEXT[achievement.accent];
          const awarded = formatAwardDate(achievement.awardedOn);
          const Icon = achievement.featured ? Award : Trophy;
          return (
            <article
              key={achievement.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 rounded-lg border border-border bg-card/70 p-5"
            >
              <div className="flex min-w-0 gap-4">
                <Icon size={20} strokeWidth={1.5} className={cn("mt-1 shrink-0", tone)} aria-hidden="true" />
                <div className="min-w-0">
                  <p className={cn("font-mono text-[11px] uppercase", tone)}>
                    {achievement.featured ? "Featured" : "Card"}
                    {achievement.eyebrow && ` · ${achievement.eyebrow}`}
                  </p>
                  <h3 className="mt-2 font-display text-lg font-medium">
                    {achievement.title}
                    {achievement.titleHighlight && (
                      <span className={tone}> {achievement.titleHighlight}</span>
                    )}
                  </h3>
                  {achievement.description && (
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                      {achievement.description}
                    </p>
                  )}
                  {awarded && (
                    <p className="mt-2 font-mono text-xs text-muted-foreground">
                      Awarded {awarded.day} {awarded.year}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap items-start justify-end gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Move ${achievement.title} up`}
                  disabled={index === 0 || move.isPending}
                  onClick={() => move.mutate({ id: achievement.id, direction: "up" })}
                >
                  <ArrowUp />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Move ${achievement.title} down`}
                  disabled={index === achievements.length - 1 || move.isPending}
                  onClick={() => move.mutate({ id: achievement.id, direction: "down" })}
                >
                  <ArrowDown />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Edit ${achievement.title}`}
                  onClick={() => setEditing(achievement)}
                >
                  <Pencil />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete ${achievement.title}`}
                  onClick={() => setDeleting(achievement)}
                >
                  <Trash2 />
                </Button>
              </div>
            </article>
          );
        })}
      </div>

      <Dialog open={editing !== undefined} onOpenChange={(open) => !open && setEditing(undefined)}>
        <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-xl">
          {editing !== undefined && (
            <AchievementForm
              key={editing?.id ?? "new"}
              achievement={editing}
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

function AchievementForm({
  achievement,
  onDone,
}: {
  achievement: Achievement | null;
  onDone: () => void;
}) {
  const [form, setForm] = useState<FormState>(() => toForm(achievement));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const save = useAdminWrite(
    useServerFn(saveAchievement),
    achievement ? "Achievement updated" : "Achievement added",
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
    const parsed = achievementInputSchema.safeParse({
      ...(achievement ? { id: achievement.id } : {}),
      featured: form.featured,
      eyebrow: form.eyebrow,
      title: form.title,
      titleHighlight: form.titleHighlight,
      description: form.description,
      awardedOn: form.awardedOn || null,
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
        <DialogTitle>{achievement ? "Edit achievement" : "Add achievement"}</DialogTitle>
        <DialogDescription>
          This appears in the Recognition section of your portfolio as soon as you save.
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-5 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Field id="achievement-title" label="Title" error={errors["title"]}>
          <Input
            id="achievement-title"
            value={form.title}
            maxLength={120}
            placeholder="Tech Trailblazer"
            onChange={(event) => set("title", event.target.value)}
          />
        </Field>
        <Field
          id="achievement-highlight"
          label="Highlighted word"
          hint="Optional, shown in colour"
          error={errors["titleHighlight"]}
        >
          <Input
            id="achievement-highlight"
            value={form.titleHighlight}
            maxLength={40}
            placeholder="2026"
            onChange={(event) => set("titleHighlight", event.target.value)}
          />
        </Field>
      </div>

      <Field
        id="achievement-eyebrow"
        label="Small label above the title"
        hint="For example: Best Performer Award · FinSurge"
        error={errors["eyebrow"]}
      >
        <Input
          id="achievement-eyebrow"
          value={form.eyebrow}
          maxLength={120}
          onChange={(event) => set("eyebrow", event.target.value)}
        />
      </Field>

      <Field
        id="achievement-description"
        label="Description"
        hint={`${form.description.length}/600`}
        error={errors["description"]}
      >
        <Textarea
          id="achievement-description"
          rows={4}
          maxLength={600}
          value={form.description}
          onChange={(event) => set("description", event.target.value)}
        />
      </Field>

      <div className="flex items-start gap-3">
        <Switch
          id="achievement-featured"
          className="mt-0.5"
          checked={form.featured}
          onCheckedChange={(checked) => set("featured", checked)}
        />
        <div className="grid gap-1">
          <Label htmlFor="achievement-featured">Show as a featured award</Label>
          <p className="text-xs text-muted-foreground">
            Featured awards use the large gold panel; the rest appear as cards below it.
          </p>
        </div>
      </div>

      {form.featured ? (
        <Field
          id="achievement-date"
          label="Date awarded"
          hint="Optional, shown on the right of the panel"
          error={errors["awardedOn"]}
        >
          <Input
            id="achievement-date"
            type="date"
            value={form.awardedOn}
            onChange={(event) => set("awardedOn", event.target.value)}
          />
        </Field>
      ) : (
        <AccentPicker value={form.accent} onChange={(accent) => set("accent", accent)} />
      )}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone} disabled={save.isPending}>
          Cancel
        </Button>
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Saving…" : "Save achievement"}
        </Button>
      </DialogFooter>
    </form>
  );
}
