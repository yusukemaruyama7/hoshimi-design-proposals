/* 12/9 打ち合わせの直し：手紙のページの動き・大きさ比べの寸法の文 */
(function(){
  /* 手紙：画面に入ったら封筒から便箋が出てくる */
  var lts=document.querySelectorAll('.lt');
  if(lts.length){
    if(!('IntersectionObserver' in window)){[].forEach.call(lts,function(e){e.classList.add('in')})}
    else{
      var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
      [].forEach.call(lts,function(e){io.observe(e)});
    }
    /* トップの一言から来たとき：その手紙を出して、言葉が続きの中にあれば開く */
    function openHash(){
      var id=location.hash.slice(1);if(!id)return;
      var a=document.getElementById(id);if(!a||!a.classList.contains('lt'))return;
      a.classList.add('in','hit');
      var mk=a.querySelector('.lt-more mark');
      if(mk){var dt=mk.closest('details');if(dt)dt.open=true}
      setTimeout(function(){a.scrollIntoView({block:'start'})},60);
    }
    openHash();window.addEventListener('hashchange',openHash);
  }
  /* 大きさ比べ：仕様の寸法（mh-audio.com の各製品ページ）を文に足す */
  var DIM={WAON:'幅124×高さ124×奥行き142mm',KION:'幅80×高さ80×奥行き100mm','DA-1':'幅57×高さ26×奥行き88mm','UA-1':'幅90×高さ90×奥行き148mm'};
  var CM={'CDケース':'142×125mm','手のひら':'長さ約185mm・幅約85mm','スマートフォン':'71×147mm','ノートパソコン（13インチほど）':'幅304mm','コーヒーカップ':'直径80mm'};
  [].forEach.call(document.querySelectorAll('.sz'),function(sz){
    var txt=sz.querySelector('.szt'),lp=sz.querySelector('.lp'),lc=sz.querySelector('.lc');if(!txt||!lp||!lc)return;
    function fix(){
      var p=lp.textContent,c=lc.textContent;if(!DIM[p])return;
      var s=p+'（仕様：'+DIM[p]+'）と、'+c+'（'+(CM[c]||'')+'）を、同じ縮尺（正面から見た大きさ）で並べました。';
      if(txt.textContent!==s)txt.textContent=s;
    }
    new MutationObserver(fix).observe(lc,{childList:true,characterData:true,subtree:true});
    new MutationObserver(fix).observe(lp,{childList:true,characterData:true,subtree:true});
    fix();setTimeout(fix,50);
  });
})();
