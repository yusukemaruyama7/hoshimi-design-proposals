/* 12/11：使い方の場面 3案のうち、動くのは案Cの映像だけ（設計書 DESIGN_場面3案_1211.md 3-6）。
   パソコンとスマホで別の版を読む・画面に入ったら再生、出たら止める・動きを減らす設定のときは静止画だけ。
   案Cの暗い帯が画面にある間は、右下のお問い合わせの札を隠す。 */
(function(){
  var mq=window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)');
  var reduce=mq&&mq.matches;
  var v=document.querySelector('#ucC .uc-v');
  var sp=window.matchMedia&&window.matchMedia('(max-width:720px)').matches;
  if(v){
    v.poster=v.getAttribute(sp?'data-sp-poster':'data-pc-poster');
    if(!reduce){
      v.src=v.getAttribute(sp?'data-sp':'data-pc');
      v.muted=true;
      var inView=false;
      var play=function(){if(mq&&mq.matches)return;var p=v.play();if(p&&p.catch)p.catch(function(){})};
      if('IntersectionObserver' in window){
        new IntersectionObserver(function(es){es.forEach(function(e){inView=e.isIntersecting;if(inView)play();else v.pause()})},{threshold:.15}).observe(v);
      }else{inView=true;play()}
      if(mq){var onChange=function(){if(mq.matches)v.pause();else if(inView)play()};if(mq.addEventListener)mq.addEventListener('change',onChange);else if(mq.addListener)mq.addListener(onChange)}
    }else{v.removeAttribute('autoplay');v.pause()}
  }
  var band=document.querySelector('#ucC .ucc-film');
  if(band&&'IntersectionObserver' in window){
    new IntersectionObserver(function(es){document.body.classList.toggle('scn-in',es[0].isIntersecting)},{threshold:0}).observe(band);
  }
})();
