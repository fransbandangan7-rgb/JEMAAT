// ====== ISI DENGAN DATA PROYEK SUPABASE-MU (Project Settings > API) ======
const SUPABASE_URL = "https://jrvqqyxcorwrbfoyguil.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_v5Gp_2P3VcZTuapZsEssbg_FDEDyrbY";
// Jangan pernah memakai kunci service_role di sini.
// =========================================================================

// ====== DATA CONTOH (dipakai otomatis kalau kunci Supabase di atas belum diisi) ======
const geser = (hari, tahun) => { const n = new Date(); n.setDate(n.getDate()+hari); const p = x => String(x).padStart(2,"0"); return (n.getFullYear()-tahun)+"-"+p(n.getMonth()+1)+"-"+p(n.getDate()); };
const sen = -((new Date().getDay()+6)%7);
let store = [
 {id:1,nama:"Yohanes Pasalli",tanggal_lahir:geser(0,34),jenis_kelamin:"Laki-laki",no_hp:"0812-0000-0001",wilayah:"Wilayah 1",alamat:"Jl. Contoh No. 1"},
 {id:2,nama:"Maria Tandirerung",tanggal_lahir:geser(sen,27),jenis_kelamin:"Perempuan",no_hp:"0812-0000-0002",wilayah:"Wilayah 2",alamat:"Jl. Contoh No. 2"},
 {id:3,nama:"Daniel Mangiri",tanggal_lahir:geser(sen+6,52),jenis_kelamin:"Laki-laki",no_hp:"0812-0000-0003",wilayah:"Wilayah 1",alamat:"Jl. Contoh No. 3"},
 {id:4,nama:"Ruth Palembangan",tanggal_lahir:geser(sen+9,19),jenis_kelamin:"Perempuan",no_hp:"0812-0000-0004",wilayah:"Wilayah 3",alamat:"Jl. Contoh No. 4"},
 {id:5,nama:"Petrus Lembang",tanggal_lahir:geser(120,45),jenis_kelamin:"Laki-laki",no_hp:"0812-0000-0005",wilayah:"Wilayah 2",alamat:"Jl. Contoh No. 5"},
 {id:6,nama:"Sarah Rante",tanggal_lahir:geser(200,8),jenis_kelamin:"Perempuan",no_hp:"",wilayah:"Wilayah 3",alamat:"Jl. Contoh No. 6"}
];
let nid = 100;
let logs = [{id:1,waktu:new Date(Date.now()-86400000).toISOString(),aksi:"INSERT",nama:"Sarah Rante",oleh:"admin@gereja.test"}];
const catat = (aksi, nama) => logs.unshift({id:Date.now(),waktu:new Date().toISOString(),aksi,nama,oleh:"admin@gereja.test"});
const cari = id => store.find(x => String(x.id) === String(id));
let masukContoh = false;
const dbContoh = {
 auth:{getSession:async()=>({data:{session:masukContoh?{}:null}}),signOut:async()=>{masukContoh=false;return{}},signInWithPassword:async c=>{if(!c.email||!c.password)return{error:{message:"isi email dan kata sandi."}};masukContoh=true;return{}}},
 from:tbl => tbl === "log_perubahan" ? {select:()=>({order:()=>({limit:async()=>({data:[...logs]})})})} : ({
  select:()=>({order:async()=>({data:[...store].sort((a,b)=>a.nama.localeCompare(b.nama))})}),
  insert:async r=>{store.push({id:++nid,...r});catat("INSERT",r.nama);return{}},
  update:r=>({eq:async(k,id)=>{const o=cari(id);store=store.map(x=>String(x.id)===String(id)?{...x,...r}:x);catat("UPDATE",o?o.nama:r.nama);return{}}}),
  delete:()=>({eq:async(k,id)=>{const o=cari(id);store=store.filter(x=>String(x.id)!==String(id));catat("DELETE",o&&o.nama);return{}}})
 })
};

// Kalau kunci belum diisi, web berjalan dalam mode pratinjau dengan data contoh.
const belumIsi = SUPABASE_URL.includes("XXXXXXXX") || SUPABASE_ANON_KEY.startsWith("ISI_") || typeof supabase === "undefined";
const db = belumIsi ? dbContoh : supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const $ = id => document.getElementById(id);
let semua = [];

const bulan = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const parse = s => { const [y,m,d] = s.split("-").map(Number); return new Date(y, m-1, d); };
const fmt = s => { const d = parse(s); return d.getDate()+" "+bulan[d.getMonth()]+" "+d.getFullYear(); };
const hariIni = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };

function umur(lahir){
  const t = hariIni(), l = parse(lahir);
  let u = t.getFullYear() - l.getFullYear();
  if (t < new Date(t.getFullYear(), l.getMonth(), l.getDate())) u--;
  return u;
}
function ultahBerikut(lahir){
  const t = hariIni(), l = parse(lahir);
  let d = new Date(t.getFullYear(), l.getMonth(), l.getDate());
  if (d < t) d = new Date(t.getFullYear()+1, l.getMonth(), l.getDate());
  return d;
}

// ---------- Login ----------
async function cekSesi(){
  const { data } = await db.auth.getSession();
  tampil(!!data.session);
  if (data.session) muat();
}
function tampil(masuk){
  $("loginView").classList.toggle("hidden", masuk);
  $("appView").classList.toggle("hidden", !masuk);
  $("btnLogout").classList.toggle("hidden", !masuk);
}
$("btnLogin").onclick = async () => {
  $("loginMsg").className = "msg"; $("loginMsg").textContent = "Memeriksa...";
  const { error } = await db.auth.signInWithPassword({ email: $("email").value.trim(), password: $("password").value });
  if (error){ $("loginMsg").className = "msg err"; $("loginMsg").textContent = "Gagal masuk: " + error.message; return; }
  $("loginMsg").textContent = ""; cekSesi();
};
$("btnLogout").onclick = async () => { await db.auth.signOut(); semua = []; tampil(false); };

// ---------- Data ----------
async function muat(){
  const { data, error } = await db.from("jemaat").select("*").order("nama");
  if (error){ $("formMsg").className = "msg err"; $("formMsg").textContent = "Gagal memuat: " + error.message; return; }
  semua = data; gambar(); muatRiwayat();
}

const namaHari = ["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];
function awalMinggu(off){ const t = hariIni(); const g = (t.getDay()+6)%7; return new Date(t.getFullYear(), t.getMonth(), t.getDate()-g+off*7); }
const tglPendek = d => d.getDate()+" "+bulan[d.getMonth()];
function tanya(teks, ya){
  return new Promise(res => {
    $("modalTeks").textContent = teks; $("modalYa").textContent = ya || "Ya";
    $("modal").classList.remove("hidden"); $("modalYa").focus();
    const tutup = v => { $("modal").classList.add("hidden"); $("modalYa").onclick = $("modalTidak").onclick = null; document.onkeydown = null; res(v); };
    $("modalYa").onclick = () => tutup(true); $("modalTidak").onclick = () => tutup(false);
    document.onkeydown = e => { if (e.key === "Escape") tutup(false); };
  });
}
const namaAksi = { INSERT: "Ditambah", UPDATE: "Diubah", DELETE: "Dihapus" };
async function muatRiwayat(){
  const { data, error } = await db.from("log_perubahan").select("*").order("waktu", { ascending: false }).limit(30);
  $("riwayat").innerHTML = error ? '<li class="muted">Riwayat belum aktif.</li>'
    : data.length ? data.map(r => `<li><div class="who"><strong${r.aksi === "DELETE" ? ' style="color:var(--danger)"' : ""}>${namaAksi[r.aksi] || esc(r.aksi)}: ${esc(r.nama)}</strong><small>oleh ${esc(r.oleh || "Dashboard Supabase")}</small></div><div class="when"><small>${new Date(r.waktu).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}</small></div></li>`).join("")
    : '<li class="muted">Belum ada.</li>';
}

const inisial = n => n.trim().split(/\s+/).slice(0,2).map(x => x[0].toUpperCase()).join("");
const warna = n => ["","h2","h3"][n.length % 3];
function kelompokUsia(u){return u<=12?"Anak (0-12)":u<=17?"Remaja (13-17)":u<=35?"Pemuda (18-35)":u<=59?"Dewasa (36-59)":"Lansia (60+)";}
function bar(judul, obj){
  const max = Math.max(1, ...Object.values(obj));
  return `<div><strong>${judul}</strong>` + Object.entries(obj).map(([k,v]) =>
    `<div class="bar"><span>${esc(k)}</span><i style="width:${v/max*100}%"></i><b>${v}</b></div>`).join("") + `</div>`;
}
function hitung(arr, fn){ const o = {}; arr.forEach(x => { const k = fn(x); o[k] = (o[k]||0)+1; }); return o; }

let daftarTampil = [];
function gambar(){
  const q = $("search").value.toLowerCase(), w = $("filterWil").value, urut = $("urut").value;
  const wil = [...new Set(semua.map(j => j.wilayah).filter(Boolean))].sort((a,b) => a.localeCompare(b, "id", {numeric:true}));
  $("filterWil").innerHTML = '<option value="">Semua wilayah</option>' + wil.map(x => `<option${x===w?" selected":""}>${esc(x)}</option>`).join("");

  const list = semua.filter(j => (j.nama+" "+(j.wilayah||"")).toLowerCase().includes(q) && (!w || j.wilayah === w));
  list.sort((a,b) => urut==="muda" ? umur(a.tanggal_lahir)-umur(b.tanggal_lahir)
    : urut==="tua" ? umur(b.tanggal_lahir)-umur(a.tanggal_lahir)
    : urut==="ultah" ? ultahBerikut(a.tanggal_lahir)-ultahBerikut(b.tanggal_lahir)
    : a.nama.localeCompare(b.nama));

  $("count").textContent = "(" + list.length + ")";
  daftarTampil = list;
  $("daftar").innerHTML = list.length ? list.map(j => `
    <div class="item">
      <div class="orang"><span class="av ${warna(j.nama)}">${esc(inisial(j.nama))}</span><div><strong>${esc(j.nama)}</strong><small>${esc(j.wilayah) || "-"}${j.no_hp ? ", " + esc(j.no_hp) : ""}</small></div></div>
      <div class="mid"><strong>${umur(j.tanggal_lahir)} tahun</strong><small>${fmt(j.tanggal_lahir)}</small></div>
      <div class="aksi">
        <button class="ghost small" data-edit="${j.id}">Ubah</button>
        <button class="danger" data-hapus="${j.id}">Hapus</button>
      </div>
    </div>`).join("") : `<p class="muted" style="margin:8px 0 0">Tidak ada data.</p>`;

  const t = hariIni();
  const mulai = awalMinggu(+$("rentang").value), akhir = new Date(mulai.getFullYear(), mulai.getMonth(), mulai.getDate()+6);
  $("bdayRange").textContent = "Senin " + tglPendek(mulai) + " - Minggu " + tglPendek(akhir);
  const dekat = semua.map(j => {
    const l = parse(j.tanggal_lahir); let d = null;
    for (const y of [mulai.getFullYear(), akhir.getFullYear()]){
      const c = new Date(y, l.getMonth(), l.getDate());
      if (c >= mulai && c <= akhir){ d = c; break; }
    }
    return d ? { j, d, nanti: d.getFullYear() - l.getFullYear(), ini: +d === +t } : null;
  }).filter(Boolean).sort((a,b) => a.d - b.d || a.j.nama.localeCompare(b.j.nama));

  $("bdayList").innerHTML = dekat.length ? dekat.map(x => `
    <li class="${x.ini ? "hr" : ""}"><div class="orang"><span class="av ${warna(x.j.nama)}">${esc(inisial(x.j.nama))}</span><div class="who"><strong>${esc(x.j.nama)}</strong><small>Lahir ${parse(x.j.tanggal_lahir).getFullYear()}, ${x.nanti} tahun</small></div></div>
    <div class="when">${x.ini ? '<span class="tag hari">🎉 Hari ini</span>' : ""}<small>${namaHari[x.d.getDay()]}, ${tglPendek(x.d)}</small></div></li>`).join("")
    : `<li class="muted">Tidak ada.</li>`;

  const jk = hitung(semua, j => j.jenis_kelamin || "Belum diisi");
  const urutUsia = ["Anak (0-12)","Remaja (13-17)","Pemuda (18-35)","Dewasa (36-59)","Lansia (60+)"];
  const us = hitung(semua, j => kelompokUsia(umur(j.tanggal_lahir)));
  const usiaObj = {}; urutUsia.forEach(k => usiaObj[k] = us[k] || 0);
  const wl = hitung(semua, j => j.wilayah || "Belum diisi");
  const L = jk["Laki-laki"] || 0, P = jk["Perempuan"] || 0;
  $("stats").innerHTML = `<div class="tiles"><div class="tile"><b>${semua.length}</b><span>Jemaat</span></div><div class="tile t2"><b>${L}</b><span>Laki-laki</span></div><div class="tile t3"><b>${P}</b><span>Perempuan</span></div></div>
    <div class="grid">${bar("Usia", usiaObj)}${bar("Wilayah", wl)}</div>`;
}
$("search").oninput = gambar;
["urut","filterWil","rentang"].forEach(id => $(id).onchange = gambar);

// ---------- Unduh data (sesuai daftar yang tampil) ----------
$("btnUnduh").onclick = () => {
  if (!daftarTampil.length) return;
  const h = ["nama","tanggal_lahir","jenis_kelamin","no_hp","wilayah","alamat"];
  const q = v => { let x = String(v ?? ""); if (/^[=+\-@]/.test(x)) x = "'" + x; return '"' + x.replace(/"/g, '""') + '"'; };
  const csv = "\ufeff" + [h.join(",")].concat(daftarTampil.map(j => h.map(k => q(j[k])).join(","))).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = "data-jemaat-" + new Date().toISOString().slice(0,10) + ".csv";
  a.click();
};


// ---------- Simpan / ubah / hapus ----------
function resetForm(){
  $("formJemaat").reset(); $("fId").value = "";
  $("formTitle").textContent = "Tambah jemaat"; $("btnCancel").classList.add("hidden");
}
$("btnCancel").onclick = resetForm;

$("formJemaat").onsubmit = async e => {
  e.preventDefault();
  const msg = $("formMsg"); msg.className = "msg";
  if (!$("fNama").value.trim() || !$("fLahir").value){ msg.className = "msg err"; msg.textContent = "Nama dan tanggal lahir wajib."; return; }
  const lahir = $("fLahir").value, hp = $("fHp").value.trim(), idEdit = $("fId").value;
  if (parse(lahir) > hariIni()){ msg.className = "msg err"; msg.textContent = "Tanggal lahir tidak boleh di masa depan."; return; }
  if (hp && !/^[0-9 +\-]+$/.test(hp)){ msg.className = "msg err"; msg.textContent = "No. HP hanya angka."; return; }
  const kembar = semua.some(j => String(j.id) !== idEdit && j.nama.toLowerCase() === $("fNama").value.trim().toLowerCase() && j.tanggal_lahir === lahir);
  if (kembar && !(await tanya("Data kembar. Tetap simpan?", "Tetap simpan"))) return;
  const row = {
    nama: $("fNama").value.trim(), tanggal_lahir: $("fLahir").value, jenis_kelamin: $("fJk").value || null,
    no_hp: $("fHp").value.trim() || null, wilayah: $("fWilayah").value.trim() || null, alamat: $("fAlamat").value.trim() || null
  };
  const id = $("fId").value;
  const { error } = id ? await db.from("jemaat").update(row).eq("id", id) : await db.from("jemaat").insert(row);
  if (error){ msg.className = "msg err"; msg.textContent = "Gagal menyimpan: " + error.message; return; }
  msg.className = "msg ok"; msg.textContent = id ? "Data diperbarui." : "Data tersimpan.";
  resetForm(); muat();
};

$("daftar").onclick = async e => {
  const idEdit = e.target.dataset.edit, idHapus = e.target.dataset.hapus;
  if (idEdit){
    const j = semua.find(x => String(x.id) === idEdit); if (!j) return;
    $("fId").value = j.id; $("fNama").value = j.nama; $("fLahir").value = j.tanggal_lahir;
    $("fJk").value = j.jenis_kelamin || ""; $("fHp").value = j.no_hp || "";
    $("fWilayah").value = j.wilayah || ""; $("fAlamat").value = j.alamat || "";
    $("formTitle").textContent = "Ubah data"; $("btnCancel").classList.remove("hidden");
    $("fNama").focus(); window.scrollTo({ top: 0, behavior: "smooth" });
  }
  if (idHapus){
    const j = semua.find(x => String(x.id) === idHapus);
    if (!j || !(await tanya("Hapus " + j.nama + "?", "Hapus"))) return;
    const { error } = await db.from("jemaat").delete().eq("id", idHapus);
    if (error){ $("formMsg").className = "msg err"; $("formMsg").textContent = "Gagal menghapus: " + error.message; return; }
    muat();
  }
};

$("fLahir").max = new Date().toISOString().slice(0,10);
if (belumIsi){ $("modeTag").textContent = "(pratinjau)"; $("hintDemo").classList.remove("hidden"); }
cekSesi();
