// =====================================
// MASTER KOMPETENSI
// Tabel: master_kompetensi (lihat sql/master_kompetensi_schema.sql)
// =====================================
const user = JSON.parse(sessionStorage.getItem("user"));
if (!user) location.href = "login.html";

const TB = "master_kompetensi";
const KAT_DEFAULT = ["Soft Skill", "Hard Skill Umum", "Hard Skill Khusus"];
let semua = [], editId = null;

const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const norm = s => String(s ?? "").replace(/\s+/g, " ").trim();
const kunci = (k, n) => norm(k).toLowerCase() + "|" + norm(n).toLowerCase();
const $ = id => document.getElementById(id);

function tutup(id) { $(id).classList.remove("active"); editId = null; }
["modalKomp", "modalBanyak"].forEach(id => $(id).addEventListener("click", e => { if (e.target === $(id)) tutup(id); }));
document.addEventListener("keydown", e => { if (e.key === "Escape") ["modalKomp", "modalBanyak"].forEach(tutup); });

function urutKategori() {
  const ada = [...new Set(semua.map(x => x.kategori))];
  const rank = k => { const i = KAT_DEFAULT.findIndex(d => d.toLowerCase() === k.toLowerCase()); return i < 0 ? 99 : i; };
  return ada.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
}
function isiDatalist() {
  const k = [...new Set([...KAT_DEFAULT, ...semua.map(x => x.kategori)])];
  $("dlKat").innerHTML = k.map(x => `<option value="${esc(x)}">`).join("");
}

async function muat() {
  const { data, error } = await supabaseClient.from(TB).select("*").order("urutan", { ascending: true });
  if (error) {
    $("tableKomp").querySelector("tbody").innerHTML =
      `<tr><td colspan="3" class="empty-state">⚠ Gagal memuat: ${esc(error.message)}<br>Sudah menjalankan sql/master_kompetensi_schema.sql di Supabase?</td></tr>`;
    return;
  }
  semua = data || [];
  isiDatalist();
  gambar();
}

function gambar() {
  const q = $("cari").value.trim().toLowerCase();
  const list = semua.filter(x => !q || (x.nama + " " + x.kategori).toLowerCase().includes(q));
  $("totalBadge").textContent = `${list.length} item`;
  const tb = $("tableKomp").querySelector("tbody");
  if (!list.length) { tb.innerHTML = `<tr><td colspan="3" class="empty-state">${semua.length ? "Tidak ada yang cocok." : "Belum ada kompetensi. Klik “Tambah Kompetensi”, “Tempel Banyak”, atau Import Excel."}</td></tr>`; return; }
  let html = "", no = 0;
  urutKategori().forEach(k => {
    const isi = list.filter(x => x.kategori === k);
    if (!isi.length) return;
    html += `<tr class="grp"><td colspan="3">${esc(k)} · ${isi.length}</td></tr>`;
    isi.forEach(x => {
      no++;
      html += `<tr><td class="no">${no}</td><td>${esc(x.nama)}</td><td><div class="actions-cell">
        <button class="btn-edit" onclick="ubah('${x.id}')">✏ Edit</button>
        <button class="btn-delete" onclick="hapus('${x.id}')">🗑 Hapus</button></div></td></tr>`;
    });
  });
  tb.innerHTML = html;
}
$("cari").addEventListener("input", gambar);

const urutBerikut = () => semua.reduce((m, x) => Math.max(m, x.urutan || 0), 0) + 1;

// ---------- tambah / edit satu ----------
function bukaTambah() {
  editId = null; $("formKomp").reset();
  $("judulForm").textContent = "➕ Tambah Kompetensi";
  $("modalKomp").classList.add("active"); $("kategori").focus();
}
function ubah(id) {
  const x = semua.find(r => r.id === id); if (!x) return;
  editId = id; $("kategori").value = x.kategori; $("nama").value = x.nama;
  $("judulForm").textContent = "✏ Edit Kompetensi";
  $("modalKomp").classList.add("active"); $("nama").focus();
}
$("formKomp").addEventListener("submit", async e => {
  e.preventDefault();
  const kat = norm($("kategori").value), nama = norm($("nama").value);
  if (!kat || !nama) return alert("Kategori dan kompetensi wajib diisi.");
  if (semua.some(x => x.id !== editId && kunci(x.kategori, x.nama) === kunci(kat, nama))) return alert("Kompetensi ini sudah ada di kategori tersebut.");
  const b = $("btnSimpan"); b.disabled = true;
  try {
    const q = editId
      ? await supabaseClient.from(TB).update({ kategori: kat, nama }).eq("id", editId)
      : await supabaseClient.from(TB).insert([{ kategori: kat, nama, urutan: urutBerikut(), created_by: user.nama }]);
    if (q.error) throw q.error;
    const lagi = !editId;
    tutup("modalKomp"); await muat();
    if (lagi) { bukaTambah(); $("kategori").value = kat; $("nama").focus(); }   // lanjut ketik berikutnya, kategori tetap
  } catch (err) { alert(err.message); } finally { b.disabled = false; }
});

async function hapus(id) {
  if (!confirm("Hapus kompetensi ini?")) return;
  const { error } = await supabaseClient.from(TB).delete().eq("id", id);
  if (error) return alert(error.message);
  await muat();
}

// ---------- tempel banyak ----------
function bukaBanyak() { $("formBanyak").reset(); $("hitungBanyak").textContent = "0 baris"; $("modalBanyak").classList.add("active"); $("katBanyak").focus(); }
const barisBanyak = () => $("isiBanyak").value.split(/\r?\n/).map(norm).filter(Boolean);
$("isiBanyak").addEventListener("input", () => $("hitungBanyak").textContent = barisBanyak().length + " baris");
$("formBanyak").addEventListener("submit", async e => {
  e.preventDefault();
  const kat = norm($("katBanyak").value), baris = barisBanyak();
  if (!kat || !baris.length) return alert("Isi kategori dan minimal satu baris.");
  const b = $("btnSimpanBanyak"); b.disabled = true;
  try { const r = await simpanBanyak(baris.map(n => ({ kategori: kat, nama: n }))); tutup("modalBanyak"); await muat(); alert(r); }
  catch (err) { alert(err.message); } finally { b.disabled = false; }
});

// simpan daftar {kategori,nama}; yang sudah ada dilewati
async function simpanBanyak(rows) {
  const ada = new Set(semua.map(x => kunci(x.kategori, x.nama)));
  let u = urutBerikut(), lewat = 0; const payload = [];
  rows.forEach(r => {
    const k = kunci(r.kategori, r.nama);
    if (ada.has(k)) { lewat++; return; }
    ada.add(k); payload.push({ kategori: norm(r.kategori), nama: norm(r.nama), urutan: u++, created_by: user.nama });
  });
  if (payload.length) { const { error } = await supabaseClient.from(TB).insert(payload); if (error) throw error; }
  return `${payload.length} kompetensi ditambahkan` + (lewat ? `, ${lewat} dilewati karena sudah ada.` : ".");
}

// ---------- excel ----------
function exportExcel() {
  if (!semua.length) return alert("Belum ada data untuk diexport.");
  const rows = [];
  urutKategori().forEach(k => semua.filter(x => x.kategori === k).forEach(x => rows.push({ KATEGORI: x.kategori, KOMPETENSI: x.nama })));
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), "Master Kompetensi");
  XLSX.writeFile(wb, `Master_Kompetensi_${new Date().toISOString().slice(0, 10)}.xlsx`);
}
function unduhTemplate() {
  const rows = [{ KATEGORI: "Soft Skill", KOMPETENSI: "(isi nama kompetensi)" }, { KATEGORI: "Hard Skill Umum", KOMPETENSI: "" }, { KATEGORI: "Hard Skill Khusus", KOMPETENSI: "" }];
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), "Master Kompetensi");
  XLSX.writeFile(wb, "Template_Master_Kompetensi.xlsx");
}
$("fileImport").addEventListener("change", async e => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const wb = XLSX.read(await f.arrayBuffer(), { type: "array" });
    const raw = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
    const rows = raw.map(r => ({
      kategori: norm(r.KATEGORI ?? r.Kategori ?? r.kategori),
      nama: norm(r.KOMPETENSI ?? r.Kompetensi ?? r.kompetensi ?? r.NAMA ?? r.nama)
    })).filter(r => r.kategori && r.nama && r.nama !== "(isi nama kompetensi)");
    if (!rows.length) return alert("Tidak ada baris valid. Pastikan kolom KATEGORI dan KOMPETENSI terisi.");
    if (!confirm(`${rows.length} baris terbaca. Tambahkan ke master? (yang sudah ada dilewati)`)) return;
    const r = await simpanBanyak(rows); await muat(); alert(r);
  } catch (err) { alert("Gagal import: " + err.message); } finally { e.target.value = ""; }
});

document.addEventListener("DOMContentLoaded", muat);
