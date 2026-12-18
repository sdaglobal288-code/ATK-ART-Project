alter table im_kontrak drop constraint if exists im_kontrak_durasi_perpanjangan_check;
alter table im_kontrak add constraint im_kontrak_durasi_perpanjangan_check
  check (durasi_perpanjangan ~ '^([1-9]|[12][0-9]|3[0-6])$');