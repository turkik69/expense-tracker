-- مصروفي: مخطط مشروع Supabase الجديد (يُلصق في SQL Editor مرة واحدة)
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null default 'expense' check (type in ('expense','income')),
  amount numeric not null,
  category text not null default 'أخرى',
  note text not null default '',
  date date not null default current_date,
  created_at timestamptz not null default now()
);
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  limit_amount numeric not null default 0,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.presets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null,
  category text not null default 'أخرى',
  icon text not null default '',
  created_at timestamptz not null default now()
);
create table if not exists public.app_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  monthly_budget numeric not null default 0,
  period_start timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.monthly_archives (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  period_start timestamptz,
  period_end timestamptz not null default now(),
  total_expense numeric not null default 0,
  budget numeric not null default 0,
  category_breakdown jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.transactions enable row level security;
alter table public.categories enable row level security;
alter table public.presets enable row level security;
alter table public.app_settings enable row level security;
alter table public.monthly_archives enable row level security;
do $$
declare t text;
begin
  foreach t in array array['transactions','categories','presets','app_settings','monthly_archives'] loop
    execute format('drop policy if exists "own rows" on public.%I', t);
    execute format('create policy "own rows" on public.%I for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id)', t);
  end loop;
end $$;
