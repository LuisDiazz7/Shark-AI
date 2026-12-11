-- Tiburón IA: pégalo en Supabase → SQL Editor → Run.

create table if not exists public.pitches (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  nombre      text not null check (char_length(nombre) between 1 and 40),
  startup     text not null check (char_length(startup) between 1 and 60),
  tipo        text not null check (char_length(tipo) <= 30),
  monto       bigint not null default 0 check (monto >= 0),
  porcentaje  numeric(5,2) not null default 0 check (porcentaje between 0 and 100),
  pitch       text not null check (char_length(pitch) <= 2000),
  notas       jsonb not null default '{}'::jsonb,   -- {"lucho":7,"cote":9,"augusto":4,"profe":6}
  puntaje     int not null check (puntaje between 4 and 40),
  trato       text check (trato in ('lucho','cote','augusto','profe')), -- null = se fue sin trato
  oferta      text check (char_length(oferta) <= 200),
  respuesta_profe text check (char_length(respuesta_profe) <= 1000)
);

-- Si la tabla ya existía con otro esquema, agrega lo que falte (no borra nada).
alter table public.pitches add column if not exists tipo text not null default '';
alter table public.pitches add column if not exists monto bigint not null default 0;
alter table public.pitches add column if not exists porcentaje numeric(5,2) not null default 0;
alter table public.pitches add column if not exists notas jsonb not null default '{}'::jsonb;
alter table public.pitches add column if not exists trato text;
alter table public.pitches add column if not exists oferta text;
alter table public.pitches add column if not exists respuesta_profe text;

-- Columnas de un esquema anterior que la app ya no envía: si existen, que sean opcionales.
do $$
declare c text;
begin
  foreach c in array array['pide_monto','pide_pct','tiburones'] loop
    if exists (select 1 from information_schema.columns
               where table_schema = 'public' and table_name = 'pitches' and column_name = c) then
      execute format('alter table public.pitches alter column %I drop not null', c);
    end if;
  end loop;
end $$;

create index if not exists pitches_ranking_idx on public.pitches (puntaje desc, created_at asc);

-- RLS abierto: cualquiera puede leer e insertar, nadie puede editar ni borrar.
alter table public.pitches enable row level security;

drop policy if exists "pitches_select_publico" on public.pitches;
create policy "pitches_select_publico" on public.pitches
  for select to anon, authenticated using (true);

drop policy if exists "pitches_insert_publico" on public.pitches;
create policy "pitches_insert_publico" on public.pitches
  for insert to anon, authenticated with check (true);

-- Realtime para el ranking en vivo.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'pitches'
  ) then
    alter publication supabase_realtime add table public.pitches;
  end if;
end $$;
