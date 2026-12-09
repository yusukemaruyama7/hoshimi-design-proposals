/* 右下に追従するお問い合わせボタン（トップと製品のページだけ・12/9 丸山さん「さりげなく」「2〜3秒後にふわっと」） */
(function(){
  var base=document.currentScript.src.replace(/fab\.js.*$/,'');
  var top=/\/c1b\/(index\.html)?(\?.*)?$/.test(location.pathname+location.search)||/\/c1b\/?$/.test(location.pathname);
  var css=document.createElement('style');
  css.textContent='.fab{position:fixed;right:20px;bottom:20px;z-index:60;display:flex;align-items:center;gap:10px;padding:11px 18px 11px 16px;border-radius:999px;background:rgba(251,248,242,.94);color:#1E1D1B;border:1px solid rgba(30,29,27,.14);box-shadow:0 8px 22px rgba(40,22,10,.12);font-family:"Shippori Mincho","Noto Serif JP",serif;font-size:13px;letter-spacing:.1em;line-height:1;text-decoration:none;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;transform:translateY(14px);pointer-events:none;transition:opacity .9s ease,transform .9s cubic-bezier(.22,.61,.36,1),background .3s}'+
  '.fab.on{opacity:1;transform:none;pointer-events:auto}.fab:hover{background:#fff}'+
  '.fab i{display:block;width:7px;height:7px;border-radius:50%;background:#8A5A3B}'+
  '.fab span{font-family:"Jost",sans-serif;font-size:10px;letter-spacing:.2em;color:#5E5B55;margin-left:2px}'+
  '@media (max-width:720px){.fab{right:14px;bottom:14px;padding:10px 15px 10px 13px;font-size:12px}.fab span{display:none}}'+
  '@media (prefers-reduced-motion:reduce){.fab{transition:none}}';
  document.head.appendChild(css);
  var a=document.createElement('a'); a.className='fab'; a.href=base+'contact.html';
  a.innerHTML='<i aria-hidden="true"></i>ぜひ、お問い合わせください<span>CONTACT</span>';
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
