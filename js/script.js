document.addEventListener('DOMContentLoaded', () => {
  // =========================================
  // 1. 取得頁面元素
  // =========================================
  const originPill = document.getElementById('origin-pill');
  const destPill = document.getElementById('dest-pill');
  const originTrigger = document.getElementById('origin-trigger');
  const destTrigger = document.getElementById('dest-trigger');
  const originText = document.getElementById('origin-text');
  const destText = document.getElementById('dest-text');
  const btnSwap = document.getElementById('btn-swap');
  const searchBtn = document.getElementById('search-btn');

  // 未選擇提示框元素
  const missingDialog = document.getElementById('missing-dialog');
  const missingBox = missingDialog ? missingDialog.querySelector('.m3-dialog-box') : null;
  const missingText = document.getElementById('missing-text');
  const missingChips = document.getElementById('missing-chips');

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
  // 3. 同步更新畫面文字、選取樣式與左側分區國家選擇器
  // =========================================
  function syncUI() {
    originText.textContent = state.origin.label || originText.dataset.placeholder;
    destText.textContent = state.dest.label || destText.dataset.placeholder;

    originPill.classList.toggle('has-value', Boolean(state.origin.value));
    destPill.classList.toggle('has-value', Boolean(state.dest.value));

    // 選好之後，拿掉「沒選」的紅框
    if (state.origin.value) originPill.classList.remove('is-missing');
    if (state.dest.value) destPill.classList.remove('is-missing');
  }

  const countryPicker = window.PLUG_COUNTRIES_DATA.createCountryPicker({
    getAnchorEl: (field) => (field === 'origin' ? originPill : destPill),
    getSelectedCode: (field) => (field === 'origin' ? state.origin.value : state.dest.value),
    getDisabledCode: (field) => (field === 'origin' ? state.dest.value : state.origin.value),
    onSelect: (field, country) => {
      if (field === 'origin') {
        state.origin = { value: country.code, label: country.name };
      } else {
        state.dest = { value: country.code, label: country.name };
      }
      syncUI();
    },
    onClose: () => {
      originPill.classList.remove('active');
      destPill.classList.remove('active');
    }
  });

  // =========================================
  // 4. 開啟／關閉國家選擇器與側邊選單
  // =========================================
  function closeAllMenus() {
    countryPicker.close();
    originPill.classList.remove('active');
    destPill.classList.remove('active');
  }

  function openCountryPicker(field, targetPill) {
    const isSameOpen = countryPicker.isOpen() && countryPicker.getActiveField() === field;
    closeAllMenus();
    if (!isSameOpen) {
      targetPill.classList.add('active');
      countryPicker.open(field);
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
    if (missingBox) missingBox.focus();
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
    openCountryPicker('origin', originPill);
  });

  destTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    openCountryPicker('dest', destPill);
  });

  [
    [originTrigger, 'origin', originPill],
    [destTrigger, 'dest', destPill]
  ].forEach(([trigger, field, pill]) => {
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openCountryPicker(field, pill);
      }
    });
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

  // 點擊提示框任一處或遮罩背景皆可關閉返回
  if (missingDialog) {
    missingDialog.addEventListener('click', closeMissingDialog);
  }

  [originPill, destPill].forEach((pill) => {
    pill.addEventListener('animationend', () => pill.classList.remove('is-shaking'));
  });

  menuBtn.addEventListener('click', () => setDrawerOpen(true));
  menuBackdrop.addEventListener('click', () => setDrawerOpen(false));
  menuCloseBtn.addEventListener('click', () => setDrawerOpen(false));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllMenus();
      setDrawerOpen(false);
      closeMissingDialog();
    }
  });

  // =========================================
  // 6. 底部 TYPE-A～TYPE-O 無縫跑馬燈（比照章節 3）
  // =========================================
  const travelMarqueeTrack = document.getElementById('travel-marquee-track');
  if (travelMarqueeTrack) {
    const PLUG_TYPES = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O'];
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function createTravelMarqueeGroup(isClone) {
      const group = document.createElement('div');
      group.className = 'travel-marquee-group';
      if (isClone) group.setAttribute('aria-hidden', 'true');

      PLUG_TYPES.forEach((type) => {
        const item = document.createElement('div');
        item.className = 'travel-marquee-item';
        item.innerHTML = `
          <span class="travel-marquee-word" aria-label="TYPE-${type}">
            <img src="./img/letter-T.png" alt="" class="travel-marquee-letter" decoding="async">
            <img src="./img/letter-Y.png" alt="" class="travel-marquee-letter" decoding="async">
            <img src="./img/letter-P.png" alt="" class="travel-marquee-letter" decoding="async">
            <img src="./img/letter-E.png" alt="" class="travel-marquee-letter" decoding="async">
            <span class="travel-marquee-dash" aria-hidden="true"></span>
            <img src="./img/letter-${type}.png" alt="" class="travel-marquee-letter" decoding="async">
          </span>
          <img src="./img/plug-type-${type}.png" alt="TYPE-${type} 插座圖示" class="travel-marquee-icon" decoding="async">
        `;
        group.appendChild(item);
      });

      return group;
    }

    travelMarqueeTrack.replaceChildren(
      createTravelMarqueeGroup(false),
      createTravelMarqueeGroup(true)
    );

    let marqueePos = 0;
    let marqueeWidth = 0;

    function measureTravelMarquee() {
      const firstGroup = travelMarqueeTrack.firstElementChild;
      if (!firstGroup) return;
      const w = firstGroup.getBoundingClientRect().width;
      if (w > 0) {
        marqueeWidth = w;
        marqueePos = ((marqueePos % w) - w) % w;
        if (marqueePos === -w) marqueePos = 0;
        travelMarqueeTrack.style.transform = `translate3d(${marqueePos}px, 0, 0)`;
      }
    }

    measureTravelMarquee();
    window.addEventListener('load', measureTravelMarquee);
    window.addEventListener('resize', measureTravelMarquee);
    travelMarqueeTrack.querySelectorAll('img').forEach((img) => {
      if (!img.complete) {
        img.addEventListener('load', measureTravelMarquee, { once: true });
      }
    });

    if (!prefersReducedMotion) {
      let lastTime = performance.now();

      function tickTravelMarquee(now) {
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        if (marqueeWidth > 0) {
          const speed = 58 * (window.innerWidth / 1728);
          marqueePos -= speed * dt;
          if (marqueePos <= -marqueeWidth) {
            marqueePos += marqueeWidth;
          }
          travelMarqueeTrack.style.transform = `translate3d(${marqueePos}px, 0, 0)`;
        }

        requestAnimationFrame(tickTravelMarquee);
      }

      requestAnimationFrame(tickTravelMarquee);
    }
  }

  syncUI();
});
