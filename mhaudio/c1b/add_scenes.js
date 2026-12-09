/* 12/9 夜：場面の節（.day）だけの動き。動くのは夜の映像だけ（パソコンとスマホで別の版を読む・画面に入ったら再生、出たら止める）。
   夜の暗い帯が画面にある間は、右下のお問い合わせの札を隠す。 */
(function(){
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  var v=document.querySelector('.day-night .sf-v');
  if(v&&!reduce){
    var sp=window.matchMedia&&window.matchMedia('(max-width:720px)').matches;
    v.poster=v.getAttribute(sp?'data-sp-poster':'data-pc-poster');
    v.src=v.getAttribute(sp?'data-sp':'data-pc');
    v.muted=true;
    var play=function(){var p=v.play();if(p&&p.catch)p.catch(function(){})};
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)play();else v.pause()})},{threshold:.15}).observe(v);
    }else{play()}
  }else if(v){v.removeAttribute('autoplay')}
  var band=document.querySelector('.day-night');
  if(band&&'IntersectionObserver' in window){
    new IntersectionObserver(function(es){document.body.classList.toggle('scn-in',es[0].isIntersecting)},{threshold:0}).observe(band);
  }
})();
