import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { unlockAdmin } from "@/lib/admin.functions";
import { adminStateQuery } from "@/lib/portfolio-queries";

export function PasscodeGate({ configured }: { configured: boolean }) {
  const queryClient = useQueryClient();
  const unlock = useServerFn(unlockAdmin);
  const [error, setError] = useState("");

  const mutation = useMutation({
    mutationFn: (value: string) => unlock({ data: { passcode: value } }),
    onSuccess: async (result) => {
      if (result.ok) {
        await queryClient.invalidateQueries({ queryKey: adminStateQuery.queryKey });
      } else {
        setError(result.message);
      }
    },
    onError: () => setError("Something went wrong. Please try again."),
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    // Read from the form so a passcode typed before the page finished loading still counts.
    const value = new FormData(event.currentTarget).get("passcode");
    const passcode = typeof value === "string" ? value : "";
    if (!passcode) {
      setError("Enter the passcode.");
      return;
    }
    mutation.mutate(passcode);
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background px-5 py-16 text-foreground">
      <div className="ambient-light" aria-hidden="true" />
      <div className="relative w-full max-w-sm">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft size={14} /> Back to portfolio
        </Link>
        <form onSubmit={onSubmit} method="post" className="system-panel mt-5" noValidate>
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-md border border-border bg-secondary text-accent">
              <LockKeyhole size={18} />
            </span>
            <div>
              <p className="font-mono text-[11px] uppercase text-accent">Admin</p>
              <h1 className="font-display text-xl font-semibold">Enter passcode</h1>
            </div>
          </div>
          <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
            This area is for updating the career and recognition sections of the portfolio.
          </p>
          {!configured && (
            <p className="mt-4 rounded-md border border-amber/40 bg-amber/10 px-3 py-2 text-sm text-amber">
              No passcode has been set yet, so the dashboard can't be opened.
            </p>
          )}
          <div className="mt-6 grid gap-2">
            <Label htmlFor="passcode">Passcode</Label>
            <Input
              id="passcode"
              name="passcode"
              type="password"
              autoComplete="current-password"
              autoFocus
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "passcode-error" : undefined}
            />
            {error && (
              <p id="passcode-error" className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
          </div>
          <Button type="submit" className="mt-6 w-full" disabled={mutation.isPending}>
            {mutation.isPending ? "Checking…" : "Unlock"}
          </Button>
        </form>
      </div>
    </div>
  );
}
