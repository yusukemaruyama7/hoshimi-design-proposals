/* 12/17 c1c：最初の画面の前半＝水彩で描いた3つの部屋。
   - WAON 2台と UA-1 は、実物の写真の切り抜きを重ねた透明な絵（12/29：スピーカーとアンプを部屋ごとに1枚 fv_amp_c3/a/b.png にまとめた。スピーカーは上の面と左の側面が見える写真 waon_01 に替え、アンプは3部屋とも斜め上から見た形にそろえ、どちらも台の手前の縁の向きに合わせて少し傾けた。台所は左のスピーカーとアンプを台の内側の手前へ寄せた。前の版＝スピーカー fv_waon_sp.png・アンプ＝部屋ごとに fv_amp_c3/a/b.png。12/28 16時10分：スピーカーと同じく写真の質感を残す扱いに変え（ぼかし・色移しをやめ、明るさだけ上げた）、高さを約57から72〜74へ大きくした。16時：アンプの色を部屋ごとのまわりの色に合わせて明るい銀色にし、机の絵ではノートの左の空いた所へ移した。15時50分：アンプを前の角度（ua1_07）に戻し、部屋ごとに2台のスピーカーの間の真ん中寄りで物と重ならない場所へ置いた。その前の版 fv_waon10.png＝12/28 15時40分：アンプを低い角度から撮った写真（ua1_01）に替えて台の角度に合わせ、2枚目の花瓶と重ならないよう左のスピーカーの左へ移した。前の版 fv_waon9.png＝12/28 15時半：2枚目のリビングで台の縁から落ちそうだったスピーカー2台とアンプを天板の奥へ寄せた。前の版 fv_waon8.png＝12/28 15時：アンプを実寸の比に小さくし天板の奥へ・色と光を部屋に合わせた。前の版 fv_waon7.png＝12/28 午後：実物の写真（waon_18 の左のスピーカーを左右反転・ua1_07 の右のアンプ）を高い解像度のまま切り抜き、2倍の細かさで重ねた。台座は平らに置かれた写真のまま。アンプは明るさを部屋に合わせた）に 
   - 部屋は約4秒ずつ見せ、約1.5秒でふわっと入れ替える。3枚目のあと、今の写真のスライドと同じ動き（今の画面は左へ少し流れて薄くなり、次が右から入る・1.6秒）で写真の1枚目へ。
   - 動きを減らす設定の人には、入れ替えだけ（ふわっと・横の動きなし）。
   - 写真のスライド（site.js）は、ここが終わってから自動の入れ替えを始める（'wc:done' の知らせで）。 */
(function(){
  var hs=document.querySelector('.hs.wc-on');if(!hs)return;
  var wc=hs.querySelector('.wc'),stage=hs.querySelector('.hs-stage'),art=wc.querySelector('.wc-art');
  var bgs=[].slice.call(wc.querySelectorAll('.wc-bg')),bars=[].slice.call(wc.querySelectorAll('.wc-bars li')),amps=[].slice.call(wc.querySelectorAll('.wc-amp'));
  var cap=wc.querySelector('.wc-cap span'),copy=wc.querySelector('.wc-copy'),foot=wc.querySelector('.wc-foot');
  var CAPS=['台所で、料理と会話のそばに','リビングで、ゆっくりくつろいで','机で、仕事や動画づくりのそばに'];
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var HOLD=4000,FADE=reduce?20:1500,SLIDE=reduce?20:1600;
  var AR=1672/941,cur=0,left=false,timer=0,seen=true;

  // 絵の箱の置き方：横長の画面は画面いっぱい（右寄せ＝左の余白を削る）、縦長の画面は見出しの下にスピーカー2台が入る幅で置く
  function layout(){
    var W=stage.clientWidth,H=stage.clientHeight,w,h,x,y,stack=W/H<1.3;
    wc.classList.toggle('stack',stack);hs.classList.toggle('wc-stack',stack);
    if(!stack){
      copy.style.top='';
      if(W/H>AR){w=W;h=W/AR;x=0;y=(H-h)*.5}else{h=H;w=H*AR;x=W-w;y=0}
    }else{
      // 絵の横34%〜98.5%（スピーカー2台と天板）が画面の幅に入る大きさ
      w=W/0.645;h=w/AR;x=-0.34*w;
      // 絵は下の文字のすぐ上に置き、見出しは上の空きの真ん中より少し上に置く（間が空きすぎないように）
      var ch=copy.offsetHeight,ft=H-foot.offsetHeight-14;
      y=ft-h;
      var free=y+h*0.08-ch;
      copy.style.top=Math.max(20,free*0.44)+'px';
    }
    art.style.width=w+'px';art.style.height=h+'px';art.style.left=x+'px';art.style.top=y+'px';
  }

  function ready(im){
    return new Promise(function(r){
      if(im.complete&&im.naturalWidth)return r();
      im.addEventListener('load',r,{once:true});im.addEventListener('error',r,{once:true});setTimeout(r,5000);
    });
  }
  // 画面の外・別のタブの間は進めない
  function wait(ms,fn){clearTimeout(timer);timer=setTimeout(function(){if(seen&&!document.hidden)fn();else wait(500,fn)},ms)}

  function setBar(i){
    bars.forEach(function(b,k){
      b.classList.toggle('done',k<i);b.classList.toggle('on',k===i);
      b.style.setProperty('--wc-step',(k<2?HOLD+FADE:HOLD)+'ms');
    });
  }
  function show(i){
    var im=bgs[i];
    ready(im).then(function(){
      if(left)return;
      bgs.forEach(function(b,k){b.classList.toggle('on',k===i)});amps.forEach(function(b,k){b.classList.toggle('on',k===i)});
      setBar(i);
      cap.style.opacity=0;
      setTimeout(function(){cap.textContent=CAPS[i];cap.style.opacity=''},reduce?0:FADE*.45);
      cur=i;
      wait(FADE+HOLD,step);
    });
  }
  function step(){if(cur<bgs.length-1)show(cur+1);else leave()}

  // 写真のスライドへ：今の写真の入れ替えと同じ動き
  function leave(){
    if(left)return;left=true;clearTimeout(timer);
    var s0=hs.querySelector('.hs-slide.on');
    bars.forEach(function(b){b.classList.remove('on');b.classList.add('done')});
    if(s0&&!reduce){
      s0.style.transition='none';s0.style.transform='translate3d(9%,0,0)';s0.style.opacity='0';
      void s0.offsetWidth;s0.style.transition='';s0.style.transform='';s0.style.opacity='';
    }
    hs.classList.add('wc-leave');wc.classList.add('out');
    wc.setAttribute('aria-hidden','true');
    hs.dispatchEvent(new CustomEvent('wc:done'));
    setTimeout(function(){
      wc.classList.add('gone');hs.classList.remove('wc-on','wc-leave','wc-stack');
    },SLIDE+60);
  }

  wc.querySelector('.wc-skip').addEventListener('click',function(e){e.stopPropagation();leave()});
  // 水彩の間は、写真のスライドの指ではらう・矢印キーを効かせない（左へはらうと写真へ進む）
  var t0=null;
  wc.addEventListener('touchstart',function(e){e.stopPropagation();var t=e.touches[0];t0={x:t.clientX,y:t.clientY}},{passive:true});
  wc.addEventListener('touchend',function(e){
    e.stopPropagation();if(!t0)return;var t=e.changedTouches[0],dx=t.clientX-t0.x,dy=t.clientY-t0.y;t0=null;
    if(dx<-45&&Math.abs(dx)>Math.abs(dy)*1.3)leave();
  },{passive:true});
  wc.addEventListener('click',function(e){e.stopPropagation()});
  wc.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.stopPropagation();if(e.key==='ArrowRight')leave()}});

  if('IntersectionObserver' in window){
    new IntersectionObserver(function(es){seen=es[0].isIntersecting;wc.style.setProperty('--wc-play',seen?'running':'paused')},{threshold:.2}).observe(hs);
  }
  var rt;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(layout,100)});
  layout();
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(layout);
  setBar(0);
  // 1枚目の絵が出てから時計を始める
  ready(bgs[0]).then(function(){wait(HOLD,step)});
})();
