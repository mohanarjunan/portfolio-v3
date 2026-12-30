create table public.site_sections (
  key text primary key,
  content jsonb not null,
  updated_at timestamptz not null default now()
);
grant select on public.site_sections to anon, authenticated;
grant all on public.site_sections to service_role;
alter table public.site_sections enable row level security;
create policy "Anyone can read site sections" on public.site_sections for select to anon, authenticated using (true);