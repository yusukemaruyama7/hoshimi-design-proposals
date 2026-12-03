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
  // トップ：スクロールしたらメニューに地の色
  var nav=document.getElementById('gnav');
  if(nav&&nav.classList.contains('over')){
    var f=function(){nav.classList.toggle('solid',window.scrollY>window.innerHeight*0.6||!!nav.querySelector('.mnav[open]'))};
    window.addEventListener('scroll',f,{passive:true});nav.addEventListener('toggle',f,true);f();
  }
  // ゆっくり現れる
  var els=document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)){[].forEach.call(els,function(e){e.classList.add('in')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
  [].forEach.call(els,function(e){io.observe(e)});
  setTimeout(function(){[].forEach.call(els,function(e){e.classList.add('in')})},3000);
})();
