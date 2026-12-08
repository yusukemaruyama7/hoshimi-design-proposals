(function(){
  var each=function(list,fn){[].forEach.call(list,fn)};
  // 商品ページ：写真の切り替え
  each(document.querySelectorAll('.gal'),function(g){
    var main=g.querySelector('.main img'),cap=g.querySelector('.gcap');
    each(g.querySelectorAll('.thumbs button'),function(b){
      b.addEventListener('click',function(){
        each(g.querySelectorAll('.thumbs button'),function(x){x.classList.remove('on')});
        b.classList.add('on');main.style.opacity=0;
        setTimeout(function(){main.src=b.getAttribute('data-src');main.alt=b.getAttribute('data-alt')||'';if(cap)cap.textContent=b.getAttribute('data-alt')||'';main.style.opacity=1},200);
      });
    });
  });

  // 写真や事例を横に流す（左右の矢印・指ではらう）
  function arrow(cls,label){var b=document.createElement('button');b.type='button';b.className=cls;b.setAttribute('aria-label',label);b.innerHTML='<i></i>';return b}
  each(document.querySelectorAll('.gallery,.hcards'),function(t){
    var box=document.createElement('div');box.className='hs';
    t.parentNode.insertBefore(box,t);box.appendChild(t);t.classList.add('hs-track');
    var ctl=document.createElement('div');ctl.className='hs-ctl';
    var cnt=document.createElement('span');cnt.className='cnt';
    var p=arrow('p','前へ'),n=arrow('n','次へ');
    ctl.appendChild(cnt);ctl.appendChild(p);ctl.appendChild(n);box.appendChild(ctl);
    var items=t.children,total=items.length;
    function step(){var a=items[0],b=items[1];return b?b.getBoundingClientRect().left-a.getBoundingClientRect().left:t.clientWidth}
    function upd(){
      var s=step()||1,i=Math.min(total,Math.round(t.scrollLeft/s)+1);
      cnt.textContent=('0'+i).slice(-2)+' ／ '+('0'+total).slice(-2);
      p.disabled=t.scrollLeft<4;n.disabled=t.scrollLeft+t.clientWidth>=t.scrollWidth-4;
    }
    p.addEventListener('click',function(){t.scrollBy({left:-step(),behavior:'smooth'})});
    n.addEventListener('click',function(){t.scrollBy({left:step(),behavior:'smooth'})});
    t.addEventListener('scroll',upd,{passive:true});window.addEventListener('resize',upd);
    each(t.querySelectorAll('img'),function(im){if(!im.complete)im.addEventListener('load',upd)});
    upd();
  });

  // トップ：場所をめくる
  var mk=document.getElementById('mk');
  if(mk){
    var slides=mk.querySelectorAll('.mk-slide'),N=slides.length,cur=0;
    var prev=document.getElementById('mkprev'),next=document.getElementById('mknext');
    var now=document.getElementById('mknow'),ticks=document.getElementById('mkticks');
    var card=document.getElementById('mkcard'),view=document.getElementById('mkview');
    each(slides,function(s,i){
      var b=document.createElement('button');b.type='button';b.setAttribute('aria-label',(i+1)+'枚目：'+s.getAttribute('data-name'));
      b.addEventListener('click',function(){go(i)});ticks.appendChild(b);
    });
    function go(i){i=Math.max(0,Math.min(N-1,i));mk.scrollTo({left:i*mk.clientWidth,behavior:'smooth'})}
    function show(i){
      var s=slides[i];cur=i;
      prev.disabled=i===0;next.disabled=i===N-1;
      each(ticks.children,function(b,k){b.classList.toggle('on',k===i)});
      now.classList.add('out');
      setTimeout(function(){
        now.querySelector('.no').textContent=('0'+(i+1)).slice(-2)+' ／ '+('0'+N).slice(-2);
        now.querySelector('b').textContent=s.getAttribute('data-name');
        var w=now.querySelector('.w'),link=s.getAttribute('data-link');
        w.textContent=s.getAttribute('data-who');
        if(link){var a=document.createElement('a');a.href=link;a.textContent=s.getAttribute('data-linktext');w.appendChild(document.createTextNode('　'));w.appendChild(a)}
        now.classList.remove('out');
      },200);
    }
    prev.addEventListener('click',function(){go(cur-1)});
    next.addEventListener('click',function(){go(cur+1)});
    var raf;
    mk.addEventListener('scroll',function(){
      cancelAnimationFrame(raf);
      raf=requestAnimationFrame(function(){var i=Math.round(mk.scrollLeft/mk.clientWidth);if(i!==cur){hide();show(i)}});
    },{passive:true});
    window.addEventListener('resize',function(){mk.scrollLeft=cur*mk.clientWidth;hide()});
    document.addEventListener('keydown',function(e){
      var r=view.getBoundingClientRect();if(r.bottom<0||r.top>window.innerHeight)return;
      if(e.key==='ArrowRight')go(cur+1);if(e.key==='ArrowLeft')go(cur-1);if(e.key==='Escape')hide();
    });
    // 写真の中の点 → 商品の小さなカード
    var openSpot=null,timer;
    function hide(){card.classList.remove('show');if(openSpot)openSpot.setAttribute('aria-expanded','false');openSpot=null}
    function open(sp){
      clearTimeout(timer);if(openSpot===sp&&card.classList.contains('show'))return;
      if(openSpot)openSpot.setAttribute('aria-expanded','false');
      openSpot=sp;sp.setAttribute('aria-expanded','true');
      var links=(sp.getAttribute('data-l')||'').split(';;').filter(Boolean).map(function(x){var a=x.split('|');return '<a href="'+a[1]+'">'+a[0]+'</a>'}).join('');
      card.innerHTML='<button class="x" type="button" aria-label="閉じる">×</button><div class="t">'+sp.getAttribute('data-t')+'</div><h4>'+sp.getAttribute('data-h')+'</h4><p>'+sp.getAttribute('data-p')+'</p><div class="links">'+links+'</div>';
      card.querySelector('.x').addEventListener('click',function(e){e.stopPropagation();hide()});
      var v=view.getBoundingClientRect(),r=sp.getBoundingClientRect(),x=r.left+r.width/2-v.left,y=r.top+r.height/2-v.top;
      var cw=280,left=x>v.width*0.55?x-cw-26:x+26,top=Math.max(16,Math.min(y-60,v.height-card.offsetHeight-16));
      card.style.left=Math.max(16,left)+'px';card.style.top=top+'px';
      card.classList.add('show');
    }
    each(mk.querySelectorAll('.spot'),function(sp){
      sp.setAttribute('aria-expanded','false');
      sp.addEventListener('click',function(e){e.stopPropagation();if(openSpot===sp&&card.classList.contains('show'))hide();else open(sp)});
      sp.addEventListener('mouseenter',function(){if(window.matchMedia('(hover:hover)').matches)open(sp)});
      sp.addEventListener('mouseleave',function(){timer=setTimeout(hide,500)});
    });
    card.addEventListener('mouseenter',function(){clearTimeout(timer)});
    card.addEventListener('mouseleave',function(){timer=setTimeout(hide,400)});
    view.addEventListener('click',function(e){if(!card.contains(e.target))hide()});
    show(0);
  }

  // ゆっくり現れる
  var els=document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)){each(els,function(e){e.classList.add('in')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.1});
  each(els,function(e){io.observe(e)});
  setTimeout(function(){each(els,function(e){e.classList.add('in')})},2500);
})();
