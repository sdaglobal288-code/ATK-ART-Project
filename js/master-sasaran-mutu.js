// =====================================
// MASTER SASARAN MUTU (FQMR 018)
// Tabel: master_sasaran_mutu (sql/master_sasaran_mutu_schema.sql)
// =====================================
const user = JSON.parse(sessionStorage.getItem("user"));
if (!user) location.href = "login.html";
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const norm = s => String(s ?? "").replace(/\s+/g, " ").trim();
const pctv = v => { const x = String(v ?? "").trim(); return /^\d+([.,]\d+)?$/.test(x) ? x + "%" : x; };
const num = v => parseFloat(String(v ?? "").replace("%", "").replace(",", "."));

let SM = [], editId = null;

function tutup() { $("modalSM").classList.remove("active"); editId = null; }
$("modalSM").addEventListener("click", e => { if (e.target === $("modalSM")) tutup(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") tutup(); });

async function muat() {
  const a = await supabaseClient.from("master_sasaran_mutu").select("*").order("urutan", { ascending: true });
  if (a.error) {
    $("tableSM").querySelector("tbody").innerHTML = `<tr><td colspan="6" class="empty-state">⚠ Gagal memuat: ${esc(a.error.message)}<br>Sudah menjalankan sql/master_sasaran_mutu_schema.sql?</td></tr>`;
    return;
  }
  SM = a.data || [];
  // filter departemen
  const dept = [...new Set(SM.map(x => x.departemen))].sort(), pd = $("fDept").value;
  $("fDept").innerHTML = `<option value="">Semua departemen</option>` + dept.map(d => `<option ${d === pd ? "selected" : ""}>${esc(d)}</option>`).join("");
  let dl = [...dept];
  try { const d = await supabaseClient.from("master_departemen").select("nama_departemen"); dl = [...new Set([...dl, ...(d.data || []).map(x => x.nama_departemen)])]; } catch (e) {}
  $("dlDept").innerHTML = dl.map(x => `<option value="${esc(x)}">`).join("");
  gambar();
}

function gambar() {
  const q = $("cari").value.trim().toLowerCase(), d = $("fDept").value;
  const list = SM.filter(x => (!d || x.departemen === d) && (!q || x.nama.toLowerCase().includes(q)));
  $("totalBadge").textContent = `${list.length} item`;
  const tb = $("tableSM").querySelector("tbody");
  if (!list.length) { tb.innerHTML = `<tr><td colspan="6" class="empty-state">${SM.length ? "Tidak ada yang cocok." : "Belum ada sasaran mutu. Klik “Tambah Sasaran Mutu” atau Import Excel."}</td></tr>`; return; }
  tb.innerHTML = list.map((x, i) => {
    return `<tr><td class="no">${i + 1}</td><td>${esc(x.departemen)}</td><td>${esc(x.nama)}</td><td>${esc(pctv(x.target))}</td>
     <td><span class="pill">${x.periode_bulan} bulan</span></td>
     <td><div class="actions-cell"><button class="btn-edit" onclick="ubah('${x.id}')">✏ Edit</button><button class="btn-delete" onclick="hapus('${x.id}')">🗑 Hapus</button></div></td></tr>`;
  }).join("");
}
["cari", "fDept"].forEach(id => $(id).addEventListener("input", gambar));

// ---------- tambah / edit ----------
function bukaTambah() {
  editId = null; $("formSM").reset(); if ($("fDept").value) $("dept").value = $("fDept").value;
  $("judulForm").textContent = "➕ Tambah Sasaran Mutu"; $("modalSM").classList.add("active"); $("nama").focus();
}
function ubah(id) {
  const x = SM.find(r => r.id === id); if (!x) return; editId = id;
  $("dept").value = x.departemen; $("nama").value = x.nama; $("target").value = pctv(x.target); $("periode").value = String(x.periode_bulan);
  $("judulForm").textContent = "✏ Edit Sasaran Mutu"; $("modalSM").classList.add("active");
}
$("formSM").addEventListener("submit", async e => {
  e.preventDefault();
  const row = { departemen: norm($("dept").value), nama: norm($("nama").value), target: pctv(norm($("target").value)), periode_bulan: +$("periode").value };
  if (!row.departemen || !row.nama || !row.target) return alert("Departemen, sasaran mutu, dan target wajib diisi.");
  if (SM.some(x => x.id !== editId && x.departemen.toLowerCase() === row.departemen.toLowerCase() && x.nama.toLowerCase() === row.nama.toLowerCase())) return alert("Sasaran mutu ini sudah ada di departemen tersebut.");
  const b = $("btnSimpan"); b.disabled = true;
  try {
    const q = editId ? await supabaseClient.from("master_sasaran_mutu").update(row).eq("id", editId)
      : await supabaseClient.from("master_sasaran_mutu").insert([{ ...row, urutan: SM.reduce((m, x) => Math.max(m, x.urutan || 0), 0) + 1, created_by: user.nama }]);
    if (q.error) throw q.error;
    const lagi = !editId; tutup(); await muat(); if (lagi) { bukaTambah(); $("dept").value = row.departemen; }
  } catch (err) { alert(err.message); } finally { b.disabled = false; }
});
async function hapus(id) {
  if (!confirm("Hapus sasaran mutu ini ?")) return;
  const { error } = await supabaseClient.from("master_sasaran_mutu").delete().eq("id", id);
  if (error) return alert(error.message); await muat();
}

// ---------- excel ----------
function exportExcel() {
  if (!SM.length) return alert("Belum ada data untuk diexport.");
  const rows = SM.map(x => ({ DEPARTEMEN: x.departemen, "SASARAN MUTU": x.nama, TARGET: pctv(x.target), "PERIODE (BULAN)": x.periode_bulan }));
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), "Sasaran Mutu");
  XLSX.writeFile(wb, `Master_Sasaran_Mutu_${new Date().toISOString().slice(0, 10)}.xlsx`);
}
function unduhTemplate() {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([{ DEPARTEMEN: "HCS", "SASARAN MUTU": "(isi sasaran mutu)", TARGET: "100%", "PERIODE (BULAN)": 6 }]), "Sasaran Mutu");
  XLSX.writeFile(wb, "Template_Master_Sasaran_Mutu.xlsx");
}
$("fileImport").addEventListener("change", async e => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const wb = XLSX.read(await f.arrayBuffer(), { type: "array" });
    const raw = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
    const rows = raw.map(r => ({ departemen: norm(r.DEPARTEMEN ?? r.Departemen), nama: norm(r["SASARAN MUTU"] ?? r["Sasaran Mutu"]), target: pctv(norm(r.TARGET ?? r.Target)),
      periode_bulan: +(r["PERIODE (BULAN)"] ?? r.PERIODE ?? r.Periode ?? 6) === 3 ? 3 : 6 }))
      .filter(r => r.departemen && r.nama && r.target && r.nama !== "(isi sasaran mutu)");
    if (!rows.length) return alert("Tidak ada baris valid. Kolom wajib: DEPARTEMEN, SASARAN MUTU, TARGET, PERIODE (BULAN) 3 atau 6.");
    if (!confirm(`${rows.length} baris terbaca. Tambahkan ke master? (yang sudah ada dilewati)`)) return;
    const ada = new Set(SM.map(x => x.departemen.toLowerCase() + "|" + x.nama.toLowerCase())); let u = SM.reduce((m, x) => Math.max(m, x.urutan || 0), 0) + 1, lewat = 0; const payload = [];
    rows.forEach(r => { const k = r.departemen.toLowerCase() + "|" + r.nama.toLowerCase(); if (ada.has(k)) { lewat++; return; } ada.add(k); payload.push({ ...r, urutan: u++, created_by: user.nama }); });
    if (payload.length) { const { error } = await supabaseClient.from("master_sasaran_mutu").insert(payload); if (error) throw error; }
    await muat(); alert(`${payload.length} sasaran mutu ditambahkan` + (lewat ? `, ${lewat} dilewati karena sudah ada.` : "."));
  } catch (err) { alert("Gagal import: " + err.message); } finally { e.target.value = ""; }
});
document.addEventListener("DOMContentLoaded", muat);
