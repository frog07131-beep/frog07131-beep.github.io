/* =========================================
   PLUG IN 全站音效 (sound.js)
   - 每頁在原本的 js 後面多引用這一支即可，不需要改動原本的程式
   - 音檔放在 /audio 資料夾
   - 音量控制分成 10 格（0%～100%，每格 10%，對應段數 0～10），設定記在瀏覽器 localStorage 跨頁同步：
     1. 首頁左下角圓形按鈕（#hero-sound-btn）：兩階開／關切換（開啟時恢復 Menu 所選音量百分比）
     2. 全站側邊選單（.menu-drawer-panel）底部距底 90h：自動插入「10 格滑動刻度尺＋中央滾輪數字指針」控制器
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
    switchOn:  { files: ['switch-on-soft-1', 'switch-on-soft-2', 'switch-on-soft-3'],    volume: 0.55 }, // 開關「開」：打開選單（柔和版：濾掉 5000Hz 以上的尖銳高頻）
    switchOff: { files: ['switch-off-soft-1', 'switch-off-soft-2', 'switch-off-soft-3'], volume: 0.55 }, // 開關「關」：關閉選單（柔和版）
    swap:      { files: ['swap-1', 'swap-2', 'swap-3'],                   volume: 0.85 }, // 交換出發地/目的地
    connect:   { files: ['connect'], volume: 0.85 }, // 送出查詢（像插頭接上）
    warning:   { files: ['warning'], volume: 0.78 }, // 還沒選完就按查詢
    page:      { files: ['page'],    volume: 0.62 }, // 翻頁、輪播換張
    fail:      { files: ['fail'],    volume: 0.36 }, // 隨堂考不及格（FAIL）；錄音本身較大聲，維持與成績和弦平衡
    elecPlug:  { files: ['elec-plug'], volume: 0.45 },                  // 電流「滋」：圖鑑點插頭卡片、進入詳細頁
    elecTiny:  { files: ['elec-tiny-1', 'elec-tiny-2'], volume: 0.38 }, // 電流「吱」一點點：圖鑑 turn on
    odometer:  { files: ['odometer-404-v2'], volume: 0.05 }, // 404 休眠畫面三格滾動的碼表聲（v2 錄音，一整輪 2.3 秒；錄音本身很大聲，所以預設很小）
    elecHover: { files: ['elec-hover-1'], volume: 0.12 }, // 首頁四個入口的電流「吱」（柔和版：濾掉 5000Hz 以上、開頭淡入；只用第 1 種）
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
     3. 音量段數狀態（0～10，共 10 格、每格 10%，0% 為靜音、100% 為最大）
     記在瀏覽器 localStorage，全站換頁即時同步
     ----------------------------------------- */
  const STORAGE_LEVEL_KEY = 'plugin-sound-percent-step';
  const STORAGE_LEGACY_LEVEL_KEY = 'plugin-sound-level';
  const STORAGE_LEGACY_MUTED_KEY = 'plugin-sound-muted';
  const MAX_LEVEL = 10;

  let level = MAX_LEVEL;
  let lastNonZeroLevel = MAX_LEVEL;

  try {
    const savedStep = localStorage.getItem(STORAGE_LEVEL_KEY);
    if (savedStep !== null && /^(10|[0-9])$/.test(savedStep)) {
      level = Number(savedStep);
    } else {
      // 相容舊版 0～3 段或靜音鍵值，自動換算為對應 10% 格數
      const legacyLv = localStorage.getItem(STORAGE_LEGACY_LEVEL_KEY);
      if (legacyLv === '0' || localStorage.getItem(STORAGE_LEGACY_MUTED_KEY) === '1') {
        level = 0;
      } else if (legacyLv === '1') {
        level = 4;
      } else if (legacyLv === '2') {
        level = 7;
      } else {
        level = MAX_LEVEL;
      }
    }
  } catch (err) {
    level = MAX_LEVEL;
  }
  if (level > 0) lastNonZeroLevel = level;

  function getVolumeGain() {
    return level / MAX_LEVEL;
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

  // 柔和的小火花：雜訊經過帶通濾波（只留中高頻）、再濾掉 5000Hz 以上的尖銳高頻，聲音短而不刺耳
  function softSpark(delay, peak, freq) {
    const t = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = freq;
    band.Q.value = 1.2;
    const soft = ctx.createBiquadFilter();
    soft.type = 'lowpass';
    soft.frequency.value = 5000;
    const gain = ctx.createGain();
    envelope(gain, t, peak, 0.004, 0.006);
    src.connect(band);
    band.connect(soft);
    soft.connect(gain);
    gain.connect(dryBus);
    src.start(t, Math.random() * 0.5, 0.12);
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
    // 文章頁章節 3：圓圈輪播每換一個中間的圓，一聲圓潤的泡泡「噗」
    // direction：1＝往右轉（音比較高），-1＝往左轉（音比較低）
    // 泡泡的「噗」感來自開頭從低一點的音很快滑到目標音（0.07 秒）
    carouselBubble: (direction = 1) => {
      const freq = direction > 0 ? 520 : 440;
      tone(freq, 0, 0.1, 0.16, freq * 0.6, 0.008, 0.07);
    },
    // 文章頁：點 WHY 讓 12 顆膠囊散開／收回 → 卡片攤開的「唰」＋紙片聲＋左右氣流
    // open＝true 散開：紙片一左一右越飛越外、一陣風往左右兩邊分開
    // open＝false 收回：風從兩邊往中間合起來、紙片往中間靠，最後「嗒、嗒」輕輕疊回去
    whyScatter: (open = true) => {
      // 一段經過濾波、會左右移動的雜訊：from/to 是濾波音高，panFrom/panTo 是左右位置（-1 最左、1 最右）
      const swish = (delay, dur, from, to, peak, q = 0.8, panFrom = 0, panTo = 0) => {
        const t = ctx.currentTime + delay;
        const src = ctx.createBufferSource();
        src.buffer = noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.value = q;
        filter.frequency.setValueAtTime(from, t);
        filter.frequency.exponentialRampToValueAtTime(to, t + dur);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(peak, t + dur * 0.35);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        src.connect(filter);
        filter.connect(gain);
        let node = gain;
        if (ctx.createStereoPanner) {
          const panner = ctx.createStereoPanner();
          panner.pan.setValueAtTime(panFrom, t);
          panner.pan.linearRampToValueAtTime(panTo, t + dur);
          gain.connect(panner);
          node = panner;
        }
        node.connect(dryBus);
        src.start(t, Math.random() * 1.2, dur + 0.05);
      };
      // 8 聲紙片：[第幾秒, 左右位置]，一左一右、越來越往外
      const flicks = [[0.1, -0.25], [0.15, 0.3], [0.2, -0.5], [0.25, 0.55], [0.3, -0.75], [0.34, 0.8], [0.38, -0.9], [0.42, 0.95]];
      if (open) {
        swish(0, 0.42, 900, 3000, 0.085);
        swish(0.02, 0.5, 1200, 2600, 0.045, 0.7, 0, -0.9); // 風往左
        swish(0.02, 0.5, 1300, 2800, 0.045, 0.7, 0, 0.9);  // 風往右
        flicks.forEach(([d, p], i) => swish(d, 0.05, 2500 + i * 90, 2050, 0.03 * (1 - i * 0.06), 3, p, p * 1.05));
      } else {
        swish(0, 0.42, 2600, 1100, 0.045, 0.7, -0.9, 0); // 風從左邊回來
        swish(0, 0.42, 2800, 1200, 0.045, 0.7, 0.9, 0);  // 風從右邊回來
        flicks.slice().reverse().slice(0, 6).forEach(([, p], i) => swish(0.02 + i * 0.045, 0.05, 2300 - i * 80, 1900, 0.028, 3, p, p * 0.6));
        swish(0, 0.38, 2800, 800, 0.075);
        swish(0.34, 0.06, 1400, 1200, 0.045, 3); // 疊回去「嗒」
        swish(0.39, 0.05, 1250, 1100, 0.025, 3); // 「嗒」
      }
    },
    // 文章頁章節 1：起火因素圓點矩陣往上點亮 → 水中氣泡（A2，微微的）
    // 不跟著圓點一顆一顆走，而是像水裡持續冒上來的氣泡：間隔不規則，音高隨著進度微微往上
    // fill：這張卡亮幾成（0.401＝40.1%），比例越高爬得越高；dur：動畫秒數；elapsed：偵測到時已經過了幾秒
    matrixBubbles: (o = {}) => {
      const { fill = 0.3, dur = 2.3, elapsed = 0 } = o;
      const BUBBLE_PEAK = 0.022; // 音量：要微微的，想再小聲就把這個數字調小
      const soft = ctx.createBiquadFilter(); // 把氣泡變悶、變糊
      soft.type = 'lowpass';
      soft.frequency.value = 1500;
      soft.Q.value = 0.3;
      soft.connect(dryBus);
      const now = ctx.currentTime;
      let t = elapsed + Math.random() * 0.05;
      while (t < dur) {
        const at = now + (t - elapsed);
        const f = 300 * Math.pow(2, (t / dur) * fill * 1.4) * (0.85 + Math.random() * 0.3);
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.setValueAtTime(f, at);
        osc.frequency.exponentialRampToValueAtTime(f * 1.5, at + 0.09); // 氣泡往上冒的「啵」
        envelope(gain, at, BUBBLE_PEAK, 0.012, 0.12);
        osc.connect(gain);
        gain.connect(soft);
        osc.start(at);
        osc.stop(at + 0.2);
        t += 0.05 + Math.random() * 0.09;
      }
    },
    // 碼表滾動（B1 漸弱）：數字每滾過一格就「嗒」一聲
    // 越接近停下、格子隔越久，聲音就越小、越悶，最後自然消失，不另外加收尾音
    // times：每一聲在整段動畫中的位置（0～1）；dur：動畫秒數；pitch：音高倍率（讓幾格錯開）
    // major：每幾聲一次稍微重一點的「嗒」（0＝不分輕重）；delay：從現在起幾秒後開始算
    odoRoll: (o = {}) => {
      const { times, dur = 1, pitch = 1, major = 0, delay = 0 } = o;
      if (!times || !times.length) return;
      let dmin = Infinity;
      for (let i = 1; i < times.length; i++) {
        const d = times[i] - times[i - 1];
        if (d > 0) dmin = Math.min(dmin, d);
      }
      if (!isFinite(dmin)) dmin = 1;
      times.forEach((tt, i) => {
        const at = delay + tt * dur;
        if (at < 0) return; // 已經滾過去的格子就不補播
        const gap = i ? Math.max(times[i] - times[i - 1], 1e-4) : dmin;
        const lv = Math.max(0.15, Math.pow(Math.min(1, dmin / gap), 0.55));
        const big = major && (i + 1) % major === 0;
        noiseHit(at, (big ? 0.1 : 0.055) * lv, 0.007, (big ? 2600 : 3200) * pitch * (0.72 + 0.28 * lv), 4);
      });
    },
    // 文章頁章節 3：電線長出來（捲尺齒輪＋卡扣）
    // 電線 2.7 秒內先快後慢伸出（article.js 的 power3.out），齒輪聲跟著電線的長度走：
    // 每伸出 1/30 的長度就「喀」一聲，所以一開始很密、後面越來越稀疏
    // 插頭在 2.27 秒長出時，「喀噠」一聲像卡扣扣上
    cordRatchet: () => {
      const STEPS = 30;
      const timeAt = (progress) => 2.7 * (1 - Math.pow(1 - progress, 1 / 3)); // power3.out 的反函數
      for (let k = 1; k < STEPS; k++) {
        noiseHit(timeAt(k / STEPS), 0.03 + 0.018 * (k / STEPS), 0.006, 2400 + k * 20, 4);
      }
      noiseHit(2.27, 0.08, 0.007, 1900, 3);        // 卡扣「喀」
      noiseHit(2.288, 0.044, 0.006, 2375, 3);      // 緊接著「噠」
    },
    // 其他頁左上角 logo 回首頁：「接上電」最後那聲低低的「咚」（從 150Hz 很快沉到 110Hz）
    homeThump: () => {
      tone(110, 0, 0.075, 0.18, 150, 0.006, 0.05);
    },
    // 首頁 logo 點擊彩蛋「接上電」：logo 縮到最小時，一小串柔和的電流吱，加一個低音「咚」
    logoConnect: () => {
      for (let i = 0; i < 9; i++) {
        softSpark(0.12 + Math.random() * 0.16, 0.085 * (1 - i / 11), 2600 + Math.random() * 1800);
      }
      tone(110, 0.14, 0.075, 0.18, 150, 0.006, 0.05); // 從 150Hz 很快沉到 110Hz 的「咚」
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

  // 切換音量段數並同步更新所有介面（首頁按鈕 + 側邊選單刻度尺）
  const uiSyncHandlers = [];
  function setLevel(nextLevel, feedbackSound = false) {
    const clamped = Math.max(0, Math.min(MAX_LEVEL, Math.round(Number(nextLevel) || 0)));
    const changed = clamped !== level;
    level = clamped;
    if (level > 0) lastNonZeroLevel = level;
    saveLevel();
    syncSynthGain();
    uiSyncHandlers.forEach((fn) => fn());
    if (feedbackSound && level > 0 && (changed || feedbackSound === 'force')) {
      if (feedbackSound === 'tick') {
        play('counterTick', level / MAX_LEVEL);
      } else {
        play('switchOn');
      }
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
    // 圖鑑與地圖的 NEXT／BACK／PREV 圓形箭頭按鈕：不出聲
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

    // 7-6 插頭圖鑑「插座世界地圖」：
    // - 下方四個規格圓鈕：選起來「喀」（開）、再點一次取消「喀」（關），跟選單開關同一組柔和聲音
    // - 跑馬燈上的國家：「喀」（開）
    // - 右下角 NEXT（前往插頭圖鑑）：不出聲
    const regionBtn = e.target.closest('.region-btn');
    if (regionBtn) {
      setTimeout(() => {
        play(regionBtn.getAttribute('aria-checked') === 'true' ? 'switchOn' : 'switchOff');
      }, 0);
    }
    if (e.target.closest('.spec-country-chip')) play('switchOn');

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
     9-3. 文章頁章節 3：四大規格的電線長出來
     article.js 用 GSAP 讓電線的 stroke-dashoffset 從「整條長度」慢慢變成 0
     這裡觀察它開始變小的那一刻（每條電線只響一次），不用改 article.js
     同樣要使用者先在這一頁點過或按過鍵，滑到這裡時才會有聲音
     ----------------------------------------- */
  document.querySelectorAll('#chapter-spec-cords .cord-line-path').forEach((cordPath) => {
    if (!cordPath.getTotalLength) return;
    const fullLength = cordPath.getTotalLength();
    let started = false;
    const cordObserver = new MutationObserver(() => {
      if (started) return;
      const offset = parseFloat(cordPath.style.strokeDashoffset);
      // 小於整條長度的 97%，代表電線真的開始伸出來了（初始化時會先被設成整條長度，那次不算）
      if (isNaN(offset) || offset >= fullLength * 0.97) return;
      started = true;
      cordObserver.disconnect();
      if (ctx && ctx.state === 'running') play('cordRatchet');
    });
    cordObserver.observe(cordPath, { attributes: true, attributeFilter: ['style'] });
  });

  /* -----------------------------------------
     9-4. 文章頁章節 3：圓圈輪播（全球 15 種插頭）
     - 每換一個中間的圓：一聲圓潤的泡泡（往右轉高一點、往左轉低一點），停下來不另外出聲
     - 圓圈移動時：微微的滾動聲，移動越快越明顯，停下就消失
     觀察 article.js 改變的「TYPE-X 字標圖片」和圓圈位置，不用改 article.js
     ----------------------------------------- */
  const showcaseCards = document.getElementById('showcase-cards');
  const showcaseType = document.getElementById('showcase-wordmark-type');
  if (showcaseCards && showcaseType) {
    const TYPES = 'ABCDEFGHIJKLMNO';
    const ROLL_LEVEL = 0.3; // 滾動聲大小（試聽時的「3」）
    const getTypeIndex = () => {
      const match = (showcaseType.getAttribute('src') || '').match(/letter-([A-O])\.png/);
      return match ? TYPES.indexOf(match[1]) : -1;
    };

    // 換到新的中間圓：泡泡
    let lastTypeIndex = getTypeIndex();
    new MutationObserver(() => {
      const index = getTypeIndex();
      if (index < 0 || index === lastTypeIndex) return;
      // 算出往哪邊轉（15 個圓是一圈，從 O 到 A 也算往右）
      let diff = (index - lastTypeIndex + TYPES.length) % TYPES.length;
      if (diff > TYPES.length / 2) diff -= TYPES.length;
      lastTypeIndex = index;
      if (ctx && ctx.state === 'running') play('carouselBubble', diff > 0 ? 1 : -1);
    }).observe(showcaseType, { attributes: true, attributeFilter: ['src'] });

    // 滾動聲：一段持續循環的低沉雜訊，音量跟著移動速度變化
    let rollGain = null;
    let rollFilter = null;
    function ensureRoll() {
      if (rollGain || !ctx || ctx.state !== 'running' || level === 0) return !!rollGain;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      src.loop = true;
      rollFilter = ctx.createBiquadFilter();
      rollFilter.type = 'lowpass';
      rollFilter.frequency.value = 250;
      rollFilter.Q.value = 0.8;
      rollGain = ctx.createGain();
      rollGain.gain.value = 0;
      src.connect(rollFilter);
      rollFilter.connect(rollGain);
      rollGain.connect(dryBus);
      src.start();
      return true;
    }

    // 從中間附近那顆圓的水平位置（vw），算出整排的移動速度（每秒移動幾個圓）
    const ONE_CARD_VW = 18.23; // article.js：中間到旁邊一顆圓的距離
    const prevX = new Map();
    let lastFrameTime = 0;
    let lastChangeTime = 0;
    let rollRaf = null;
    function readX(card) {
      const m = (card.style.transform || '').match(/calc\(-50% \+ (-?[\d.]+)vw\)/);
      return m ? parseFloat(m[1]) : null;
    }
    function rollFrame(now) {
      const dt = Math.max(0.008, (now - lastFrameTime) / 1000);
      lastFrameTime = now;
      let speed = 0;
      let bestAbs = Infinity;
      showcaseCards.querySelectorAll('.showcase-card').forEach((card) => {
        const x = readX(card);
        if (x === null) return;
        const before = prevX.get(card);
        if (before !== undefined && Math.abs(x) < bestAbs && Math.abs(x) < ONE_CARD_VW) {
          bestAbs = Math.abs(x);
          speed = Math.abs(x - before) / ONE_CARD_VW / dt;
        }
        prevX.set(card, x);
      });
      if (rollGain) {
        const t = ctx.currentTime;
        rollGain.gain.setTargetAtTime(Math.min(0.35, speed * 0.14) * ROLL_LEVEL * 0.6, t, 0.05);
        rollFilter.frequency.setTargetAtTime(160 + Math.min(420, speed * 110), t, 0.06);
      }
      if (now - lastChangeTime > 150) {
        if (rollGain) rollGain.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
        rollRaf = null;
        return;
      }
      rollRaf = requestAnimationFrame(rollFrame);
    }
    new MutationObserver(() => {
      lastChangeTime = performance.now();
      if (rollRaf === null && ensureRoll()) {
        lastFrameTime = performance.now();
        rollRaf = requestAnimationFrame(rollFrame);
      }
    }).observe(showcaseCards, { attributes: true, attributeFilter: ['style'], subtree: true });
  }

  /* -----------------------------------------
     9-5. 404 休眠畫面：「4 插頭 4」三格老虎機滾動 → 碼表聲（v2 錄音）
     錄音已經包含三格一起滾、依序停下的一整輪，所以只在最左邊那格開始滾的那一刻播一次
     觀察 404.js 在轉輪上設定的 transition，不用改 404.js：
     transition 從 none 變成「transform 2200ms ...」的那一刻，就是開始滾
     音量在最上面 SOUNDS 的 odometer 調整
     注意：休眠畫面是自動跳過來的，Chrome 通常會讓聲音照常播；Safari 可能會靜音
     ----------------------------------------- */
  const sleepReelLeft = document.getElementById('slot-reel-left');
  if (sleepReelLeft) {
    new MutationObserver((records) => {
      const transition = sleepReelLeft.style.transition || '';
      if (!/transform\s+\d+ms/.test(transition)) return;
      // 只在「剛開始滾」的那次出聲（之前不是 transform 動畫）
      const justStarted = records.some((r) => !(r.oldValue || '').includes('transition: transform'));
      if (justStarted) play('odometer');
    }).observe(sleepReelLeft, { attributes: true, attributeFilter: ['style'], attributeOldValue: true });
  }

  /* -----------------------------------------
     9-6. 文章頁章節 1：火災數據三格（8+ / 300+ / 7.8億+）數字滾動 → 碼表聲（B1 漸弱）
     捲到這一段時滾一次、點黑框時重滾，兩種都會響
     每格裡有好幾個數字一起轉，全部出聲會糊成一團，所以只跟著「最晚停下」的那個數字（每格最右邊那個）
     觀察 article.js 用 GSAP 設定的位移，不用改 article.js
     ----------------------------------------- */
  const kpiStrip = document.getElementById('fire-dash-kpis');
  if (kpiStrip) {
    const KPI_PITCH = [1, 0.9, 1.1];
    const kpiMoving = new WeakMap();
    const offsetPercent = (el) => {
      const m = (el.style.transform || '').match(/translate(?:3d)?\([^,]+,\s*(-?[\d.]+)%/);
      return m ? parseFloat(m[1]) : 0;
    };
    new MutationObserver((records) => {
      records.forEach((r) => {
        const reel = r.target;
        if (!reel.classList || !reel.classList.contains('kpi-roll-reel')) return;
        const numEl = reel.closest('.fire-kpi-num');
        if (!numEl) return;
        const reelsInCard = Array.from(numEl.querySelectorAll('.kpi-roll-reel'));
        if (reel !== reelsInCard[reelsInCard.length - 1]) return; // 只看最後停下的那個
        const y = offsetPercent(reel);
        if (y > -0.01) { kpiMoving.set(reel, false); return; } // 回到起點：準備好下一次
        if (kpiMoving.get(reel)) return;
        kpiMoving.set(reel, true);
        if (!ctx || ctx.state !== 'running') return;

        const n = reel.children.length;
        const steps = n - 1;
        const target = -((n - 1) / n) * 100;
        const dIdx = reelsInCard.length - 1;
        const dur = 1.05 + dIdx * 0.22; // 跟 article.js 一樣
        // article.js 用 power3.out：已經滾到的比例 → 已經過了幾秒（偵測到時可能已經滾了一點點）
        const done = Math.min(1, y / target);
        const elapsed = (1 - Math.cbrt(1 - done)) * dur;
        const times = [];
        for (let k = 1; k <= steps; k++) times.push(1 - Math.cbrt(1 - k / steps));
        const cardIdx = Array.from(kpiStrip.querySelectorAll('.fire-kpi-num')).indexOf(numEl);
        play('odoRoll', { times, dur, pitch: KPI_PITCH[cardIdx] || 1, delay: -elapsed });
      });
    }).observe(kpiStrip, { attributes: true, attributeFilter: ['style'], subtree: true });
  }

  /* -----------------------------------------
     9-7. 文章頁章節 1：起火因素三張圓點卡（40.1% / 28.0% / 20.3%）→ 水中氣泡（微微的）
     捲到這一段時三張先後自動播放、點單張卡片時重播，都會響
     觀察 article.js 改變的百分比文字，不用改 article.js：
     文字回到 0.0% → 準備好；從 0 開始往上跳的那一刻 → 開始冒泡泡
     ----------------------------------------- */
  const matrixCardEls = document.querySelectorAll('.fire-matrix-card');
  matrixCardEls.forEach((card) => {
    const pctEl = card.querySelector('.fire-bar-pct');
    const target = parseFloat(card.dataset.barPct);
    if (!pctEl || !target) return;
    let armed = false;
    new MutationObserver(() => {
      const value = parseFloat(pctEl.textContent);
      if (isNaN(value)) return;
      if (value <= 0) { armed = true; return; }
      if (!armed) return;
      armed = false;
      if (!ctx || ctx.state !== 'running') return;
      const dur = 2.3; // 跟 article.js 一樣
      play('matrixBubbles', { fill: target / 100, dur, elapsed: (value / target) * dur });
    }).observe(pctEl, { childList: true, characterData: true, subtree: true });
  });

  /* -----------------------------------------
     9-9. 各頁左上角 logo（.nav-logo）回首頁：「咚」一聲
     點了會馬上換頁，舊頁面一關聲音就被切斷，所以先播「咚」，0.18 秒後再回首頁
     - 靜音時不等，直接回首頁
     - 用 Ctrl／⌘／Shift／中鍵開新分頁時，照瀏覽器原本的方式，不出聲也不等
     ----------------------------------------- */
  const HOME_THUMP_WAIT_MS = 180;
  document.addEventListener('click', (e) => {
    const navLogo = e.target.closest('a.nav-logo');
    if (!navLogo || e.defaultPrevented) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (navLogo.target && navLogo.target !== '_self') return;
    if (level === 0) return;
    e.preventDefault();
    play('homeThump');
    const href = navLogo.href;
    setTimeout(() => { window.location.href = href; }, HOME_THUMP_WAIT_MS);
  });

  /* -----------------------------------------
     9-8. 文章頁「為什麼、為什麼、為什麼？」：點 WHY 散開、點空白處收回 → 卡片＋左右氣流
     觀察 article.js 在 #why-cloud-section 加上／拿掉的 is-expanded，不用改 article.js
     （點「為什麼…？」問題膠囊不會散開／收回，所以也不會響）
     ----------------------------------------- */
  const whyCloudSection = document.getElementById('why-cloud-section');
  if (whyCloudSection) {
    let wasExpanded = whyCloudSection.classList.contains('is-expanded');
    new MutationObserver(() => {
      const expanded = whyCloudSection.classList.contains('is-expanded');
      if (expanded === wasExpanded) return;
      wasExpanded = expanded;
      play('whyScatter', expanded);
    }).observe(whyCloudSection, { attributes: true, attributeFilter: ['class'] });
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
        // 兩階開關：開啟時靜音；靜音時恢復上次設定的音量格數（預設 100%）
        if (level === 0) {
          setLevel(lastNonZeroLevel || MAX_LEVEL, 'force');
        } else {
          setLevel(0, false);
        }
      });
    });
  }

  /* -----------------------------------------
     10-2. 側邊選單 Menu 底部 10 格刻度尺音量控制器（0%～100%，每格 10%）
     - 中央固定橘色膠囊指針＋滾輪跳動百分比數字（點擊膠囊可靜音 ↔ 恢復）
     - 下方 11 條刻度（10 格）隨拖曳／點擊／滾輪平滑滑動，接近指針呈鐘形曲線拔高
     ----------------------------------------- */
  const drawerPanel = document.querySelector('.menu-drawer-panel');
  if (drawerPanel) {
    const STEP_PX = 24; // 每格（10%）間距 24px
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const control = document.createElement('div');
    control.className = 'menu-sound-control';

    // 建立 0%～100% 滾輪數字清單與 11 條垂直刻度（共 10 格，每格 10%）
    const odometerItems = Array.from(
      { length: MAX_LEVEL + 1 },
      (_, i) => `<span class="sound-dial-odometer-val">${i * 10}%</span>`
    ).join('');

    const tickItems = Array.from(
      { length: MAX_LEVEL + 1 },
      (_, i) => `
        <button type="button" class="sound-dial-tick" data-tick-step="${i}" tabindex="-1" aria-label="音量 ${i * 10}%">
          <span class="sound-dial-tick-bar"></span>
        </button>
      `
    ).join('');

    control.innerHTML = `
      <span class="menu-sound-label">音量大小</span>
      <div class="sound-dial-viewport" data-no-i18n role="slider" tabindex="0" aria-label="全站音量控制" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${level * 10}" aria-valuetext="${level * 10}%">
        <div class="sound-dial-ruler-mask">
          <div class="sound-dial-track">
            ${tickItems}
          </div>
        </div>
        <div class="sound-dial-needle">
          <svg class="sound-dial-needle-svg" viewBox="0 0 88 108" aria-hidden="true">
            <path class="sound-dial-needle-shape" d="M29 2 H59 A19 19 0 0 1 59 40 H54 C48 40, 46 44, 46 52 V104 A2 2 0 0 1 42 104 V52 C42 44, 40 40, 34 40 H29 A19 19 0 0 1 29 2 Z"/>
          </svg>
          <button type="button" class="sound-dial-badge-btn" aria-label="切換靜音">
            <span class="sound-dial-odometer" aria-hidden="true">
              <span class="sound-dial-odometer-reel">${odometerItems}</span>
            </span>
          </button>
        </div>
      </div>
    `;
    drawerPanel.appendChild(control);

    const viewport = control.querySelector('.sound-dial-viewport');
    const track = control.querySelector('.sound-dial-track');
    const badgeBtn = control.querySelector('.sound-dial-badge-btn');
    const odometerReel = control.querySelector('.sound-dial-odometer-reel');
    const ticks = Array.from(control.querySelectorAll('.sound-dial-tick'));
    const tickBars = ticks.map((t) => t.querySelector('.sound-dial-tick-bar'));

    // 依每格間距定位 11 條刻度線
    ticks.forEach((tick, idx) => {
      tick.style.left = `${idx * STEP_PX}px`;
    });

    // 連續平滑顯示位置（0.0～10.0），驅動軌道水平位移與鐘形動態刻度高度
    let displayPos = level;
    let targetPos = level;
    let dialRafId = null;
    let isDragging = false;

    function renderDialAt(pos) {
      track.style.transform = `translate3d(${(-pos * STEP_PX).toFixed(2)}px, 0, 0)`;
      const activeStep = Math.round(pos);
      tickBars.forEach((bar, idx) => {
        const dist = Math.abs(idx - pos);
        // 高斯鐘形曲線：靠近中央指針拔高至 42px，向兩側自然漸矮至 15px
        const bell = Math.exp(-(dist * dist) / (2 * 2.15 * 2.15));
        const heightPx = 15 + 27 * bell;
        // 正對中央指針的刻度略為隱藏，讓橘色指針本體乾淨取代
        const centerFade = dist < 0.28 ? dist / 0.28 : 1;
        const opacity = (0.5 + 0.5 * bell) * centerFade;
        bar.style.height = `${heightPx.toFixed(2)}px`;
        bar.style.opacity = opacity.toFixed(3);
        ticks[idx].classList.toggle('is-filled', idx <= activeStep && activeStep > 0);
      });
    }

    function animateDialToTarget() {
      if (prefersReducedMotion) {
        displayPos = targetPos;
        renderDialAt(displayPos);
        dialRafId = null;
        return;
      }
      const diff = targetPos - displayPos;
      if (Math.abs(diff) < 0.004) {
        displayPos = targetPos;
        renderDialAt(displayPos);
        dialRafId = null;
        return;
      }
      displayPos += diff * 0.22;
      renderDialAt(displayPos);
      dialRafId = requestAnimationFrame(animateDialToTarget);
    }

    function scheduleDialAnimation(nextTarget) {
      targetPos = nextTarget;
      if (dialRafId === null && !isDragging) {
        dialRafId = requestAnimationFrame(animateDialToTarget);
      }
    }

    function syncMenuControl() {
      const pct = level * 10;
      control.setAttribute('data-sound-level', String(level));
      viewport.setAttribute('aria-valuenow', String(pct));
      viewport.setAttribute('aria-valuetext', `${pct}%`);
      badgeBtn.setAttribute('aria-pressed', String(level === 0));
      badgeBtn.setAttribute(
        'aria-label',
        level === 0 ? `目前靜音（0%），點擊恢復音量 ${lastNonZeroLevel * 10}%` : `目前音量 ${pct}%，點擊靜音`
      );
      odometerReel.style.transform = `translate3d(0, ${-level * 22}px, 0)`;
      if (!isDragging) {
        scheduleDialAnimation(level);
      }
    }

    uiSyncHandlers.push(syncMenuControl);
    renderDialAt(displayPos);
    syncMenuControl();

    // 點擊頂部膠囊數字：靜音（0%）↔ 恢復上次非零音量
    badgeBtn.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
    });
    badgeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (level === 0) {
        setLevel(lastNonZeroLevel || MAX_LEVEL, 'force');
      } else {
        setLevel(0, false);
      }
    });

    // 水平拖曳刻度尺：往左拖增大音量、往右拖減小音量，每跨越一格 10% 觸發輕脆刻度音
    let dragPointerId = null;
    let dragStartX = 0;
    let dragStartPos = 0;
    let dragMoved = false;

    viewport.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.sound-dial-badge-btn')) return;
      dragPointerId = e.pointerId;
      dragStartX = e.clientX;
      dragStartPos = displayPos;
      dragMoved = false;
      isDragging = true;
      viewport.classList.add('is-dragging');
      if (dialRafId !== null) {
        cancelAnimationFrame(dialRafId);
        dialRafId = null;
      }
      viewport.setPointerCapture(e.pointerId);
    });

    viewport.addEventListener('pointermove', (e) => {
      if (!isDragging || e.pointerId !== dragPointerId) return;
      const dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 4) dragMoved = true;
      const nextPos = Math.max(0, Math.min(MAX_LEVEL, dragStartPos - dx / STEP_PX));
      displayPos = nextPos;
      renderDialAt(displayPos);

      const snapped = Math.round(nextPos);
      if (snapped !== level) {
        setLevel(snapped, 'tick');
      }
    });

    function finishDrag(e) {
      if (!isDragging || (e && e.pointerId !== dragPointerId)) return;
      isDragging = false;
      viewport.classList.remove('is-dragging');
      if (dragPointerId !== null && viewport.hasPointerCapture(dragPointerId)) {
        viewport.releasePointerCapture(dragPointerId);
      }
      dragPointerId = null;

      // 若幾乎未拖曳，直接依點擊水平位置對應跳至最近的 10% 刻度
      if (!dragMoved && e) {
        const rect = viewport.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const clickedStep = Math.max(0, Math.min(MAX_LEVEL, Math.round(displayPos + (e.clientX - centerX) / STEP_PX)));
        if (clickedStep !== level) {
          setLevel(clickedStep, clickedStep > 0 ? 'tick' : false);
        }
      }
      scheduleDialAnimation(level);
    }

    viewport.addEventListener('pointerup', finishDrag);
    viewport.addEventListener('pointercancel', finishDrag);

    // 滑鼠滾輪逐格調整（每格 ±10%）
    viewport.addEventListener('wheel', (e) => {
      e.preventDefault();
      const dir = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : -e.deltaY) > 0 ? 1 : -1;
      const next = Math.max(0, Math.min(MAX_LEVEL, level + dir));
      if (next !== level) {
        setLevel(next, 'tick');
      }
    }, { passive: false });

    // 鍵盤左右方向鍵 / Home / End 調整音量
    viewport.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        setLevel(Math.min(MAX_LEVEL, level + 1), 'tick');
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        setLevel(Math.max(0, level - 1), 'tick');
      } else if (e.key === 'Home') {
        e.preventDefault();
        setLevel(0, false);
      } else if (e.key === 'End') {
        e.preventDefault();
        setLevel(MAX_LEVEL, 'tick');
      }
    });
  }

  /* -----------------------------------------
     11. 全站內頁左上角四圓 Logo「返回首頁」提示（首頁不顯示，於進場／閒置與 Hover 時顯示）
     ----------------------------------------- */
  const isHomePage =
    Boolean(document.querySelector('main.hero')) ||
    /(?:^|\/)index\.html$/i.test(window.location.pathname || '');
  const navLogo = document.querySelector('.top-nav .nav-logo');

  if (!isHomePage && navLogo && !navLogo.querySelector('.nav-logo-home-hint')) {
    const ENTRANCE_DELAY_MS = 900;
    const ENTRANCE_HOLD_MS = 2600;
    const IDLE_DELAY_MS = 18000;
    const IDLE_HOLD_MS = 2400;
    const IDLE_ACTIVITY_EVENTS = ['click', 'pointerdown', 'touchstart', 'keydown', 'wheel', 'scroll'];

    const hintEl = document.createElement('span');
    hintEl.className = 'nav-logo-home-hint';
    hintEl.setAttribute('aria-hidden', 'true');

    const textSpan = document.createElement('span');
    textSpan.textContent = window.PluginI18n ? window.PluginI18n.t('返回首頁') : '返回首頁';

    hintEl.appendChild(textSpan);
    navLogo.classList.add('has-home-hint');
    navLogo.appendChild(hintEl);

    const menuDrawer = document.getElementById('menu-drawer');
    let showTimer = null;
    let hideTimer = null;
    let idleTimer = null;
    let dismissedByHover = false;

    function clearTimers(includeEntrance = true) {
      if (includeEntrance && showTimer) {
        clearTimeout(showTimer);
        showTimer = null;
      }
      if (hideTimer) {
        clearTimeout(hideTimer);
        hideTimer = null;
      }
      if (idleTimer) {
        clearTimeout(idleTimer);
        idleTimer = null;
      }
    }

    function stopAutoHint(includeEntrance = true) {
      clearTimers(includeEntrance);
      navLogo.classList.remove('is-hint-active');
    }

    function canAutoShowHint() {
      return (
        !dismissedByHover &&
        !document.hidden &&
        !(menuDrawer && menuDrawer.classList.contains('open')) &&
        !document.querySelector('#plug-3d-modal.is-open, [role="dialog"][aria-hidden="false"]')
      );
    }

    function scheduleIdleHint() {
      if (idleTimer) {
        clearTimeout(idleTimer);
        idleTimer = null;
      }
      if (dismissedByHover || document.hidden) return;
      idleTimer = setTimeout(() => {
        idleTimer = null;
        if (!canAutoShowHint()) {
          scheduleIdleHint();
          return;
        }
        pulseHint(IDLE_HOLD_MS, scheduleIdleHint);
      }, IDLE_DELAY_MS);
    }

    function pulseHint(holdMs, onAfterHide) {
      if (!canAutoShowHint()) {
        if (onAfterHide) onAfterHide();
        return;
      }
      navLogo.classList.add('is-hint-active');
      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(() => {
        hideTimer = null;
        navLogo.classList.remove('is-hint-active');
        if (onAfterHide) onAfterHide();
      }, holdMs);
    }

    // 進場短暫微亮一次，提醒訪客左上角四圓標誌可返回首頁
    showTimer = setTimeout(() => {
      showTimer = null;
      pulseHint(ENTRANCE_HOLD_MS, scheduleIdleHint);
    }, ENTRANCE_DELAY_MS);

    // 滑鼠移入 Logo 後顯示原生 hover 提示並停止後續自動閒置閃現
    navLogo.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'touch') return;
      dismissedByHover = true;
      stopAutoHint(true);
    });

    function onUserActivity() {
      if (dismissedByHover) return;
      if (idleTimer) {
        clearTimeout(idleTimer);
        idleTimer = null;
      }
      if (hideTimer) {
        setTimeout(() => {
          if (!canAutoShowHint()) stopAutoHint(false);
        }, 0);
      }
      // 進場初次提示尚未結束前先保留提示，待結束後再重新計算閒置
      if (!showTimer && !hideTimer) {
        scheduleIdleHint();
      }
    }

    IDLE_ACTIVITY_EVENTS.forEach((evt) => {
      window.addEventListener(evt, onUserActivity, { passive: true, capture: true });
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopAutoHint(false);
      } else if (!dismissedByHover && !showTimer && !hideTimer) {
        scheduleIdleHint();
      }
    });
  }
});
