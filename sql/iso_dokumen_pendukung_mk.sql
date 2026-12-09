-- Dokumen pendukung Matriks Kompetensi (aman dijalankan berulang; dilewati jika tabel/kolom belum ada)
do $$
begin
  if to_regclass('public.iso_form') is not null
     and exists (select 1 from information_schema.columns where table_name='iso_form' and column_name='link_modul') then
    update public.iso_form set link_modul='tanda-terima-distribusi-mk.html' where kode='FHCS 018-A';
    update public.iso_form set link_modul='jadwal-penilaian-kompetensi.html' where kode='FHCS 018-B';
  end if;
end $$;
