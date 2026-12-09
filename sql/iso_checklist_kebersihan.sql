-- Menghubungkan FHCS 021 ke modul (aman dijalankan berulang)
do $$
begin
  if to_regclass('public.iso_form') is not null
     and exists (select 1 from information_schema.columns where table_name='iso_form' and column_name='link_modul') then
    update public.iso_form set link_modul='checklist-kebersihan.html' where kode='FHCS 021';
  end if;
end $$;
