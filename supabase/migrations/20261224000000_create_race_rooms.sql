-- Já aplicada no projeto Race Auction. Fica aqui como registro.
create table public.race_rooms (
  code text primary key check (code ~ '^[A-Z0-9]{4,6}$'),
  host_key text not null check (char_length(host_key) between 32 and 64),
  data jsonb not null check (pg_column_size(data) < 300000),
  updated_at timestamptz not null default now()
);
alter table public.race_rooms enable row level security;
revoke all on public.race_rooms from anon, authenticated;
grant select, insert, update on public.race_rooms to anon;
create policy host_select on public.race_rooms for select to anon
  using (host_key = (select current_setting('request.headers', true)::json ->> 'x-host-key'));
create policy host_insert on public.race_rooms for insert to anon
  with check (host_key = (select current_setting('request.headers', true)::json ->> 'x-host-key'));
create policy host_update on public.race_rooms for update to anon
  using (host_key = (select current_setting('request.headers', true)::json ->> 'x-host-key'))
  with check (host_key = (select current_setting('request.headers', true)::json ->> 'x-host-key'));
