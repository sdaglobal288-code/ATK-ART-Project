-- Menghubungkan 4 form pelatihan ke modul (aman dijalankan berulang; dilewati jika tabel/kolom belum ada)
do $$
begin
  if to_regclass('public.iso_form') is not null
     and exists (select 1 from information_schema.columns where table_name='iso_form' and column_name='link_modul') then
    update public.iso_form set link_modul='kebutuhan-training.html' where kode='FHCS 012';
    update public.iso_form set link_modul='perencanaan-training.html' where kode='FHCS 013';
    update public.iso_form set link_modul='jadwal-training.html' where kode='FHCS 014';
    update public.iso_form set link_modul='evaluasi-pelatihan.html' where kode='FHCS 016';
    update public.iso_form set link_modul='evaluasi-pelatihan-atasan.html' where kode='FHCS 016A';
  end if;
end $$;
