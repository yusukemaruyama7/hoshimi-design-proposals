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
    var hero=document.querySelector('.chero,.hs');
    var f=function(){
      var lim=hero?hero.offsetHeight-60:160;
      nav.classList.toggle('fixed',window.scrollY>lim);
      var m=nav.querySelector('.mnav');nav.classList.toggle('menu-open',!!(m&&m.open));
    };
    window.addEventListener('scroll',f,{passive:true});nav.addEventListener('toggle',f,true);f();
  }
  // ===== 最初の画面：場所の写真が右から入れ替わる・印を押すと近づく =====
  // 動かすのは transform と opacity だけ。近づくのは押したときだけ（触れただけでは動かない）。
  // 近づく前に大きい写真を読み込み、元の写真の画素を超えて引き伸ばさない倍率に抑える。
  [].forEach.call(document.querySelectorAll('.hs'),function(hs){
    var stage=hs.querySelector('.hs-stage'),slides=[].slice.call(hs.querySelectorAll('.hs-slide'));
    var panel=hs.querySelector('.hs-panel'),infos=[].slice.call(panel.querySelectorAll('.hs-info'));
    var placeEl=hs.querySelector('.hs-place span'),countEl=hs.querySelector('.hs-count b');
    var copyEl=hs.querySelector('.hs-copy'),hintEl=hs.querySelector('.hs-cover .hint');
    var N=slides.length,cur=0,state='idle',timer=0,resumeT=0,zoomed=null,geo=[],seen=true,paused=false,pauseT=0;
    var PAUSE_MAX=10000; // 12/19 星野様：押すと一時停止、もう一度押すと再開、10秒たったら自動で再開
    var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var INTERVAL=7000,SLIDE=reduce?20:1600,ZOOM=reduce?20:1200,PANEL_AT=0.7,KB=9500,KBS=1.06;
    var fine=window.matchMedia&&window.matchMedia('(hover:hover) and (pointer:fine)').matches;
    var kbd=false;
    document.addEventListener('keydown',function(){kbd=true},true);
    document.addEventListener('pointerdown',function(){kbd=false},true);
    function narrow(){return window.innerWidth<=720}
    function pad(n){return (n<10?'0':'')+n}
    function imgOf(s){return s.querySelector('.hs-img img')}
    function clamp(v,lo,hi){return Math.min(hi,Math.max(lo,v))}

    // 写真ごとの置き方：画面いっぱいに敷き、印が文字や下の操作に重ならない所に来るようにずらす
    function rel(el){
      if(!el)return null;var r=el.getBoundingClientRect(),q=stage.getBoundingClientRect();
      if(!r.width)return null;return {l:r.left-q.left,r:r.right-q.left,t:r.top-q.top,b:r.bottom-q.top};
    }
    function avoidBox(){
      var a=rel(copyEl),b=narrow()?rel(hintEl):null;
      if(!a)return null;
      if(b){a={l:Math.min(a.l,b.l),r:Math.max(a.r,b.r),t:Math.min(a.t,b.t),b:Math.max(a.b,b.b)}}
      return narrow()?{l:a.l-30,r:a.r+30,t:a.t-40,b:a.b+30}:{l:a.l-60,r:a.r+60,t:a.t-50,b:a.b+60};
    }
    function layout(i){
      var s=slides[i],box=s.querySelector('.hs-img'),im=imgOf(s),kb=s.querySelector('.hs-kb');
      var ar=parseFloat(im.getAttribute('width'))/parseFloat(im.getAttribute('height'));
      var W=stage.clientWidth,H=stage.clientHeight,w,h;
      if(W/H>ar){w=W;h=W/ar}else{h=H;w=H*ar}
      var pins=[].slice.call(s.querySelectorAll('.hs-pin'));
      var xs=pins.map(function(p){return parseFloat(p.getAttribute('data-x'))/100});
      var ys=pins.map(function(p){return parseFloat(p.getAttribute('data-y'))/100});
      var cx=xs.length?(Math.min.apply(0,xs)+Math.max.apply(0,xs))/2:.5,cy=ys.length?(Math.min.apply(0,ys)+Math.max.apply(0,ys))/2:.5;
      var av=avoidBox(),bot=narrow()?112:84,mg=narrow()?16:24;
      // 印のないもう1台のスピーカーなども、文字の下に入れない
      var clr=(s.getAttribute('data-clear')||'').split(';').filter(Boolean).map(function(t){var v=t.split(',');return [parseFloat(v[0])/100,parseFloat(v[1])/100]});
      function inAv(px,py){return !!(av&&px>av.l&&px<av.r&&py>av.t&&py<av.b)}
      function ok(px,py){
        if(px<mg||px>W-mg||py<mg||py>H-bot)return false;
        if(av&&px>av.l&&px<av.r&&py>av.t&&py<av.b)return false;
        return true;
      }
      // 置き方の候補：真ん中を先に試し、重なるときだけ少しずつ外す
      var CX=narrow()?[.5,.4,.6,.3,.7,.2,.8,.12,.88,.06,.94]:[.5,.4,.6,.3,.7,.22,.78],CY=narrow()?[.5,.66,.34,.74,.26]:[.5,.64,.38,.72,.3],best=null;
      CY.forEach(function(fy,a){CX.forEach(function(fx,b){
        var L=clamp(W*fx-cx*w,W-w,0),T=clamp(H*fy-cy*h,H-h,0),n=0;
        xs.forEach(function(x,k){if(ok(L+x*w,T+ys[k]*h))n++});
        clr.forEach(function(c){if(!inAv(L+c[0]*w,T+c[1]*h))n+=.6});
        var sc=n*100-(a+b);
        if(!best||sc>best.sc)best={sc:sc,L:L,T:T};
      })});
      var L=best.L,T=best.T;
      box.style.width=w+'px';box.style.height=h+'px';box.style.left=L+'px';box.style.top=T+'px';
      geo[i]={W:W,H:H,w:w,h:h,L:L,T:T};
      var vx=[],vy=[];
      pins.forEach(function(p,k){
        var px=L+xs[k]*w,py=T+ys[k]*h;
        p.style.left=px+'px';p.style.top=py+'px';
        p.hidden=!ok(px,py);
        // 印の名前が文字に重なるときは、名前だけ隠す（円は残す）
        var lf=p.classList.contains('lft'),lx0=lf?px-110:px+18,lx1=lf?px-18:px+110;
        p.classList.toggle('nolab',!!(av&&lx1>av.l&&lx0<av.r&&py+9>av.t&&py-9<av.b)||lx0<0||lx1>W);
        if(!p.hidden){vx.push(px);vy.push(py)}
      });
      // ゆっくり大きくなる中心は印の所：印は動かず、まわりの空間だけが少し広がる
      var ox=vx.length?(Math.min.apply(0,vx)+Math.max.apply(0,vx))/2:W/2,oy=vy.length?(Math.min.apply(0,vy)+Math.max.apply(0,vy))/2:H/2;
      kb.style.transformOrigin=ox.toFixed(1)+'px '+oy.toFixed(1)+'px';
    }
    function layoutAll(){for(var i=0;i<N;i++)layout(i);if(zoomed)place(zoomed.i,zoomed.pin,false)}

    // ゆっくり大きくなる動き（1.00→1.06倍・約9.5秒）
    function kbStart(s){
      if(reduce)return;var k=s.querySelector('.hs-kb');
      k.style.transition='none';k.style.transform='scale(1)';void k.offsetWidth;
      k.style.transition='transform '+KB+'ms cubic-bezier(.3,.1,.3,1)';k.style.transform='scale('+KBS+')';
    }
    function kbReset(s,ms){
      var k=s.querySelector('.hs-kb');
      k.style.transition=ms?('transform '+ms+'ms cubic-bezier(.33,0,.12,1)'):'none';k.style.transform='scale(1)';
    }

    // 近づく先：倍率は「表示の幅×倍率×画面の画素の密度 ≦ 大きい写真の幅」に抑える
    function target(i,pin){
      var g=geo[i],s=slides[i],x=parseFloat(pin.getAttribute('data-x'))/100,y=parseFloat(pin.getAttribute('data-y'))/100;
      var D=Math.min(window.devicePixelRatio||1,1.5);
      var nat=s._big?parseFloat(s.getAttribute('data-lw')):(imgOf(s).naturalWidth||parseFloat(imgOf(s).getAttribute('width')));
      var S=Math.min(narrow()?1.8:2.0,nat/(g.w*D));
      if(S<1.06)S=1;
      var pw=narrow()?0:panel.offsetWidth,ph=narrow()?panel.offsetHeight:0;
      var cw=g.W-pw,ch=g.H-ph;
      var Tx=cw/2,Ty=narrow()?Math.max(70,ch/2):g.H/2;
      var tx=Tx-g.L-S*x*g.w,ty=Ty-g.T-S*y*g.h;
      tx=clamp(tx,Math.min(-g.L,cw-g.L-S*g.w),-g.L);
      ty=clamp(ty,Math.min(-g.T,ch-g.T-S*g.h),-g.T);
      return 'translate3d('+tx.toFixed(1)+'px,'+ty.toFixed(1)+'px,0) scale('+S.toFixed(3)+')';
    }
    function place(i,pin,anim){
      var box=slides[i].querySelector('.hs-img');
      if(!anim)box.style.transition='none';
      box.style.transform=target(i,pin);
      if(!anim){void box.offsetWidth;box.style.transition=''}
    }

    // 大きい写真：読み込んで、表示の写真の上に重ねる（読み込めてから近づく）
    function ready(im,ms){
      return new Promise(function(r){
        if(im.complete&&im.naturalWidth)return r();
        im.addEventListener('load',function(){r()},{once:true});im.addEventListener('error',function(){r()},{once:true});
        setTimeout(r,ms||4000);
      });
    }
    function big(s){
      if(s._bigP)return s._bigP;
      s._bigP=new Promise(function(done){
        var im=new Image(),fin=false;
        function ok(){if(fin)return;fin=true;im.className='big';im.alt='';im.setAttribute('aria-hidden','true');s.querySelector('.hs-img').appendChild(im);s._big=true;done()}
        function ng(){if(fin)return;fin=true;s._bigP=null;done()}
        im.onerror=ng;
        im.src=s.getAttribute('data-large');
        (im.decode?im.decode():ready(im,8000)).then(ok,ng);
        setTimeout(ng,9000);
      });
      return s._bigP;
    }

    function open(i,pin){
      if(state!=='idle')return;
      state='loading';stopAuto();pin.classList.add('loading');
      var s=slides[i];
      big(s).then(function(){
        pin.classList.remove('loading');
        if(state!=='loading')return;
        state='zooming';zoomed={i:i,pin:pin};
        var k=pin.getAttribute('data-k');
        infos.forEach(function(n){
          var on=n.getAttribute('data-k')===k;n.classList.toggle('on',on);
          if(on)n.querySelector('.pl').textContent='この写真：'+s.getAttribute('data-place');
        });
        panel.setAttribute('aria-hidden','false');
        hs.classList.add('is-zoom','moving');
        kbReset(s,ZOOM);
        place(i,pin,true);
        setTimeout(function(){if(zoomed)hs.classList.add('show-panel')},ZOOM*PANEL_AT);
        setTimeout(function(){
          hs.classList.remove('moving');state='zoomed';
          if(kbd){var b=panel.querySelector('.hs-back');if(b)b.focus({preventScroll:true})}
        },ZOOM+60);
      });
    }
    function close(){
      if(state!=='zoomed')return;
      state='unzooming';
      var z=zoomed;zoomed=null;
      hs.classList.remove('show-panel');
      setTimeout(function(){
        hs.classList.add('moving');hs.classList.remove('is-zoom');
        slides[z.i].querySelector('.hs-img').style.transform='';
      },reduce?0:420);
      setTimeout(function(){
        hs.classList.remove('moving');state='idle';panel.setAttribute('aria-hidden','true');
        if(kbd)z.pin.focus({preventScroll:true});
        kbStart(slides[cur]);
        resumeAuto(4000);
      },(reduce?0:420)+ZOOM+60);
    }

    // 入れ替え：今の写真は左へ少し流れながら薄くなり、次の写真が右から入ってくる
    function go(n,dir){
      if(state!=='idle'||n===cur)return;
      state='sliding';stopAuto();
      var a=slides[cur],b=slides[n],im=imgOf(b);
      im.loading='eager';
      ready(im,4000).then(function(){
        layout(n);
        kbStart(b);
        b.style.transition='none';b.style.transform='translate3d('+(dir*9)+'%,0,0)';b.style.opacity='0';b.style.visibility='visible';b.style.zIndex=1;
        a.style.zIndex=0;
        void b.offsetWidth;
        b.style.transition='';b.style.transform='translate3d(0,0,0)';b.style.opacity='1';
        a.style.transform='translate3d('+(-dir*6)+'%,0,0)';a.style.opacity='0';
        a.setAttribute('aria-hidden','true');b.removeAttribute('aria-hidden');
        placeEl.style.opacity=0;
        setTimeout(function(){placeEl.textContent=b.getAttribute('data-place');placeEl.style.opacity=''},SLIDE*.45);
        countEl.textContent=pad(n+1);
        cur=n;
        var nx=imgOf(slides[(n+1)%N]);nx.loading='eager';
        setTimeout(function(){
          a.classList.remove('on');b.classList.add('on');kbReset(a);
          a.style.transition='none';
          ['transform','opacity','visibility','zIndex'].forEach(function(p){a.style[p]='';b.style[p]=''});
          void a.offsetWidth;a.style.transition='';
          state='idle';startAuto();
        },SLIDE+40);
      });
    }
    function next(){go((cur+1)%N,1)}
    function prev(){go((cur-1+N)%N,-1)}

    // 自動の入れ替え（近づいている間・画面の外・別のタブの間は止める）
    function startAuto(){
      clearTimeout(timer);clearTimeout(resumeT);
      if(reduce||state!=='idle'||paused)return;
      timer=setTimeout(function(){if(seen&&!document.hidden)next();else startAuto()},INTERVAL);
    }
    function stopAuto(){clearTimeout(timer);clearTimeout(resumeT)}
    function resumeAuto(ms){clearTimeout(resumeT);resumeT=setTimeout(startAuto,ms)}

    hs.querySelector('.hs-next').addEventListener('click',function(e){e.stopPropagation();next()});
    hs.querySelector('.hs-prev').addEventListener('click',function(e){e.stopPropagation();prev()});
    slides.forEach(function(s,i){
      [].forEach.call(s.querySelectorAll('.hs-pin'),function(p){
        p.addEventListener('click',function(e){e.stopPropagation();if(i===cur)open(i,p)});
        if(fine){
          p.addEventListener('mouseenter',function(){if(state==='idle')stopAuto()});
          p.addEventListener('mouseleave',function(){if(state==='idle')resumeAuto(2500)});
        }
      });
    });
    function pause(){paused=true;stopAuto();hs.classList.add('hs-paused');clearTimeout(pauseT);pauseT=setTimeout(unpause,PAUSE_MAX)}
    function unpause(){if(!paused)return;paused=false;clearTimeout(pauseT);hs.classList.remove('hs-paused');startAuto()}
    stage.addEventListener('click',function(){if(state==='zoomed'){close();return}if(state==='idle'){paused?unpause():pause()}});
    panel.addEventListener('click',function(e){e.stopPropagation()});
    hs.querySelector('.hs-back').addEventListener('click',close);
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape')close();
      if(!hs.contains(document.activeElement))return;
      if(e.key==='ArrowRight')next();
      if(e.key==='ArrowLeft')prev();
    });
    // スマホ：指ではらって入れ替える
    var t0=null;
    stage.addEventListener('touchstart',function(e){var t=e.touches[0];t0={x:t.clientX,y:t.clientY}},{passive:true});
    stage.addEventListener('touchend',function(e){
      if(!t0)return;var t=e.changedTouches[0],dx=t.clientX-t0.x,dy=t.clientY-t0.y;t0=null;
      if(state==='idle'&&Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3){dx<0?next():prev()}
    },{passive:true});
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){seen=es[0].isIntersecting},{threshold:.2}).observe(hs);
    }
    document.addEventListener('visibilitychange',function(){if(!document.hidden&&state==='idle')startAuto()});
    var rt;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(layoutAll,120)});

    layoutAll();
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(layoutAll);
    // 12/17 c1c：前に水彩の3枚（fv.js）があるときは、それが終わってから写真の自動の入れ替えを始める
    function begin(){
      kbStart(slides[0]);
      ready(imgOf(slides[0]),5000).then(function(){
        imgOf(slides[1%N]).loading='eager';
        startAuto();
      });
    }
    if(hs.classList.contains('wc-on')){
      imgOf(slides[0]).loading='eager';
      hs.addEventListener('wc:done',function(){layoutAll();begin()},{once:true});
    }else begin();
  });

  // 大きさを確かめる：押すと、比べる物（と製品）が替わる
  var P={
    waon:{n:'WAON',s:'CDジャケットほど'},
    wn:{n:'WAON wn',s:'CDジャケットほど'},
    take:{n:'WAON take',s:'CDジャケットほど'},
    kion:{n:'KION',s:'手のひらに乗る超小型'},
    da1:{n:'DA-1',s:'手のひらサイズ'},
    ua1:{n:'UA-1',s:'手のひらに乗る大きさ'},
    ha1:{n:'HA-1',s:'DA-1 とほぼ同じ'}
  };
  var C={cd:'CDケース',hand:'手のひら',phone:'スマートフォン',laptop:'ノートパソコン（13インチほど）',cup:'コーヒーカップ'};
  [].forEach.call(document.querySelectorAll('.sz'),function(sz){
    var st={p:sz.getAttribute('data-p'),c:sz.getAttribute('data-c')};
    var svg=sz.querySelector('svg'),txt=sz.querySelector('.szt'),lp=sz.querySelector('.lp'),lc=sz.querySelector('.lc');
    var ph=sz.querySelector('.szph img'),phc=sz.querySelector('.szph .cap');
    function draw(){
      [].forEach.call(svg.querySelectorAll('.prod'),function(g){g.classList.toggle('on',g.getAttribute('data-p')===st.p)});
      [].forEach.call(svg.querySelectorAll('.cmp'),function(g){
        var on=g.getAttribute('data-c')===st.c;
        if(on&&!g.classList.contains('on')){g.classList.remove('on');void g.getBoundingClientRect();}
        g.classList.toggle('on',on);
        // 描き終えたら点線の指定を外す（パソコン幅で線が途中で切れて見えるのを防ぐ）
        clearTimeout(g._dn);g.classList.remove('dn');
        if(on)g._dn=setTimeout(function(){g.classList.add('dn')},1100);
      });
      [].forEach.call(sz.querySelectorAll('button[data-c]'),function(b){b.setAttribute('aria-pressed',b.getAttribute('data-c')===st.c)});
      [].forEach.call(sz.querySelectorAll('button[data-p]'),function(b){b.setAttribute('aria-pressed',b.getAttribute('data-p')===st.p)});
      var p=P[st.p]||{n:'',s:''};
      if(lp)lp.textContent=p.n;if(lc)lc.textContent=C[st.c];
      if(txt)txt.textContent=p.n+'（仕様では「'+p.s+'」）と、'+C[st.c]+'を同じ縮尺で並べました。';
      // 製品と比べる物の組を、図の真ん中に寄せる（縮尺は変えない）
      var all=svg.querySelector('.szall'),pp=svg.querySelector('.prod.on>svg'),cc=svg.querySelector('.cmp.on');
      if(all&&pp&&cc){
        try{
          var b=cc.getBBox(),off=230,l=parseFloat(pp.getAttribute('x')),r=l+parseFloat(pp.getAttribute('width'));
          var L=Math.min(l,off+b.x),R=Math.max(r,off+b.x+b.width);
          all.style.transform='translateX('+((552-(R-L))/2-L).toFixed(1)+'px)';
        }catch(e){}
      }
    }
    [].forEach.call(sz.querySelectorAll('button[data-c]'),function(b){
      b.addEventListener('click',function(){st.c=b.getAttribute('data-c');draw()});
    });
    [].forEach.call(sz.querySelectorAll('button[data-p]'),function(b){
      b.addEventListener('click',function(){
        st.p=b.getAttribute('data-p');
        if(b.getAttribute('data-dc'))st.c=b.getAttribute('data-dc');
        if(ph&&b.getAttribute('data-img')){ph.style.opacity=0;setTimeout(function(){ph.src=b.getAttribute('data-img');ph.alt=b.getAttribute('data-alt');if(phc)phc.textContent=b.getAttribute('data-alt');ph.style.opacity=1},250)}
        draw();
      });
    });
    if(ph)ph.style.transition='opacity .4s';
    draw();
  });

  // ===== つなぎ方の図 =====
  // 文はすべて、コラム「パソコンやレコードとのつなぎ方」と WAON・DA-1・UA-1・オーディオセットのページの文から。
  var ICON={
    phone:'<rect x="44" y="8" width="32" height="66" rx="5"/><line x1="55" y1="66" x2="65" y2="66"/><line x1="44" y1="16" x2="76" y2="16"/>',
    pc:'<rect x="22" y="14" width="76" height="48" rx="2"/><path d="M12 68 H108 L102 76 H18 Z"/><line x1="54" y1="72" x2="66" y2="72"/>',
    record:'<rect x="10" y="18" width="100" height="60" rx="2"/><circle cx="50" cy="48" r="23"/><circle cx="50" cy="48" r="8"/><circle cx="50" cy="48" r="1.5"/><circle cx="94" cy="28" r="4"/><path d="M94 28 L90 60 L80 66"/>',
    phono:'<rect x="30" y="34" width="60" height="28" rx="2"/><circle cx="44" cy="48" r="3.5"/><circle cx="76" cy="48" r="3.5"/><line x1="54" y1="48" x2="66" y2="48"/>',
    da1:'<rect x="22" y="34" width="76" height="30" rx="3"/><circle cx="84" cy="49" r="7"/><circle cx="34" cy="49" r="2.5"/><circle cx="44" cy="49" r="2.5"/><line x1="54" y1="44" x2="70" y2="44"/>',
    ua1:'<rect x="22" y="42" width="76" height="28" rx="2"/><path d="M52 42 V22 Q52 14 60 14 Q68 14 68 22 V42"/><line x1="56" y1="28" x2="64" y2="28"/><circle cx="86" cy="56" r="6"/><path d="M24 42 V30 H32 M96 42 V30 H88"/>',
    waon:'<rect x="6" y="14" width="44" height="44" rx="1"/><circle cx="28" cy="36" r="14"/><line x1="28" y1="58" x2="28" y2="70"/><path d="M16 76 Q28 69 40 76 Z"/><rect x="70" y="14" width="44" height="44" rx="1"/><circle cx="92" cy="36" r="14"/><line x1="92" y1="58" x2="92" y2="70"/><path d="M80 76 Q92 69 104 76 Z"/>'
  };
  var AMP={
    da1:{nm:'DA-1',sm:'超小型デジタルアンプ',d:'手のひらサイズで 10W＋10W。WAON をしっかり鳴らす超小型のデジタルアンプです。パソコンなどの音を DA-1 に入れ、DA-1 から WAON へつなぎます。',u:'product/da1.html'},
    ua1:{nm:'UA-1',sm:'小型 真空管ハイブリッドアンプ',d:'真空管アンプの良さを、手のひらに乗る大きさに収めた小型の真空管ハイブリッドアンプです。パソコンなどの音を UA-1 に入れ、UA-1 から WAON へつなぎます。',u:'product/ua1.html'}
  };
  var SRC='パソコンやスマートフォンからは、イヤホンの差し込み口や、USB、無線などで音を取り出す方法が一般的です。どの方法が使えるかは、機器によって違います。出どころの出口とアンプの入口が合うかを確かめてから選びます。';
  var SPK='アンプとパッシブスピーカーは、スピーカーケーブルでつなぎます。左右と、＋と−を取り違えないことが大切です。取り違えると、音の広がりが不自然になります。';
  var DEV={
    phone:{nm:'スマートフォン',en:'SMARTPHONE',ic:'phone',l1:['ケーブル','イヤホンの差し込み口から'],need:[['CABLE','出どころとアンプをつなぐケーブル',SRC]]},
    pc:{nm:'パソコン',en:'COMPUTER',ic:'pc',l1:['ケーブル','イヤホンの差し込み口・USB など'],need:[['CABLE','出どころとアンプをつなぐケーブル',SRC]]},
    record:{nm:'レコードプレーヤー',en:'RECORD PLAYER',ic:'record',phono:1,l1:['ケーブル',''],need:[['PHONO','フォノイコライザー','レコードプレーヤーから出る信号はとても小さく、そのままではふつうのアンプの入口に合わないことがあります。そのため「フォノイコライザー」という、レコードの信号を整えて大きくする機器をあいだに入れるのが一般的です。プレーヤーやアンプの中にフォノイコライザーが入っているものもあります。お使いのプレーヤーの説明書で確かめてください。']]}
  };
  function svgI(k){return '<svg viewBox="0 0 120 90" aria-hidden="true">'+ICON[k]+'</svg>'}
  function link(t,s){
    return '<div class="cx-l"><svg class="h" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true"><line class="ln" pathLength="100" x1="0" y1="4" x2="100" y2="4"/><path class="ar" d="M95 1 L100 4 L95 7"/></svg>'+
      '<svg class="v" viewBox="0 0 8 100" preserveAspectRatio="none" aria-hidden="true"><line class="ln" pathLength="100" x1="4" y1="0" x2="4" y2="100"/><path class="ar" d="M1 95 L4 100 L7 95"/></svg>'+
      '<span class="lb">'+t+(s?'<small>'+s+'</small>':'')+'</span></div>';
  }
  [].forEach.call(document.querySelectorAll('[data-cx]'),function(box){
    var P=box.getAttribute('data-p')||'',dev=box.getAttribute('data-dev')||'pc',amp='da1';
    box.classList.add('cx');
    box.innerHTML='<p class="cx-q">お使いの機器を選んでください</p><div class="cx-dev" role="group" aria-label="お使いの機器">'+
      Object.keys(DEV).map(function(k){return '<button type="button" data-k="'+k+'" aria-pressed="false">'+DEV[k].nm+'<em>'+DEV[k].en+'</em></button>'}).join('')+
      '</div><div class="cx-flow" aria-live="polite"></div><dl class="cx-need"></dl>'+
      '<div class="cx-foot"><p>お使いの機器との組み合わせはご相談ください。お使いの機器の名前を教えていただければ、作り手が組み合わせをご提案します。</p><div class="btns"><a class="btn" href="'+P+'contact.html">お問い合わせ</a>'+(box.hasAttribute('data-nocol')?'':'<a class="btn line" href="'+P+'column/connect.html">つなぎ方のコラムを読む</a>')+'</div></div>';
    var flow=box.querySelector('.cx-flow'),need=box.querySelector('.cx-need');
    function draw(){
      var d=DEV[dev],a=AMP[amp],h='';
      h+='<div class="cx-n" style="transition-delay:0s">'+svgI(d.ic)+'<b class="nm">'+d.nm+'</b><span class="sm">いまお使いの機器</span></div>';
      h+=link(d.l1[0],d.l1[1]);
      if(d.phono){h+='<div class="cx-n opt" style="transition-delay:.25s">'+svgI('phono')+'<b class="nm">フォノイコライザー</b><span class="sm">プレーヤーやアンプの中に<br>入っているものもあります</span></div>'+link('ケーブル','')}
      h+='<div class="cx-n" style="transition-delay:.45s">'+svgI(amp)+'<b class="nm">アンプ</b><span class="cx-amp">'+
        ['da1','ua1'].map(function(k){return '<button type="button" data-a="'+k+'" aria-pressed="'+(k===amp)+'">'+AMP[k].nm+'</button>'}).join('')+
        '</span><span class="sm">'+a.sm+'</span></div>';
      h+=link('スピーカーケーブル','左右と ＋− を合わせて');
      h+='<div class="cx-n" style="transition-delay:.7s">'+svgI('waon')+'<b class="nm">WAON</b><span class="sm">アンプが別に要る<br>パッシブスピーカー</span></div>';
      box.classList.remove('on');flow.innerHTML=h;
      var n=d.need.slice();
      n.push(['AMPLIFIER',a.nm+'（アンプ）',a.d+'<br><a href="'+P+a.u+'">'+a.nm+' を見る →</a>']);
      n.push(['SPEAKER CABLE','スピーカーケーブル',SPK]);
      need.innerHTML=n.map(function(x){return '<div><dt><small>'+x[0]+'</small>'+x[1]+'</dt><dd>'+x[2]+'</dd></div>'}).join('');
      [].forEach.call(box.querySelectorAll('.cx-dev button'),function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-k')===dev))});
      [].forEach.call(flow.querySelectorAll('.cx-amp button'),function(b){b.addEventListener('click',function(){amp=b.getAttribute('data-a');draw()})});
      void flow.offsetWidth;
      requestAnimationFrame(function(){requestAnimationFrame(function(){box.classList.add('on')})});
    }
    [].forEach.call(box.querySelectorAll('.cx-dev button'),function(b){b.addEventListener('click',function(){dev=b.getAttribute('data-k');draw()})});
    draw();
  });

  // ゆっくり現れる（動きはこれだけ）
  var els=document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)){[].forEach.call(els,function(e){e.classList.add('in')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.08});
  [].forEach.call(els,function(e){io.observe(e)});
  setTimeout(function(){[].forEach.call(els,function(e){e.classList.add('in')})},2500);
})();

// わ・を・ん の大きな文字を、下へ進むほど少しずつ動かす（文字ごとに速さを変える）
(function(){
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var ms=[].slice.call(document.querySelectorAll('.wv-moji'));if(!ms.length)return;
  var sp=[0.22,-0.16,0.26],tk=false;
  function run(){tk=false;var vh=innerHeight;ms.forEach(function(m,i){var r=m.parentNode.getBoundingClientRect();
    var d=(r.top+r.height/2)-vh/2;var k=sp[i%3];var lim=innerWidth<=720?28:44;var y=Math.max(-lim,Math.min(lim,d*k*0.35));
    m.style.setProperty('--py',y.toFixed(1)+'px');m.style.setProperty('--pr',(y*0.12).toFixed(2)+'deg')})}
  addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(run)}},{passive:true});
  addEventListener('resize',run);run();
})();
