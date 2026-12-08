/* MH audio C-1案（ご意見を反映）ギャラリーだけの動き。../site.js のあとに読む。
   1. 写真が読み込めたら、静かに現れる
   2. 写真を押すと、暗い地に大きく出す（大きい写真に差し替え・左右の矢印・閉じる・キー操作・指ではらう）
   3. 動画は押すまで読み込まない */
(function(){
  var doc=document.documentElement;
  doc.classList.add('gy-js');

  // ---------- 1. 写真が読み込めたら現れる ----------
  [].forEach.call(document.querySelectorAll('.gy-it img'),function(im){
    function ok(){im.classList.add('ok')}
    if(im.complete&&im.naturalWidth)ok();
    else{im.addEventListener('load',ok,{once:true});im.addEventListener('error',ok,{once:true})}
  });
  // 念のため：読み込みが遅くても6秒で必ず見せる
  setTimeout(function(){[].forEach.call(document.querySelectorAll('.gy-it img'),function(im){im.classList.add('ok')})},6000);

  // 最後の行：7割以上埋まっていれば、ほかの行と同じく幅いっぱいにそろえる
  function fillLast(){
    [].forEach.call(document.querySelectorAll('.gy-flow'),function(f){
      f.classList.remove('gy-fill');
      var its=f.querySelectorAll('.gy-it');if(its.length<2)return;
      var last=its[its.length-1],top=last.offsetTop,w=0,n=0;
      for(var i=its.length-1;i>=0&&its[i].offsetTop===top;i--){w+=its[i].offsetWidth;n++}
      var gap=parseFloat(getComputedStyle(f).columnGap)||0;
      if((w+gap*(n-1))/f.clientWidth>=(n<2?.6:.7))f.classList.add('gy-fill');
    });
  }
  fillLast();var rt;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(fillLast,150)});

  // ---------- 2. 大きく見る ----------
  var groups=[].slice.call(document.querySelectorAll('[data-gy-group]'));
  if(groups.length){
    var lb=document.createElement('div');
    lb.className='gy-lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','写真を大きく見る');lb.setAttribute('aria-hidden','true');
    lb.innerHTML='<div class="gy-lb-stage"><img alt=""><span class="gy-lb-load"></span></div>'+
      '<div class="gy-lb-bar"><span class="gy-lb-cap" aria-live="polite"></span><span class="gy-lb-n"></span></div>'+
      '<button type="button" class="gy-lb-x" aria-label="閉じる"></button>'+
      '<button type="button" class="gy-lb-prev" aria-label="前の写真"><i></i></button>'+
      '<button type="button" class="gy-lb-next" aria-label="次の写真"><i></i></button>';
    document.body.appendChild(lb);
    var stage=lb.querySelector('.gy-lb-stage'),img=stage.querySelector('img'),cap=lb.querySelector('.gy-lb-cap'),num=lb.querySelector('.gy-lb-n');
    var bx=lb.querySelector('.gy-lb-x'),bp=lb.querySelector('.gy-lb-prev'),bn=lb.querySelector('.gy-lb-next');
    var list=[],cur=0,opener=null,token=0,cache={};
    function pad(n){return (n<10?'0':'')+n}
    function items(g){return [].slice.call(g.querySelectorAll('.gy-it a')).map(function(a){
      return {a:a,small:a.querySelector('img').currentSrc||a.querySelector('img').src,large:a.getAttribute('data-large')||a.href,cap:a.getAttribute('data-cap')||'',alt:a.querySelector('img').alt||''}})}
    function preload(i){
      var it=list[(i+list.length)%list.length];if(!it||cache[it.large])return;
      var p=new Image();p.decoding='async';p.src=it.large;cache[it.large]=p;
    }
    function show(i,dir){
      cur=(i+list.length)%list.length;var it=list[cur],my=++token;
      cap.textContent=it.cap;num.textContent=pad(cur+1)+' / '+pad(list.length);
      img.alt=it.cap||it.alt;
      // まず一覧で読み込み済みの写真を出し、大きい写真が読めたら差し替える（荒いまま引き伸ばさない）
      img.classList.add('out');
      setTimeout(function(){
        if(my!==token)return;
        img.style.transform='';img.src=it.small;img.classList.remove('out');
        var big=cache[it.large]||new Image();cache[it.large]=big;
        function swap(){if(my!==token)return;lb.classList.remove('loading');if(big.naturalWidth)img.src=it.large}
        if(big.complete&&big.naturalWidth){swap()}
        else{lb.classList.add('loading');big.addEventListener('load',swap,{once:true});big.addEventListener('error',function(){if(my===token)lb.classList.remove('loading')},{once:true});if(!big.src)big.src=it.large}
        preload(cur+1);preload(cur-1);
      },dir?200:0);
    }
    function open(g,a){
      list=items(g);var i=list.map(function(x){return x.a}).indexOf(a);
      opener=a;doc.classList.add('gy-lock');lb.setAttribute('aria-hidden','false');lb.classList.add('on');
      var multi=list.length>1;bp.hidden=!multi;bn.hidden=!multi;
      show(i<0?0:i,0);
      setTimeout(function(){bx.focus({preventScroll:true})},60);
    }
    function close(){
      lb.classList.remove('on','loading');lb.setAttribute('aria-hidden','true');doc.classList.remove('gy-lock');token++;
      if(opener)opener.focus({preventScroll:true});
    }
    groups.forEach(function(g){
      g.addEventListener('click',function(e){
        var a=e.target.closest('.gy-it a');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;
        e.preventDefault();open(g,a);
      });
    });
    bx.addEventListener('click',close);
    bp.addEventListener('click',function(){show(cur-1,-1)});
    bn.addEventListener('click',function(){show(cur+1,1)});
    // 写真の外（暗い地）を押したら閉じる
    stage.addEventListener('click',function(e){if(e.target===stage&&!moved)close()});
    document.addEventListener('keydown',function(e){
      if(!lb.classList.contains('on'))return;
      if(e.key==='Escape'){e.preventDefault();close()}
      else if(e.key==='ArrowRight'){e.preventDefault();show(cur+1,1)}
      else if(e.key==='ArrowLeft'){e.preventDefault();show(cur-1,-1)}
      else if(e.key==='Tab'){ // 中のボタンだけを行き来する
        var f=[bx,bp,bn].filter(function(b){return !b.hidden}),k=f.indexOf(document.activeElement);
        e.preventDefault();f[(k+(e.shiftKey?-1:1)+f.length)%f.length].focus();
      }
    });
    // 指ではらう：横に50px以上動かしたら前後へ
    var sx=0,sy=0,drag=false,moved=false;
    stage.addEventListener('pointerdown',function(e){if(e.pointerType==='mouse')return;drag=true;moved=false;sx=e.clientX;sy=e.clientY});
    stage.addEventListener('pointermove',function(e){
      if(!drag)return;var dx=e.clientX-sx,dy=e.clientY-sy;
      if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)){moved=true;img.style.transform='translate3d('+dx*.6+'px,0,0)'}
    });
    function end(e){
      if(!drag)return;drag=false;var dx=e.clientX-sx;
      if(moved&&Math.abs(dx)>50&&list.length>1){show(cur+(dx<0?1:-1),dx<0?1:-1)}
      else img.style.transform='';
      setTimeout(function(){moved=false},0);
    }
    stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);
  }

  // ---------- 3. 動画：押すまで読み込まない ----------
  [].forEach.call(document.querySelectorAll('.gy-yt'),function(box){
    var b=box.querySelector('button');if(!b)return;
    b.addEventListener('click',function(){
      var f=document.createElement('iframe');
      f.src='https://www.youtube-nocookie.com/embed/'+box.getAttribute('data-id')+'?autoplay=1&rel=0&playsinline=1';
      f.title=box.getAttribute('data-title')||'動画';
      f.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen';
      f.allowFullscreen=true;
      box.innerHTML='';box.appendChild(f);
    });
  });
})();
