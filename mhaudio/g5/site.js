(function(){
  // 写真の切り替え（商品ページ）
  [].forEach.call(document.querySelectorAll('.gal'),function(g){
    var main=g.querySelector('.main img'),cap=g.querySelector('.gcap');
    [].forEach.call(g.querySelectorAll('.thumbs button'),function(b){
      b.addEventListener('click',function(){
        [].forEach.call(g.querySelectorAll('.thumbs button'),function(x){x.classList.remove('on')});
        b.classList.add('on');main.style.opacity=0;
        setTimeout(function(){main.src=b.getAttribute('data-src');main.alt=b.getAttribute('data-alt')||'';if(cap)cap.textContent=b.getAttribute('data-alt')||'';main.style.opacity=1},250);
      });
    });
  });

  // 写真の中の点：押すと製品の名前が出る（カーソルを当てても出る）
  var spots=document.querySelectorAll('.spot');
  function closeAll(except){[].forEach.call(spots,function(s){if(s!==except){s.classList.remove('open');s.querySelector('button').setAttribute('aria-expanded','false')}})}
  [].forEach.call(spots,function(s){
    var b=s.querySelector('button');
    b.addEventListener('click',function(e){
      e.stopPropagation();var on=!s.classList.contains('open');closeAll(s);
      s.classList.toggle('open',on);b.setAttribute('aria-expanded',on?'true':'false');
    });
  });
  document.addEventListener('click',function(e){if(!e.target.closest||!e.target.closest('.spot'))closeAll(null)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')closeAll(null)});

  // 横に流す並び：左右の矢印
  function step(rail,dir){
    var items=rail.children,first=items[0];if(!first)return;
    var w=first.getBoundingClientRect().width+(parseFloat(getComputedStyle(rail).columnGap)||0);
    rail.scrollBy({left:dir*w,behavior:'smooth'});
  }
  [].forEach.call(document.querySelectorAll('[data-rail-prev]'),function(b){
    var r=document.getElementById(b.getAttribute('data-rail-prev'));if(r)b.addEventListener('click',function(){step(r,-1)});
  });
  [].forEach.call(document.querySelectorAll('[data-rail-next]'),function(b){
    var r=document.getElementById(b.getAttribute('data-rail-next'));if(r)b.addEventListener('click',function(){step(r,1)});
  });

  // ゆっくり現れる
  var els=document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)){[].forEach.call(els,function(e){e.classList.add('in')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
  [].forEach.call(els,function(e){io.observe(e)});
  setTimeout(function(){[].forEach.call(els,function(e){e.classList.add('in')})},3000);
})();
