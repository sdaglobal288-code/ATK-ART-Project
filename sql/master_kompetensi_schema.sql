-- MASTER KOMPETENSI. Jalankan di Supabase > SQL Editor. Aman dijalankan ulang.
create table if not exists public.master_kompetensi (
  id uuid primary key default gen_random_uuid(),
  kategori text not null,          -- mis. Soft Skill / Hard Skill Umum / Hard Skill Khusus
  nama text not null,              -- kompetensi yang diperlukan
  urutan int not null default 0,   -- urutan tampil dalam kategori
  created_by text,
  created_at timestamptz default now()
);
create unique index if not exists uq_master_kompetensi
  on public.master_kompetensi (lower(kategori), lower(nama));
alter table public.master_kompetensi enable row level security;
drop policy if exists "akses_anon_master_kompetensi" on public.master_kompetensi;
create policy "akses_anon_master_kompetensi" on public.master_kompetensi for all to anon using (true) with check (true);
