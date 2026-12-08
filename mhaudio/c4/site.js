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

  // ゆっくり現れる
  var els=document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)){[].forEach.call(els,function(e){e.classList.add('in')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.1});
  [].forEach.call(els,function(e){io.observe(e)});
  setTimeout(function(){[].forEach.call(els,function(e){e.classList.add('in')})},2500);
})();
