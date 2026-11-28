// DEFINISI FORM DIGITAL. Menambah form = menambah satu objek di sini (tanpa mengubah mesin).
// t: text|number|date|time|select|textarea ; req: wajib ; list: tampil di tabel
const ISO_FORMS = {
 'FHCS 001': { nama:'Form Permintaan Tenaga Karyawan', fields:[
   {k:'departemen',label:'Departemen',t:'text',req:1,list:1},
   {k:'jabatan',label:'Jabatan yang diminta',t:'text',req:1,list:1},
   {k:'jumlah',label:'Jumlah',t:'number',req:1},
   {k:'alasan',label:'Alasan',t:'select',opts:['Penambahan','Pengganti (Replace)']},
   {k:'tgl_pengajuan',label:'Tgl pengajuan',t:'date',req:1,list:1},
   {k:'tgl_dibutuhkan',label:'Tgl dibutuhkan',t:'date'},
   {k:'nama_karyawan',label:'Nama karyawan baru (isi saat realisasi)',t:'text',list:1},
   {k:'tgl_masuk',label:'Tgl masuk / realisasi',t:'date',list:1}],
   dateKey:'tgl_pengajuan',
   sm:{ nama:'Recruitment dan seleksi karyawan', target:1, bulanBatas:3 } },
 'FHCS 004': { nama:'Form Izin Keluar Kantor', fields:[
   {k:'nama',label:'Nama',t:'text',req:1,list:1},{k:'departemen',label:'Departemen',t:'text',list:1},
   {k:'tanggal',label:'Tanggal',t:'date',req:1,list:1},{k:'jam_keluar',label:'Jam keluar',t:'time',list:1},
   {k:'jam_kembali',label:'Jam kembali',t:'time'},{k:'keperluan',label:'Keperluan',t:'textarea',req:1}],
   dateKey:'tanggal' }
};
