-- Mesin formulir digital FHCS. Jalankan di Supabase SQL Editor (setelah iso_form_schema.sql). Aman dijalankan ulang.
create table if not exists public.iso_isian (
  id uuid primary key default gen_random_uuid(),
  form_kode text not null,                 -- 'FHCS 001'
  tanggal date not null default current_date,
  no_ref text,
  data jsonb not null default '{}'::jsonb, -- isian sesuai definisi form
  files jsonb not null default '[]'::jsonb,-- lampiran [{path,nama,ukuran}] di bucket iso-forms
  created_by text, created_at timestamptz default now(),
  updated_by text, updated_at timestamptz default now()
);
create index if not exists iso_isian_form_idx on public.iso_isian(form_kode, tanggal);
create table if not exists public.iso_isian_log (   -- riwayat: siapa, kapan, apa yang berubah
  id uuid primary key default gen_random_uuid(),
  isian_id uuid not null, form_kode text, aksi text,  -- Buat / Ubah / Hapus
  oleh text, waktu timestamptz default now(), sebelum jsonb, sesudah jsonb
);
create index if not exists iso_isian_log_idx on public.iso_isian_log(isian_id, waktu);
alter table public.iso_isian enable row level security;
drop policy if exists "akses_anon_iso_isian" on public.iso_isian;
create policy "akses_anon_iso_isian" on public.iso_isian for all to anon using (true) with check (true);
alter table public.iso_isian_log enable row level security;
drop policy if exists "akses_anon_iso_isian_log" on public.iso_isian_log;
create policy "akses_anon_iso_isian_log" on public.iso_isian_log for all to anon using (true) with check (true);
-- tandai form yang sudah digital (menu "Isi" muncul di halaman Formulir ISO)
update public.iso_form set link_modul='isian-form.html?f=FHCS%20001' where kode='FHCS 001';
update public.iso_form set link_modul='isian-form.html?f=FHCS%20004' where kode='FHCS 004';
