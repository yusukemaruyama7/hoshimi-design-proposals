/* L案トップ：小さな箱から手描きの部屋が広がる体験と、合成したやわらかい音 */
(function () {
  "use strict";
  var stage = document.getElementById("stage");
  var svg = document.getElementById("scene");
  if (!stage || !svg) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var q = /[?&]p=([0-9.]+)/.exec(location.search);
  var forced = q ? Math.min(1, parseFloat(q[1])) : null;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t * t * (3 - 2 * t); }

  /* 線：層の中で少しずつずらして描く */
  var strokes = [];
  var groups = svg.querySelectorAll(".ly");
  for (var g = 0; g < groups.length; g++) {
    var a = parseFloat(groups[g].getAttribute("data-a")), b = parseFloat(groups[g].getAttribute("data-b"));
    var ps = groups[g].querySelectorAll(".ln");
    var n = ps.length;
    for (var i = 0; i < n; i++) {
      var s0 = a + (b - a) * (i / n) * 0.62;
      strokes.push({ el: ps[i], a: s0, b: s0 + (b - a) * 0.38, v: -1 });
    }
  }
  var washes = [];
  var ws = svg.querySelectorAll(".wash");
  for (var k = 0; k < ws.length; k++) {
    washes.push({ el: ws[k], a: +ws[k].getAttribute("data-a"), b: +ws[k].getAttribute("data-b"), o: +ws[k].getAttribute("data-o"), v: -1 });
  }
  var caps = stage.querySelectorAll(".caps li");
  var finale = document.getElementById("finale");
  var hint = document.getElementById("hint");

  /* 見える範囲（はじめは箱のまわりだけ → 部屋全体へ） */
  var KD = [[0, 560, 320, 562], [0.1, 640, 360, 560], [0.22, 820, 450, 520], [0.34, 1000, 600, 455], [0.48, 1260, 730, 470], [0.62, 1420, 840, 478], [0.78, 1660, 1000, 482], [0.93, 1760, 1220, 405], [1, 1760, 1220, 405]];
  var KM = [[0, 330, 300, 566], [0.1, 420, 340, 560], [0.22, 560, 440, 500], [0.34, 760, 560, 470], [0.48, 980, 700, 490], [0.62, 1100, 820, 500], [0.78, 1240, 1000, 500], [0.93, 1240, 1060, 170], [1, 1240, 1060, 170]];
  function view(p) {
    var r = stage.querySelector(".stage-in").getBoundingClientRect();
    var vw = r.width || 1, vh = r.height || 1;
    var K = vw < 700 ? KM : KD;
    for (var i = 1; i < K.length; i++) if (p <= K[i][0]) break;
    i = Math.min(i, K.length - 1);
    var A = K[i - 1], B = K[i];
    var t = ease(clamp((p - A[0]) / ((B[0] - A[0]) || 1), 0, 1));
    var W = A[1] + (B[1] - A[1]) * t, H = A[2] + (B[2] - A[2]) * t, cy = A[3] + (B[3] - A[3]) * t;
    var Wf = Math.max(W, H * vw / vh), Hf = Wf * vh / vw;
    svg.setAttribute("viewBox", (800 - Wf / 2).toFixed(1) + " " + (cy - Hf / 2).toFixed(1) + " " + Wf.toFixed(1) + " " + Hf.toFixed(1));
    return Wf;
  }

  var target = 0, cur = 0, t0 = performance.now(), tp = 0, playing = false, lastT = t0;
  function scrollP() {
    var r = stage.getBoundingClientRect();
    var total = stage.offsetHeight - stage.querySelector(".stage-in").offsetHeight;
    return clamp(-r.top / (total || 1), 0, 1);
  }
  function draw(p) {
    for (var i = 0; i < strokes.length; i++) {
      var s = strokes[i], v = clamp((p - s.a) / (s.b - s.a), 0, 1);
      v = Math.round(v * 400) / 400;
      if (v !== s.v) { s.v = v; s.el.style.strokeDashoffset = (1 - v).toFixed(4); s.el.style.visibility = v > 0 ? "visible" : "hidden"; }
    }
    for (var j = 0; j < washes.length; j++) {
      var w = washes[j], u = ease(clamp((p - w.a) / (w.b - w.a), 0, 1));
      u = Math.round(u * 200) / 200;
      if (u !== w.v) { w.v = u; w.el.style.opacity = (u * w.o).toFixed(3); }
    }
    for (var c = 0; c < caps.length; c++) {
      var ca = +caps[c].getAttribute("data-a"), cb = +caps[c].getAttribute("data-b");
      caps[c].classList.toggle("on", p >= ca && p < cb);
    }
    if (finale) finale.classList.toggle("on", p >= 0.93);
    if (hint) hint.classList.toggle("off", scrollP() > 0.03 || p > 0.88);
    viewW = view(p);
    if (audio) audio.space(p);
  }
  var viewW = 560;

  function tick(now) {
    var dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
    var el = (now - t0) / 1000;
    /* 時間とともに：箱→机までは自然に描かれる。音を流している間は部屋がゆっくり広がる */
    var auto = el < 1 ? 0 : Math.min(0.2, (el - 1) / 9 * 0.2);
    if (playing) tp = Math.min(1, Math.max(tp, auto) + dt / 55);
    target = forced !== null ? forced : Math.max(scrollP(), auto, tp);
    cur += (target - cur) * (forced !== null ? 1 : 0.075);
    if (Math.abs(target - cur) < 0.0005) cur = target;
    draw(cur);
    ripples(now);
    requestAnimationFrame(tick);
  }

  /* ---------- 手描きの波紋 ---------- */
  var ripG = document.getElementById("rip"), rips = [];
  var NS = "http://www.w3.org/2000/svg";
  function wobbly(r) {
    var n = 10, d = "", a0 = Math.random() * 6.28, pts = [];
    for (var i = 0; i <= n; i++) {
      var a = a0 + i * 2 * Math.PI / n, k = 1 + (Math.random() - 0.5) * 0.06;
      pts.push([Math.cos(a) * r * k, Math.sin(a) * r * k * 0.82]);
    }
    d = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
    for (i = 1; i < pts.length; i++) {
      var m = a0 + (i - 0.5) * 2 * Math.PI / n, c = 1 / Math.cos(Math.PI / n);
      d += "Q" + (Math.cos(m) * r * c).toFixed(1) + " " + (Math.sin(m) * r * c * 0.82).toFixed(1) + " " + pts[i][0].toFixed(1) + " " + pts[i][1].toFixed(1);
    }
    return d;
  }
  function addRipple(strength) {
    var p = document.createElementNS(NS, "path");
    p.setAttribute("d", wobbly(20));
    p.setAttribute("stroke", Math.random() < 0.5 ? "#C27A5C" : "#8F9B70");
    p.setAttribute("stroke-width", "1.6");
    p.setAttribute("vector-effect", "non-scaling-stroke");
    p.setAttribute("stroke-linecap", "round");
    p.setAttribute("pathLength", "1");
    p.setAttribute("stroke-dasharray", "0.2 0.03 0.28 0.05 0.3 0.14");
    ripG.appendChild(p);
    var maxR = 70 + cur * 820;
    rips.push({ el: p, t: performance.now(), dur: 4200 + cur * 3000, maxS: maxR / 20, a: 0.55 * (strength || 1) });
    if (rips.length > 14) { var old = rips.shift(); old.el.remove(); }
  }
  function ripples(now) {
    for (var i = rips.length - 1; i >= 0; i--) {
      var r = rips[i], t = (now - r.t) / r.dur;
      if (t >= 1) { r.el.remove(); rips.splice(i, 1); continue; }
      var e = 1 - Math.pow(1 - t, 2.2), s = 1.2 + (r.maxS - 1.2) * e;
      r.el.setAttribute("transform", "translate(802 566) scale(" + s.toFixed(3) + ")");
      r.el.setAttribute("stroke-opacity", (r.a * (1 - t) * (t < 0.08 ? t / 0.08 : 1)).toFixed(3));
    }
  }

  /* ---------- 合成したやわらかい音（外の音源ファイルは使わない） ---------- */
  var audio = null;
  function makeAudio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    var ctx = new AC();
    var master = ctx.createGain(); master.gain.value = 0;
    var tone = ctx.createBiquadFilter(); tone.type = "lowpass"; tone.frequency.value = 1500; tone.Q.value = 0.4;
    var dry = ctx.createGain(), wet = ctx.createGain();
    var conv = ctx.createConvolver();
    /* 温かい残響：やわらかく減衰する雑音から作る */
    var len = Math.floor(ctx.sampleRate * 4.2), ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var ch = 0; ch < 2; ch++) {
      var data = ir.getChannelData(ch), lp = 0;
      for (var i = 0; i < len; i++) {
        lp += ((Math.random() * 2 - 1) - lp) * 0.22;
        data[i] = lp * Math.pow(1 - i / len, 3.2) * (i < 600 ? i / 600 : 1);
      }
    }
    conv.buffer = ir;
    tone.connect(dry); tone.connect(conv); conv.connect(wet);
    dry.connect(master); wet.connect(master); master.connect(ctx.destination);
    var mtof = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };
    var CH = [[53, 60, 64, 67, 72], [50, 57, 60, 65, 69], [46, 53, 57, 62, 65], [48, 55, 60, 64, 67]];
    var PENT = [72, 74, 76, 79, 81, 84];
    var ci = 0, timer = null, bell = null, space = 0;
    function pan(v) {
      if (ctx.createStereoPanner) { var p = ctx.createStereoPanner(); p.pan.value = v; return p; }
      var g = ctx.createGain(); return g;
    }
    function chord() {
      var now = ctx.currentTime, notes = CH[ci % CH.length]; ci++;
      for (var i = 0; i < notes.length; i++) {
        var g = ctx.createGain(); g.gain.setValueAtTime(0, now);
        var lv = (i === 0 ? 0.11 : 0.075) * (notes[i] > 70 ? 0.6 : 1);
        g.gain.linearRampToValueAtTime(lv, now + 2.6);
        g.gain.setValueAtTime(lv, now + 5.2);
        g.gain.linearRampToValueAtTime(0, now + 8.6);
        var pn = pan((i % 2 ? 1 : -1) * (0.15 + space * 0.55) * (i / notes.length));
        g.connect(pn); pn.connect(tone);
        [["sine", 0], ["triangle", 5], ["sine", -6]].forEach(function (o, k) {
          var os = ctx.createOscillator(); os.type = o[0];
          os.frequency.value = mtof(notes[i]); os.detune.value = o[1];
          var og = ctx.createGain(); og.gain.value = k === 1 ? 0.35 : 0.5;
          os.connect(og); og.connect(g); os.start(now); os.stop(now + 8.8);
        });
      }
      addRipple(1.1);
    }
    function chime() {
      var now = ctx.currentTime, m = PENT[Math.floor(Math.random() * PENT.length)];
      var os = ctx.createOscillator(); os.type = "sine"; os.frequency.value = mtof(m);
      var g = ctx.createGain(); g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(0.045, now + 0.02); g.gain.exponentialRampToValueAtTime(0.0008, now + 3);
      var pn = pan((Math.random() * 2 - 1) * (0.2 + space * 0.7));
      os.connect(g); g.connect(pn); pn.connect(tone); os.start(now); os.stop(now + 3.1);
      addRipple(0.6);
      bell = setTimeout(chime, 1300 + Math.random() * 1900);
    }
    return {
      start: function () {
        if (ctx.state === "suspended") ctx.resume();
        var now = ctx.currentTime;
        master.gain.cancelScheduledValues(now); master.gain.setValueAtTime(master.gain.value, now);
        master.gain.linearRampToValueAtTime(0.55, now + 2.5);
        chord(); timer = setInterval(chord, 5600); bell = setTimeout(chime, 2200);
      },
      stop: function () {
        var now = ctx.currentTime;
        master.gain.cancelScheduledValues(now); master.gain.setValueAtTime(master.gain.value, now);
        master.gain.linearRampToValueAtTime(0, now + 1.8);
        clearInterval(timer); clearTimeout(bell);
      },
      /* 空間が広がるほど、響きも広がる */
      space: function (p) {
        if (Math.abs(p - space) < 0.01) return; space = p;
        var now = ctx.currentTime;
        wet.gain.setTargetAtTime(0.18 + p * 0.75, now, 0.4);
        dry.gain.setTargetAtTime(0.95 - p * 0.35, now, 0.4);
        tone.frequency.setTargetAtTime(1300 + p * 900, now, 0.6);
      }
    };
  }
  var btn = document.getElementById("play");
  var lines = document.getElementById("lines");
  if (btn) btn.addEventListener("click", function () {
    if (!audio) audio = makeAudio();
    if (!audio) return;
    playing = !playing;
    btn.setAttribute("aria-pressed", playing ? "true" : "false");
    btn.querySelector(".pl-t").textContent = playing ? "音を止める" : "音を聴く";
    lines.classList.toggle("breath", playing);
    if (playing) { audio.start(); audio.space(cur); } else audio.stop();
  });

  if (reduce && forced === null) { forced = 1; }
  requestAnimationFrame(tick);
})();
