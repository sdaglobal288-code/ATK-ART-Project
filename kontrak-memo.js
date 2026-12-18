// Tampilan Internal Memo (IM) Masa Berakhirnya Kontrak Kerja.
// Dipakai bersama oleh kontrak-approval.html (pratinjau) dan kontrak-cetak.html (cetak),
// format mengikuti contoh IM resmi (PDF) dari HCS.
(function (root) {
  const BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

  // 'YYYY-MM-DD' (atau ISO) -> '02 Mei 2025' ; pad=false -> '2 Mei 2025'
  function tgl(d, pad) {
    if (!d) return '-';
    let y, m, dd;
    const mt = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(d));
    if (mt) { y = +mt[1]; m = +mt[2] - 1; dd = +mt[3]; }
    else { const x = new Date(d); if (isNaN(x)) return '-'; y = x.getFullYear(); m = x.getMonth(); dd = x.getDate(); }
    return (pad === false ? dd : String(dd).padStart(2, '0')) + ' ' + BULAN[m] + ' ' + y;
  }

  // Huruf kapital hanya di depan tiap kata (SETYO DANANG -> Setyo Danang); singkatan umum tetap kapital
  const SINGKATAN = new Set(['IT','HR','HRD','HCS','GA','QA','QC','PPIC','PPC','IR','PT','CV','GM','R&D','K3','EHS','HSE','QHSE','MIS']);
  function tc(v) {
    return String(v == null ? '' : v).toLowerCase().replace(/(^|[\s\-\/.(])([a-z])/g, (m, a, b) => a + b.toUpperCase())
      .split(/(\s+)/).map(w => SINGKATAN.has(w.toUpperCase()) ? w.toUpperCase() : w).join('');
  }

  // "Pimpinan Dept. Hcs" -> "Pimpinan Dept <b>HCS</b>"
  function kepadaHtml(v) {
    const t = String(v || '').trim();
    if (!t) return '-';
    const m = /^(Pimpinan\s+Dept)\.?\s+(.+)$/i.exec(t);
    return m ? esc(m[1]) + ' <b>' + esc(tc(m[2])) + '</b>' : esc(t);
  }

  const CSS = `
  .im-memo{ font-family:'Times New Roman', Times, serif; color:#111; font-size:12pt; line-height:1.3; padding:0 19mm 0 12mm; }
  .im-memo .im-title{ font-weight:700; font-size:12pt; text-decoration:underline; letter-spacing:.3px; margin:2px 0 0; line-height:1.2; }
  .im-memo .im-number{ font-weight:700; font-size:12pt; color:#111; margin:0 0 14px; }
  .im-memo table.im-t{ border-collapse:collapse; width:auto; table-layout:auto; margin:0 0 12px 0; }
  .im-memo table.im-t td{ padding:0 0 1px; font-size:12pt; line-height:1.3; vertical-align:top; text-align:left; border:none; }
  .im-memo table.im-t td.l{ width:130px; white-space:nowrap; padding-right:4px; }
  .im-memo table.im-t td.c{ width:16px; text-align:center; }
  .im-memo .im-blank{ display:inline-block; width:230px; border-bottom:1px solid #111; height:16px; }
  .im-memo p{ margin:0 0 12px; text-align:justify; }
  .im-memo .im-x{ text-decoration:line-through; }
  .im-memo .im-dur{ position:relative; display:inline-block; }
  .im-memo .im-over{ position:absolute; left:50%; top:-1.05em; transform:translateX(-50%); font-weight:700; text-decoration:none; line-height:1; }
  .im-memo .im-sign{ margin-top:26px; text-align:left; }
  .im-memo .im-sign .im-sigspace{ display:block; height:70px; }
  .im-memo .im-sign .im-signbox{ display:inline-block; text-align:left; }
  .im-memo .im-sign img.im-sigimg{ display:block; height:90px; margin:0 auto -18px; }
  .im-memo .im-sign .im-name{ font-weight:700; text-decoration:underline; }
  .im-memo .im-sign .im-role{ font-style:italic; }
  `;

  // k: baris im_kontrak (+ hcs_penandatangan_nama, hcs_signature_data). Mengembalikan HTML mulai dari judul sampai tanda tangan
  // (kop surat/logo ditambahkan oleh masing-masing halaman).
  function html(k) {
    const riwayat = (Array.isArray(k.riwayat_kontrak) ? k.riwayat_kontrak : []).slice(-3);   // 3 kontrak terakhir
    const rows = riwayat.map(r => `<tr><td class="l">Kontrak ke ${esc(r.ke ?? '-')}</td><td class="c">:</td><td>${tgl(r.mulai)} &ndash; ${tgl(r.selesai)}</td></tr>`).join('');
    const nextKe = (k.kontrak_ke_terakhir != null ? k.kontrak_ke_terakhir : riwayat.length) + 1;
    const nextRow = `<tr><td class="l">Kontrak ke ${nextKe}</td><td class="c">:</td><td><span class="im-blank">&nbsp;</span></td></tr>`;

    // Belum ada keputusan -> semua pilihan ditebalkan seperti di IM resmi; sudah ada -> hanya yang dipilih
    const rekom = k.rekomendasi, dur = String(k.durasi_perpanjangan || '');
    const decided = !!rekom;
    const bd = (on, t) => (!decided || on) ? `<b>${t}</b>` : `<span class="im-x">${t}</span>`;
    // Durasi: 3/6/12 -> yang dipilih ditebalkan, sisanya dicoret. Durasi lain -> 3/6/12 dicoret semua,
    // angka durasi ditulis di atas angka 3
    const isDiperpanjang = rekom === 'diperpanjang';
    const custom = isDiperpanjang && dur && !['3', '6', '12'].includes(dur);
    const durHtml = n => {
      const on = isDiperpanjang && dur === n;
      if (!decided) return `<b>${n}</b>`;
      if (on) return `<b>${n}</b>`;
      if (n === '3' && custom) return `<span class="im-dur"><span class="im-x">3</span><span class="im-over">${esc(dur)}</span></span>`;
      return `<span class="im-x">${n}</span>`;
    };

    return `
    <div class="im-memo">
      <div class="im-title">INTERNAL MEMO</div>
      <div class="im-number">${esc(k.nomor_memo || '—/A.01/HRD/—/—')}</div>

      <table class="im-t">
        <tr><td class="l">Kepada</td><td class="c">:</td><td>${kepadaHtml(k.kepada_jabatan)}${k.kepada_nama ? '<br>Up. <b>' + esc(tc(k.kepada_nama)) + '</b>' : ''}</td></tr>
        <tr><td class="l">Dari</td><td class="c">:</td><td>${esc(k.dari || 'Dept. HCS')}</td></tr>
        <tr><td class="l">Perihal</td><td class="c">:</td><td>Masa Berakhirnya Kontrak Kerja</td></tr>
      </table>

      <p>Dengan hormat,<br>Dengan ini kami informasikan, bahwa berdasarkan data perjanjian kerja karyawan yang tersebut di bawah ini telah berakhir masa perjanjian kontraknya;</p>

      <table class="im-t">
        <tr><td class="l">Nama</td><td class="c">:</td><td><b>${esc(tc(k.nama_snapshot))}</b></td></tr>
        <tr><td class="l">Unit</td><td class="c">:</td><td>${esc(k.unit_snapshot || '-')}</td></tr>
        <tr><td class="l">Bagian</td><td class="c">:</td><td>${k.bagian_master ? esc(tc(k.bagian_master)) : '-'}</td></tr>
        <tr><td class="l">Tanggal Masuk</td><td class="c">:</td><td>${tgl(k.tanggal_masuk)}</td></tr>
        ${rows}
        ${nextRow}
      </table>

      <p>Untuk selanjutnya apabila ${bd(rekom === 'diperpanjang', 'diperpanjang')} ( ${durHtml('3')} / ${durHtml('6')} / ${durHtml('12')} bulan ) / ${bd(rekom === 'tidak_diperpanjang', 'Tidak diperpanjang')} / ${bd(rekom === 'karyawan_tetap', 'Diusulkan sebagai karyawan tetap')}, dilengkapi dengan pengisian form sebagaimana terlampir. Balasan internal memo maksimal 30 hari sebelum kontrak karyawan berakhir, jika melebihi batas waktu yang telah ditetapkan maka hal - hal yang berkaitan dengan legalitas karyawan (status kekaryawanan) menjadi tanggungan Departemen.</p>
      <p>Demikian pemberitahuan dari kami atas perhatian dan kerjasamanya kami sampaikan terima kasih.</p>

      <div class="im-sign">
        <div>Surabaya, ${tgl(k.tanggal_memo || new Date().toISOString(), false)}<br>Hormat Saya,</div>
        <div class="im-signbox">
          ${k.hcs_signature_data ? `<img class="im-sigimg" src="${k.hcs_signature_data}" alt="Tanda tangan">` : '<span class="im-sigspace"></span>'}
          <div class="im-name">${k.hcs_penandatangan_nama ? esc(tc(k.hcs_penandatangan_nama)) : '____________________'}</div>
          <div class="im-role">HCS Supervisor</div>
        </div>
      </div>
    </div>`;
  }

  // Tanda tangan dari kanvas sering punya ruang kosong di sisi gambar, sehingga coretannya tidak pas di tengah.
  // Potong area kosong (transparan/putih) supaya coretan benar-benar berada di tengah di atas nama.
  function trimSignature(img) {
    if (img.dataset.trimmed) return;
    img.dataset.trimmed = '1';
    try {
      const w = img.naturalWidth, h = img.naturalHeight;
      if (!w || !h) return;
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, w, h).data;
      let x0 = w, y0 = h, x1 = -1, y1 = -1;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (d[i + 3] > 20 && !(d[i] > 240 && d[i + 1] > 240 && d[i + 2] > 240)) {
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
      if (x1 < 0) return;
      const pad = 4;
      x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
      const c2 = document.createElement('canvas'); c2.width = x1 - x0 + 1; c2.height = y1 - y0 + 1;
      c2.getContext('2d').drawImage(c, x0, y0, c2.width, c2.height, 0, 0, c2.width, c2.height);
      img.src = c2.toDataURL('image/png');
    } catch (e) { /* biarkan gambar apa adanya */ }
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('load', e => {
      if (e.target && e.target.classList && e.target.classList.contains('im-sigimg')) trimSignature(e.target);
    }, true);
  }

  if (typeof document !== 'undefined') { const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); }
  root.KontrakMemo = { css: CSS, html, tgl, tc };
  if (typeof module !== 'undefined') module.exports = root.KontrakMemo;
})(typeof window !== 'undefined' ? window : globalThis);
