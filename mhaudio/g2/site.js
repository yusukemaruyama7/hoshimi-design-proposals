/* MH audio デザイン提案 G-2「窓から覗く場所」 共通の動き（音は鳴らしません） */
(function(){
  var $=function(s,r){return (r||document).querySelector(s)};
  var $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};

  /* ---- 写真の中の印：写真が「cover」で切り取られても、同じ場所に点を置く ---- */
  function placeHots(box){
    var img=$('img',box);if(!img||!img.naturalWidth)return;
    var W=box.clientWidth,H=box.clientHeight,ar=img.naturalWidth/img.naturalHeight,iw,ih;
    if(W/H>ar){iw=W;ih=W/ar}else{ih=H;iw=H*ar}
    var fx=parseFloat(box.getAttribute('data-fx')||'.5'),fy=parseFloat(box.getAttribute('data-fy')||'.5');
    var ox=(W-iw)*fx,oy=(H-ih)*fy;
    $$('.hot',box).forEach(function(h){
      var x=ox+parseFloat(h.getAttribute('data-x'))/100*iw,y=oy+parseFloat(h.getAttribute('data-y'))/100*ih;
      h.style.left=x+'px';h.style.top=y+'px';
      h.style.display=(x<6||x>W-6||y<6||y>H-6)?'none':'';
      fitTip(h,x,y,W,H);
    });
  }
  // 吹き出しを写真の内側に収める
  function fitTip(h,x,y,W,H){
    var t=h.querySelector('.tip');if(!t)return;
    var tw=t.offsetWidth,th=t.offsetHeight,m=8;
    var lx=x>W*.55?x-22-tw:x+22;lx=Math.max(m,Math.min(lx,W-tw-m));
    var ty=Math.max(m,Math.min(y-14,H-th-m));
    t.style.left=(lx-x)+'px';t.style.top=(ty-y)+'px';t.style.right='auto';t.style.bottom='auto';
  }
  function bindHots(box){
    $$('.hot',box).forEach(function(h){
      var d=$('.dot',h);if(!d||d._b)return;d._b=1;
      d.addEventListener('click',function(e){
        e.stopPropagation();var o=h.classList.contains('open');
        $$('.hot.open').forEach(function(x){x.classList.remove('open')});
        if(!o)h.classList.add('open');
        if(window.stopAuto)window.stopAuto();
      });
    });
    var img=$('img',box);
    if(img){if(img.complete)placeHots(box);img.addEventListener('load',function(){placeHots(box)})}
  }
  document.addEventListener('click',function(e){if(!e.target.closest('.hot'))$$('.hot.open').forEach(function(x){x.classList.remove('open')})});
  $$('.spotbox').forEach(bindHots);
  window.addEventListener('resize',function(){$$('.spotbox').forEach(placeHots)});

  /* ---- 最初の画面：フィルムを押すと、窓の写真が入れ替わる ---- */
  var ph=$('#winph'),strip=$('#strip');
  if(ph&&strip){
    var btns=$$('button',strip),cur=-1,auto=true,timer;
    window.stopAuto=function(){auto=false;clearInterval(timer)};
    var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
    function show(i){
      if(i===cur)return;cur=i;var b=btns[i];
      btns.forEach(function(x,k){x.classList.toggle('on',k===i);x.setAttribute('aria-pressed',k===i?'true':'false')});
      var hots=JSON.parse(b.getAttribute('data-hots')||'[]');
      var L=document.createElement('div');L.className='layer spotbox';
      L.setAttribute('data-fx',b.getAttribute('data-fx')||'.5');L.setAttribute('data-fy',b.getAttribute('data-fy')||'.5');
      var h='<img src="'+esc(b.getAttribute('data-img'))+'" alt="'+esc(b.getAttribute('data-alt'))+'" style="object-position:'+(parseFloat(b.getAttribute('data-fx')||'.5')*100)+'% '+(parseFloat(b.getAttribute('data-fy')||'.5')*100)+'%"><div class="hots">';
      hots.forEach(function(t){
        h+='<div class="hot" data-x="'+t.x+'" data-y="'+t.y+'"><button class="dot" type="button" aria-label="'+esc(t.h)+'のくわしい情報"></button><div class="tip"><small>この場所にある製品</small><b>'+esc(t.h)+'</b>'+esc(t.p);
        (t.l||[]).forEach(function(a){h+='<a href="'+esc(a[1])+'">'+esc(a[0])+'</a>'});
        h+='</div></div>';
      });
      L.innerHTML=h+'</div>';ph.appendChild(L);bindHots(L);
      var go=function(){placeHots(L);void L.offsetWidth;L.classList.add('show');
        setTimeout(function(){$$('.layer',ph).slice(0,-1).forEach(function(x){x.remove()})},1400)};
      var im=$('img',L);if(im.complete)go();else{im.onload=go;im.onerror=go}
      var now=$('#now');now.classList.add('out');
      setTimeout(function(){
        $('#nno').textContent=('0'+(i+1)).slice(-2)+' / '+('0'+btns.length).slice(-2);
        $('#nwho').textContent=b.getAttribute('data-who');
        $('#nwhere').textContent=b.getAttribute('data-where');
        $('#ncap').textContent=b.getAttribute('data-cap');
        var a=$('#nlink'),u=b.getAttribute('data-link');
        if(u){a.href=u;a.textContent=b.getAttribute('data-linkt')||'この事例を読む';a.hidden=false}else{a.hidden=true}
        now.classList.remove('out');
      },350);
      // 選んだ写真がフィルムの中で見えるように
      var li=b.parentNode,sl=strip.scrollLeft,lw=li.offsetLeft-strip.offsetLeft;
      if(lw<sl||lw+li.offsetWidth>sl+strip.clientWidth)strip.scrollTo({left:lw-20,behavior:'smooth'});
    }
    btns.forEach(function(b,i){b.addEventListener('click',function(){window.stopAuto();show(i)})});
    show(0);
    timer=setInterval(function(){if(auto&&!document.hidden)show((cur+1)%btns.length)},8000);
    ph.addEventListener('mouseenter',function(){auto=false});
    ph.addEventListener('mouseleave',function(){if(timer)auto=true});
    var pv=$('.film .aprev'),nx=$('.film .anext');
    if(pv)pv.addEventListener('click',function(){strip.scrollBy({left:-strip.clientWidth*.8,behavior:'smooth'})});
    if(nx)nx.addEventListener('click',function(){strip.scrollBy({left:strip.clientWidth*.8,behavior:'smooth'})});
    window.addEventListener('resize',function(){$$('.layer',ph).forEach(placeHots)});
  }

  /* ---- 横に流す並び：両側の矢印 ---- */
  $$('.hsw').forEach(function(w){
    var s=$('.hs',w),p=$('.arr.aprev',w),n=$('.arr.anext',w);if(!s)return;
    var img=$('img',s);
    var upd=function(){
      if(img)w.style.setProperty('--ah',(img.offsetTop+img.offsetHeight/2)+'px');
      if(p)p.disabled=s.scrollLeft<4;
      if(n)n.disabled=s.scrollLeft+s.clientWidth>=s.scrollWidth-4;
    };
    if(p)p.addEventListener('click',function(){s.scrollBy({left:-s.clientWidth*.9,behavior:'smooth'})});
    if(n)n.addEventListener('click',function(){s.scrollBy({left:s.clientWidth*.9,behavior:'smooth'})});
    s.addEventListener('scroll',upd,{passive:true});window.addEventListener('resize',upd);
    if(img&&!img.complete)img.addEventListener('load',upd);upd();
  });

  /* ---- 写真の切り替え（商品ページ） ---- */
  $$('.gal').forEach(function(g){
    var main=$('.main img',g),cap=$('.gcap',g);
    $$('.thumbs button',g).forEach(function(b){
      b.addEventListener('click',function(){
        $$('.thumbs button',g).forEach(function(x){x.classList.remove('on')});
        b.classList.add('on');main.style.opacity=0;
        setTimeout(function(){main.src=b.getAttribute('data-src');main.alt=b.getAttribute('data-alt')||'';if(cap)cap.textContent=b.getAttribute('data-alt')||'';main.style.opacity=1},220);
      });
    });
  });

  /* ---- ゆっくり現れる ---- */
  var els=$$('.reveal');
  if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.1});
  els.forEach(function(e){io.observe(e)});
  setTimeout(function(){els.forEach(function(e){e.classList.add('in')})},2500);
})();
