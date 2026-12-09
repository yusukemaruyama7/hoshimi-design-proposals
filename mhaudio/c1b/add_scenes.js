/* 12/9 夕方：場面の節（.scn）だけの動き。映像はスマホとパソコンで別の版を読む／写真は見えてきたら寄りがゆっくり戻る */
(function(){
  var v=document.querySelector('.scn .sf-v');
  if(v){
    var sp=window.matchMedia&&window.matchMedia('(max-width:720px)').matches;
    v.poster=v.getAttribute(sp?'data-sp-poster':'data-pc-poster');
    v.src=v.getAttribute(sp?'data-sp':'data-pc');
    v.muted=true;
    var play=function(){var p=v.play();if(p&&p.catch)p.catch(function(){})};
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)play();else v.pause()})},{threshold:.15}).observe(v);
    }else{play()}
  }
  /* 暗い場面の節が画面にある間だけ、右下のお問い合わせの札を隠す（節を出たら fab.js の動きに戻る） */
  var sc=document.querySelector('.scn');
  if(sc&&'IntersectionObserver' in window){
    new IntersectionObserver(function(es){document.body.classList.toggle('scn-in',es[0].isIntersecting)},{threshold:0}).observe(sc);
  }
  var ims=document.querySelectorAll('.scn .scn-img');
  if(!('IntersectionObserver' in window)){[].forEach.call(ims,function(i){i.classList.add('is-in')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('is-in');io.unobserve(e.target)}})},{threshold:.12});
  [].forEach.call(ims,function(i){io.observe(i)});
})();
