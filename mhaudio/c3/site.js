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
      });
      [].forEach.call(sz.querySelectorAll('button[data-c]'),function(b){b.setAttribute('aria-pressed',b.getAttribute('data-c')===st.c)});
      [].forEach.call(sz.querySelectorAll('button[data-p]'),function(b){b.setAttribute('aria-pressed',b.getAttribute('data-p')===st.p)});
      var p=P[st.p]||{n:'',s:''};
      if(lp)lp.textContent=p.n;if(lc)lc.textContent=C[st.c];
      if(txt)txt.textContent=p.n+'（仕様では「'+p.s+'」）と、'+C[st.c]+'を同じ縮尺で並べました。';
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

  // ゆっくり現れる
  var els=document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)){[].forEach.call(els,function(e){e.classList.add('in')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
  [].forEach.call(els,function(e){io.observe(e)});
  setTimeout(function(){[].forEach.call(els,function(e){e.classList.add('in')})},3000);
})();
