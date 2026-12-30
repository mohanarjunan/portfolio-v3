import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ExternalLink, LockKeyhole } from "lucide-react";
import { z } from "zod";

import { AchievementsManager } from "@/components/admin/achievements-manager";
import { PasscodeGate } from "@/components/admin/passcode-gate";
import { PositionsManager } from "@/components/admin/positions-manager";
import { SectionEditor } from "@/components/admin/section-editor";
import { SECTION_DEFS } from "@/components/admin/site-sections";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { lockAdmin } from "@/lib/admin.functions";
import type { PortfolioContent } from "@/lib/portfolio-content";
import type { SectionKey } from "@/lib/site-content";
import { adminStateQuery } from "@/lib/portfolio-queries";

export const Route = createFileRoute("/admin")({
  validateSearch: z.object({ tab: z.string().optional() }),
  loader: ({ context }) => context.queryClient.ensureQueryData(adminStateQuery),
  head: () => ({
    meta: [
      { title: "Admin — Mohan Arjunan" },
      { name: "description", content: "Private dashboard for updating the portfolio." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Admin — Mohan Arjunan" },
      { property: "og:description", content: "Private dashboard for updating the portfolio." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
  errorComponent: AdminError,
  notFoundComponent: () => (
    <AdminMessage title="Page not found" text="This part of the dashboard doesn't exist." />
  ),
});

function AdminMessage({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-5 text-center text-foreground">
      <div className="max-w-sm">
        <h1 className="font-display text-xl font-semibold">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{text}</p>
        <a href="/admin" className="action-secondary mt-6">
          Try again
        </a>
      </div>
    </div>
  );
}

function AdminError({ error }: ErrorComponentProps) {
  console.error(error);
  return (
    <AdminMessage
      title="The dashboard didn't load"
      text="Something went wrong while opening the dashboard."
    />
  );
}

function AdminPage() {
  const { data } = useSuspenseQuery(adminStateQuery);
  return (
    <>
      {data.unlocked ? (
        <Dashboard content={data.content} />
      ) : (
        <PasscodeGate configured={data.configured} />
      )}
      <Toaster position="bottom-right" theme="dark" />
    </>
  );
}

type Content = PortfolioContent;

const PAGE_TABS: { value: string; label: string; sections: SectionKey[] }[] = [
  { value: "intro", label: "Introduction", sections: ["hero", "flow", "expertise"] },
  { value: "projects", label: "Projects", sections: ["projects", "academic"] },
  { value: "stack", label: "Stack & education", sections: ["skills", "education"] },
  { value: "contact", label: "Contact & footer", sections: ["contact", "footer"] },
  { value: "site", label: "Menu & headings", sections: ["header", "headings", "seo"] },
];

function Dashboard({ content }: { content: Content }) {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();
  const lock = useServerFn(lockAdmin);
  const lockMutation = useMutation({
    mutationFn: () => lock(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminStateQuery.queryKey }),
  });
  const known = ["career", "achievements", ...PAGE_TABS.map((item) => item.value)];
  const tab = search.tab && known.includes(search.tab) ? search.tab : "career";

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-accent/30">
      <div className="ambient-light" aria-hidden="true" />
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto grid h-16 max-w-4xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 sm:px-6">
          <p className="truncate font-mono text-sm font-medium">
            <span className="text-accent">mohan</span>
            <span className="text-muted-foreground">.admin</span>
          </p>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/">
                <ExternalLink /> <span className="hidden sm:inline">View portfolio</span>
              </Link>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => lockMutation.mutate()}
              disabled={lockMutation.isPending}
            >
              <LockKeyhole /> Lock
            </Button>
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-4xl px-5 py-10 sm:px-6 sm:py-14">
        <p className="font-mono text-[11px] uppercase text-accent">Dashboard</p>
        <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
          Update your portfolio
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Changes you save here show on the public page straight away.
        </p>

        <Tabs
          value={tab}
          onValueChange={(value) =>
            void navigate({ to: ".", search: value === "career" ? {} : { tab: value }, replace: true })
          }
          className="mt-8"
        >
          <TabsList className="h-auto flex-wrap justify-start">
            <TabsTrigger value="career">Career ({content.positions.length})</TabsTrigger>
            <TabsTrigger value="achievements">
              Achievements ({content.achievements.length})
            </TabsTrigger>
            {PAGE_TABS.map((item) => (
              <TabsTrigger key={item.value} value={item.value}>
                {item.label}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value="career" className="mt-8">
            <PositionsManager positions={content.positions} />
          </TabsContent>
          <TabsContent value="achievements" className="mt-8">
            <AchievementsManager achievements={content.achievements} />
          </TabsContent>
          {PAGE_TABS.map((item) => (
            <TabsContent key={item.value} value={item.value} className="mt-8 grid gap-6">
              {item.sections.map((key) => {
                const value = content.site[key];
                // Remounts with the saved copy once a save comes back.
                return (
                  <SectionEditor key={`${key}-${JSON.stringify(value)}`} def={SECTION_DEFS[key]} value={value} />
                );
              })}
            </TabsContent>
          ))}
        </Tabs>
      </main>
    </div>
  );
}
