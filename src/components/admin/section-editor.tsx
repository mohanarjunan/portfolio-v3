import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowDown, ArrowUp, Plus, Trash2, Upload } from "lucide-react";
import { Fragment, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { saveSiteSection, uploadResume } from "@/lib/admin.functions";
import { toAccent } from "@/lib/portfolio-content";
import { pathErrors, SECTION_SCHEMAS } from "@/lib/site-content";
import { cn } from "@/lib/utils";

import { AccentPicker, EmptyState, Field, useAdminWrite } from "./shared";
import type { FieldDef, ListDef, SectionDef } from "./site-sections";

type Draft = Record<string, unknown>;

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function items(value: unknown): Draft[] {
  return Array.isArray(value) ? (value as Draft[]) : [];
}

export function SectionEditor({ def, value }: { def: SectionDef; value: Draft }) {
  const [draft, setDraft] = useState<Draft>(value);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [version, setVersion] = useState(0);
  const save = useAdminWrite(useServerFn(saveSiteSection), `${def.title} saved`);
  const dirty = JSON.stringify(draft) !== JSON.stringify(value);

  function errorFor(path: string): string | undefined {
    if (errors[path]) return errors[path];
    const nested = Object.keys(errors).find((key) => key.startsWith(`${path}.`));
    return nested ? errors[nested] : undefined;
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = SECTION_SCHEMAS[def.key].safeParse(draft);
    if (!parsed.success) {
      setErrors(pathErrors(parsed.error));
      toast.error("Some fields need a look before this can be saved.");
      return;
    }
    setErrors({});
    save.mutate({ key: def.key, content: parsed.data });
  }

  function setList(list: ListDef, next: Draft[]) {
    setDraft((prev) => ({ ...prev, [list.key]: next }));
    setErrors({});
    setVersion((prev) => prev + 1);
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-labelledby={`${def.key}-heading`}
      className="rounded-lg border border-border bg-card/70 p-5 sm:p-6"
    >
      <h2 id={`${def.key}-heading`} className="font-display text-xl font-semibold">
        {def.title}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">{def.description}</p>

      {def.fields.length > 0 && (
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {def.fields.map((field) => (
            <Fragment key={field.key}>
              {field.group && (
                <p className="border-t border-border pt-5 font-mono text-[11px] uppercase text-accent sm:col-span-2">
                  {field.group}
                </p>
              )}
              <FieldInput
                id={`${def.key}-${field.key}`}
                field={field}
                value={draft[field.key]}
                error={errorFor(field.key)}
                onChange={(next) => setDraft((prev) => ({ ...prev, [field.key]: next }))}
              />
            </Fragment>
          ))}
        </div>
      )}

      {def.lists.map((list) => {
        const rows = items(draft[list.key]);
        return (
          <div key={list.key} className="mt-6">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
              <p className="font-mono text-[11px] uppercase text-accent">
                {list.label} ({rows.length})
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={rows.length >= list.max}
                onClick={() => setList(list, [...rows, { ...list.blank }])}
              >
                <Plus /> Add {list.itemLabel.toLowerCase()}
              </Button>
            </div>
            {errors[list.key] && (
              <p className="mt-2 text-xs text-destructive" role="alert">
                {errors[list.key]}
              </p>
            )}
            <div className="mt-3 grid gap-3">
              {rows.length === 0 && (
                <EmptyState>
                  Nothing here yet, so this part stays hidden on the page.
                </EmptyState>
              )}
              {rows.map((row, index) => {
                const name = text(row[list.titleKey]) || `${list.itemLabel} ${index + 1}`;
                const move = (to: number) => {
                  const next = [...rows];
                  next.splice(to, 0, ...next.splice(index, 1));
                  setList(list, next);
                };
                return (
                  <fieldset
                    // Rows have no id until saved; the version changes whenever rows are added, moved or removed.
                    key={`${version}-${index}`}
                    className="rounded-md border border-border bg-background/60 p-4"
                  >
                    <legend className="sr-only">{name}</legend>
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                      <p className="truncate text-sm font-medium" aria-hidden="true">
                        {name}
                      </p>
                      <div className="flex shrink-0 gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Move ${name} up`}
                          disabled={index === 0}
                          onClick={() => move(index - 1)}
                        >
                          <ArrowUp />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Move ${name} down`}
                          disabled={index === rows.length - 1}
                          onClick={() => move(index + 1)}
                        >
                          <ArrowDown />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Remove ${name}`}
                          onClick={() => setList(list, rows.filter((_, i) => i !== index))}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </div>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      {list.fields.map((field) => (
                        <FieldInput
                          key={field.key}
                          id={`${def.key}-${list.key}-${index}-${field.key}`}
                          field={field}
                          value={row[field.key]}
                          error={errorFor(`${list.key}.${index}.${field.key}`)}
                          onChange={(next) =>
                            setDraft((prev) => ({
                              ...prev,
                              [list.key]: items(prev[list.key]).map((item, i) =>
                                i === index ? { ...item, [field.key]: next } : item,
                              ),
                            }))
                          }
                        />
                      ))}
                    </div>
                  </fieldset>
                );
              })}
            </div>
          </div>
        );
      })}

      <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-border pt-5">
        {dirty && <p className="mr-auto text-sm text-amber">Unsaved changes</p>}
        <Button
          type="button"
          variant="outline"
          disabled={!dirty || save.isPending}
          onClick={() => {
            setDraft(value);
            setErrors({});
            setVersion((prev) => prev + 1);
          }}
        >
          Undo changes
        </Button>
        <Button type="submit" disabled={!dirty || save.isPending}>
          {save.isPending ? "Saving…" : `Save ${def.title.toLowerCase()}`}
        </Button>
      </div>
    </form>
  );
}

function FieldInput({
  id,
  field,
  value,
  error,
  onChange,
}: {
  id: string;
  field: FieldDef;
  value: unknown;
  error: string | undefined;
  onChange: (value: unknown) => void;
}) {
  const wide = field.wide ? "sm:col-span-2" : "";

  if (field.kind === "accent") {
    return (
      <div className={wide}>
        <AccentPicker value={toAccent(text(value))} onChange={onChange} />
      </div>
    );
  }

  return (
    <div className={cn("min-w-0", wide)}>
      <Field
        id={id}
        label={field.label}
        error={error}
        {...(field.kind === "tags"
          ? { hint: "Separate each one with a comma" }
          : field.hint
            ? { hint: field.hint }
            : {})}
      >
        {field.kind === "textarea" ? (
          <Textarea id={id} rows={3} value={text(value)} onChange={(e) => onChange(e.target.value)} />
        ) : field.kind === "tags" ? (
          <TagsInput id={id} value={value} onChange={onChange} />
        ) : field.kind === "resume" ? (
          <ResumeInput id={id} value={text(value)} onChange={onChange} />
        ) : (
          <Input
            id={id}
            type={field.kind === "date" ? "date" : "text"}
            value={text(value)}
            onChange={(e) => onChange(e.target.value)}
          />
        )}
      </Field>
    </div>
  );
}

function TagsInput({
  id,
  value,
  onChange,
}: {
  id: string;
  value: unknown;
  onChange: (value: string[]) => void;
}) {
  // Keeps what was typed, commas included, while the parent holds the parsed list.
  const [raw, setRaw] = useState(() =>
    (Array.isArray(value) ? value : []).filter((item) => typeof item === "string").join(", "),
  );
  return (
    <Textarea
      id={id}
      rows={2}
      value={raw}
      onChange={(event) => {
        setRaw(event.target.value);
        onChange(
          event.target.value
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean),
        );
      }}
    />
  );
}

function ResumeInput({
  id,
  value,
  onChange,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const upload = useServerFn(uploadResume);
  const mutation = useMutation({
    mutationFn: (file: File) => {
      const body = new FormData();
      body.set("file", file);
      return upload({ data: body });
    },
    onSuccess: (result) => {
      if (result.ok) {
        onChange(result.url);
        toast.success("Résumé uploaded. Save this section to start using it.");
      } else {
        toast.error(result.message);
      }
    },
    onError: () => toast.error("The upload didn't go through. Please try again."),
  });

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
      <Input id={id} value={value} onChange={(event) => onChange(event.target.value)} />
      <Button
        type="button"
        variant="outline"
        disabled={mutation.isPending}
        onClick={() => fileInput.current?.click()}
      >
        <Upload /> {mutation.isPending ? "Uploading…" : "Upload PDF"}
      </Button>
      <input
        ref={fileInput}
        type="file"
        accept="application/pdf"
        className="hidden"
        aria-label="Résumé PDF"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          if (file.size > 5 * 1024 * 1024) {
            toast.error("The résumé must be a PDF of 5 MB or less.");
            return;
          }
          mutation.mutate(file);
        }}
      />
    </div>
  );
}
