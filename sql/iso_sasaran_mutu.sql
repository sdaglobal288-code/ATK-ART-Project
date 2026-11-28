-- Daftarkan FQMR 018 di daftar induk. Datanya memakai tabel iso_isian & iso_isian_log (dari iso_isian_schema.sql).
insert into public.iso_form (kode, nama, kategori, pic, link_modul)
values ('FQMR 018','Sasaran Mutu Departemen','Sasaran Mutu','HCS','sasaran-mutu.html')
on conflict (kode) do update set link_modul = excluded.link_modul;
