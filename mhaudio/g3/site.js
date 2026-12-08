(function(){
  var $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};

  // 商品ページ：写真の切り替え
  $$('.gal').forEach(function(g){
    var main=g.querySelector('.main img'),cap=g.querySelector('.gcap');
    $$('.thumbs button',g).forEach(function(b){
      b.addEventListener('click',function(){
        $$('.thumbs button',g).forEach(function(x){x.classList.remove('on')});
        b.classList.add('on');main.style.opacity=0;
        setTimeout(function(){main.src=b.getAttribute('data-src');main.alt=b.getAttribute('data-alt')||'';if(cap)cap.textContent=b.getAttribute('data-alt')||'';main.style.opacity=1},250);
      });
    });
  });

  // 横に流れる場所：左右の矢印と、いま何枚目か
  $$('.railwrap').forEach(function(w){
    var rail=w.querySelector('.rail'),prev=w.querySelector('.rprev'),next=w.querySelector('.rnext'),cnt=w.querySelector('.count');
    if(!rail)return;
    var items=$$('.slide',rail);
    var step=function(d){
      var first=items[0];if(!first)return;
      var gap=parseFloat(getComputedStyle(rail).columnGap||getComputedStyle(rail).gap)||24;
      var cur=nearest();var to=Math.max(0,Math.min(items.length-1,cur+d));
      rail.scrollTo({left:items[to].offsetLeft-items[0].offsetLeft,behavior:'smooth'});
    };
    var nearest=function(){
      var x=rail.scrollLeft,best=0,bd=1e9;
      items.forEach(function(it,i){var d=Math.abs(it.offsetLeft-items[0].offsetLeft-x);if(d<bd){bd=d;best=i}});
      return best;
    };
    var upd=function(){
      var max=rail.scrollWidth-rail.clientWidth-2;
      if(prev)prev.disabled=rail.scrollLeft<=2;
      if(next)next.disabled=rail.scrollLeft>=max;
      if(cnt){var n=rail.scrollLeft>=max?items.length:nearest()+1;cnt.textContent=('0'+n).slice(-2)+' / '+('0'+items.length).slice(-2)}
    };
    if(prev)prev.addEventListener('click',function(){step(-1)});
    if(next)next.addEventListener('click',function(){step(1)});
    rail.addEventListener('scroll',function(){window.requestAnimationFrame(upd)},{passive:true});
    window.addEventListener('resize',upd);upd();
  });

  // 写真の中の点：写真の大きさに合わせて置く（object-fit:cover の計算）
  var scenes=$$('.scene');
  function place(sc){
    var img=sc.querySelector('img');if(!img||!img.naturalWidth)return;
    var W=sc.clientWidth,H=sc.clientHeight,ar=img.naturalWidth/img.naturalHeight,iw,ih;
    if(W/H>ar){iw=W;ih=W/ar}else{ih=H;iw=H*ar}
    var ox=(W-iw)/2,oy=(H-ih)/2;
    $$('.dot',sc).forEach(function(d){
      var x=ox+parseFloat(d.getAttribute('data-x'))/100*iw,y=oy+parseFloat(d.getAttribute('data-y'))/100*ih;
      d.style.left=x+'px';d.style.top=y+'px';
      d.style.display=(x<8||y<8||x>W-8||y>H-8)?'none':'';
    });
  }
  function fill(d){
    var t=document.getElementById(d.getAttribute('data-target'));if(!t)return;
    var set=function(f,fn){var e=t.querySelector('[data-f="'+f+'"]');if(e)fn(e)};
    set('nm',function(e){e.innerHTML=d.getAttribute('data-name')});
    set('note',function(e){e.textContent=d.getAttribute('data-note')});
    set('link',function(e){e.href=d.getAttribute('data-href');e.textContent=d.getAttribute('data-label')||'商品を見る'});
    set('pic',function(e){
      var src=d.getAttribute('data-img');if(!src)return;
      var im=e.querySelector('img');if(im.getAttribute('src')===src)return;
      im.style.opacity=0;
      setTimeout(function(){im.src=src;im.alt=d.getAttribute('data-alt')||'';im.className=d.getAttribute('data-cut')?'':'photo';im.style.opacity=1;tie()},260);
    });
    $$('.dot',d.closest('.scene')).forEach(function(x){x.classList.toggle('on',x===d)});
    tie();
  }
  scenes.forEach(function(sc){
    var img=sc.querySelector('img');
    if(img){if(img.complete)place(sc);img.addEventListener('load',function(){place(sc);tie()})}
    $$('.dot',sc).forEach(function(d){
      d.addEventListener('click',function(e){e.preventDefault();fill(d)});
      d.addEventListener('mouseenter',function(){if(window.matchMedia('(hover:hover)').matches)fill(d)});
    });
  });

  // 最初の画面：写真の中の点と、右の白地の物を線でつなぐ
  var duo=document.querySelector('.duo'),svg=duo&&duo.querySelector('.tie');
  function tie(){
    if(!svg)return;
    var on=duo.querySelector('.dot.on'),pic=duo.querySelector('.thing .pic');
    if(!on||!pic||on.style.display==='none'){svg.innerHTML='';return}
    var b=duo.getBoundingClientRect(),a=on.getBoundingClientRect(),p=pic.getBoundingClientRect();
    var x1=a.left+a.width/2-b.left,y1=a.top+a.height/2-b.top,x2,y2;
    if(p.left>a.right){x2=p.left-b.left-6;y2=p.top+p.height/2-b.top}else{x2=p.left+p.width/2-b.left;y2=p.top-b.top-6}
    var dx=x2-x1,dy=y2-y1,len=Math.sqrt(dx*dx+dy*dy)||1,sx=x1+dx/len*12,sy=y1+dy/len*12;
    svg.setAttribute('viewBox','0 0 '+b.width+' '+b.height);
    svg.innerHTML='<line class="halo" x1="'+sx+'" y1="'+sy+'" x2="'+x2+'" y2="'+y2+'"/><line x1="'+sx+'" y1="'+sy+'" x2="'+x2+'" y2="'+y2+'"/><circle cx="'+x2+'" cy="'+y2+'" r="3"/>';
  }
  window.addEventListener('resize',function(){scenes.forEach(place);tie()});
  window.addEventListener('load',function(){scenes.forEach(place);tie()});
  if(duo){var first=duo.querySelector('.dot');if(first)first.classList.add('on');tie()}

  // ゆっくり現れる
  var els=$$('.reveal');
  if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.1});
  els.forEach(function(e){io.observe(e)});
  setTimeout(function(){els.forEach(function(e){e.classList.add('in')})},2500);
})();
