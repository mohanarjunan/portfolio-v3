create table public.positions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  company text not null,
  location text not null default '',
  description text not null default '',
  start_date date not null,
  end_date date,
  accent text not null default 'accent' check (accent in ('accent', 'sky', 'amber')),
  created_at timestamptz not null default now()
);
create index positions_start_date_idx on public.positions (start_date desc);
grant select on public.positions to anon, authenticated;
grant all on public.positions to service_role;
alter table public.positions enable row level security;
create policy "Anyone can read positions" on public.positions for select to anon, authenticated using (true);

create table public.achievements (
  id uuid primary key default gen_random_uuid(),
  featured boolean not null default false,
  eyebrow text not null default '',
  title text not null,
  title_highlight text not null default '',
  description text not null default '',
  awarded_on date,
  accent text not null default 'accent' check (accent in ('accent', 'sky', 'amber')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index achievements_sort_order_idx on public.achievements (sort_order, created_at);
grant select on public.achievements to anon, authenticated;
grant all on public.achievements to service_role;
alter table public.achievements enable row level security;
create policy "Anyone can read achievements" on public.achievements for select to anon, authenticated using (true);

create table public.sign_in_attempts (
  key text primary key,
  attempts int not null,
  window_start timestamptz not null default now()
);
alter table public.sign_in_attempts enable row level security;
revoke all on public.sign_in_attempts from anon, authenticated;
grant all on public.sign_in_attempts to service_role;

create function public.take_sign_in_attempt(_key text, _limit int, _window interval)
returns boolean
language sql
set search_path = ''
as $$
  insert into public.sign_in_attempts as a (key, attempts) values (_key, 1)
  on conflict (key) do update set
    attempts = case when a.window_start < now() - _window then 1 else a.attempts + 1 end,
    window_start = case when a.window_start < now() - _window then now() else a.window_start end
  returning a.attempts <= _limit;
$$;
revoke execute on function public.take_sign_in_attempt from public, anon, authenticated;
grant execute on function public.take_sign_in_attempt to service_role;

create function public.return_sign_in_attempt(_key text)
returns void
language sql
set search_path = ''
as $$
  update public.sign_in_attempts set attempts = greatest(attempts - 1, 0) where key = _key;
$$;
revoke execute on function public.return_sign_in_attempt from public, anon, authenticated;
grant execute on function public.return_sign_in_attempt to service_role;

insert into public.positions (title, company, location, description, start_date, end_date, accent) values
  ('Associate Software Developer — Backend (Java)', 'FinSurge Pvt. Ltd.', 'Nagercoil',
   'Develop and maintain TreSureX services for real-time treasury and market data. Build Spring Boot APIs, Redis caching, SSE delivery, Kafka pipelines, and Apache Camel routes connecting Murex with downstream systems. Support production troubleshooting and performance tuning.',
   '2024-12-01', null, 'accent'),
  ('DevOps Engineer', 'FinSurge Pvt. Ltd.', 'Nagercoil',
   'Built Jenkins delivery pipelines and Docker environments; managed Linux, Nginx, Grafana, MySQL, DNS and DHCP; integrated Taiga with GitLab and LDAP; deployed GLPI; and managed Palo Alto firewall policies.',
   '2023-12-04', '2024-12-01', 'amber');

insert into public.achievements (featured, eyebrow, title, title_highlight, description, awarded_on, accent, sort_order) values
  (true, 'Best Performer Award · FinSurge', 'Tech Trailblazer', '2026',
   'Recognized by FinSurge as the Tech Trailblazer of the year — the company''s best performer award for 2026.',
   '2026-12-19', 'amber', 0),
  (false, '2023 · MCA · 1st place', 'Hackathon Winner', '',
   'Took 1st place at a hackathon held at Ayya Nadar Janaki Ammal College during my MCA.',
   null, 'sky', 1),
  (false, '2022 · BCA · 1st place', 'Hackathon Winner', '',
   'Took 1st place at a hackathon held at Ayya Nadar Janaki Ammal College during my BCA.',
   null, 'accent', 2);