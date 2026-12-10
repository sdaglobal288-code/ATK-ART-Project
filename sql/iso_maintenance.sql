-- Menghubungkan formulir Kebersihan & Maintenance ke modul (aman dijalankan berulang; tidak error bila tabel/kolom belum ada)
do $$
begin
  if to_regclass('public.iso_form') is not null
     and exists (select 1 from information_schema.columns where table_name='iso_form' and column_name='link_modul') then
    update public.iso_form set link_modul='jadwal-hydrant.html' where kode='MNT Jadwal Hydrant';
    update public.iso_form set link_modul='jadwal-apar.html' where kode='MNT Jadwal APAR';
    update public.iso_form set link_modul='jadwal-gedung.html' where kode='MNT Jadwal Gedung';
    update public.iso_form set link_modul='jadwal-genset.html' where kode='MNT Jadwal Genset';
    update public.iso_form set link_modul='jadwal-ac.html' where kode='MNT Jadwal AC';
    update public.iso_form set link_modul='list-ac-bermasalah.html' where kode='MNT List AC Bermasalah';
    update public.iso_form set link_modul='checklist-apar.html' where kode='MNT Checklist APAR';
    update public.iso_form set link_modul='checklist-hydrant.html' where kode='MNT Checklist Hydrant';
    update public.iso_form set link_modul='checklist-genset.html' where kode='MNT Checklist Genset';
    update public.iso_form set link_modul='checklist-forklift.html' where kode='MNT Checklist Forklift';
  end if;
end $$;

-- Foto DOKUMENTASI disimpan di bucket penyimpanan 'iso-forms' (sama dengan Sasaran Mutu).
-- Bila bucket belum ada: Supabase > Storage > New bucket 'iso-forms' (private). Tanpa bucket, foto tetap tersimpan di dalam dokumen.
