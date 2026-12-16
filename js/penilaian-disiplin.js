// Kriteria Disiplin dinilai dari absensi: tidak diinput manual dan tidak dihitung dalam progres/rata-rata
function isDisiplin(kategori, kode) {
  const k = String(kategori).trim();
  return (kode === 'e' && k.startsWith('I -')) || (kode === 'd' && k === 'Penilaian Kinerja');
}
