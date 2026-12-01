// =====================================
// MASTER AREA / RUANGAN
// Tabel: master_area_ruangan (lihat sql/master_area_ruangan_schema.sql)
// =====================================
const user = JSON.parse(sessionStorage.getItem("user"));
if (!user) location.href = "login.html";

const TB = "master_area_ruangan";
const KAT_DEFAULT = [];
let semua = [], editId = null, depExtra = [];

const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const norm = s => String(s ?? "").replace(/\s+/g, " ").trim();
const kunci = (k, n) => norm(k).toLowerCase() + "|" + norm(n).toLowerCase();
const $ = id => document.getElementById(id);

function tutup(id) { $(id).classList.remove("active"); editId = null; }
["modalArea", "modalBanyak"].forEach(id => $(id).addEventListener("click", e => { if (e.target === $(id)) tutup(id); }));
document.addEventListener("keydown", e => { if (e.key === "Escape") ["modalArea", "modalBanyak"].forEach(tutup); });

function urutDep() {
  const ada = [...new Set(semua.map(x => x.departemen))];
  const rank = k => { const i = KAT_DEFAULT.findIndex(d => d.toLowerCase() === k.toLowerCase()); return i < 0 ? 99 : i; };
  return ada.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
}
function isiDatalist() {
  const k = [...new Set([...KAT_DEFAULT, ...semua.map(x => x.departemen), ...depExtra])];
  $("dlDep").innerHTML = k.map(x => `<option value="${esc(x)}">`).join("");
}

async function muat() {
  const { data, error } = await supabaseClient.from(TB).select("*").order("urutan", { ascending: true });
  if (error) {
    $("tableArea").querySelector("tbody").innerHTML =
      `<tr><td colspan="3" class="empty-state">⚠ Gagal memuat: ${esc(error.message)}<br>Sudah menjalankan sql/master_area_ruangan_schema.sql di Supabase?</td></tr>`;
    return;
  }
  semua = data || [];
  try { const [a, b] = await Promise.all([supabaseClient.from("master_departemen").select("nama_departemen"), supabaseClient.from("master_sasaran_mutu").select("departemen")]);
    depExtra = [...new Set([...(a.data || []).map(x => x.nama_departemen), ...(b.data || []).map(x => x.departemen)].filter(Boolean))].sort(); } catch (e) { }
  isiDatalist();
  gambar();
}

function gambar() {
  const q = $("cari").value.trim().toLowerCase();
  const list = semua.filter(x => !q || (x.nama + " " + x.departemen).toLowerCase().includes(q));
  $("totalBadge").textContent = `${list.length} item`;
  const tb = $("tableArea").querySelector("tbody");
  if (!list.length) { tb.innerHTML = `<tr><td colspan="3" class="empty-state">${semua.length ? "Tidak ada yang cocok." : "Belum ada area. Klik “Tambah Area”, “Tempel Banyak”, atau Import Excel."}</td></tr>`; return; }
  let html = "", no = 0;
  urutDep().forEach(k => {
    const isi = list.filter(x => x.departemen === k);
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
  editId = null; $("formArea").reset();
  $("judulForm").textContent = "➕ Tambah Area";
  $("modalArea").classList.add("active"); $("departemen").focus();
}
function ubah(id) {
  const x = semua.find(r => r.id === id); if (!x) return;
  editId = id; $("departemen").value = x.departemen; $("nama").value = x.nama;
  $("judulForm").textContent = "✏ Edit Area";
  $("modalArea").classList.add("active"); $("nama").focus();
}
$("formArea").addEventListener("submit", async e => {
  e.preventDefault();
  const kat = norm($("departemen").value), nama = norm($("nama").value);
  if (!kat || !nama) return alert("Departemen dan area wajib diisi.");
  if (semua.some(x => x.id !== editId && kunci(x.departemen, x.nama) === kunci(kat, nama))) return alert("Area ini sudah ada di departemen tersebut.");
  const b = $("btnSimpan"); b.disabled = true;
  try {
    const q = editId
      ? await supabaseClient.from(TB).update({ departemen: kat, nama }).eq("id", editId)
      : await supabaseClient.from(TB).insert([{ departemen: kat, nama, urutan: urutBerikut(), created_by: user.nama }]);
    if (q.error) throw q.error;
    const lagi = !editId;
    tutup("modalArea"); await muat();
    if (lagi) { bukaTambah(); $("departemen").value = kat; $("nama").focus(); }   // lanjut ketik berikutnya, kategori tetap
  } catch (err) { alert(err.message); } finally { b.disabled = false; }
});

async function hapus(id) {
  if (!confirm("Hapus area ini?")) return;
  const { error } = await supabaseClient.from(TB).delete().eq("id", id);
  if (error) return alert(error.message);
  await muat();
}

// ---------- tempel banyak ----------
function bukaBanyak() { $("formBanyak").reset(); $("hitungBanyak").textContent = "0 baris"; $("modalBanyak").classList.add("active"); $("depBanyak").focus(); }
const barisBanyak = () => $("isiBanyak").value.split(/\r?\n/).map(norm).filter(Boolean);
$("isiBanyak").addEventListener("input", () => $("hitungBanyak").textContent = barisBanyak().length + " baris");
$("formBanyak").addEventListener("submit", async e => {
  e.preventDefault();
  const kat = norm($("depBanyak").value), baris = barisBanyak();
  if (!kat || !baris.length) return alert("Isi departemen dan minimal satu baris.");
  const b = $("btnSimpanBanyak"); b.disabled = true;
  try { const r = await simpanBanyak(baris.map(n => ({ departemen: kat, nama: n }))); tutup("modalBanyak"); await muat(); alert(r); }
  catch (err) { alert(err.message); } finally { b.disabled = false; }
});

// simpan daftar {kategori,nama}; yang sudah ada dilewati
async function simpanBanyak(rows) {
  const ada = new Set(semua.map(x => kunci(x.departemen, x.nama)));
  let u = urutBerikut(), lewat = 0; const payload = [];
  rows.forEach(r => {
    const k = kunci(r.departemen, r.nama);
    if (ada.has(k)) { lewat++; return; }
    ada.add(k); payload.push({ departemen: norm(r.departemen), nama: norm(r.nama), urutan: u++, created_by: user.nama });
  });
  if (payload.length) { const { error } = await supabaseClient.from(TB).insert(payload); if (error) throw error; }
  return `${payload.length} area ditambahkan` + (lewat ? `, ${lewat} dilewati karena sudah ada.` : ".");
}

// ---------- excel ----------
function exportExcel() {
  if (!semua.length) return alert("Belum ada data untuk diexport.");
  const rows = [];
  urutDep().forEach(k => semua.filter(x => x.departemen === k).forEach(x => rows.push({ DEPARTEMEN: x.departemen, AREA: x.nama })));
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), "Master Area");
  XLSX.writeFile(wb, `Master_Area_${new Date().toISOString().slice(0, 10)}.xlsx`);
}
function unduhTemplate() {
  const rows = [{ DEPARTEMEN: "HCS", AREA: "(isi nama area / ruangan)" }, { DEPARTEMEN: "HCS", AREA: "" }];
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), "Master Area");
  XLSX.writeFile(wb, "Template_Master_Area.xlsx");
}
$("fileImport").addEventListener("change", async e => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const wb = XLSX.read(await f.arrayBuffer(), { type: "array" });
    const raw = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
    const rows = raw.map(r => ({
      departemen: norm(r.DEPARTEMEN ?? r.Departemen ?? r.departemen),
      nama: norm(r.AREA ?? r.Area ?? r.area ?? r.NAMA ?? r.nama)
    })).filter(r => r.departemen && r.nama && r.nama !== "(isi nama area / ruangan)");
    if (!rows.length) return alert("Tidak ada baris valid. Pastikan kolom DEPARTEMEN dan AREA terisi.");
    if (!confirm(`${rows.length} baris terbaca. Tambahkan ke master? (yang sudah ada dilewati)`)) return;
    const r = await simpanBanyak(rows); await muat(); alert(r);
  } catch (err) { alert("Gagal import: " + err.message); } finally { e.target.value = ""; }
});

document.addEventListener("DOMContentLoaded", muat);
