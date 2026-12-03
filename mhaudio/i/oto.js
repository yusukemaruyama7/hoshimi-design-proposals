/* 音のかたち：光の粒と細い線が、見本の音に合わせて呼吸する（外部の音源ファイルは使わない） */
(function () {
  'use strict';
  var hero = document.getElementById('oto');
  var cv = document.getElementById('form');
  if (!hero || !cv || !cv.getContext) return;
  var cx = cv.getContext('2d');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TAU = Math.PI * 2;

  /* ---------- 粒の用意 ---------- */
  var small = window.innerWidth < 700;
  var N = small ? 2200 : 5200;
  var RINGS = [0.58, 0.70, 0.80, 0.90, 1.0];
  var ang = new Float32Array(N), rb = new Float32Array(N), ph = new Float32Array(N), sp = new Float32Array(N);
  var sz = new Float32Array(N), ox = new Float32Array(N), oy = new Float32Array(N), lay = new Uint8Array(N), bd = new Uint8Array(N);
  var NB = 64;
  function gauss() { var u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); }
  for (var i = 0; i < N; i++) {
    var dust = Math.random() < 0.14;
    var L = dust ? 5 : (i % 5);
    lay[i] = L;
    ang[i] = Math.random() * TAU;
    rb[i] = dust ? 0.25 + Math.random() * 1.6 : RINGS[L] + gauss() * (0.010 + L * 0.004);
    ph[i] = Math.random() * TAU;
    sp[i] = 0.4 + Math.random() * 1.2;
    sz[i] = dust ? 0.6 + Math.random() * 0.7 : 0.7 + Math.random() * 1.0;
    var u = ang[i] / TAU, m = u < 0.5 ? u * 2 : (1 - u) * 2;
    bd[i] = Math.min(NB - 1, Math.floor(m * NB));
  }

  /* ---------- 画面の大きさ ---------- */
  var W, H, D, R, CX, CY;
  function size() {
    D = Math.min(window.devicePixelRatio || 1, 2);
    var r = hero.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width * D)); H = Math.max(1, Math.round(r.height * D));
    cv.width = W; cv.height = H;
    CX = W / 2; CY = H * (small ? 0.40 : 0.44);
    R = Math.min(W * (small ? 0.40 : 0.30), H * 0.30);
    cx.fillStyle = '#0A1428'; cx.fillRect(0, 0, W, H);
  }
  size();
  window.addEventListener('resize', function () { small = window.innerWidth < 700; size(); });

  /* ---------- 指・カーソル ---------- */
  var mx = -1e4, my = -1e4, pull = 0, pullT = 0;
  function pt(e) { var r = cv.getBoundingClientRect(); mx = (e.clientX - r.left) * D; my = (e.clientY - r.top) * D; pullT = 1; }
  hero.addEventListener('pointermove', pt);
  hero.addEventListener('pointerdown', pt);
  hero.addEventListener('pointerleave', function () { pullT = 0; });
  hero.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') pullT = 0; });

  /* ---------- 見本の音（Web Audio で合成） ---------- */
  var ac = null, master, bus, lp, an, fbuf, playing = false, timer = null, nextT = 0, chordI = 0, stopTimer = null;
  var CH = [
    [41, 48, 57, 64, 67],   // Fmaj9
    [36, 43, 52, 59, 62],   // Cmaj9
    [33, 45, 52, 55, 60],   // Am7
    [38, 45, 53, 57, 64]    // Dm9
  ];
  function hz(n) { return 440 * Math.pow(2, (n - 69) / 12); }
  function impulse(sec, decay) {
    var len = Math.floor(ac.sampleRate * sec), b = ac.createBuffer(2, len, ac.sampleRate);
    for (var c = 0; c < 2; c++) {
      var d = b.getChannelData(c), last = 0;
      for (var k = 0; k < len; k++) {
        var w = Math.random() * 2 - 1; last = last * 0.62 + w * 0.38;         // 少し丸めた雑音＝やわらかい残響
        d[k] = last * Math.pow(1 - k / len, decay) * (k < ac.sampleRate * 0.012 ? k / (ac.sampleRate * 0.012) : 1);
      }
    }
    return b;
  }
  function init() {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = 0;
    var comp = ac.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 3; comp.attack.value = 0.05; comp.release.value = 0.6;
    an = ac.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = 0.86;
    fbuf = new Uint8Array(an.frequencyBinCount);
    bus = ac.createGain(); bus.gain.value = 1;
    lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200; lp.Q.value = 0.3;
    var lfo = ac.createOscillator(), lfoG = ac.createGain(); lfo.frequency.value = 0.045; lfoG.gain.value = 700;
    lfo.connect(lfoG); lfoG.connect(lp.frequency); lfo.start();
    var dry = ac.createGain(); dry.gain.value = 0.5;
    var wet = ac.createGain(); wet.gain.value = 0.75;
    var pre = ac.createDelay(0.2); pre.delayTime.value = 0.035;
    var conv = ac.createConvolver(); conv.buffer = impulse(5.5, 2.8);
    bus.connect(lp); lp.connect(dry); lp.connect(pre); pre.connect(conv); conv.connect(wet);
    dry.connect(master); wet.connect(master); master.connect(comp); comp.connect(an); an.connect(ac.destination);
  }
  function pan(node, v) { if (ac.createStereoPanner) { var p = ac.createStereoPanner(); p.pan.value = v; node.connect(p); return p; } return node; }
  function voice(f, t0, peak, att, hold, rel) {
    var g = ac.createGain(); g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(peak, t0 + att);
    g.gain.setValueAtTime(peak, t0 + att + hold);
    g.gain.setTargetAtTime(0, t0 + att + hold, rel / 4);
    var end = t0 + att + hold + rel + 0.2;
    [[0, 'sine', 1], [+4, 'triangle', 0.35], [-5, 'sine', 0.55]].forEach(function (o) {
      var osc = ac.createOscillator(), og = ac.createGain();
      osc.type = o[1]; osc.frequency.value = f; osc.detune.value = o[0] + (Math.random() - 0.5) * 3;
      og.gain.value = o[2]; osc.connect(og); og.connect(g); osc.start(t0); osc.stop(end);
    });
    pan(g, (Math.random() - 0.5) * 0.7).connect(bus);
  }
  function bell(f, t0) {
    var g = ac.createGain(); g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(0.05, t0 + 0.03); g.gain.setTargetAtTime(0, t0 + 0.03, 1.1);
    [[1, 1], [2.0, 0.22], [3.01, 0.06]].forEach(function (o) {
      var osc = ac.createOscillator(), og = ac.createGain();
      osc.type = 'sine'; osc.frequency.value = f * o[0]; og.gain.value = o[1];
      osc.connect(og); og.connect(g); osc.start(t0); osc.stop(t0 + 6);
    });
    pan(g, (Math.random() - 0.5) * 0.9).connect(bus);
  }
  function chord(t0) {
    var c = CH[chordI % CH.length]; chordI++;
    c.forEach(function (n, k) {
      var low = k === 0;
      voice(hz(n), t0 + k * 0.42 + Math.random() * 0.25, low ? 0.085 : 0.05, 3.2, 5.2, 6);
      if (low) voice(hz(n + 12), t0 + 0.2, 0.03, 3.6, 4.6, 6);
    });
    for (var b = 0; b < 3; b++) {
      if (Math.random() < 0.75) bell(hz(c[1 + Math.floor(Math.random() * 4)] + 24), t0 + 1.6 + b * 2.8 + Math.random() * 0.6);
    }
  }
  function tick() { if (!playing) return; while (nextT < ac.currentTime + 1.2) { chord(nextT); nextT += 9; } }
  var btn = document.getElementById('listen'), lt = document.getElementById('lt');
  function play() {
    if (!ac) init();
    if (ac.state === 'suspended') ac.resume();
    clearTimeout(stopTimer);
    playing = true;
    var t = ac.currentTime;
    master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t);
    master.gain.linearRampToValueAtTime(0.62, t + 6);           // 音量はゆっくり上げる
    nextT = t + 0.1; tick(); timer = setInterval(tick, 300);
    btn.setAttribute('aria-pressed', 'true'); lt.textContent = '音を止める';
  }
  function stop() {
    playing = false; clearInterval(timer);
    var t = ac.currentTime;
    master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t);
    master.gain.setTargetAtTime(0, t, 1.3);                     // 止めるときもゆっくり
    stopTimer = setTimeout(function () { if (!playing && ac) ac.suspend(); }, 9000);
    btn.setAttribute('aria-pressed', 'false'); lt.textContent = '音を聴く';
  }
  btn.addEventListener('click', function () { playing ? stop() : play(); });

  /* ---------- 音の大きさ・高さを読む ---------- */
  var sm = new Float32Array(NB), lvl = 0, pitch = 0.4, edges = [];
  for (var e = 0; e <= NB; e++) edges.push(55 * Math.pow(6000 / 55, e / NB));
  function readAudio() {
    var tgtL = 0, cen = 0, tot = 0;
    if (ac && ac.state === 'running') {
      an.getByteFrequencyData(fbuf);
      var hzPer = ac.sampleRate / an.fftSize;
      for (var b = 0; b < NB; b++) {
        var a = Math.floor(edges[b] / hzPer), z = Math.max(a + 1, Math.floor(edges[b + 1] / hzPer)), s = 0;
        for (var k = a; k < z; k++) s += fbuf[k];
        var v = s / (z - a) / 255; v = Math.pow(v, 1.6);
        sm[b] += (v - sm[b]) * 0.06;
        tgtL += sm[b]; cen += sm[b] * b; tot += sm[b];
      }
      tgtL /= NB;
    } else { for (var q = 0; q < NB; q++) sm[q] *= 0.975; }
    lvl += (tgtL * 2.2 - lvl) * 0.04;
    if (tot > 0.01) pitch += (cen / tot / NB - pitch) * 0.02;
  }

  /* ---------- 描く ---------- */
  var t = 0, last = performance.now(), visible = true, raf = 0;
  var lineCol = 'rgba(190,210,240,', dotCol = ['#F4F7FC', '#DDE7F5', '#C6D6EE', '#B0C5E6', '#9DB5DD', '#8EA3C6'];
  function rAt(a, L, base) {
    var w = 0.016 * Math.sin(3 * a + t * 0.27 + L * 1.3) + 0.011 * Math.sin(5 * a - t * 0.19 + L) + 0.007 * Math.sin(8 * a + t * 0.41);
    var u = (a % TAU + TAU) % TAU / TAU, m = u < 0.5 ? u * 2 : (1 - u) * 2, b = Math.min(NB - 1, Math.floor(m * NB));
    var k = 0.10 + L * 0.07 + pitch * 0.12;
    return base * (1 + w * (1 + lvl * 3) + sm[b] * k + lvl * 0.06 * (L + 1));
  }
  function frame(now) {
    raf = 0;
    if (!visible) return;
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    t += dt * (reduce ? 0.4 : 1) * (1 + lvl * 0.8);
    readAudio();
    pull += (pullT - pull) * 0.03;
    cx.globalCompositeOperation = 'source-over';
    cx.fillStyle = 'rgba(10,20,40,' + (0.20 - lvl * 0.06).toFixed(3) + ')';
    cx.fillRect(0, 0, W, H);

    /* 細い線 */
    cx.globalCompositeOperation = 'lighter';
    cx.lineWidth = 0.55 * D;
    for (var L = 0; L < 5; L++) {
      var rot = t * (0.012 + L * 0.004) * (L % 2 ? -1 : 1);
      cx.strokeStyle = lineCol + (0.05 + L * 0.012 + lvl * 0.10).toFixed(3) + ')';
      cx.beginPath();
      for (var s = 0; s <= 240; s++) {
        var a = s / 240 * TAU, r = rAt(a - rot, L, RINGS[L] * R);
        var x = CX + Math.cos(a) * r, y = CY + Math.sin(a) * r * 0.92;
        s ? cx.lineTo(x, y) : cx.moveTo(x, y);
      }
      cx.stroke();
    }

    /* 光の粒 */
    var rr = 170 * D, rr2 = rr * rr;
    for (var G = 0; G <= 5; G++) {
      cx.fillStyle = dotCol[G];
      cx.globalAlpha = G === 5 ? 0.22 + lvl * 0.2 : 0.38 + G * 0.03 + lvl * 0.35;
      for (var i = G; i < N; i += 1) {
        if (lay[i] !== G) continue;
        var dir = (G % 2 ? -1 : 1), aa = ang[i] + t * (0.012 + G * 0.004) * dir + Math.sin(t * 0.15 * sp[i] + ph[i]) * 0.006;
        var rad;
        if (G === 5) rad = rb[i] * R * (1 + 0.02 * Math.sin(t * 0.3 * sp[i] + ph[i]) + lvl * 0.25);
        else rad = rAt(aa - t * (0.012 + G * 0.004) * dir, G, rb[i] * R) + Math.sin(t * sp[i] + ph[i]) * D * (1.2 + sm[bd[i]] * 10);
        var x = CX + Math.cos(aa) * rad, y = CY + Math.sin(aa) * rad * 0.92;
        var tx = 0, ty = 0;
        if (pull > 0.01) {
          var dx = mx - x, dy = my - y, d2 = dx * dx + dy * dy;
          if (d2 < rr2) { var f = 1 - Math.sqrt(d2) / rr; f = f * f * 0.42 * pull; tx = dx * f; ty = dy * f; }
        }
        ox[i] += (tx - ox[i]) * 0.035; oy[i] += (ty - oy[i]) * 0.035;
        var z = sz[i] * D * (0.8 + 0.35 * Math.sin(t * 1.3 * sp[i] + ph[i]) + sm[bd[i]] * 0.9);
        cx.fillRect(x + ox[i] - z / 2, y + oy[i] - z / 2, z, z);
      }
    }
    cx.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  }
  function go() { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting && !document.hidden; go(); }).observe(hero);
  }
  document.addEventListener('visibilitychange', function () { visible = !document.hidden; go(); });
  go();
})();
