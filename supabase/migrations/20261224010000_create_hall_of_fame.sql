-- Já aplicada no projeto Race Auction. Fica aqui como registro.
create table public.hall_of_fame (
  id text primary key check (char_length(id) between 6 and 60),
  champion text not null check (char_length(champion) between 1 and 16),
  category text not null check (char_length(category) <= 40),
  deal text not null default '' check (char_length(deal) <= 90),
  created_at timestamptz not null default now()
);
alter table public.hall_of_fame enable row level security;
revoke all on public.hall_of_fame from anon, authenticated;
grant select on public.hall_of_fame to anon;
grant insert (id, champion, category, deal) on public.hall_of_fame to anon;
create policy hall_read on public.hall_of_fame for select to anon using (true);
create policy hall_add on public.hall_of_fame for insert to anon with check (true);
