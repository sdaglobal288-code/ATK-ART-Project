// =====================================
// MASTER SASARAN MUTU (FQMR 018)
// Tabel: master_sasaran_mutu, sasaran_mutu_capaian (sql/master_sasaran_mutu_schema.sql)
// =====================================
const user = JSON.parse(sessionStorage.getItem("user"));
if (!user) location.href = "login.html";
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const norm = s => String(s ?? "").replace(/\s+/g, " ").trim();
const num = v => parseFloat(String(v ?? "").replace("%", "").replace(",", "."));

// label kolom periode: 6 bulan = 2 kolom, 3 bulan = 4 kolom
const BLN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
function kolom(bulan) {
  const n = 12 / bulan;
  return Array.from({ length: n }, (_, i) => ({ ke: i + 1, label: `${BLN[i * bulan]}–${BLN[i * bulan + bulan - 1]}` }));
}

let SM = [], CAP = {}, editId = null;      // CAP["sasaranId|tahun|ke"] = {nilai}
const Y = new Date().getFullYear();

function tutup() { $("modalSM").classList.remove("active"); editId = null; }
$("modalSM").addEventListener("click", e => { if (e.target === $("modalSM")) tutup(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") tutup(); });

async function muat() {
  const a = await supabaseClient.from("master_sasaran_mutu").select("*").order("urutan", { ascending: true });
  if (a.error) {
    $("tableSM").querySelector("tbody").innerHTML = `<tr><td colspan="8" class="empty-state">⚠ Gagal memuat: ${esc(a.error.message)}<br>Sudah menjalankan sql/master_sasaran_mutu_schema.sql?</td></tr>`;
    return;
  }
  SM = a.data || [];
  const b = await supabaseClient.from("sasaran_mutu_capaian").select("*");
  CAP = {}; (b.data || []).forEach(r => CAP[`${r.sasaran_id}|${r.tahun}|${r.periode_ke}`] = r);
  // filter departemen & tahun
  const dept = [...new Set(SM.map(x => x.departemen))].sort(), pd = $("fDept").value;
  $("fDept").innerHTML = `<option value="">Semua departemen</option>` + dept.map(d => `<option ${d === pd ? "selected" : ""}>${esc(d)}</option>`).join("");
  const ty = [...new Set([Y, ...(b.data || []).map(r => r.tahun)])].sort().reverse(), pt = $("fTahun").value || String(Y);
  $("fTahun").innerHTML = ty.map(t => `<option ${String(t) === pt ? "selected" : ""}>${t}</option>`).join("");
  let dl = [...dept];
  try { const d = await supabaseClient.from("master_departemen").select("nama_departemen"); dl = [...new Set([...dl, ...(d.data || []).map(x => x.nama_departemen)])]; } catch (e) {}
  $("dlDept").innerHTML = dl.map(x => `<option value="${esc(x)}">`).join("");
  gambar();
}

function status(x, tahun) {
  const ks = kolom(x.periode_bulan).map(k => CAP[`${x.id}|${tahun}|${k.ke}`]?.nilai).filter(v => v !== undefined && v !== null && v !== "");
  if (!ks.length) return "–";
  return num(ks[ks.length - 1]) >= num(x.target) ? "OK" : "Belum tercapai";
}
const kelas = (nilai, target) => !nilai ? "" : (num(nilai) >= num(target) ? "ok" : "no");

function gambar() {
  const q = $("cari").value.trim().toLowerCase(), d = $("fDept").value, tahun = $("fTahun").value || String(Y);
  const list = SM.filter(x => (!d || x.departemen === d) && (!q || x.nama.toLowerCase().includes(q)));
  $("totalBadge").textContent = `${list.length} item`;
  const tb = $("tableSM").querySelector("tbody");
  if (!list.length) { tb.innerHTML = `<tr><td colspan="8" class="empty-state">${SM.length ? "Tidak ada yang cocok." : "Belum ada sasaran mutu. Klik “Tambah Sasaran Mutu” atau Import Excel."}</td></tr>`; return; }
  tb.innerHTML = list.map((x, i) => {
    const st = status(x, tahun);
    return `<tr><td class="no">${i + 1}</td><td>${esc(x.departemen)}</td><td>${esc(x.nama)}</td><td>${esc(x.target)}</td>
     <td><span class="pill">${x.periode_bulan} bulan</span></td>
     <td><div class="cap">${kolom(x.periode_bulan).map(k => { const v = CAP[`${x.id}|${tahun}|${k.ke}`]?.nilai ?? "";
        return `<label>${k.label}<input class="${kelas(v, x.target)}" value="${esc(v)}" placeholder="–" data-id="${x.id}" data-ke="${k.ke}" onchange="simpanCap(this)"></label>`; }).join("")}</div></td>
     <td class="${st === "OK" ? "st-ok" : st === "–" ? "" : "st-no"}">${st}</td>
     <td><div class="actions-cell"><button class="btn-edit" onclick="ubah('${x.id}')">✏ Edit</button><button class="btn-delete" onclick="hapus('${x.id}')">🗑 Hapus</button></div></td></tr>`;
  }).join("");
}
["cari", "fDept", "fTahun"].forEach(id => $(id).addEventListener("input", gambar));

// pencapaian disimpan saat kolom ditinggalkan
async function simpanCap(el) {
  const id = el.dataset.id, ke = +el.dataset.ke, tahun = +$("fTahun").value, nilai = norm(el.value);
  const { data, error } = await supabaseClient.from("sasaran_mutu_capaian")
    .upsert({ sasaran_id: id, tahun, periode_ke: ke, nilai, updated_by: user.nama, updated_at: new Date().toISOString() }, { onConflict: "sasaran_id,tahun,periode_ke" }).select();
  if (error) { alert("Gagal simpan pencapaian: " + error.message); return; }
  CAP[`${id}|${tahun}|${ke}`] = { nilai }; gambar();
}

// ---------- tambah / edit ----------
function bukaTambah() {
  editId = null; $("formSM").reset(); if ($("fDept").value) $("dept").value = $("fDept").value;
  $("judulForm").textContent = "➕ Tambah Sasaran Mutu"; $("modalSM").classList.add("active"); $("nama").focus();
}
function ubah(id) {
  const x = SM.find(r => r.id === id); if (!x) return; editId = id;
  $("dept").value = x.departemen; $("nama").value = x.nama; $("target").value = x.target; $("periode").value = String(x.periode_bulan);
  $("judulForm").textContent = "✏ Edit Sasaran Mutu"; $("modalSM").classList.add("active");
}
$("formSM").addEventListener("submit", async e => {
  e.preventDefault();
  const row = { departemen: norm($("dept").value), nama: norm($("nama").value), target: norm($("target").value), periode_bulan: +$("periode").value };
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
  if (!confirm("Hapus sasaran mutu ini beserta seluruh pencapaiannya?")) return;
  const { error } = await supabaseClient.from("master_sasaran_mutu").delete().eq("id", id);
  if (error) return alert(error.message); await muat();
}

// ---------- excel ----------
function exportExcel() {
  if (!SM.length) return alert("Belum ada data untuk diexport.");
  const tahun = $("fTahun").value || String(Y);
  const rows = SM.map(x => { const r = { DEPARTEMEN: x.departemen, "SASARAN MUTU": x.nama, TARGET: x.target, "PERIODE (BULAN)": x.periode_bulan };
    kolom(x.periode_bulan).forEach(k => r[`${k.label} ${tahun}`] = CAP[`${x.id}|${tahun}|${k.ke}`]?.nilai ?? ""); return r; });
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), "Sasaran Mutu");
  XLSX.writeFile(wb, `Master_Sasaran_Mutu_${tahun}.xlsx`);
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
    const rows = raw.map(r => ({ departemen: norm(r.DEPARTEMEN ?? r.Departemen), nama: norm(r["SASARAN MUTU"] ?? r["Sasaran Mutu"]), target: norm(r.TARGET ?? r.Target),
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
