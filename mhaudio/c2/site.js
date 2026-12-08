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

  // 写真の上のメニュー：下へ進んだら地の色をつける
  var nav=document.getElementById('gh');
  if(nav&&nav.classList.contains('over')){
    var f=function(){nav.classList.toggle('solid',window.scrollY>window.innerHeight*0.7||!!nav.querySelector('.mnav[open]'))};
    window.addEventListener('scroll',f,{passive:true});nav.addEventListener('toggle',f,true);f();
  }

  // ===== 近づいて見る =====
  var fine=window.matchMedia&&window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  [].forEach.call(document.querySelectorAll('.zm'),function(z){
    var stage=z.querySelector('.zm-stage'),box=z.querySelector('.zm-img'),panel=z.querySelector('.zm-panel');
    var pins=[].slice.call(z.querySelectorAll('.zm-pin')),infos=[].slice.call(z.querySelectorAll('.zm-info'));
    var hero=z.classList.contains('hero'),ar=parseFloat(z.getAttribute('data-ar'))||1.5;
    var g={},cur=-1,hoverT=0,cool=0;
    function narrow(){return window.innerWidth<=760}
    function layout(){
      var W=stage.clientWidth,H=stage.clientHeight,w,h,L=0,T=0;
      if(hero){
        var fx=parseFloat(z.getAttribute(narrow()?'data-fxm':'data-fx')),fy=parseFloat(z.getAttribute(narrow()?'data-fym':'data-fy'));
        if(isNaN(fx))fx=.5;if(isNaN(fy))fy=.5;
        if(W/H>ar){w=W;h=W/ar}else{h=H;w=H*ar}
        L=(W-w)*fx;T=(H-h)*fy;
        box.style.width=w+'px';box.style.height=h+'px';box.style.left=L+'px';box.style.top=T+'px';
      }else{w=W;h=H}
      g={W:W,H:H,w:w,h:h,L:L,T:T};
      pins.forEach(function(p){
        var x=parseFloat(p.getAttribute('data-x'))/100,y=parseFloat(p.getAttribute('data-y'))/100;
        var px=L+x*w,py=T+y*h;
        p.style.left=px+'px';p.style.top=py+'px';
        p.classList.toggle('lft',px>W-150);
        p.hidden=(px<16||px>W-16||py<(hero?90:16)||py>H-16);
      });
      if(cur>=0)apply(cur,false);
    }
    function apply(i,anim){
      var p=pins[i],x=parseFloat(p.getAttribute('data-x'))/100,y=parseFloat(p.getAttribute('data-y'))/100;
      var S=hero?(narrow()?1.75:1.9):(narrow()?1.8:2.0),Tx,Ty;
      if(narrow()){
        if(hero){var ph=panel.offsetHeight||260;Tx=g.W/2;Ty=Math.max(120,(g.H-ph)/2+30)}
        else{Tx=g.W/2;Ty=g.H/2}
      }else{
        var pw=panel.offsetWidth||360;Tx=(g.W-pw)/2;Ty=g.H/2+(hero?30:0);
      }
      // 印の下に出る説明の枠で隠れる分は、写真の端が見えなくてよい
      var cw=g.W,ch=g.H;
      if(narrow()){if(hero)ch=g.H-(panel.offsetHeight||0)}else{cw=g.W-(panel.offsetWidth||0)}
      var tx=Tx-g.L-S*x*g.w,ty=Ty-g.T-S*y*g.h;
      tx=Math.min(-g.L,Math.max(cw-g.L-S*g.w,tx));
      ty=Math.min(-g.T,Math.max(ch-g.T-S*g.h,ty));
      if(!anim)box.style.transition='none';
      box.style.transform='translate('+tx+'px,'+ty+'px) scale('+S+')';
      if(!anim){void box.offsetWidth;box.style.transition=''}
    }
    function zoom(i){
      if(cur===i)return;
      cur=i;z.classList.add('moving');
      infos.forEach(function(n,k){n.classList.toggle('on',k===i)});
      z.classList.add('is-zoom');
      apply(i,true);
      panel.setAttribute('aria-hidden','false');
      setTimeout(function(){z.classList.remove('moving');var b=panel.querySelector('.zm-back');if(b&&!fine)b.focus({preventScroll:true})},1200);
    }
    function back(){
      if(cur<0)return;
      var last=pins[cur];cur=-1;cool=Date.now()+1300;
      z.classList.add('moving');z.classList.remove('is-zoom');
      box.style.transform='';
      panel.setAttribute('aria-hidden','true');
      setTimeout(function(){z.classList.remove('moving')},1200);
      if(!fine&&last)setTimeout(function(){last.focus({preventScroll:true})},900);
    }
    pins.forEach(function(p,i){
      p.addEventListener('click',function(e){e.stopPropagation();clearTimeout(hoverT);zoom(i)});
      if(fine){
        p.addEventListener('mouseenter',function(){if(Date.now()<cool)return;hoverT=setTimeout(function(){zoom(i)},550)});
        p.addEventListener('mouseleave',function(){clearTimeout(hoverT)});
      }
    });
    stage.addEventListener('click',function(){if(cur>=0)back()});
    panel.addEventListener('click',function(e){e.stopPropagation()});
    [].forEach.call(z.querySelectorAll('.zm-back'),function(b){b.addEventListener('click',back)});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')back()});
    var rt;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(layout,120)});
    var im=box.querySelector('img');
    layout();if(im&&!im.complete)im.addEventListener('load',layout);
  });

  // ゆっくり現れる
  var sel='.head,.split,.cards,.tcats,.feat,.quote,.gallery figure,.next,.idx,.cases3,.intro .wrap,.zm.inline,.art,.pv';
  var els=[].slice.call(document.querySelectorAll(sel));
  els.forEach(function(e){e.classList.add('reveal')});
  if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.08});
  els.forEach(function(e){io.observe(e)});
  setTimeout(function(){els.forEach(function(e){e.classList.add('in')})},3000);
})();
