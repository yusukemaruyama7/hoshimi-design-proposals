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

  // 机に置いてみる（正面から見た図・1cm＝6の同じ縮尺）
  var S=6,CX=500,TOP=380;
  var PC={
    note:{name:'ノートパソコン',size:'（幅約31cm）',half:15.5},
    disp:{name:'ディスプレイ',size:'（24型ほど・幅約54cm）',half:27}
  };
  function waon(id){
    return '<g id="'+id+'">'+
      '<path class="ln" d="M-42 '+TOP+' L42 '+TOP+' L36 '+(TOP-15)+' L-36 '+(TOP-15)+' Z"/>'+
      '<rect class="ln" x="-7.5" y="'+(TOP-50)+'" width="15" height="35"/>'+
      '<circle class="ln" cx="0" cy="'+(TOP-55)+'" r="8"/>'+
      '<rect class="ln" x="-39" y="'+(TOP-138)+'" width="78" height="78" style="fill:var(--bg)"/>'+
      '<circle class="ln" cx="0" cy="'+(TOP-99)+'" r="27"/>'+
      '<circle class="lt" cx="0" cy="'+(TOP-99)+'" r="21"/>'+
      '<text x="0" y="'+(TOP-152)+'" text-anchor="middle" class="lb">WAON</text>'+
    '</g>';
  }
  function svg(uid){
    var d='<svg viewBox="0 60 1000 510" role="img" aria-label="">'+
      // 机
      '<g id="'+uid+'desk" style="transform-origin:500px 0px"><rect class="ln" x="200" y="'+TOP+'" width="600" height="18"/><line class="lt" x1="200" y1="548" x2="800" y2="548"/></g>'+
      '<g id="'+uid+'legL"><rect class="ln" x="218" y="398" width="24" height="132"/><line class="lt" x1="200" y1="538" x2="200" y2="558"/></g>'+
      '<g id="'+uid+'legR"><rect class="ln" x="758" y="398" width="24" height="132"/><line class="lt" x1="800" y1="538" x2="800" y2="558"/></g>'+
      '<text id="'+uid+'dim" class="dim lb" x="500" y="536" text-anchor="middle"></text>'+
      '<text id="'+uid+'pcm" class="lb pcm" x="500" y="440" text-anchor="middle"></text>'+
      // ノートパソコン（幅約31cm・14型ほど）
      '<g id="'+uid+'note"><rect class="ln" x="407" y="371" width="186" height="9"/>'+
        '<rect class="ln" x="410" y="251" width="180" height="120"/><rect class="lt" x="416" y="257" width="168" height="104"/>'+
        '<text x="500" y="236" text-anchor="middle" class="lb pcl">ノートパソコン（幅約31cm）</text></g>'+
      // ディスプレイ（24型ほど・幅約54cm）とキーボード
      '<g id="'+uid+'disp"><rect class="ln" x="488" y="320" width="24" height="54"/><rect class="ln" x="440" y="374" width="120" height="6"/>'+
        '<rect class="ln" x="338" y="128" width="324" height="192"/><rect class="lt" x="344" y="134" width="312" height="174"/>'+
        '<rect class="ln" x="368" y="366" width="264" height="14" style="fill:var(--bg)"/>'+
        '<text x="500" y="112" text-anchor="middle" class="lb pcl">ディスプレイ（24型ほど・幅約54cm）</text></g>'+
      waon(uid+'wL')+waon(uid+'wR')+
    '</svg>';
    return d;
  }
  var n=0;
  [].forEach.call(document.querySelectorAll('.desktool'),function(el){
    var uid='dt'+(n++)+'_';
    var st={w:+(el.getAttribute('data-w')||100),pc:el.getAttribute('data-pc')||'note'};
    var ws=[80,100,120,140];
    el.innerHTML='<div class="dt-ctl">'+
      '<div class="dt-grp" role="group" aria-label="机の幅"><span class="lab">DESK WIDTH　机の幅</span>'+ws.map(function(w){return '<button type="button" data-w="'+w+'">'+w+'cm</button>'}).join('')+'</div>'+
      '<div class="dt-grp" role="group" aria-label="パソコン"><span class="lab">COMPUTER　パソコン</span><button type="button" data-pc="note">ノートパソコン</button><button type="button" data-pc="disp">ディスプレイ</button></div>'+
      '</div><div class="dt-fig">'+svg(uid)+'</div><p class="dt-say" aria-live="polite"></p>'+
      '<p class="dt-note">WAON とスタンドは目安の大きさです（WAON は「CDジャケットほど」の大きさとして描いています）。パソコンはおおよその大きさです。<br>寸法は、お問い合わせのメールでお知らせします。</p>';
    var sv=el.querySelector('svg'),say=el.querySelector('.dt-say');
    function $(k){return sv.getElementById?sv.getElementById(uid+k):document.getElementById(uid+k)}
    function draw(){
      var W=st.w,p=PC[st.pc],side=W/2-p.half,off,tight=side<16;
      off=tight?W/2-8:p.half+Math.min(side/2,14);
      var dx=(W-100)/2*S;
      $('desk').style.transform='scaleX('+(W/100)+')';
      $('legL').style.transform='translateX('+(-dx)+'px)';
      $('legR').style.transform='translateX('+dx+'px)';
      $('dim').textContent='机の幅 '+W+'cm';
      $('pcm').textContent=p.name;
      $('note').style.opacity=st.pc==='note'?1:0;
      $('disp').style.opacity=st.pc==='disp'?1:0;
      $('wL').style.transform='translateX('+(CX-off*S)+'px)';
      $('wR').style.transform='translateX('+(CX+off*S)+'px)';
      var narrow=window.innerWidth<700;
      if(narrow){var x0=CX-(Math.max(W,90)/2+8)*S;sv.setAttribute('viewBox',x0+' 60 '+((Math.max(W,90)+16)*S)+' 510')}
      else sv.setAttribute('viewBox','0 60 1000 510');
      var sd=Math.round(side);
      say.textContent=tight?
        '机の幅 '+W+'cm に'+p.name+p.size+'を置くと、左右の空きは約'+sd+'cmずつ。スタンドの台（目安）より少し狭いので、WAON は'+p.name+'より少し手前に置く形になります。図では重なって見えます。':
        '机の幅 '+W+'cm に'+p.name+p.size+'を置くと、左右に約'+sd+'cmずつ空きが残ります。WAON 2台は、スタンドごと'+p.name+'の両脇に置けます。';
      sv.setAttribute('aria-label','正面から見た図。机の幅'+W+'cm、'+p.name+'、その両脇にスタンドに載せた WAON 2台。');
      [].forEach.call(el.querySelectorAll('button[data-w]'),function(b){b.setAttribute('aria-pressed',+b.getAttribute('data-w')===W?'true':'false')});
      [].forEach.call(el.querySelectorAll('button[data-pc]'),function(b){b.setAttribute('aria-pressed',b.getAttribute('data-pc')===st.pc?'true':'false')});
    }
    el.addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b)return;
      if(b.hasAttribute('data-w'))st.w=+b.getAttribute('data-w');
      if(b.hasAttribute('data-pc'))st.pc=b.getAttribute('data-pc');
      draw();
    });
    window.addEventListener('resize',draw);
    draw();
  });

  // スマホのメニューを開いたら下の画面を止める
  var mn=document.querySelector('.mnav');
  if(mn)mn.addEventListener('toggle',function(){document.documentElement.style.overflow=mn.open?'hidden':''});

  // ゆっくり現れる
  var els=document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)){[].forEach.call(els,function(e){e.classList.add('in')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
  [].forEach.call(els,function(e){io.observe(e)});
  setTimeout(function(){[].forEach.call(els,function(e){e.classList.add('in')})},3000);
})();
