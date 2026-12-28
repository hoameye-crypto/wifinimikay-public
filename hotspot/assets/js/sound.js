/*
  WiFiniMikay sounds: music while the customer inserts coins, and a short sound for every coin.
  Settings are in config.js. Old-style JavaScript on purpose, so old phones can run it.
  If a phone cannot play sound, nothing else on the page is affected.

  How it plays:
   1. Web Audio: the file is downloaded first and then played. Works on Android, iPhone, Windows and Mac browsers, also
      when the router cannot send a file in parts (iPhones need that for a normal <audio> tag).
   2. If that is missing or fails: a normal <audio> element.
  Browsers allow sound only after a tap, so everything starts inside the tap on INSERT COIN.
*/
var WFM_SOUND = (function () {
  var C = window.WFM_CONFIG || {};
  function vol(v, d) { return (typeof v === "number" && v >= 0 && v <= 1) ? v : d; }
  function snd(url, volume, loop) { return { url: url, vol: volume, loop: loop, data: null, buf: null, failed: false, src: null, gain: null, el: null }; }
  var bg   = snd(C.musicFile || "assets/music/insertcoinbg.mp3", vol(C.musicVolume, 0.6), true);
  var coin = snd(C.coinSoundFile || "assets/music/coin-received.mp3", vol(C.coinVolume, 1), false);
  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null, on = false;

  function load(s) {                 // download; decoded later, after the first tap
    if (!AC || s.vol === 0 || s.data || s.buf || s.loading) return;
    s.loading = true;
    try {
      var x = new XMLHttpRequest();
      x.open("GET", s.url, true);
      x.responseType = "arraybuffer";
      x.onload = function () {
        s.loading = false;
        if (x.status === 200 && x.response && x.response.byteLength > 0) { s.data = x.response; decode(s); }
        else fail(s);
      };
      x.onerror = function () { s.loading = false; fail(s); };
      x.send();
    } catch (e) { s.loading = false; fail(s); }
  }

  function decode(s) {
    if (!ctx || !s.data || s.buf) return;
    var d = s.data;
    s.data = null;                   // a file can be decoded only once
    try {
      var p = ctx.decodeAudioData(d, function (b) { s.buf = b; if (s === bg && on) play(bg); }, function () { fail(s); });
      if (p && p["catch"]) p["catch"](function () { });
    } catch (e) { fail(s); }
  }

  function fail(s) { s.failed = true; if (s === bg && on) play(bg); }

  function play(s) {
    if (s.vol === 0) return;
    try {
      if (ctx && s.buf) {
        halt(s);
        s.gain = ctx.createGain();
        s.gain.gain.value = s.vol;
        s.gain.connect(ctx.destination);
        s.src = ctx.createBufferSource();
        s.src.buffer = s.buf;
        s.src.loop = s.loop;
        s.src.connect(s.gain);
        s.src.start(0);
      } else if (s.el && (s.failed || !AC)) {
        s.el.muted = false;
        s.el.volume = s.vol;
        try { s.el.currentTime = 0; } catch (e1) { }
        var p = s.el.play();
        if (p && p["catch"]) p["catch"](function () { });
      }
    } catch (e) { }
  }

  function halt(s) {
    try { if (s.src) { s.src.stop(0); s.src.disconnect(); } } catch (e) { }
    s.src = null;
    try { if (s.el && !s.el.paused) s.el.pause(); } catch (e2) { }
  }

  function backup(s) {               // the <audio> element must be touched during the tap, or it may not play later
    if (s.vol === 0 || s.el || (AC && !s.failed)) return;
    try {
      s.el = new Audio(s.url);
      s.el.loop = s.loop;
      s.el.muted = true;
      var p = s.el.play();
      if (p && p.then) p.then(function () { if (s.el.muted) s.el.pause(); }, function () { });
    } catch (e) { s.el = null; }
  }

  function start() {                 // call this directly from the tap
    on = true;
    try {
      if (AC && !ctx) {
        try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e0) { }   // newer iPhones: also play in silent mode
        ctx = new AC();
        var o = ctx.createBufferSource();                 // one silent sample unlocks sound on iPhones
        o.buffer = ctx.createBuffer(1, 1, 22050);
        o.connect(ctx.destination);
        o.start(0);
      }
      wake();
    } catch (e) { AC = null; ctx = null; }
    load(bg); load(coin);
    decode(bg); decode(coin);
    backup(bg); backup(coin);
    play(bg);
  }

  function wake() {
    if (ctx && ctx.state !== "running" && ctx.resume) { var p = ctx.resume(); if (p && p["catch"]) p["catch"](function () { }); }
  }

  function coinIn() {
    wake();
    play(coin);
    try {                            // music goes softer for a moment, so the coin is heard
      if (on && bg.src && bg.gain && bg.gain.gain.setTargetAtTime) {
        bg.gain.gain.setTargetAtTime(bg.vol * 0.25, ctx.currentTime, 0.03);
        bg.gain.gain.setTargetAtTime(bg.vol, ctx.currentTime + 0.7, 0.2);
      }
    } catch (e) { }
  }

  function stop() { on = false; halt(bg); }

  // no music while the phone is locked or another app is open
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      if (ctx && ctx.suspend) { var p = ctx.suspend(); if (p && p["catch"]) p["catch"](function () { }); }
      try { if (bg.el) bg.el.pause(); } catch (e) { }
    } else if (on) {
      wake();
      if (!bg.src) play(bg);
    }
  });
  window.addEventListener("pagehide", stop);

  // download after the page is ready, so the page itself opens as fast as before
  function preload() { setTimeout(function () { load(coin); load(bg); }, 800); }
  if (document.readyState === "complete") preload(); else window.addEventListener("load", preload);

  return { start: start, coin: coinIn, stop: stop, _state: function () { return { on: on, ctx: ctx ? ctx.state : "none", bg: !!bg.src, bgBuf: !!bg.buf, coinBuf: !!coin.buf, el: !!(bg.el && !bg.el.paused && !bg.el.muted) }; } };
})();
