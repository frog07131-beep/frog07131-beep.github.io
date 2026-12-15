document.addEventListener('DOMContentLoaded', () => {
  const sleepRoot = document.getElementById('sleep-404');
  const leftReel = document.getElementById('slot-reel-left');
  const centerReel = document.getElementById('slot-reel-center');
  const rightReel = document.getElementById('slot-reel-right');

  if (!leftReel || !centerReel || !rightReel) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PLUG_TYPES = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O'];
  const RETURN_URL_KEY = 'plugin_idle_return_url';
  const SPIN_INTERVAL_MS = 5000;

  // 預載全部 15 款插頭圖樣，確保滾輪切換過程不閃爍
  PLUG_TYPES.forEach((type) => {
    const preload = new Image();
    preload.src = `./img/plug-type-${type}.png`;
  });

  // 隨機洗牌袋：確保 15 款插頭依序輪番登場且相鄰兩輪絕不重複
  let currentPlug = 'C';
  let plugBag = [];

  function drawNextPlug(excludeType) {
    if (!plugBag.length) {
      plugBag = PLUG_TYPES.slice();
      for (let i = plugBag.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [plugBag[i], plugBag[j]] = [plugBag[j], plugBag[i]];
      }
    }
    if (plugBag[0] === excludeType && plugBag.length > 1) {
      plugBag.push(plugBag.shift());
    }
    return plugBag.shift();
  }

  function randomPlugExcluding(excludeSet) {
    const candidates = PLUG_TYPES.filter((t) => !excludeSet.has(t));
    return candidates[Math.floor(Math.random() * candidates.length)] || 'C';
  }

  function createDigitCell(char) {
    const cell = document.createElement('div');
    cell.className = 'slot-cell';
    const span = document.createElement('span');
    span.className = 'slot-digit';
    span.textContent = char;
    cell.appendChild(span);
    return cell;
  }

  function createPlugCell(type) {
    const cell = document.createElement('div');
    cell.className = 'slot-cell';
    const img = document.createElement('img');
    img.src = `./img/plug-type-${type}.png`;
    img.alt = '';
    img.className = 'slot-plug-img';
    cell.appendChild(img);
    return cell;
  }

  // 單槽由下往上滾動（老虎機轉輪動態：上方滑出、下方依序滾入並帶微回彈煞車定格）
  function spinReel(reelEl, cells, durationMs, delayMs) {
    if (prefersReducedMotion) {
      reelEl.innerHTML = '';
      reelEl.appendChild(cells[cells.length - 1]);
      reelEl.style.transition = 'none';
      reelEl.style.transform = 'translate3d(0, 0, 0)';
      return;
    }

    const totalSteps = cells.length - 1;
    reelEl.style.transition = 'none';
    reelEl.style.transform = 'translate3d(0, 0, 0)';
    reelEl.innerHTML = '';
    cells.forEach((cell) => reelEl.appendChild(cell));

    // 強制回流，確保從 0 位移開始觸發向上滾動
    reelEl.getBoundingClientRect();

    const startSpin = () => {
      reelEl.style.transition = `transform ${durationMs}ms cubic-bezier(0.16, 1.06, 0.32, 1)`;
      reelEl.style.transform = `translate3d(0, calc(-${totalSteps} * var(--slot-h)), 0)`;

      const finalize = () => {
        const finalCell = cells[cells.length - 1];
        reelEl.style.transition = 'none';
        reelEl.innerHTML = '';
        reelEl.appendChild(finalCell);
        reelEl.style.transform = 'translate3d(0, 0, 0)';
      };

      const onEnd = (e) => {
        if (e.target !== reelEl || e.propertyName !== 'transform') return;
        reelEl.removeEventListener('transitionend', onEnd);
        window.clearTimeout(fallbackTimer);
        finalize();
      };

      reelEl.addEventListener('transitionend', onEnd);
      const fallbackTimer = window.setTimeout(() => {
        reelEl.removeEventListener('transitionend', onEnd);
        finalize();
      }, durationMs + 120);
    };

    if (delayMs > 0) {
      window.setTimeout(startSpin, delayMs);
    } else {
      startSpin();
    }
  }

  // 完整一輪 404 老虎機刷新：由左到右依序觸發（左 4 → 中插頭換新圖 → 右 4），皆由下往上滾動
  function runSlotCycle() {
    const nextPlug = drawNextPlug(currentPlug);
    const used = new Set([currentPlug, nextPlug]);
    const midPlug1 = randomPlugExcluding(used);
    used.add(midPlug1);
    const midPlug2 = randomPlugExcluding(used);
    used.add(midPlug2);
    const midPlug3 = randomPlugExcluding(used);

    const leftCells = ['4', '0', '4', '8', '4'].map(createDigitCell);
    const centerCells = [currentPlug, midPlug1, midPlug2, midPlug3, nextPlug].map(createPlugCell);
    const rightCells = ['4', '9', '0', '7', '4'].map(createDigitCell);

    currentPlug = nextPlug;

    // 左 → 中 → 右接力錯開啟動（整體速度放慢兩倍：每槽間隔 360ms、滾動時間 2.2s–2.64s）
    spinReel(leftReel, leftCells, 2200, 0);
    spinReel(centerReel, centerCells, 2640, 360);
    spinReel(rightReel, rightCells, 2200, 720);
  }

  // 進場短暫停留後啟動首輪滾動，之後每 5 秒固定刷新一次並更換插頭圖樣
  window.setTimeout(runSlotCycle, 420);
  window.setInterval(() => {
    if (!document.hidden) {
      runSlotCycle();
    }
  }, SPIN_INTERVAL_MS);

  // 點擊畫面任意處或按下任意鍵：喚醒並精準返回閒置前所在的原本頁面；若停留超過 5 分鐘無人操作則自動返回首頁
  const HOME_IDLE_TIMEOUT_MS = 5 * 60 * 1000; // 5 分鐘（300,000 ms）
  const HOME_IDLE_EVENTS = ['click', 'pointerdown', 'keydown', 'wheel', 'scroll', 'touchstart'];
  let isReturning = false;
  let last404ActivityAt = Date.now();
  let last404ThrottleAt = 0;
  let homeRedirectTimer = null;

  function resolveReturnUrl() {
    // 1. 優先讀取網址 ?from= 參數（於 file:// 與 http:// 皆 100% 生效）
    const fromParam = new URLSearchParams(window.location.search).get('from');
    if (fromParam) {
      const cleaned = fromParam.trim();
      // 僅允許同目錄相對頁面，避免跳轉到外部網址或回到 404 本身
      if (
        cleaned &&
        !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(cleaned) &&
        !cleaned.startsWith('//') &&
        !cleaned.includes('..') &&
        !cleaned.includes('404.html')
      ) {
        return cleaned.startsWith('./') ? cleaned : `./${cleaned}`;
      }
    }

    // 2. 次優先讀取 sessionStorage（同源 http:// 備援）
    try {
      const saved = window.sessionStorage.getItem(RETURN_URL_KEY);
      window.sessionStorage.removeItem(RETURN_URL_KEY);
      if (saved && !saved.includes('404.html')) {
        return saved;
      }
    } catch (_) {
      // 忽略受限環境下的 sessionStorage 存取錯誤
    }

    return null;
  }

  function clearHomeIdleTimer() {
    if (homeRedirectTimer !== null) {
      window.clearTimeout(homeRedirectTimer);
      homeRedirectTimer = null;
    }
  }

  function goToHomeAfterIdle() {
    if (isReturning) return;
    isReturning = true;
    clearHomeIdleTimer();
    try {
      window.sessionStorage.removeItem(RETURN_URL_KEY);
    } catch (_) {
      // 忽略受限環境下的 storage 存取錯誤
    }
    const langSuffix = (window.PluginI18n && window.PluginI18n.getLang() === 'en') ? '?lang=en' : '';
    window.location.replace(`./index.html${langSuffix}`);
  }

  function scheduleHomeIdleRedirect() {
    if (isReturning) return;
    clearHomeIdleTimer();
    const elapsed = Date.now() - last404ActivityAt;
    const remaining = HOME_IDLE_TIMEOUT_MS - elapsed;
    if (remaining <= 0) {
      goToHomeAfterIdle();
      return;
    }
    homeRedirectTimer = window.setTimeout(() => {
      if (Date.now() - last404ActivityAt >= HOME_IDLE_TIMEOUT_MS) {
        goToHomeAfterIdle();
      } else {
        scheduleHomeIdleRedirect();
      }
    }, remaining + 100);
  }

  function record404Activity() {
    if (isReturning) return;
    const now = Date.now();
    if (now - last404ThrottleAt < 500) return;
    last404ThrottleAt = now;
    last404ActivityAt = now;
    scheduleHomeIdleRedirect();
  }

  function wakeAndReturn() {
    if (isReturning) return;
    isReturning = true;
    clearHomeIdleTimer();

    const targetUrl = resolveReturnUrl();
    if (targetUrl) {
      window.location.replace(targetUrl);
      return;
    }

    // 3. 若無參數但存在上一頁瀏覽紀錄，直接返回上一頁
    if (window.history.length > 1) {
      window.history.back();
      return;
    }

    // 4. 直接單獨開啟 404.html 時返回首頁
    window.location.replace('./index.html');
  }

  HOME_IDLE_EVENTS.forEach((evt) => {
    window.addEventListener(evt, record404Activity, { passive: true, capture: true });
  });

  // 切換回 404 分頁時若閒置已滿 5 分鐘則立即回首頁，否則重排計時
  document.addEventListener('visibilitychange', () => {
    if (document.hidden || isReturning) return;
    if (Date.now() - last404ActivityAt >= HOME_IDLE_TIMEOUT_MS) {
      goToHomeAfterIdle();
    } else {
      scheduleHomeIdleRedirect();
    }
  });

  scheduleHomeIdleRedirect();

  document.addEventListener('click', wakeAndReturn);

  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    wakeAndReturn();
  });
});
