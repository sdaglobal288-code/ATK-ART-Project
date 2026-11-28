-- Modul Formulir ISO (FHCS). Jalankan di Supabase: SQL Editor > New query > paste > Run
-- Aman dijalankan ulang (tidak menimpa data yang sudah ada).

-- 1) Daftar induk formulir (master list)
create table if not exists public.iso_form (
  id uuid primary key default gen_random_uuid(),
  kode text not null unique,              -- mis. 'FHCS 001', 'FHCS 016A'
  nama text not null,
  kategori text,
  revisi text not null default '00',      -- revisi yang berlaku saat ini
  tgl_berlaku date,                       -- tanggal revisi tsb mulai berlaku
  pic text,                               -- penanggung jawab dokumen
  retensi text,                           -- masa simpan rekaman, mis. '3 tahun'
  lokasi_simpan text,                     -- mis. 'Lemari HCS rak 2' / 'Server HCS'
  link_modul text,                        -- bila form ini sudah ada versi digitalnya di sistem
  aktif boolean not null default true,
  keterangan text,
  created_by text,
  created_at timestamptz default now()
);

-- 2) File template per revisi (Word / Excel / PDF). File fisik ada di Storage bucket 'iso-forms'
create table if not exists public.iso_form_file (
  id uuid primary key default gen_random_uuid(),
  form_id uuid not null references public.iso_form(id) on delete cascade,
  revisi text not null,
  format text,                            -- Word / Excel / PDF / Gambar / Lainnya
  nama_file text not null,
  path text not null,
  ukuran bigint,
  tgl_file date,                          -- tanggal terakhir file diubah (dari komputer pengunggah)
  tgl_berlaku date,
  catatan text,                           -- ringkasan perubahan revisi
  uploaded_by text,
  created_at timestamptz default now()
);
create index if not exists iso_form_file_form_idx on public.iso_form_file(form_id);

-- 3) Arsip rekaman: form yang sudah diisi (hasil scan / file), dicari saat audit
create table if not exists public.iso_rekaman (
  id uuid primary key default gen_random_uuid(),
  form_id uuid not null references public.iso_form(id) on delete restrict,
  tanggal date not null default current_date,
  no_ref text,                            -- nomor surat / nama karyawan / nomor dokumen terkait
  departemen text,
  area text,
  keterangan text,
  files jsonb not null default '[]'::jsonb,   -- [{path, nama, ukuran}]
  created_by text,
  created_at timestamptz default now()
);
create index if not exists iso_rekaman_form_tgl_idx on public.iso_rekaman(form_id, tanggal);

-- 4) Akses (sama seperti modul lain: lewat anon key)
alter table public.iso_form enable row level security;
drop policy if exists "akses_anon_iso_form" on public.iso_form;
create policy "akses_anon_iso_form" on public.iso_form for all to anon using (true) with check (true);

alter table public.iso_form_file enable row level security;
drop policy if exists "akses_anon_iso_form_file" on public.iso_form_file;
create policy "akses_anon_iso_form_file" on public.iso_form_file for all to anon using (true) with check (true);

alter table public.iso_rekaman enable row level security;
drop policy if exists "akses_anon_iso_rekaman" on public.iso_rekaman;
create policy "akses_anon_iso_rekaman" on public.iso_rekaman for all to anon using (true) with check (true);

-- 5) Storage: bucket privat (file dibuka lewat tautan sementara, tidak bisa diakses publik)
insert into storage.buckets (id, name, public) values ('iso-forms', 'iso-forms', false)
  on conflict (id) do nothing;
drop policy if exists "akses_anon_iso_forms_storage" on storage.objects;
create policy "akses_anon_iso_forms_storage" on storage.objects for all to anon
  using (bucket_id = 'iso-forms') with check (bucket_id = 'iso-forms');

-- 6) Data awal: FHCS 001 - 027 (nama, kategori, dan revisi bisa diubah dari halaman Formulir ISO)
insert into public.iso_form (kode, nama, kategori, pic, link_modul) values
  ('FHCS 001',  'Form Permintaan Tenaga Karyawan',        'Rekrutmen & Kepegawaian', 'HCS', null),
  ('FHCS 002',  'Form Data Kandidat Replace R',           'Rekrutmen & Kepegawaian', 'HCS', null),
  ('FHCS 003',  'Permintaan Pengambilan ATK & ART',       'Umum & Aset',             'HCS', 'permintaan-atk-art.html'),
  ('FHCS 004',  'Form Izin Keluar Kantor',                'Kehadiran & Disiplin',    'HCS', null),
  ('FHCS 005',  'Form Tidak Masuk Kerja',                 'Kehadiran & Disiplin',    'HCS', null),
  ('FHCS 006',  'Form Hasil Interview',                   'Rekrutmen & Kepegawaian', 'HCS', null),
  ('FHCS 007',  'Rekapitulasi SDM',                       'Rekrutmen & Kepegawaian', 'HCS', null),
  ('FHCS 008',  'Surat Perintah Lembur',                  'Kehadiran & Disiplin',    'HCS', null),
  ('FHCS 009',  'Berita Acara Serah Terima Karyawan',     'Rekrutmen & Kepegawaian', 'HCS', null),
  ('FHCS 010',  'Form Job Description',                   'Rekrutmen & Kepegawaian', 'HCS', null),
  ('FHCS 011',  'Surat Peringatan',                       'Kehadiran & Disiplin',    'HCS', null),
  ('FHCS 012',  'Kebutuhan Training',                     'Pelatihan & Kompetensi',  'HCS', null),
  ('FHCS 013',  'Perencanaan Training',                   'Pelatihan & Kompetensi',  'HCS', null),
  ('FHCS 014',  'Jadwal Training',                        'Pelatihan & Kompetensi',  'HCS', null),
  ('FHCS 015',  'Pembinaan dan Pelatihan',                'Pelatihan & Kompetensi',  'HCS', null),
  ('FHCS 016',  'Evaluasi Pelatihan',                     'Pelatihan & Kompetensi',  'HCS', null),
  ('FHCS 016A', 'Evaluasi Pelatihan (016A)',              'Pelatihan & Kompetensi',  'HCS', null),
  ('FHCS 017',  'Daftar Hadir',                           'Pelatihan & Kompetensi',  'HCS', null),
  ('FHCS 018',  'Matrik Kompetensi',                      'Pelatihan & Kompetensi',  'HCS', null),
  ('FHCS 019',  'Permintaan Perbaikan Pengadaan Utilitas','Umum & Aset',             'HCS', null),
  ('FHCS 020',  'Stock Opname Inventaris',                'Umum & Aset',             'HCS', null),
  ('FHCS 021',  'Check List Kebersihan',                  'Umum & Aset',             'HCS', null),
  ('FHCS 022',  'Form Kunjungan Tamu',                    'Umum & Aset',             'HCS', null),
  ('FHCS 023',  'GAP Matrik Kompetensi',                  'Pelatihan & Kompetensi',  'HCS', null),
  ('FHCS 024',  'Penyerahan Barang',                      'Umum & Aset',             'HCS', null),
  ('FHCS 025',  'Permohonan Pemusnahan Bahan atau Waste', 'Umum & Aset',             'HCS', null),
  ('FHCS 026',  'Berita Acara Pemusnahan',                'Umum & Aset',             'HCS', null),
  ('FHCS 027',  'Laporan Tanggap Darurat',                'K3 & Tanggap Darurat',    'HCS', null)
on conflict (kode) do nothing;
