/* 右下に追従するお問い合わせボタン（トップと製品のページだけ・12/9 丸山さん「さりげなく」「2〜3秒後にふわっと」） */
(function(){
  var base=document.currentScript.src.replace(/fab\.js.*$/,'');
  var top=/\/c1b\/(index\.html)?(\?.*)?$/.test(location.pathname+location.search)||/\/c1b\/?$/.test(location.pathname);
  var css=document.createElement('style');
  css.textContent='.fab{position:fixed;right:16px;bottom:16px;z-index:60;display:flex;align-items:center;gap:9px;padding:7px 14px 7px 7px;border-radius:14px;background:rgba(251,248,242,.88);color:#1E1D1B;border:1px solid rgba(138,90,59,.18);box-shadow:0 14px 34px rgba(40,22,10,.16),0 2px 6px rgba(40,22,10,.06);-webkit-backdrop-filter:blur(10px) saturate(1.1);backdrop-filter:blur(10px) saturate(1.1);text-decoration:none;opacity:0;transform:translateY(12px);pointer-events:none;transition:opacity 1s ease,transform 1s cubic-bezier(.22,.61,.36,1),box-shadow .4s}'+
  '.fab.on{opacity:1;transform:none;pointer-events:auto;animation:fabfloat 6s ease-in-out 1.2s infinite}.fab:hover{box-shadow:0 18px 40px rgba(40,22,10,.2),0 2px 6px rgba(40,22,10,.08)}'+
  '@keyframes fabfloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}'+
  '.fab img{display:block;width:38px;height:40px;object-fit:contain;mix-blend-mode:multiply;flex:none}'+
  '.fab b{display:block;font-weight:400;line-height:1.25}'+
  '.fab .k{display:block;font-family:"Jost",sans-serif;font-size:8.5px;letter-spacing:.28em;color:#8A5A3B;margin-bottom:3px}'+
  '.fab .t{display:block;font-family:"Shippori Mincho","Noto Serif JP",serif;font-size:11px;line-height:1.55;letter-spacing:.08em;color:#1E1D1B;white-space:nowrap}'+
  '.fab .a{font-family:"Jost",sans-serif;font-size:11px;color:#8A5A3B;margin-left:2px;transition:transform .3s}.fab:hover .a{transform:translateX(2px)}'+
  '@media (max-width:720px){.fab{right:12px;bottom:12px;padding:6px 12px 6px 6px;gap:8px;border-radius:12px}.fab img{width:32px;height:34px}.fab .t{font-size:10.5px}}'+
  '@media (prefers-reduced-motion:reduce){.fab{transition:none}.fab.on{animation:none}}';
  document.head.appendChild(css);
  var a=document.createElement('a'); a.className='fab'; a.href=base+'contact.html';
  a.innerHTML='<img src="'+base.replace(/c1b\/$/,'')+'img/maker_hoshino_face.png" alt="" width="38" height="40"><b><span class="t">ぜひ、お問い合わせ</span><span class="t">ください</span></b><span class="a" aria-hidden="true">→</span>';a.setAttribute('aria-label','ぜひ、お問い合わせください（作り手 星野まさる）');
  document.body.appendChild(a);
  var ready=false,hideAt=[document.querySelector('[data-sec=contact]'),document.querySelector('.ft')].filter(Boolean);
  function upd(){
    if(!ready)return;
    var past=top?scrollY>innerHeight*0.6:true;
    var near=hideAt.some(function(e){return e.getBoundingClientRect().top<innerHeight-40});
    a.classList.toggle('on',past&&!near);
  }
  setTimeout(function(){ready=true;upd()},2500);
  addEventListener('scroll',upd,{passive:true}); addEventListener('resize',upd);
})();
