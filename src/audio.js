/* ==========================================================
   audio.js — 程序化音效与背景音乐
   ------------------------------------------------------------
   全部用 Web Audio API 实时合成，不含任何音频素材文件。
   好处：零体积、离线可用、随时改音色不用重新打包资源。

   对外接口（挂到 window.KARDS_AUDIO）：
     init()            首次用户手势时调用，创建 AudioContext
     sfx(name)         播放一个音效
     music(on)         开关背景音乐
     setSfxVol(v)      音效音量 0~1
     setMusicVol(v)    音乐音量 0~1
     toggleSfx()       返回切换后的开关状态
     toggleMusic()     返回切换后的开关状态
     state()           当前设置快照
   ========================================================== */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.KARDS_AUDIO = api;
})(typeof self !== 'undefined' ? self : globalThis, function () {
  'use strict';

  var LS_KEY = 'kards.audio';
  var ctx = null;
  var master = null;   /* 总线 */
  var sfxBus = null;   /* 音效总线 */
  var musicBus = null; /* 音乐总线 */
  var musicTimer = null;
  var musicStep = 0;
  var nextNoteTime = 0;

  var settings = {
    sfx: true,
    music: true,
    sfxVol: 0.7,
    musicVol: 0.28
  };

  /* ---------- 设置持久化 ---------- */
  function loadSettings() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (typeof o.sfx === 'boolean') settings.sfx = o.sfx;
        if (typeof o.music === 'boolean') settings.music = o.music;
        if (typeof o.sfxVol === 'number') settings.sfxVol = clamp(o.sfxVol);
        if (typeof o.musicVol === 'number') settings.musicVol = clamp(o.musicVol);
      }
    } catch (e) { /* localStorage 不可用就用默认值 */ }
  }
  function saveSettings() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(settings)); } catch (e) { /* 忽略 */ }
  }
  function clamp(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }

  /* ---------- 初始化 ---------- */
  function init() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
    var AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!AC) return null;               /* 不支持就静默降级 */
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 1;
    master.connect(ctx.destination);
    sfxBus = ctx.createGain();
    sfxBus.gain.value = settings.sfxVol;
    sfxBus.connect(master);
    musicBus = ctx.createGain();
    musicBus.gain.value = 0;
    musicBus.connect(master);
    if (settings.music) startMusic();
    return ctx;
  }
  function ready() {
    if (!ctx) return false;
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }

  /* ---------- 基础发声单元 ---------- */
  /* 单个振荡器音符 */
  function tone(opt) {
    if (!ready()) return;
    var t0 = opt.at || ctx.currentTime;
    var dur = opt.dur || 0.15;
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = opt.type || 'sine';
    osc.frequency.setValueAtTime(opt.freq, t0);
    if (opt.to) osc.frequency.exponentialRampToValueAtTime(Math.max(1, opt.to), t0 + dur);
    var peak = opt.gain === undefined ? 0.3 : opt.gain;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + (opt.attack || 0.008));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(opt.bus || sfxBus);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  /* 噪声（打击、纸张、爆炸） */
  function noise(opt) {
    if (!ready()) return;
    var t0 = opt.at || ctx.currentTime;
    var dur = opt.dur || 0.15;
    var len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ctx.createBufferSource();
    src.buffer = buf;
    var filt = ctx.createBiquadFilter();
    filt.type = opt.filter || 'bandpass';
    filt.frequency.setValueAtTime(opt.freq || 1200, t0);
    if (opt.freqTo) filt.frequency.exponentialRampToValueAtTime(Math.max(40, opt.freqTo), t0 + dur);
    filt.Q.value = opt.q === undefined ? 1 : opt.q;
    var g = ctx.createGain();
    g.gain.setValueAtTime(opt.gain === undefined ? 0.25 : opt.gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filt); filt.connect(g); g.connect(opt.bus || sfxBus);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  }

  /* ---------- 音效表 ---------- */
  var SFX = {
    /* 界面点击：短促的哒 */
    click: function () {
      tone({ type: 'square', freq: 1500, to: 900, dur: 0.045, gain: 0.10 });
    },
    /* 抽牌：纸牌摩擦 */
    card: function () {
      noise({ freq: 2600, freqTo: 900, dur: 0.10, gain: 0.16, q: 0.7 });
      tone({ type: 'triangle', freq: 320, to: 180, dur: 0.07, gain: 0.05 });
    },
    /* 打出法术 */
    play: function () {
      tone({ type: 'triangle', freq: 620, to: 300, dur: 0.17, gain: 0.16 });
      noise({ freq: 3200, freqTo: 1200, dur: 0.12, gain: 0.09 });
    },
    /* 召唤随从：落地的闷响 */
    unit: function () {
      tone({ type: 'sine', freq: 190, to: 58, dur: 0.24, gain: 0.30 });
      noise({ freq: 700, freqTo: 180, dur: 0.16, gain: 0.16, filter: 'lowpass' });
    },
    /* 攻击命中 */
    hit: function () {
      noise({ freq: 1500, freqTo: 300, dur: 0.13, gain: 0.24, q: 0.8 });
      tone({ type: 'square', freq: 240, to: 110, dur: 0.11, gain: 0.16 });
    },
    /* 反击：更硬、更亮的一记 */
    counter: function () {
      tone({ type: 'square', freq: 880, to: 420, dur: 0.10, gain: 0.13 });
      tone({ type: 'square', freq: 1320, to: 640, dur: 0.13, gain: 0.08 });
      noise({ freq: 2400, freqTo: 700, dur: 0.10, gain: 0.13 });
    },
    /* 随从阵亡 */
    death: function () {
      tone({ type: 'sawtooth', freq: 340, to: 70, dur: 0.32, gain: 0.20 });
      noise({ freq: 900, freqTo: 160, dur: 0.26, gain: 0.14, filter: 'lowpass' });
    },
    /* 英雄受伤 */
    hero: function () {
      tone({ type: 'sine', freq: 140, to: 48, dur: 0.30, gain: 0.30 });
      noise({ freq: 500, freqTo: 120, dur: 0.22, gain: 0.14, filter: 'lowpass' });
    },
    /* 战吼 / 效果触发 */
    buff: function () {
      tone({ type: 'triangle', freq: 520, to: 1040, dur: 0.20, gain: 0.12 });
    },
    /* 回合开始：号角 */
    turn: function () {
      var t = ctx ? ctx.currentTime : 0;
      [392, 523, 659].forEach(function (f, i) {
        tone({ type: 'square', freq: f, dur: 0.16, gain: 0.10, at: t + i * 0.085 });
      });
    },
    /* 胜利：上行琶音 */
    win: function () {
      var t = ctx ? ctx.currentTime : 0;
      [523, 659, 784, 1046].forEach(function (f, i) {
        tone({ type: 'triangle', freq: f, dur: 0.30, gain: 0.17, at: t + i * 0.13 });
      });
      tone({ type: 'sine', freq: 261, dur: 0.9, gain: 0.12, at: t + 0.52 });
    },
    /* 失败：下行 */
    lose: function () {
      var t = ctx ? ctx.currentTime : 0;
      [392, 349, 294, 220].forEach(function (f, i) {
        tone({ type: 'sawtooth', freq: f, dur: 0.34, gain: 0.11, at: t + i * 0.17 });
      });
    },
    /* 开军需箱 */
    crate: function () {
      var t = ctx ? ctx.currentTime : 0;
      noise({ freq: 2800, freqTo: 700, dur: 0.26, gain: 0.18, q: 0.6, at: t });
      [880, 1174, 1568, 2093].forEach(function (f, i) {
        tone({ type: 'sine', freq: f, dur: 0.26, gain: 0.13, at: t + 0.10 + i * 0.065 });
      });
    },
    /* 购买 */
    buy: function () {
      var t = ctx ? ctx.currentTime : 0;
      tone({ type: 'square', freq: 1046, dur: 0.07, gain: 0.10, at: t });
      tone({ type: 'square', freq: 1568, dur: 0.13, gain: 0.09, at: t + 0.07 });
    },
    /* 非法操作 */
    error: function () {
      tone({ type: 'square', freq: 220, to: 150, dur: 0.17, gain: 0.12 });
    }
  };

  function sfx(name) {
    if (!settings.sfx) return;
    var fn = SFX[name];
    if (!fn) return;
    if (!ctx) init();
    if (!ready()) return;
    try { fn(); } catch (e) { /* 音频失败不该影响游戏 */ }
  }

  /* ---------- 背景音乐 ----------
     二战进行曲风格的 16 步循环：低音行军脉冲 + 小调旋律 + 军鼓。
     用前瞻调度器（lookahead）保证节拍稳定，不受主线程卡顿影响。 */
  var BPM = 92;
  var STEP = 60 / BPM / 2;          /* 八分音符 */
  var STEPS = 32;                   /* 4 小节 x 8 拍 */
  /* 低音：每小节的根音与走向（半音单位，相对 A2=110Hz） */
  var BASS = [0, 0, 7, 0, 5, 5, 3, 3, 0, 0, 7, 0, 8, 8, 7, 7];
  /* 旋律：休止用 null，音高为半音单位（相对 A3=220Hz） */
  var LEAD = [
    12, null, 15, null, 12, null, 10, null,
    8, null, 10, null, 12, null, null, null,
    15, null, 17, null, 15, null, 12, null,
    10, null, 12, null, 8, null, null, null
  ];
  var DRUM = [0, 0, 1, 0, 0, 0, 1, 0];

  function hz(semi, base) { return base * Math.pow(2, semi / 12); }

  function scheduleStep(step, at) {
    var bass = BASS[step % BASS.length];
    tone({ type: 'triangle', freq: hz(bass, 110), dur: STEP * 1.7, gain: 0.22, at: at, bus: musicBus });
    var lead = LEAD[step % LEAD.length];
    if (lead !== null && lead !== undefined) {
      tone({ type: 'square', freq: hz(lead, 220), dur: STEP * 1.1, gain: 0.055, at: at, bus: musicBus });
    }
    if (DRUM[step % DRUM.length]) {
      noise({ freq: 1900, freqTo: 900, dur: 0.07, gain: 0.09, q: 0.8, at: at, bus: musicBus });
    }
  }

  function scheduler() {
    if (!ctx || !settings.music) return;
    var horizon = ctx.currentTime + 0.25;
    var guard = 0;
    while (nextNoteTime < horizon && guard++ < 64) {
      scheduleStep(musicStep, nextNoteTime);
      nextNoteTime += STEP;
      musicStep = (musicStep + 1) % STEPS;
    }
    musicTimer = setTimeout(scheduler, 60);
  }

  function startMusic() {
    if (!ctx) return;
    musicBus.gain.cancelScheduledValues(ctx.currentTime);
    musicBus.gain.setTargetAtTime(settings.musicVol, ctx.currentTime, 0.6);
    if (musicTimer) return;
    musicStep = 0;
    nextNoteTime = ctx.currentTime + 0.12;
    scheduler();
  }
  function stopMusic() {
    if (!ctx) return;
    musicBus.gain.cancelScheduledValues(ctx.currentTime);
    musicBus.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
    if (musicTimer) { clearTimeout(musicTimer); musicTimer = null; }
  }

  function music(on) {
    settings.music = on === undefined ? !settings.music : !!on;
    saveSettings();
    if (!ctx && settings.music) init();
    if (settings.music) startMusic(); else stopMusic();
    return settings.music;
  }

  /* ---------- 开关 / 音量 ---------- */
  function toggleSfx() {
    settings.sfx = !settings.sfx;
    saveSettings();
    if (settings.sfx) sfx('click');
    return settings.sfx;
  }
  function setSfxVol(v) {
    settings.sfxVol = clamp(v);
    if (sfxBus && ctx) sfxBus.gain.setTargetAtTime(settings.sfxVol, ctx.currentTime, 0.05);
    saveSettings();
    return settings.sfxVol;
  }
  function setMusicVol(v) {
    settings.musicVol = clamp(v);
    if (musicBus && ctx) musicBus.gain.setTargetAtTime(settings.musicVol, ctx.currentTime, 0.1);
    saveSettings();
    return settings.musicVol;
  }
  function state() {
    return {
      sfx: settings.sfx,
      music: settings.music,
      sfxVol: settings.sfxVol,
      musicVol: settings.musicVol,
      ready: !!ctx,
      names: Object.keys(SFX)
    };
  }

  loadSettings();

  return {
    init: init,
    sfx: sfx,
    music: music,
    toggleSfx: toggleSfx,
    toggleMusic: function () { return music(); },
    setSfxVol: setSfxVol,
    setMusicVol: setMusicVol,
    state: state
  };
});
