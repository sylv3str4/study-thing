create table progress (
  user_id uuid references auth.users not null default auth.uid(),
  item_id text not null,            -- problem id or "lesson:<course>/<slug>"
  status text not null check (status in ('attempted','correct','done')),
  updated_at timestamptz not null default now(),
  primary key (user_id, item_id)
);
alter table progress enable row level security;
-- new Supabase projects give the app no table access by default
grant select, insert, update on progress to authenticated;
create policy own_rows on progress for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
