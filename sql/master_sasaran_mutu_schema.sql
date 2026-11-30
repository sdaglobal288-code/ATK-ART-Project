-- MASTER SASARAN MUTU. Jalankan di Supabase > SQL Editor. Aman dijalankan ulang.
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

alter table public.master_sasaran_mutu enable row level security;
drop policy if exists "akses_anon_master_sasaran_mutu" on public.master_sasaran_mutu;
create policy "akses_anon_master_sasaran_mutu" on public.master_sasaran_mutu for all to anon using (true) with check (true);
-- (opsional, jika sebelumnya sudah terlanjur dibuat) : drop table if exists public.sasaran_mutu_capaian;
