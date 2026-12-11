// Tema modul: terang (gaya Formulir ISO) = default, gelap = pilihan. Diingat di browser.
(function(){
  var K='tema_modul',t='lt';
  try{ t=localStorage.getItem(K)||'lt'; }catch(e){}
  var h=document.documentElement; h.classList.toggle('lt',t==='lt');
  document.addEventListener('DOMContentLoaded',function(){
    var b=document.createElement('button'); b.className='tema-btn'; b.type='button';
    function ic(){ b.textContent=h.classList.contains('lt')?'🌙':'☀️'; b.title=h.classList.contains('lt')?'Ganti ke tema gelap':'Ganti ke tema terang'; }
    ic();
    b.onclick=function(){ var lt=!h.classList.contains('lt'); h.classList.toggle('lt',lt); try{ localStorage.setItem(K,lt?'lt':'dk'); }catch(e){}
      ic(); if(typeof Chart!=='undefined') location.reload(); };
    document.body.appendChild(b);
  });
})();
