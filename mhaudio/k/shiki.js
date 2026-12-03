(function(){
  "use strict";
  // 最初の画面：3枚の写真をゆっくり切り替える（動きはこれ1つ）
  var sl = document.querySelectorAll(".kv .sl"), dots = document.querySelectorAll(".kv .dots i"), cur = 0;
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (sl.length > 1 && !still) {
    setInterval(function(){
      sl[cur].classList.remove("on"); dots[cur].classList.remove("on");
      cur = (cur + 1) % sl.length;
      sl[cur].classList.add("on"); dots[cur].classList.add("on");
    }, 6500);
  }

  // 四季の間
  var S = [
    {en:"Spring", h:"春の間　窓を開けた机で", img:"../img/da1_09.jpg", alt:"庭に面した机の WAON 二台",
     p:"庭に面した机に、WAON を二台。机の上に収まる大きさで、小さな音量でも輪郭がはっきり届きます。",
     href:"category/speakers.html", lk:"スピーカーのカテゴリへ"},
    {en:"Summer", h:"夏の間　森に開いたテラスで", img:"../img/da1_07.jpg", alt:"森に面したテラスの WAON 二台",
     p:"白いカーテンの向こうに森。テラスの手すりに、小さな WAON を二台。箱が小さいので、置く場所を選びません。",
     href:"category/speakers.html", lk:"スピーカーのカテゴリへ"},
    {en:"Autumn", h:"秋の間　古民家の和食店で", img:"../img/manruyama_05.jpg", alt:"和食レストラン「万る山」様の店内",
     p:"和食レストラン「万る山」様。木の梁の下で、会話を邪魔しない音が流れます。",
     href:"cases/index.html#food", lk:"飲食店の事例へ"},
    {en:"Winter", h:"冬の間　ホテルの客室で", img:"../img/katakura_03.jpg", alt:"かたくらシルクホテル様の客室",
     p:"かたくらシルクホテル様は、全室に導入。テレビの横に置ける大きさで、客室に本物の音を。",
     href:"cases/katakura.html", lk:"かたくらシルクホテル様の事例へ"}
  ];
  var fu = document.querySelectorAll(".fu"), ma = document.getElementById("ma");
  var img = document.getElementById("maimg"), en = document.getElementById("maen"), h = document.getElementById("mah"),
      p = document.getElementById("map"), lk = document.getElementById("mal"),
      btn = document.getElementById("snd"), bt = document.getElementById("sndt");
  var season = 0;

  function pick(i){
    season = i;
    for (var k = 0; k < fu.length; k++) fu[k].setAttribute("aria-selected", k === i ? "true" : "false");
    ma.classList.remove("show"); void ma.offsetWidth;
    var s = S[i];
    img.src = s.img; img.alt = s.alt; en.textContent = s.en; h.textContent = s.h; p.textContent = s.p;
    lk.href = s.href; lk.textContent = s.lk;
    ma.classList.add("show");
    if (playing) { stopSound(true); startSound(); }
  }
  for (var k = 0; k < fu.length; k++) {
    fu[k].addEventListener("click", (function(n){ return function(){ pick(n); }; })(k));
  }
  fu[0].setAttribute("aria-selected", "true"); ma.classList.add("show");

  // 見本の音（Web Audio で合成・外の音源ファイルは使わない）
  var ctx = null, master = null, timer = null, playing = false, nodes = [];
  function ac(){
    if (!ctx) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    return ctx;
  }
  function tone(freq, t, dur, vol, type, dest){
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || "sine"; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + dur + 0.05);
  }
  function noiseBuf(){
    var b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  function bed(freqs, vol, cutoff){
    var f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = cutoff; f.connect(master);
    freqs.forEach(function(fr){
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.value = fr; g.gain.value = vol;
      o.connect(g); g.connect(f); o.start(); nodes.push(o);
    });
  }
  function air(vol, freq, q){
    var n = ctx.createBufferSource(); n.buffer = noiseBuf(); n.loop = true;
    var f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q;
    var g = ctx.createGain(); g.gain.value = vol;
    var l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 0.09; lg.gain.value = vol * 0.8;
    l.connect(lg); lg.connect(g.gain);
    n.connect(f); f.connect(g); g.connect(master); n.start(); l.start(); nodes.push(n, l);
  }
  var PENTA = [392, 440, 523.25, 587.33, 659.25, 783.99];
  function step(){
    if (!playing) return;
    var t = ctx.currentTime + 0.05, r = Math.random();
    if (season === 0) {            // 春：やわらかい爪弾き
      tone(PENTA[Math.floor(r * PENTA.length)], t, 2.4, 0.09, "triangle");
      if (Math.random() < .4) tone(PENTA[Math.floor(Math.random() * 3)] * 2, t + .18, 1.8, .04);
      timer = setTimeout(step, 900 + Math.random() * 1500);
    } else if (season === 1) {     // 夏：風鈴
      var base = 1800 + r * 900;
      [1, 2.76, 5.4].forEach(function(m, i){ tone(base * m, t, 2.8 - i * .6, .05 / (i + 1)); });
      timer = setTimeout(step, 1400 + Math.random() * 2600);
    } else if (season === 2) {     // 秋：木を叩く音
      tone(260 + r * 220, t, .35, .16, "triangle");
      tone(520 + r * 300, t, .12, .05, "sine");
      if (Math.random() < .35) tone(4200, t + .4, .08, .015, "sine");
      timer = setTimeout(step, 700 + Math.random() * 1800);
    } else {                       // 冬：遠い鐘
      [1, 2.4, 3.9].forEach(function(m, i){ tone(330 * m * (r < .5 ? 1 : .75), t, 5 - i, .07 / (i + 1)); });
      timer = setTimeout(step, 3200 + Math.random() * 3000);
    }
  }
  function startSound(){
    if (!ac()) { bt.textContent = "この画面では音を鳴らせません"; return; }
    if (ctx.state === "suspended") ctx.resume();
    master = ctx.createGain(); master.gain.value = 0.0001; master.connect(ctx.destination);
    master.gain.exponentialRampToValueAtTime(0.8, ctx.currentTime + 1.6);
    if (season === 0) bed([196, 293.66], .03, 900);
    if (season === 1) air(.05, 900, .6);
    if (season === 2) bed([130.81, 196], .03, 600);
    if (season === 3) bed([110, 164.81, 220.5], .035, 500);
    playing = true; btn.setAttribute("aria-pressed", "true"); bt.textContent = "音を止める";
    step();
  }
  function stopSound(quick){
    playing = false; clearTimeout(timer);
    var m = master, ns = nodes; nodes = [];
    if (m) {
      var t = ctx.currentTime;
      m.gain.cancelScheduledValues(t); m.gain.setValueAtTime(m.gain.value || .0001, t);
      m.gain.exponentialRampToValueAtTime(0.0001, t + (quick ? .25 : 1.2));
      setTimeout(function(){ ns.forEach(function(n){ try { n.stop(); } catch (e) {} }); m.disconnect(); }, quick ? 400 : 1400);
    }
    btn.setAttribute("aria-pressed", "false"); bt.textContent = "この間の音を聴く";
  }
  btn.addEventListener("click", function(){ if (playing) stopSound(false); else startSound(); });
})();
