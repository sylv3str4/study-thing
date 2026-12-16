create table progress (
  user_id uuid references auth.users not null default auth.uid(),
  item_id text not null,            -- problem id or "lesson:<course>/<slug>"
  status text not null check (status in ('attempted','correct','done')),
  updated_at timestamptz not null default now(),
  primary key (user_id, item_id)
);
alter table progress enable row level security;
create policy own_rows on progress for all using (user_id = auth.uid()) with check (user_id = auth.uid());
