-- FHCS 018 Matriks Kompetensi (halaman: matriks-kompetensi-departemen.html).
-- Tidak ada tabel baru: dokumen disimpan di iso_isian (form_kode = 'FHCS 018'), riwayat di iso_isian_log.
-- Wajib sudah menjalankan sql/iso_isian_schema.sql. Baris di bawah hanya mengisi tautan di daftar induk
-- (iso_form dari sql/iso_form_schema.sql); bila tabel iso_form belum ada, dilewati tanpa error.
do $$ begin
  if to_regclass('public.iso_form') is not null then
    update public.iso_form set link_modul='matriks-kompetensi-departemen.html' where kode='FHCS 018';
  end if;
end $$;
