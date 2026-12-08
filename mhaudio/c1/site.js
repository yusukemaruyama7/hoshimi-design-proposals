(function(){
  // 商品ページ：写真の切り替え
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
  // メニュー：下へ進んだら上に留める・スマホのメニューを開いたら地の色
  var nav=document.getElementById('gnav');
  if(nav){
    var hero=document.querySelector('.chero');
    var f=function(){
      var lim=hero?hero.offsetHeight-60:160;
      nav.classList.toggle('fixed',window.scrollY>lim);
      var m=nav.querySelector('.mnav');nav.classList.toggle('menu-open',!!(m&&m.open));
    };
    window.addEventListener('scroll',f,{passive:true});nav.addEventListener('toggle',f,true);f();
  }
  // ゆっくり現れる（動きはこれだけ）
  var els=document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)){[].forEach.call(els,function(e){e.classList.add('in')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.08});
  [].forEach.call(els,function(e){io.observe(e)});
  setTimeout(function(){[].forEach.call(els,function(e){e.classList.add('in')})},2500);
})();
