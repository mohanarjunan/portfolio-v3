import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useId, type ReactNode } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import type { WriteResult } from "@/lib/admin.functions";
import { ACCENTS, ACCENT_BG, ACCENT_LABELS, type Accent } from "@/lib/portfolio-content";
import { adminStateQuery, portfolioContentQuery } from "@/lib/portfolio-queries";
import { cn } from "@/lib/utils";

/** Runs a dashboard change, reports the outcome and refreshes both the dashboard and the site. */
export function useAdminWrite<T>(
  call: (args: { data: T }) => Promise<WriteResult>,
  successMessage: string,
  onDone?: () => void,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: T) => call({ data: input }),
    onSuccess: async (result) => {
      if (result.ok) {
        toast.success(successMessage);
        onDone?.();
      } else {
        toast.error(result.message);
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: adminStateQuery.queryKey }),
        queryClient.invalidateQueries({ queryKey: portfolioContentQuery.queryKey }),
      ]);
    },
    onError: () => {
      toast.error("Something went wrong. Please try again.");
    },
  });
}

export function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string | undefined;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

export function AccentPicker({
  value,
  onChange,
}: {
  value: Accent;
  onChange: (value: Accent) => void;
}) {
  const labelId = useId();
  return (
    <div className="grid gap-2">
      <span className="text-sm font-medium leading-none" id={labelId}>
        Colour
      </span>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-labelledby={labelId}>
        {ACCENTS.map((accent) => (
          <button
            key={accent}
            type="button"
            role="radio"
            aria-checked={value === accent}
            onClick={() => onChange(accent)}
            className={cn(
              "inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring",
              value === accent
                ? "border-foreground/60 bg-secondary text-foreground"
                : "border-border text-muted-foreground hover:text-foreground",
            )}
          >
            <span className={cn("size-2.5 rounded-full", ACCENT_BG[accent])} aria-hidden="true" />
            {ACCENT_LABELS[accent]}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ConfirmDelete({
  open,
  name,
  pending,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  name: string;
  pending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <AlertDialog open={open} onOpenChange={(next) => !next && onCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete “{name}”?</AlertDialogTitle>
          <AlertDialogDescription>
            It disappears from your portfolio right away. This can't be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Keep it</AlertDialogCancel>
          <AlertDialogAction
            disabled={pending}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            onClick={(event) => {
              event.preventDefault();
              onConfirm();
            }}
          >
            {pending ? "Deleting…" : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">
      {children}
    </div>
  );
}
