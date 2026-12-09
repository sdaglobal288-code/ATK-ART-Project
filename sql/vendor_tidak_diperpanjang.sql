-- Jalankan di Supabase: SQL Editor > New query > paste > Run
-- Fitur "Tidak Diperpanjang" pada Sewa Kendaraan (perjanjian_vendor)
alter table public.perjanjian_vendor add column if not exists tidak_diperpanjang boolean default false;
alter table public.perjanjian_vendor add column if not exists tgl_tidak_diperpanjang date;
alter table public.perjanjian_vendor add column if not exists alasan_tidak_diperpanjang text;
alter table public.perjanjian_vendor add column if not exists dicatat_tidak_diperpanjang_oleh text;
