-- MASTER AREA / RUANGAN (untuk lampiran ceklis kebersihan). Jalankan di Supabase > SQL Editor. Aman dijalankan ulang.
create table if not exists public.master_area_ruangan (
  id uuid primary key default gen_random_uuid(),
  departemen text not null,        -- departemen pemilik sasaran mutu
  nama text not null,              -- nama area / ruangan
  urutan int not null default 0,
  created_by text,
  created_at timestamptz default now()
);
create unique index if not exists uq_master_area_ruangan
  on public.master_area_ruangan (lower(departemen), lower(nama));
alter table public.master_area_ruangan enable row level security;
drop policy if exists "akses_anon_master_area_ruangan" on public.master_area_ruangan;
create policy "akses_anon_master_area_ruangan" on public.master_area_ruangan for all to anon using (true) with check (true);
