// Tema modul: terang (gaya Formulir ISO) = default, gelap = pilihan. Diingat di browser.
// + Bilah atas seragam (kembali ke Pilih Modul, nama modul, gudang aktif, pengguna, tema, keluar)
(function(){
  var K='tema_modul',t='lt';
  try{ t=localStorage.getItem(K)||'lt'; }catch(e){}
  var h=document.documentElement; h.classList.toggle('lt',t==='lt');

  // halaman yang TIDAK memakai bilah atas (punya navigasi sendiri / halaman publik)
  var SKIP={'dashboard.html':1,'pilih-modul.html':1,'login.html':1,'approval.html':1,'kontrak-approval.html':1,'index.html':1,'':1};
  var MODUL={
    atk:['ATK & ART','dashboard.html'], penilaian:['Penilaian Tahunan','penilaian.html'], kontrak:['IM Perpanjangan Kontrak','kontrak.html'],
    kendaraan:['Kendaraan','kendaraan.html'], seragam:['Seragam','seragam.html'], hr:['Analitik HR','hr-analitik.html'], master:['Data Master','pilih-modul.html']
  };
  var PETA={
    'barang-masuk':'atk','barang-keluar':'atk','barang-transfer':'atk','database-barang':'atk','mutasi-karyawan':'atk','histori-mutasi':'atk','laporan':'atk','permintaan-atk-art':'atk','pengaturan-tema':'atk',
    'penilaian':'penilaian','penilaian-form':'penilaian','penilaian-nilai':'penilaian','kontrak':'kontrak','kontrak-form':'kontrak',
    'kendaraan':'kendaraan','seragam':'seragam','hr-analitik':'hr'
  };
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }

  function bilah(){
    var f=(location.pathname.split('/').pop()||''); if(SKIP[f]) return null;
    var u=null; try{ u=JSON.parse(sessionStorage.getItem('user')||'null'); }catch(e){}
    if(!u) return null;                                   // tamu / halaman publik: tanpa bilah
    var key=f.replace(/\.html$/,''); var m=MODUL[PETA[key]||(key.indexOf('master-')===0?'master':'')];
    var cur=(document.title||'').replace(/\s*[-|–].*$/,'').trim();
    var g=String(u.gudang||''), gl=g.toLowerCase(), wr=gl.indexOf('raden')>-1?'#3b6fd8':(gl.indexOf('margo')>-1?'#d6456d':'#64748b');
    var b=document.createElement('div'); b.id='mbar';
    b.innerHTML='<a class="mb-back" href="pilih-modul.html">← Pilih Modul</a>'
      +(m?'<span class="mb-sep">›</span><a class="mb-mod" href="'+m[1]+'">'+esc(m[0])+'</a>':'')
      +(cur&&(!m||cur!==m[0])?'<span class="mb-sep">›</span><span class="mb-cur">'+esc(cur)+'</span>':'')
      +'<span class="mb-sp"></span>'
      +(g?'<span class="mb-gd" style="--w:'+wr+'"><i></i>'+esc(g)+'</span>':'')
      +'<span class="mb-user">'+esc(u.nama||u.username||'')+'</span>'
      +'<span id="mbSlot"></span><button type="button" class="mb-out" title="Keluar">Keluar</button>';
    b.querySelector('.mb-out').onclick=function(){ sessionStorage.removeItem('user'); sessionStorage.removeItem('notifPopupShown'); location.href='login.html'; };
    return b;
  }

  document.addEventListener('DOMContentLoaded',function(){
    var bar=bilah(); if(bar){ document.body.insertBefore(bar,document.body.firstChild); h.classList.add('has-mbar'); }
    var b=document.createElement('button'); b.className='tema-btn'; b.type='button';
    function ic(){ b.textContent=h.classList.contains('lt')?'🌙':'☀️'; b.title=h.classList.contains('lt')?'Ganti ke tema gelap':'Ganti ke tema terang'; }
    ic();
    b.onclick=function(){ var lt=!h.classList.contains('lt'); h.classList.toggle('lt',lt); try{ localStorage.setItem(K,lt?'lt':'dk'); }catch(e){}
      ic(); if(typeof Chart!=='undefined') location.reload(); };
    if(bar){ b.classList.add('in-bar'); bar.querySelector('#mbSlot').appendChild(b); } else document.body.appendChild(b);
  });
})();
