document.addEventListener('DOMContentLoaded', () => {
  // =========================================
  // 1. 取得頁面元素
  // =========================================
  const originPill = document.getElementById('origin-pill');
  const destPill = document.getElementById('dest-pill');
  const originTrigger = document.getElementById('origin-trigger');
  const destTrigger = document.getElementById('dest-trigger');
  const originDropdown = document.getElementById('origin-dropdown');
  const destDropdown = document.getElementById('dest-dropdown');
  const originText = document.getElementById('origin-text');
  const destText = document.getElementById('dest-text');
  const btnSwap = document.getElementById('btn-swap');
  const searchBtn = document.getElementById('search-btn');

  // 未選擇提示框元素
  const missingDialog = document.getElementById('missing-dialog');
  const missingText = document.getElementById('missing-text');
  const missingChips = document.getElementById('missing-chips');
  const missingClose = document.getElementById('missing-close');
  const missingScrim = document.getElementById('missing-scrim');

  // 查詢加載中遮罩元素
  const travelLoading = document.getElementById('travel-loading');
  const travelLoadingBar = document.getElementById('travel-loading-bar');
  const travelLoadingPercent = document.getElementById('travel-loading-percent');
  const LOADING_SEG_COUNT = 20;
  const MIN_LOADING_MS = 800;
  const TRAVEL_LOADING_MS = Math.max(MIN_LOADING_MS, 3000);
  let loadingRafId = null;
  let loadingNavTimer = null;
  let isNavigating = false;

  // 側邊選單元素
  const menuBtn = document.getElementById('menu-btn');
  const menuDrawer = document.getElementById('menu-drawer');
  const menuBackdrop = document.getElementById('menu-backdrop');
  const menuCloseBtn = document.getElementById('menu-close-btn');

  // =========================================
  // 2. 儲存目前選取的國家代碼與顯示名稱
  // =========================================
  let state = {
    origin: { value: '', label: '' },
    dest: { value: '', label: '' }
  };

  // =========================================
  // 3. 同步更新畫面文字、選取樣式與雙向互斥鎖定
  // =========================================
  function syncUI() {
    originText.textContent = state.origin.label || originText.dataset.placeholder;
    destText.textContent = state.dest.label || destText.dataset.placeholder;

    originPill.classList.toggle('has-value', Boolean(state.origin.value));
    destPill.classList.toggle('has-value', Boolean(state.dest.value));

    // 選好之後，拿掉「沒選」的紅框
    if (state.origin.value) originPill.classList.remove('is-missing');
    if (state.dest.value) destPill.classList.remove('is-missing');

    document.querySelectorAll('#dest-list .option-item').forEach((item) => {
      const isConflict = state.origin.value !== '' && item.dataset.value === state.origin.value;
      item.classList.toggle('disabled', isConflict);
    });

    document.querySelectorAll('#origin-list .option-item').forEach((item) => {
      const isConflict = state.dest.value !== '' && item.dataset.value === state.dest.value;
      item.classList.toggle('disabled', isConflict);
    });
  }

  // =========================================
  // 4. 開啟／關閉下拉選單與側邊選單
  // =========================================
  function closeAllMenus() {
    originDropdown.classList.remove('open');
    destDropdown.classList.remove('open');
    originPill.classList.remove('active');
    destPill.classList.remove('active');
  }

  function toggleMenu(targetDropdown, targetPill) {
    const isAlreadyOpen = targetDropdown.classList.contains('open');
    closeAllMenus();
    if (!isAlreadyOpen) {
      targetDropdown.classList.add('open');
      targetPill.classList.add('active');
    }
  }

  // 開啟／關閉未選擇提示框：只列出還沒選的欄位
  function openMissingDialog() {
    const missing = [];
    if (!state.origin.value) missing.push('出發地');
    if (!state.dest.value) missing.push('目的地');

    missingText.textContent = missing.length === 2
      ? '選好出發地和目的地，就能查到需要的轉接頭。'
      : `再選一個${missing[0]}，就能查到需要的轉接頭。`;
    missingChips.innerHTML = missing
      .map((name) => `<span class="m3-dialog-chip">${name}</span>`)
      .join('');

    missingDialog.classList.add('open');
    missingDialog.setAttribute('aria-hidden', 'false');
    missingClose.focus();
  }

  function closeMissingDialog() {
    if (!missingDialog.classList.contains('open')) return;
    missingDialog.classList.remove('open');
    missingDialog.setAttribute('aria-hidden', 'true');

    // 提示框關掉後，讓沒選的那一格亮框並抖一下
    [
      [state.origin.value, originPill],
      [state.dest.value, destPill]
    ].forEach(([value, pill]) => {
      if (value) return;
      pill.classList.add('is-missing');
      pill.classList.remove('is-shaking');
      void pill.offsetWidth; // 重新觸發動畫
      pill.classList.add('is-shaking');
    });
  }

  function setDrawerOpen(open) {
    menuDrawer.classList.toggle('open', open);
    menuDrawer.setAttribute('aria-hidden', String(!open));
    menuBtn.setAttribute('aria-expanded', String(open));
  }

  // =========================================
  // 5. 綁定互動事件
  // =========================================
  originTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMenu(originDropdown, originPill);
  });

  destTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMenu(destDropdown, destPill);
  });

  [
    [originTrigger, originDropdown, originPill],
    [destTrigger, destDropdown, destPill]
  ].forEach(([trigger, dropdown, pill]) => {
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleMenu(dropdown, pill);
      }
    });
  });

  document.getElementById('origin-list').addEventListener('click', (e) => {
    const item = e.target.closest('.option-item');
    if (!item || item.classList.contains('disabled')) return;

    state.origin = { value: item.dataset.value, label: item.dataset.label };
    syncUI();
    closeAllMenus();
  });

  document.getElementById('dest-list').addEventListener('click', (e) => {
    const item = e.target.closest('.option-item');
    if (!item || item.classList.contains('disabled')) return;

    state.dest = { value: item.dataset.value, label: item.dataset.label };
    syncUI();
    closeAllMenus();
  });

  btnSwap.addEventListener('click', () => {
    [state.origin, state.dest] = [state.dest, state.origin];
    btnSwap.classList.toggle('rotated');
    syncUI();
  });

  function clearLoadingState() {
    isNavigating = false;
    if (loadingRafId !== null) {
      cancelAnimationFrame(loadingRafId);
      loadingRafId = null;
    }
    if (loadingNavTimer !== null) {
      clearTimeout(loadingNavTimer);
      loadingNavTimer = null;
    }
    document.body.classList.remove('is-loading');
    if (travelLoading) {
      travelLoading.classList.remove('is-active');
      travelLoading.setAttribute('aria-hidden', 'true');
    }
  }

  function startLoadingAndNavigate(targetUrl) {
    if (!travelLoading || !travelLoadingBar || !travelLoadingPercent) {
      window.location.href = targetUrl;
      return;
    }
    if (isNavigating) return;
    isNavigating = true;
    closeAllMenus();

    if (travelLoadingBar.children.length !== LOADING_SEG_COUNT) {
      travelLoadingBar.innerHTML = Array.from(
        { length: LOADING_SEG_COUNT },
        () => '<span class="loading-seg"></span>'
      ).join('');
    }
    const segments = Array.from(travelLoadingBar.children);
    segments.forEach((seg) => seg.classList.remove('is-lit'));
    travelLoadingPercent.textContent = '0%';

    document.body.classList.add('is-loading');
    travelLoading.classList.add('is-active');
    travelLoading.setAttribute('aria-hidden', 'false');

    const startAt = performance.now();
    let lastLit = -1;
    let lastPct = -1;

    function tick(now) {
      const ratio = Math.min(1, (now - startAt) / TRAVEL_LOADING_MS);
      const progress = Math.round(ratio * 100);
      const litCount = Math.floor(ratio * LOADING_SEG_COUNT);

      if (litCount !== lastLit) {
        lastLit = litCount;
        segments.forEach((seg, idx) => {
          seg.classList.toggle('is-lit', idx < litCount);
        });
      }
      if (progress !== lastPct) {
        lastPct = progress;
        travelLoadingPercent.textContent = `${progress}%`;
      }

      if (ratio < 1) {
        loadingRafId = requestAnimationFrame(tick);
      } else {
        loadingRafId = null;
        segments.forEach((seg) => seg.classList.add('is-lit'));
        travelLoadingPercent.textContent = '100%';
        loadingNavTimer = setTimeout(() => {
          loadingNavTimer = null;
          window.location.href = targetUrl;
        }, 240);
      }
    }

    loadingRafId = requestAnimationFrame(tick);
  }

  searchBtn.addEventListener('click', () => {
    if (!state.origin.value || !state.dest.value) {
      openMissingDialog();
      return;
    }

    const langSuffix = (window.PluginI18n && window.PluginI18n.getLang() === 'en') ? '&lang=en' : '';
    const targetUrl = `./search.html?from=${encodeURIComponent(state.origin.value)}&to=${encodeURIComponent(state.dest.value)}${langSuffix}`;
    startLoadingAndNavigate(targetUrl);
  });

  // 瀏覽器返回本頁（含 bfcache 還原）時自動清除 Loading 狀態
  window.addEventListener('pageshow', clearLoadingState);

  missingClose.addEventListener('click', closeMissingDialog);
  missingScrim.addEventListener('click', closeMissingDialog);

  [originPill, destPill].forEach((pill) => {
    pill.addEventListener('animationend', () => pill.classList.remove('is-shaking'));
  });

  menuBtn.addEventListener('click', () => setDrawerOpen(true));
  menuBackdrop.addEventListener('click', () => setDrawerOpen(false));
  menuCloseBtn.addEventListener('click', () => setDrawerOpen(false));

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.input-pill')) {
      closeAllMenus();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllMenus();
      setDrawerOpen(false);
      closeMissingDialog();
    }
  });

  syncUI();
});
