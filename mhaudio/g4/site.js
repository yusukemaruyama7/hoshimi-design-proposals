(function(){
  var tips=[];
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 商品ページ：写真の切り替え
  [].forEach.call(document.querySelectorAll('.gal'),function(g){
    var main=g.querySelector('.main img'),cap=g.querySelector('.gcap');
    [].forEach.call(g.querySelectorAll('.thumbs button'),function(b){
      b.addEventListener('click',function(){
        [].forEach.call(g.querySelectorAll('.thumbs button'),function(x){x.classList.remove('on')});
        b.classList.add('on');main.style.opacity=0;
        setTimeout(function(){main.src=b.getAttribute('data-src');main.alt=b.getAttribute('data-alt')||'';if(cap)cap.textContent=b.getAttribute('data-alt')||'';main.style.opacity=1},220);
      });
    });
  });

  // トップ：机の上の寄りから、部屋へ引く（スクロールに合わせて拡大率を下げるだけ）
  var zoom=document.getElementById('zoom');
  if(zoom){
    var stage=document.getElementById('zstage'),S0=2.3,ticking=false;
    var upd=function(){
      ticking=false;
      var r=zoom.getBoundingClientRect(),run=zoom.offsetHeight-stage.offsetHeight;
      var p=run>0?Math.min(1,Math.max(0,-r.top/(run*0.8))):1;
      var e=1-Math.pow(1-p,2);
      stage.style.setProperty('--s',reduce?1:(S0-(S0-1)*e).toFixed(4));
      zoom.classList.toggle('out',p>0.55||reduce);
      if(p<0.55)hideTips();
    };
    window.addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(upd)}},{passive:true});
    window.addEventListener('resize',upd);upd();
  }

  // 写真の中の点：触れると製品の名前とひとこと
  function hideTips(){tips.forEach(function(t){t.classList.remove('show')});[].forEach.call(document.querySelectorAll('.dot.on'),function(d){d.classList.remove('on')})}
  [].forEach.call(document.querySelectorAll('[data-dots]'),function(box){
    var host=box.closest('[data-tiphost]')||box.parentNode,tip=document.createElement('div');
    tip.className='tip';tip.setAttribute('role','dialog');host.appendChild(tip);tips.push(tip);
    var open=function(d){
      hideTips();d.classList.add('on');
      tip.innerHTML='<b>'+d.getAttribute('data-n')+'</b><p>'+d.getAttribute('data-t')+'</p><a href="'+d.getAttribute('data-h')+'">'+'詳しく見る</a>';
      var hr=host.getBoundingClientRect(),dr=d.getBoundingClientRect(),W=host.clientWidth,H=host.clientHeight;
      var px=dr.left+dr.width/2-hr.left,py=dr.top+dr.height/2-hr.top,tw=250;
      var left=px>W*0.55?px-tw-24:px+24;
      tip.style.left=Math.max(8,Math.min(left,W-tw-8))+'px';
      tip.style.top=Math.max(8,Math.min(py-30,H-170))+'px';
      tip.classList.add('show');
    };
    [].forEach.call(box.querySelectorAll('.dot'),function(d){
      d.addEventListener('click',function(e){e.stopPropagation();if(d.classList.contains('on')){hideTips()}else{open(d)}});
      d.addEventListener('mouseenter',function(){if(window.matchMedia('(hover: hover)').matches)open(d)});
    });
    tip.addEventListener('click',function(e){e.stopPropagation()});
  });
  document.addEventListener('click',hideTips);

  // 場所の横スライド：両側の矢印と、指ではらう
  [].forEach.call(document.querySelectorAll('[data-slider]'),function(sl){
    var tr=sl.querySelector('.track'),pv=sl.querySelector('.goL'),nx=sl.querySelector('.goR'),cur=sl.querySelector('.cur');
    var items=[].slice.call(tr.children);
    var idx=function(){var l=tr.scrollLeft,best=0,bd=1e9;items.forEach(function(it,i){var d=Math.abs(it.offsetLeft-items[0].offsetLeft-l);if(d<bd){bd=d;best=i}});return best};
    var go=function(dir){var i=Math.max(0,Math.min(items.length-1,idx()+dir));tr.scrollTo({left:items[i].offsetLeft-items[0].offsetLeft,behavior:reduce?'auto':'smooth'})};
    var state=function(){
      pv.disabled=tr.scrollLeft<4;nx.disabled=tr.scrollLeft>tr.scrollWidth-tr.clientWidth-4;
      if(cur){var i=idx()+1;cur.textContent=(i<10?'0':'')+i}
    };
    pv.addEventListener('click',function(){hideTips();go(-1)});
    nx.addEventListener('click',function(){hideTips();go(1)});
    var t;tr.addEventListener('scroll',function(){clearTimeout(t);t=setTimeout(state,80)},{passive:true});
    window.addEventListener('resize',state);state();
  });

  // ゆっくり現れる
  var els=document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)||reduce){[].forEach.call(els,function(e){e.classList.add('in')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.1});
  [].forEach.call(els,function(e){io.observe(e)});
  setTimeout(function(){[].forEach.call(els,function(e){e.classList.add('in')})},2500);
})();
