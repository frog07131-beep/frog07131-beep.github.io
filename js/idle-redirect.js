// =========================================
// 全站 10 分鐘無操作自動跳轉至 404 休眠畫面
// =========================================
(function () {
  if (window.location.pathname.endsWith('404.html')) return;

  const IDLE_TIMEOUT_MS = 10 * 60 * 1000; // 10 分鐘（600,000 ms）
  const RETURN_URL_KEY = 'plugin_idle_return_url';
  const ACTIVITY_EVENTS = ['click', 'pointerdown', 'keydown', 'wheel', 'scroll', 'touchstart'];

  let lastActivityAt = Date.now();
  let idleTimer = null;
  let lastThrottleAt = 0;

  function getCurrentRelativeUrl() {
    const rawPath = window.location.pathname || '';
    const fileName = rawPath.split('/').pop() || 'index.html';
    return `${fileName}${window.location.search || ''}${window.location.hash || ''}`;
  }

  function goToSleep404() {
    const relUrl = getCurrentRelativeUrl();
    try {
      window.sessionStorage.setItem(RETURN_URL_KEY, window.location.href);
    } catch (_) {
      // 忽略部分離線／無痕環境下的 storage 限制
    }
    // 同步透過 URL 參數傳遞原本頁面路徑與語言狀態，確保 file:// 與 http:// 皆可精準返回原頁
    const langParam = (window.PluginI18n && window.PluginI18n.getLang() === 'en') ? '&lang=en' : '';
    window.location.href = `./404.html?from=${encodeURIComponent(relUrl)}${langParam}`;
  }

  function scheduleIdleCheck() {
    if (idleTimer !== null) {
      window.clearTimeout(idleTimer);
    }
    const elapsed = Date.now() - lastActivityAt;
    const remaining = IDLE_TIMEOUT_MS - elapsed;
    if (remaining <= 0) {
      goToSleep404();
      return;
    }
    idleTimer = window.setTimeout(() => {
      if (Date.now() - lastActivityAt >= IDLE_TIMEOUT_MS) {
        goToSleep404();
      } else {
        scheduleIdleCheck();
      }
    }, remaining + 100);
  }

  function recordActivity() {
    const now = Date.now();
    if (now - lastThrottleAt < 500) return;
    lastThrottleAt = now;
    lastActivityAt = now;
    scheduleIdleCheck();
  }

  ACTIVITY_EVENTS.forEach((evt) => {
    window.addEventListener(evt, recordActivity, { passive: true, capture: true });
  });

  // 若使用者切換分頁超過 10 分鐘後再切回，立即檢查是否已逾時；未逾時則重排檢查以免休眠計時漂移
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    if (Date.now() - lastActivityAt >= IDLE_TIMEOUT_MS) {
      goToSleep404();
    } else {
      scheduleIdleCheck();
    }
  });

  scheduleIdleCheck();
})();
