/* =========================================
   PLUG IN 全站音效 (sound.js)
   - 每頁在原本的 js 後面多引用這一支即可，不需要改動原本的程式
   - 音檔放在 /audio 資料夾
   - 音量控制分成 4 段（0: 關閉、1: 小、2: 中、3: 大），設定記在瀏覽器 localStorage 跨頁同步：
     1. 首頁左下角圓形按鈕（#hero-sound-btn）：兩階開／關切換（開啟時恢復 Menu 所選音量段數）
     2. 全站側邊選單（.menu-drawer-panel）底部距底 90h：自動插入「喇叭靜音＋三段聲波」控制器
   音效來源：
   - 開關聲：button-sounds（Josh Comeau 實錄，MIT 授權）
   - 查詢、提醒、翻頁：uisfx studio 音色包（CC0 授權）
   - 不及格：使用者提供的錄音（已去除底噪、剪輯）
   - 電流聲（elec-plug、elec-tiny、elec-tail）：使用者提供的音檔（已剪輯、統一音量；elec-tail 是音效2 的尾音再拉長）
   - 答對（馬林巴＋風鈴）、答錯、成績揭曉（PASS / GOOD）、資訊頁開場、數字跳動、火災圖表：用 Web Audio 即時合成（寫在第 4 段）
   ========================================= */
document.addEventListener('DOMContentLoaded', () => {

  /* -----------------------------------------
     1. 音檔清單（真實錄音）
     files：同一種聲音準備好幾個錄音，播放時隨機挑一個，連續播才不會像機器人
     volume：0 ~ 1，想調大小聲改這裡就好
     ----------------------------------------- */
  const AUDIO_PATH = './audio/';
  const SOUNDS = {
    switchOn:  { files: ['switch-on-1', 'switch-on-2', 'switch-on-3'],    volume: 0.75 }, // 開關「開」：打開選單
    switchOff: { files: ['switch-off-1', 'switch-off-2', 'switch-off-3'], volume: 0.75 }, // 開關「關」：關閉選單
    swap:      { files: ['swap-1', 'swap-2', 'swap-3'],                   volume: 0.85 }, // 交換出發地/目的地
    connect:   { files: ['connect'], volume: 0.85 }, // 送出查詢（像插頭接上）
    warning:   { files: ['warning'], volume: 0.78 }, // 還沒選完就按查詢
    page:      { files: ['page'],    volume: 0.62 }, // 翻頁、輪播換張
    fail:      { files: ['fail'],    volume: 0.36 }, // 隨堂考不及格（FAIL）；錄音本身較大聲，維持與成績和弦平衡
    elecPlug:  { files: ['elec-plug'], volume: 0.45 },                  // 電流「滋」：圖鑑點插頭卡片、進入詳細頁
    elecTiny:  { files: ['elec-tiny-1', 'elec-tiny-2'], volume: 0.38 }, // 電流「吱」一點點：圖鑑 turn on
    elecHover: { files: ['elec-tiny-1', 'elec-tiny-2'], volume: 0.16 }, // 同一組電流「吱」，輕量呈現：滑鼠移到首頁四個入口
    elecTail:  { files: ['elec-tail'], volume: 0.48 }                   // 電流尾音：首頁入口換頁轉場（由 page-transition.js 呼叫）
  };

  /* -----------------------------------------
     2. 預先載入音檔
     ----------------------------------------- */
  const players = {};
  const lastPick = {};
  Object.keys(SOUNDS).forEach((name) => {
    players[name] = SOUNDS[name].files.map((file) => {
      const audio = new Audio(AUDIO_PATH + file + '.mp3');
      audio.preload = 'auto';
      return audio;
    });
  });

  /* -----------------------------------------
     3. 音量段數狀態（0: 關閉、1: 小、2: 中、3: 大）
     記在瀏覽器 localStorage，全站換頁即時同步
     ----------------------------------------- */
  const STORAGE_LEVEL_KEY = 'plugin-sound-level';
  const STORAGE_LEGACY_MUTED_KEY = 'plugin-sound-muted';
  const LEVEL_GAINS = [0, 0.45, 0.75, 1];
  const LEVEL_LABELS = ['靜音', '第 1 段（小聲）', '第 2 段（中聲）', '第 3 段（大聲）'];

  let level = 3;
  let lastNonZeroLevel = 3;

  try {
    const savedLevel = localStorage.getItem(STORAGE_LEVEL_KEY);
    if (savedLevel !== null && /^[0-3]$/.test(savedLevel)) {
      level = Number(savedLevel);
    } else if (localStorage.getItem(STORAGE_LEGACY_MUTED_KEY) === '1') {
      // 相容舊版靜音鍵值
      level = 0;
    }
  } catch (err) {
    level = 3;
  }
  if (level > 0) lastNonZeroLevel = level;

  function getVolumeGain() {
    return LEVEL_GAINS[level] ?? 1;
  }

  function saveLevel() {
    try {
      localStorage.setItem(STORAGE_LEVEL_KEY, String(level));
      localStorage.setItem(STORAGE_LEGACY_MUTED_KEY, level === 0 ? '1' : '0');
    } catch (err) {
      // 瀏覽器不允許儲存時就只在這一頁有效
    }
  }

  /* -----------------------------------------
     4. 合成音色（用瀏覽器的 Web Audio 即時產生，不需要音檔）
     玻璃聲 = 幾個不同高度的「正弦波」疊在一起，各自慢慢變小聲，再加一點空間殘響
     ----------------------------------------- */
  let ctx = null;        // 聲音引擎
  let output = null;     // 總音量
  let dryBus = null;     // 所有合成聲音先送到這裡
  let noiseBuffer = null;
  const SYNTH_VOLUME = 1.15; // 合成音色的整體音量（整體拉高至約 1.9 倍，與 MP3 音檔同步增強）

  function syncSynthGain() {
    if (output) {
      output.gain.value = SYNTH_VOLUME * getVolumeGain();
    }
  }

  function getAudioContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      output = ctx.createGain();
      syncSynthGain();
      output.connect(ctx.destination);
      dryBus = ctx.createGain();
      dryBus.connect(output);

      // 空間殘響：用逐漸變小的雜訊模擬房間的回音
      const reverb = ctx.createConvolver();
      const len = Math.floor(ctx.sampleRate * 1.4);
      const impulse = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        for (let i = 0; i < len; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
        }
      }
      reverb.buffer = impulse;
      const wet = ctx.createGain();
      wet.gain.value = 0.22;
      dryBus.connect(reverb);
      reverb.connect(wet);
      wet.connect(output);

      // 白雜訊（2 秒）：做「喀」這種短促聲音、以及風聲用
      noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const noise = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noise.length; i++) noise[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // 音量包絡：一開始很快變大聲，接著慢慢消失
  function envelope(gainNode, t, peak, attack, decay) {
    gainNode.gain.setValueAtTime(0.0001, t);
    gainNode.gain.exponentialRampToValueAtTime(peak, t + attack);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }

  // 一個正弦波音
  // startFreq：從這個音高滑到 freq，做出「咚」的下沉感
  // pan：左右聲道位置，-1 最左、1 最右（風鈴用，聽起來比較有空間）
  function tone(freq, delay, peak, decay, startFreq, attack = 0.002, glide = 0.03, pan = 0) {
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.setValueAtTime(startFreq || freq, t);
    if (startFreq) osc.frequency.exponentialRampToValueAtTime(freq, t + glide);
    envelope(gain, t, peak, attack, decay);
    let node = osc;
    if (pan && ctx.createStereoPanner) {
      const panner = ctx.createStereoPanner();
      panner.pan.value = pan;
      osc.connect(panner);
      node = panner;
    }
    node.connect(gain);
    gain.connect(dryBus);
    osc.start(t);
    osc.stop(t + decay + 0.1);
  }

  // 一小段經過濾波的雜訊（短促的「喀」）
  function noiseHit(delay, peak, decay, freq, q) {
    const t = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = q;
    const gain = ctx.createGain();
    envelope(gain, t, peak, 0.001, decay);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(dryBus);
    src.start(t, Math.random() * 0.5, decay + 0.1);
  }

  // 風聲：雜訊經過「低通濾波」，濾波頻率由低往高掃，聽起來像一陣風吹過
  function wind(delay, peak, duration, fromFreq, toFreq) {
    const t = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 0.6;
    filter.frequency.setValueAtTime(fromFreq, t);
    filter.frequency.exponentialRampToValueAtTime(toFreq, t + duration);
    const gain = ctx.createGain();
    envelope(gain, t, peak, duration * 0.35, duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(dryBus);
    src.start(t, Math.random() * 0.5, duration * 1.4 + 0.1);
  }

  // 玻璃聲：基音 + 三個泛音（比例不是整數倍，聽起來才像玻璃）
  function glass(freq, delay, peak, decayScale) {
    const ratios = [1, 2.32, 4.25, 6.63];
    const decays = [0.9, 0.5, 0.3, 0.18];
    const levels = [1, 0.4, 0.2, 0.1];
    ratios.forEach((r, i) => tone(freq * r, delay, peak * levels[i], decays[i] * decayScale));
    noiseHit(delay, peak * 0.6, 0.008, Math.min(freq * 3, 9000), 3); // 敲擊瞬間的質感
  }

  // 柔和的鍵盤音：基音 + 兩個整數倍泛音，聽起來圓潤
  function softKey(freq, delay, peak, decay) {
    tone(freq, delay, peak, decay, 0, 0.004);
    tone(freq * 2, delay, peak * 0.22, decay * 0.6, 0, 0.004);
    tone(freq * 3, delay, peak * 0.08, decay * 0.35, 0, 0.004);
  }

  // 低音：從稍高的音很快沉到目標音
  // 筆電、手機喇叭放不太出低音，所以疊上 2 倍、3 倍的泛音，小喇叭也聽得到
  function bass(freq, delay, peak, decay) {
    tone(freq, delay, peak, decay, freq * 1.25, 0.006, 0.04);
    tone(freq * 2, delay, peak * 0.4, decay * 0.7, freq * 2.5, 0.006, 0.04);
    tone(freq * 3, delay, peak * 0.15, decay * 0.4, freq * 3.75, 0.006, 0.04);
  }

  // 馬林巴：木琴條的泛音大約是基音的 3.9 倍、9.2 倍，而且消失得很快，只留下圓圓的基音
  // 越高的音，餘音越短
  function marimba(freq, delay, peak, lengthScale = 1) {
    const decay = Math.min(0.9, 180 / freq) * lengthScale;
    tone(freq, delay, peak, decay, 0, 0.003);
    tone(freq * 3.9, delay, peak * 0.22, 0.07, 0, 0.003);
    tone(freq * 9.2, delay, peak * 0.06, 0.025, 0, 0.003);
    noiseHit(delay, peak * 0.5, 0.012, Math.min(freq * 2, 4000), 2); // 琴槌敲下去的木頭聲
  }

  // 風鈴的一根金屬管：泛音比例 1 : 2.76 : 5.4 : 8.93，餘音很長
  // decayScale：餘音長度倍率，1 = 原本長度
  function chimeTube(freq, delay, peak, pan = 0, decayScale = 1) {
    const ratios = [1, 2.76, 5.4, 8.93];
    const levels = [1, 0.45, 0.22, 0.1];
    const decays = [1.8, 1.1, 0.6, 0.35];
    ratios.forEach((r, i) => tone(freq * r, delay, peak * levels[i], decays[i] * decayScale, 0, 0.002, 0.03, pan));
    noiseHit(delay, peak * 0.25, 0.006, Math.min(freq * 4, 10000), 4);
  }

  const SYNTH = {
    // 答對：馬林巴 Mi Fa Sol → 高音 Do，最後一聲高音 Do 的風鈴
    correct: () => {
      const notes = [330, 349, 392, 523]; // E4 F4 G4 C5
      notes.forEach((freq, i) => {
        const isLast = i === notes.length - 1;
        marimba(freq, i * 0.12, isLast ? 0.3 : 0.22, isLast ? 1.3 : 1); // 每個音間隔 0.12 秒
      });
      chimeTube(2093, 0.38, 0.05, 0, 0.8); // C7 風鈴
    },
    // 答錯：半音三步往下（Do → Si → 降Si），最後一步落下低音 Do
    wrong: () => {
      softKey(262, 0, 0.14, 0.18);    // C4
      softKey(247, 0.09, 0.15, 0.18); // B3
      softKey(233, 0.18, 0.17, 0.5);  // A#3
      bass(65, 0.18, 0.34, 0.45);     // C2
    },
    // 成績揭曉（PASS / GOOD）：玻璃和弦由低到高依序響起（C 完整和弦：Do Mi Sol 高音Do）
    result: () => {
      [1046, 1318, 1568, 2093].forEach((freq, i) => glass(freq, i * 0.08, 0.07, 1.6));
    },
    // 資訊頁開場：標題往上移時，一陣輕風
    storyStart: () => wind(0, 0.12, 0.5, 300, 1400),
    // 資訊頁開場：四個詞依序滑入，馬林巴 Do Re Mi Sol，上方點綴一顆很輕的高音風鈴
    storyWord: (index) => {
      const notes = [523, 587, 659, 784]; // C5 D5 E5 G5
      const pans = [-0.4, 0.2, -0.2, 0.4]; // 風鈴左右位置輪流變化
      const i = Math.min(index, notes.length - 1);
      marimba(notes[i], 0, 0.16);
      chimeTube(notes[i] * 4, 0.02, 0.018, pans[i], 0.6);
    },
    // 資訊頁開場：三個點散開，三聲風鈴由左到右（Do Mi Sol）
    storyDots: () => {
      chimeTube(2093, 0, 0.035, -0.7, 0.8);
      chimeTube(2637, 0.12, 0.035, 0, 0.8);
      chimeTube(3136, 0.24, 0.035, 0.7, 0.8);
    },
    // 資訊頁開場：白圈刷滿畫面，一陣大一點的風
    storyReveal: () => wind(0, 0.18, 0.8, 200, 2400),
    // 數字跳動：每跳一個數字一聲極小的「嗒」
    // progress（0～1）：越接近終點越輕、音色越低，跟著動畫先快後慢停下來
    counterTick: (progress = 0) => {
      noiseHit(0, 0.09 + 0.05 * (1 - progress), 0.008, 2600 + 800 * (1 - progress), 5);
    },
    // 火災圖表：18 根柱子長出來時，一串越來越亮、越來越大聲的細碎聲；40.1% 定住時一聲玻璃
    // barCount：柱子數量；每根間隔 0.045 秒（與 article.js 的 stagger 相同）
    chartRise: (barCount = 18) => {
      for (let i = 0; i < barCount; i++) {
        noiseHit(i * 0.045, 0.05 + i * 0.004, 0.008, 2200 + i * 120, 5);
      }
      glass(1568, 1.45, 0.07, 1.2); // 40.1% 跑完約在 1.45 秒
      glass(2093, 1.5, 0.05, 1.2);
    }
  };

  // 使用者第一次互動時啟動聲音引擎（瀏覽器規定要使用者先互動才能出聲）
  // 不同瀏覽器承認的「互動」不一樣（Safari 比較嚴格），所以多聽幾種事件，
  // 直到聲音引擎真的開始運作才停止嘗試
  const UNLOCK_EVENTS = ['pointerdown', 'mousedown', 'touchend', 'click', 'keydown'];
  function unlockAudio() {
    const audioCtx = getAudioContext();
    if (!audioCtx) return;
    const finish = () => {
      if (audioCtx.state !== 'running') return;
      UNLOCK_EVENTS.forEach((type) => document.removeEventListener(type, unlockAudio, true));
    };
    if (audioCtx.state === 'running') finish();
    else audioCtx.resume().then(finish).catch(() => {});
  }
  UNLOCK_EVENTS.forEach((type) => document.addEventListener(type, unlockAudio, true));

  /* -----------------------------------------
     5. 播放：合成音色直接產生；音檔則隨機挑一個錄音，並避免連續兩次同一個
     ----------------------------------------- */
  // option：傳給合成音色的參數（例如資訊頁第幾個詞）
  function play(name, option) {
    const gain = getVolumeGain();
    if (level === 0 || gain <= 0) return;

    if (SYNTH[name]) {
      if (!getAudioContext()) return;
      syncSynthGain();
      SYNTH[name](option);
      return;
    }

    const list = players[name];
    if (!list) return;

    let idx = Math.floor(Math.random() * list.length);
    if (list.length > 1 && idx === lastPick[name]) {
      idx = (idx + 1) % list.length;
    }
    lastPick[name] = idx;

    // 複製一份再播放，連續播放時聲音才能重疊、不會被切斷
    const audio = list[idx].cloneNode();
    audio.volume = Math.min(1, SOUNDS[name].volume * gain);
    audio.play().catch(() => {});
  }

  // 切換音量段數並同步更新所有介面（首頁按鈕 + 側邊選單控制器）
  const uiSyncHandlers = [];
  function setLevel(nextLevel, withFeedback = false) {
    const clamped = Math.max(0, Math.min(3, Math.round(Number(nextLevel) || 0)));
    level = clamped;
    if (level > 0) lastNonZeroLevel = level;
    saveLevel();
    syncSynthGain();
    uiSyncHandlers.forEach((fn) => fn());
    if (withFeedback && level > 0) {
      play('switchOn');
    }
  }

  // 開放給其他 js 使用，例如：window.PlugSound.play('correct')
  window.PlugSound = {
    play,
    getLevel: () => level,
    setLevel: (lv) => setLevel(lv, false)
  };

  /* -----------------------------------------
     6. 有專屬音效的元素（一般按鈕、連結點擊不出聲）
     ----------------------------------------- */
  const CLICK_RULES = [
    { match: '#menu-btn', sound: 'switchOn' },
    { match: '#menu-close-btn, #menu-backdrop', sound: 'switchOff' },
    { match: '#btn-swap', sound: 'swap' },
    {
      match: '#gallery-prev-btn, #gallery-next-btn', // 圖鑑翻頁（文章頁第四章輪播不出聲）
      sound: 'page'
    },
    { match: '#gallery-card-grid .plug-card', sound: 'elecPlug' } // 圖鑑：點插頭卡片，像插頭插上插座
  ];

  /* -----------------------------------------
     6-2. 首頁四個入口（插頭圖鑑、旅行查詢器、資訊＆文章、隨堂考）
     滑鼠移上去：很輕的電流「吱」（只有滑鼠才有，手機不會）
     點下去的轉場動畫和電流尾音，寫在 js/page-transition.js
     ----------------------------------------- */
  document.querySelectorAll('.hero-nav-link').forEach((link) => {
    link.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') play('elecHover');
    });
  });

  /* -----------------------------------------
     7. 專屬音效（點擊時判斷）
     ----------------------------------------- */
  let searchPassThrough = false; // 查詢按鈕延遲後「再按一次」時用的記號
  let lastOptionClick = 0;       // 隨堂考最後一次點選項的時間

  document.addEventListener('click', (e) => {
    // 7-1 聲音控制元件本身（首頁按鈕與側邊選單音量區）由下方第 10 段處理
    if (e.target.closest('[data-sound-toggle], .menu-sound-control')) return;

    // 7-2 表格中列出的專屬音效
    for (const rule of CLICK_RULES) {
      if (e.target.closest(rule.match)) {
        play(rule.sound);
        return;
      }
    }

    // 7-3 查詢按鈕
    const searchBtn = e.target.closest('#search-btn');
    if (searchBtn) {
      const missingDialog = document.getElementById('missing-dialog');

      // 查詢結果頁：原地更新結果，直接播「接上」
      if (!missingDialog) {
        play('connect');
        return;
      }

      // 旅行查詢器：兩個欄位都選好了嗎？
      const originPill = document.getElementById('origin-pill');
      const destPill = document.getElementById('dest-pill');
      const ready = originPill && destPill
        && originPill.classList.contains('has-value')
        && destPill.classList.contains('has-value');

      if (!ready) {
        play('warning'); // 原本的程式會接著跳出「還差一步」提醒
        return;
      }

      // 選好了：原本會馬上換頁，聲音會被切掉
      // 所以先攔下這次點擊，播完「接上」的聲音後，再幫使用者按一次
      if (searchPassThrough) {
        searchPassThrough = false;
        return;
      }
      e.stopImmediatePropagation();
      e.preventDefault();
      play('connect');
      setTimeout(() => {
        searchPassThrough = true;
        searchBtn.click();
      }, 260);
      return;
    }

    // 7-4 文章頁的開關圓鈕：依照切換後的狀態播「開」或「關」
    const switchCircle = e.target.closest('#editorial-03-circle');
    if (switchCircle) {
      setTimeout(() => {
        play(switchCircle.getAttribute('aria-pressed') === 'true' ? 'switchOn' : 'switchOff');
      }, 0);
    }

    // 7-5 圖鑑詳細頁的 turn on 開關：展開時「吱」一下（像通電），收起時不出聲
    const turnToggle = e.target.closest('.btn-turn-toggle');
    if (turnToggle) {
      setTimeout(() => {
        if (turnToggle.getAttribute('aria-expanded') === 'true') play('elecTiny');
      }, 0);
    }

    // 7-6 隨堂考：記下「剛剛點了選項」，等答案揭曉時才判斷對錯
    if (e.target.closest('.option-card')) {
      lastOptionClick = Date.now();
    }
  }, true);

  /* -----------------------------------------
     8. 隨堂考：答對 / 答錯 / 成績揭曉
     （觀察原本程式加上的 class，不用改 quiz.js）
     ----------------------------------------- */
  const quizFeedback = document.getElementById('quiz-feedback');
  const feedbackVerdict = document.getElementById('feedback-verdict');
  if (quizFeedback && feedbackVerdict) {
    let wasVisible = quizFeedback.classList.contains('is-visible');
    const feedbackObserver = new MutationObserver(() => {
      const isVisible = quizFeedback.classList.contains('is-visible');
      // 只在「剛點完選項」時出聲，回上一題重看答案時不會再響
      if (isVisible && !wasVisible && Date.now() - lastOptionClick < 1500) {
        play(feedbackVerdict.classList.contains('is-wrong') ? 'wrong' : 'correct');
      }
      wasVisible = isVisible;
    });
    feedbackObserver.observe(quizFeedback, { attributes: true, attributeFilter: ['class'] });
  }

  const stageResult = document.getElementById('stage-result');
  if (stageResult) {
    let wasActive = stageResult.classList.contains('is-active');
    let lastResultTime = 0;
    const resultObserver = new MutationObserver(() => {
      const isActive = stageResult.classList.contains('is-active');
      // 加上時間間隔保護，避免同一次成績重複響
      if (isActive && !wasActive && Date.now() - lastResultTime > 2000) {
        lastResultTime = Date.now();
        // FAIL 的字母圖檔是 letter-F、A、I、L；有 F 就代表不及格
        const isFail = !!document.querySelector('#result-grade-letters img[alt="F"]');
        play(isFail ? 'fail' : 'result');
      }
      wasActive = isActive;
    });
    resultObserver.observe(stageResult, { attributes: true, attributeFilter: ['class'] });
  }

  /* -----------------------------------------
     9. 資訊頁開場捲動（往下滑時才出聲，往回捲不出聲）
     觀察 info.js 加上的 class，不用改 info.js：
     - 離開頁面最上方：標題開始往上移 → 輕風
     - .info-keyword 變成 is-active：小知識 / 資訊 / 更多 / ... 滑入 → 馬林巴＋風鈴
     - #info-keyword-dots 加上 is-spread：點點散開 → 三聲風鈴
     - #info-board-reveal 加上 is-revealed：白圈刷屏 → 一陣大風
     注意：瀏覽器規定「捲動」不算互動，使用者要先在這一頁點過或按過鍵，捲動時才會有聲音
     ----------------------------------------- */
  const storyTrack = document.getElementById('info-story-track');
  if (storyTrack) {
    if (level > 0) getAudioContext(); // 有些瀏覽器若使用者曾在本站互動過，會直接允許出聲

    const canPlay = () => ctx && ctx.state === 'running';

    // 標題往上移：從最上方往下捲超過 10px 時
    let atTop = window.scrollY <= 10;
    window.addEventListener('scroll', () => {
      const nowAtTop = window.scrollY <= 10;
      if (atTop && !nowAtTop && canPlay()) play('storyStart');
      atTop = nowAtTop;
    }, { passive: true });

    // 四個詞滑入：只有往下（出現比之前更後面的詞）時才響
    const keywords = Array.from(document.querySelectorAll('.info-keyword'));
    let lastWord = -1;
    keywords.forEach((el, index) => {
      let wasActive = el.classList.contains('is-active');
      new MutationObserver(() => {
        const isActive = el.classList.contains('is-active');
        if (isActive && !wasActive) {
          if (index > lastWord && canPlay()) play('storyWord', index);
          lastWord = index;
        }
        wasActive = isActive;
      }).observe(el, { attributes: true, attributeFilter: ['class'] });
    });

    // 其他「加上某個 class 時響一聲」的時刻
    function onClassAdded(id, className, soundName) {
      const el = document.getElementById(id);
      if (!el) return;
      let had = el.classList.contains(className);
      new MutationObserver(() => {
        const has = el.classList.contains(className);
        if (has && !had && canPlay()) play(soundName);
        had = has;
      }).observe(el, { attributes: true, attributeFilter: ['class'] });
    }
    onClassAdded('info-keyword-dots', 'is-spread', 'storyDots');
    onClassAdded('info-board-reveal', 'is-revealed', 'storyReveal');
  }

  /* -----------------------------------------
     9-2. 文章頁：數字跳動、火災圖表出現
     觀察 article.js 改變的文字，不用改 article.js
     同樣要使用者先在這一頁點過或按過鍵，滑到這裡時才會有聲音
     ----------------------------------------- */
  const counterEls = document.querySelectorAll('.counter');
  const peakValueEl = document.getElementById('fire-peak-value');
  if (counterEls.length || peakValueEl) {
    if (level > 0) getAudioContext();
    const canPlay = () => ctx && ctx.state === 'running';

    // 數字跳動：數字每變一次就「嗒」一聲；兩組數字同時跑時，至少間隔 28 毫秒，避免疊在一起
    let lastTickTime = 0;
    counterEls.forEach((el) => {
      const start = parseFloat(el.dataset.start) || 0;
      const target = parseFloat(el.dataset.target);
      let prevValue = parseFloat(el.textContent);
      new MutationObserver(() => {
        const value = parseFloat(el.textContent);
        if (isNaN(value) || value === prevValue) return;
        // 從起點一次跳到終點（例如使用者設定減少動態效果）就不出聲
        const isJump = Math.abs(value - prevValue) >= Math.abs(target - start);
        prevValue = value;
        const now = performance.now();
        if (isJump || !canPlay() || now - lastTickTime < 28) return;
        lastTickTime = now;
        const progress = target === start ? 1 : (value - start) / (target - start);
        play('counterTick', Math.min(1, Math.max(0, progress)));
      }).observe(el, { childList: true, characterData: true, subtree: true });
    });

    // 火災圖表：右上角累積件數從 4,017 開始往上跑的那一刻，就是整張圖表開始長出來的時候（只響一次）
    // article.js 載入時會先把文字重設成「4,017 件」，那一次不算；要真的大於 4,017、還沒跑到 11,014 才算開始
    if (peakValueEl) {
      const barCount = document.querySelectorAll('.fire-stem-bar').length || 18;
      let started = false;
      const chartObserver = new MutationObserver(() => {
        const value = parseInt(peakValueEl.textContent.replace(/[^0-9]/g, ''), 10);
        if (started || !(value > 4017 && value < 11014)) return;
        started = true;
        chartObserver.disconnect();
        if (canPlay()) play('chartRise', barCount);
      });
      chartObserver.observe(peakValueEl, { childList: true, characterData: true, subtree: true });
    }
  }

  /* -----------------------------------------
     10-1. 首頁左下角聲音控制按鈕（兩階切換：開啟 ↔ 關閉）
     ----------------------------------------- */
  const heroSoundBtns = Array.from(document.querySelectorAll('[data-sound-toggle]'));
  if (heroSoundBtns.length) {
    function syncHeroSoundButtons() {
      const isOn = level > 0;
      heroSoundBtns.forEach((btn) => {
        btn.setAttribute('data-sound-level', String(level));
        btn.setAttribute('aria-pressed', String(isOn));
        btn.setAttribute('aria-label', isOn ? '關閉音效' : '開啟音效');
      });
    }
    uiSyncHandlers.push(syncHeroSoundButtons);
    syncHeroSoundButtons();

    heroSoundBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        // 兩階開關：開啟時靜音；靜音時恢復上次設定的音量段數（預設第 3 段）
        if (level === 0) {
          setLevel(lastNonZeroLevel || 3, true);
        } else {
          setLevel(0, false);
        }
      });
    });
  }

  /* -----------------------------------------
     10-2. 側邊選單 Menu 底部音量控制（距底部 90h，喇叭靜音＋三段聲波）
     ----------------------------------------- */
  const drawerPanel = document.querySelector('.menu-drawer-panel');
  if (drawerPanel) {
    const control = document.createElement('div');
    control.className = 'menu-sound-control';
    control.setAttribute('role', 'group');
    control.setAttribute('aria-label', '全站音量控制');
    control.setAttribute('data-no-i18n', '');
    control.innerHTML = `
      <button type="button" class="menu-sound-mute-btn" aria-label="切換靜音">
        <svg viewBox="0 0 48 90" aria-hidden="true">
          <path class="menu-sound-body-stroke" d="M3 32h15l22-20v66L18 58H3z"/>
          <path class="menu-sound-mute-slash" d="M3 78L42 12"/>
        </svg>
      </button>
      <div class="menu-sound-waves" role="radiogroup" aria-label="音量大小三段選擇">
        <button type="button" class="menu-sound-wave-btn" data-wave-level="1" role="radio" aria-label="音量第 1 段（小聲）">
          <svg viewBox="0 0 29 90" aria-hidden="true">
            <path d="M14.6 26a28 28 0 0 1 0 38"/>
          </svg>
        </button>
        <button type="button" class="menu-sound-wave-btn" data-wave-level="2" role="radio" aria-label="音量第 2 段（中聲）">
          <svg viewBox="0 0 29 90" aria-hidden="true">
            <path d="M12.4 14.5a46 46 0 0 1 0 61"/>
          </svg>
        </button>
        <button type="button" class="menu-sound-wave-btn" data-wave-level="3" role="radio" aria-label="音量第 3 段（大聲）">
          <svg viewBox="0 0 29 90" aria-hidden="true">
            <path d="M10.8 3a64 64 0 0 1 0 84"/>
          </svg>
        </button>
      </div>
    `;
    drawerPanel.appendChild(control);

    const muteBtn = control.querySelector('.menu-sound-mute-btn');
    const waveWrap = control.querySelector('.menu-sound-waves');
    const waveBtns = Array.from(control.querySelectorAll('.menu-sound-wave-btn'));

    function syncMenuControl() {
      control.setAttribute('data-sound-level', String(level));
      muteBtn.setAttribute('aria-pressed', String(level === 0));
      muteBtn.setAttribute(
        'aria-label',
        level === 0 ? `目前靜音，點擊開啟音量（${LEVEL_LABELS[lastNonZeroLevel]}）` : '點擊關閉音效（靜音）'
      );
      waveBtns.forEach((btn) => {
        const lv = Number(btn.dataset.waveLevel);
        btn.classList.toggle('is-active', level >= lv);
        btn.setAttribute('aria-checked', String(level === lv));
      });
    }
    uiSyncHandlers.push(syncMenuControl);
    syncMenuControl();

    // 點擊喇叭本體：關閉（0）↔ 恢復上次音量段數
    muteBtn.addEventListener('click', () => {
      if (level === 0) {
        setLevel(lastNonZeroLevel || 3, true);
      } else {
        setLevel(0, false);
      }
    });

    // 點擊第 1 / 2 / 3 條弧線：直接設為對應段數並播放回饋音；hover 預覽 1..k 條亮起
    waveBtns.forEach((btn) => {
      const targetLv = Number(btn.dataset.waveLevel);
      btn.addEventListener('click', () => {
        setLevel(targetLv, true);
      });
      btn.addEventListener('pointerenter', () => {
        waveBtns.forEach((b) => {
          b.classList.toggle('is-preview', Number(b.dataset.waveLevel) <= targetLv);
        });
      });
    });

    waveWrap.addEventListener('pointerleave', () => {
      waveBtns.forEach((b) => b.classList.remove('is-preview'));
    });
  }
});
