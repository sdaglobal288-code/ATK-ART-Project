-- MASTER SASARAN MUTU + PENCAPAIAN. Jalankan di Supabase > SQL Editor. Aman dijalankan ulang.
create table if not exists public.master_sasaran_mutu (
  id uuid primary key default gen_random_uuid(),
  departemen text not null,
  nama text not null,
  target text not null,                       -- mis. '100%'
  periode_bulan int not null default 6 check (periode_bulan in (3,6)),  -- 6 = Jan-Jun & Jul-Des ; 3 = per triwulan
  urutan int not null default 0,
  created_by text, created_at timestamptz default now()
);
create unique index if not exists uq_master_sasaran_mutu on public.master_sasaran_mutu (lower(departemen), lower(nama));

create table if not exists public.sasaran_mutu_capaian (
  id uuid primary key default gen_random_uuid(),
  sasaran_id uuid not null references public.master_sasaran_mutu(id) on delete cascade,
  tahun int not null,
  periode_ke int not null,                    -- 1..2 (6 bulan) atau 1..4 (3 bulan)
  nilai text,
  updated_by text, updated_at timestamptz default now(),
  unique (sasaran_id, tahun, periode_ke)
);

alter table public.master_sasaran_mutu enable row level security;
drop policy if exists "akses_anon_master_sasaran_mutu" on public.master_sasaran_mutu;
create policy "akses_anon_master_sasaran_mutu" on public.master_sasaran_mutu for all to anon using (true) with check (true);
alter table public.sasaran_mutu_capaian enable row level security;
drop policy if exists "akses_anon_sasaran_mutu_capaian" on public.sasaran_mutu_capaian;
create policy "akses_anon_sasaran_mutu_capaian" on public.sasaran_mutu_capaian for all to anon using (true) with check (true);
