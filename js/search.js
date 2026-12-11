document.addEventListener('DOMContentLoaded', () => {
  // =========================================
  // 1. 讀取共享國家與插頭資料庫（30 個國家，含 15 種插頭圖示）
  // =========================================
  const { PLUG_ASSETS, COUNTRIES } = window.PLUG_COUNTRIES_DATA;

  // =========================================
  // 2. DOM 元素參照
  // =========================================
  const originPill = document.getElementById('origin-pill');
  const destPill = document.getElementById('dest-pill');
  const originTrigger = document.getElementById('origin-trigger');
  const destTrigger = document.getElementById('dest-trigger');
  const originText = document.getElementById('origin-text');
  const destText = document.getElementById('dest-text');
  const btnSwap = document.getElementById('btn-swap');
  const searchBtn = document.getElementById('search-btn');
  const resultsContainer = document.getElementById('results-container');

  // 選單與彈窗元素
  const menuBtn = document.getElementById('menu-btn');
  const menuDrawer = document.getElementById('menu-drawer');
  const menuBackdrop = document.getElementById('menu-backdrop');
  const menuCloseBtn = document.getElementById('menu-close-btn');

  const detailModal = document.getElementById('detail-modal');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalBadge = document.getElementById('modal-badge');
  const modalTitle = document.getElementById('modal-title');
  const modalPin = document.getElementById('modal-pin');
  const modalPlugs = document.getElementById('modal-plugs');
  const modalStats = document.getElementById('modal-stats');
  const modalTipsList = document.getElementById('modal-tips-list');
  const modalBlueprint = document.getElementById('modal-blueprint');

  // =========================================
  // 3. 讀取 URL 參數並初始化狀態（預設 TW -> CN 以對應 2-2-1 設計稿）
  // =========================================
  const params = new URLSearchParams(window.location.search);
  const rawFrom = (params.get('from') || '').toUpperCase();
  const rawTo = (params.get('to') || '').toUpperCase();
  const initialFrom = COUNTRIES[rawFrom] ? rawFrom : 'TW';
  let initialTo = COUNTRIES[rawTo] ? rawTo : 'CN';
  if (initialFrom === initialTo) {
    initialTo = initialFrom === 'CN' ? 'TW' : 'CN';
  }

  let state = {
    origin: initialFrom,
    dest: initialTo
  };

  let currentCards = [];

  // =========================================
  // 4. 計算插頭與電壓比對結果
  // =========================================
  function getVoltageTag(fromCountry, toCountry) {
    const diff = toCountry.voltageNum - fromCountry.voltageNum;
    if (diff >= 50) {
      return { text: '高電壓注意', isWarning: true };
    }
    if (diff <= -50) {
      return { text: '低電壓注意', isWarning: true };
    }
    return { text: '電壓相近', isWarning: false };
  }

  function isPlugCompatible(plugType, destSockets) {
    if (destSockets.includes(plugType)) return true;
    // Type-A 二孔扁腳可相容插入 Type-B 三孔美規插座
    if (plugType === 'A' && destSockets.includes('B')) return true;
    // 歐規細圓腳 Type-C (Europlug) 可插入 E / F / J / K / L / N / O 圓孔插座
    if (plugType === 'C' && destSockets.some((s) => ['E', 'F', 'J', 'K', 'L', 'N', 'O'].includes(s))) return true;
    // 法規 Type-E 與德規 Type-F（CEE 7/7 複合圓頭）彼此相容
    if ((plugType === 'E' || plugType === 'F') && (destSockets.includes('E') || destSockets.includes('F'))) return true;
    return false;
  }

  function buildComparisonCards(fromCode, toCode) {
    const from = COUNTRIES[fromCode];
    const to = COUNTRIES[toCode];
    const voltageTag = getVoltageTag(from, to);

    const slots = [
      {
        pinTag: '三孔',
        fromPlug: from.plugs.threePin,
        toPlug: to.plugs.threePin
      }
    ];

    // 若出發地有獨立二孔規格（與三孔不同，如 TW/US/CN 的 Type-A），補上第二張比對卡
    if (from.plugs.twoPin !== from.plugs.threePin) {
      slots.push({
        pinTag: '二孔',
        fromPlug: from.plugs.twoPin,
        toPlug: to.plugs.twoPin
      });
    } else if (from.code === 'JP') {
      // 日本主要為二孔 Type-A，補充說明與目的地插座比對
      slots[0].pinTag = '二孔';
    }

    return slots.map((slot) => {
      const compatible = isPlugCompatible(slot.fromPlug, to.socketTypes);
      const needsAdapter = !compatible;
      const voltageDiff = to.voltageNum - from.voltageNum;

      // 用電指引：每條一句話，數字已經在上方三欄，這裡只講「要做什麼」
      const tips = [];
      if (needsAdapter) {
        tips.push(`Type-${slot.fromPlug} 插頭插不進 Type-${slot.toPlug} 插座，記得帶轉接頭。`);
      } else {
        tips.push(`Type-${slot.fromPlug} 插頭可以直接插進 Type-${slot.toPlug} 插座。`);
      }

      if (voltageDiff >= 50) {
        tips.push(`目的地電壓較高：標示 100–240V 的手機、筆電充電器可直接用；只支援 ${from.voltage} 的吹風機、電棒捲、快煮壺不能直接插，要搭配變壓器。`);
      } else if (voltageDiff <= -50) {
        tips.push('目的地電壓較低：標示 100–240V 的裝置可正常使用；只支援高電壓的電器可能無法啟動或功率變弱。');
      } else {
        tips.push('兩地電壓接近，大多數電器可以直接使用。');
      }

      if (from.freq !== to.freq) {
        tips.push('頻率不同：充電器和多數家電不受影響，少數馬達或計時類電器可能轉速不同。');
      }

      tips.push(to.tip);

      return {
        needsAdapter,
        pinTag: slot.pinTag,
        voltageTag,
        fromName: from.name,
        toName: to.name,
        fromPlug: slot.fromPlug,
        toPlug: slot.toPlug,
        fromVoltage: from.voltage,
        toVoltage: to.voltage,
        fromFreq: from.freq,
        toFreq: to.freq,
        actionTitle: needsAdapter ? '需要轉接頭' : '可直接使用',
        actionSubtitle: needsAdapter
          ? '請自備或購買轉接頭'
          : (voltageTag.isWarning ? '無需轉接頭，留意電器電壓' : '插頭與電壓皆相容'),
        tips
      };
    });
  }

  // =========================================
  // 5. 渲染卡片 DOM (精準對應 Figma 588:1151 / 588:1152)
  // =========================================
  function renderLettersHTML(needsAdapter) {
    const letters = needsAdapter
      ? [
          { src: './img/letter-T.png', alt: 'T' },
          { src: './img/letter-R.png', alt: 'R' },
          { src: './img/letter-U.png', alt: 'U' },
          { src: './img/letter-E.png', alt: 'E' }
        ]
      : [
          { src: './img/letter-F.png', alt: 'F' },
          { src: './img/letter-A.png', alt: 'A' },
          { src: './img/letter-I.png', alt: 'I' },
          { src: './img/letter-L.png', alt: 'L' },
          { src: './img/letter-E.png', alt: 'E' }
        ];

    return letters
      .map((item) => `<img src="${item.src}" alt="${item.alt}" class="result-letter-img">`)
      .join('');
  }

  function renderResults() {
    currentCards = buildComparisonCards(state.origin, state.dest);

    resultsContainer.innerHTML = currentCards
      .map((card, index) => `
        <article class="result-card ${card.needsAdapter ? 'is-true' : 'is-faile'}">
          <div class="result-badge" aria-label="${card.needsAdapter ? '需要轉接頭' : '不需要轉接頭'}">
            <div class="result-letters">
              ${renderLettersHTML(card.needsAdapter)}
            </div>
            <div class="result-label">${card.needsAdapter ? '需要' : '不需要'}</div>
          </div>

          <div class="result-content">
            <div class="card-body-left">
              <div class="plug-col">
                <div class="plug-col-tags">
                  <span class="tag-pill tag-outline">${card.pinTag}</span>
                </div>
                <div class="plug-compare">
                  <div class="plug-item">
                    <div class="plug-icon-wrap">
                      <img src="${PLUG_ASSETS[card.fromPlug]}" alt="TYPE - ${card.fromPlug} 插頭" class="plug-icon">
                    </div>
                    <div class="plug-meta">
                      <span class="plug-country">${card.fromName}</span>
                      <span class="plug-type">TYPE - ${card.fromPlug}</span>
                    </div>
                  </div>

                  <img src="./img/arrow-right.svg" alt="對應至" class="arrow-right-icon">

                  <div class="plug-item">
                    <div class="plug-icon-wrap">
                      <img src="${PLUG_ASSETS[card.toPlug]}" alt="TYPE - ${card.toPlug} 插頭" class="plug-icon">
                    </div>
                    <div class="plug-meta">
                      <span class="plug-country">${card.toName}</span>
                      <span class="plug-type">TYPE - ${card.toPlug}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div class="spec-group">
                <div class="spec-tags">
                  <span class="tag-pill tag-filled ${card.voltageTag.isWarning ? '' : 'tag-safe'}">${card.voltageTag.text}</span>
                </div>

                <div class="spec-row">
                  <span class="spec-val">${card.fromVoltage}</span>
                  <img src="./img/arrow-right.svg" alt="至" class="arrow-right-icon">
                  <span class="spec-val">${card.toVoltage}</span>
                </div>

                <div class="spec-row">
                  <span class="spec-val">${card.fromFreq}</span>
                  <img src="./img/arrow-right.svg" alt="至" class="arrow-right-icon">
                  <span class="spec-val">${card.toFreq}</span>
                </div>
              </div>
            </div>

            <div class="card-body-right">
              <div class="card-divider" aria-hidden="true"></div>
              <div class="card-action-area">
                <div class="action-title ${card.needsAdapter ? 'is-required' : 'is-direct'}">${card.actionTitle}</div>
                <div class="action-subtitle">${card.actionSubtitle}</div>
                <button type="button" class="btn-more" data-card-index="${index}">了解更多</button>
              </div>
            </div>
          </div>
        </article>
      `)
      .join('');
  }

  // =========================================
  // 6. 同步左側分區國家選擇器與互斥狀態
  // =========================================
  function syncUI() {
    originText.textContent = COUNTRIES[state.origin].name;
    destText.textContent = COUNTRIES[state.dest].name;
  }

  const countryPicker = window.PLUG_COUNTRIES_DATA.createCountryPicker({
    getAnchorEl: (field) => (field === 'origin' ? originPill : destPill),
    getSelectedCode: (field) => (field === 'origin' ? state.origin : state.dest),
    getDisabledCode: (field) => (field === 'origin' ? state.dest : state.origin),
    onSelect: (field, country) => {
      if (field === 'origin') {
        state.origin = country.code;
      } else {
        state.dest = country.code;
      }
      syncUI();
    },
    onClose: () => {
      originPill.classList.remove('active');
      destPill.classList.remove('active');
    }
  });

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

  function updateUrlParams() {
    const langSuffix = (window.PluginI18n && window.PluginI18n.getLang() === 'en') ? '&lang=en' : '';
    const nextUrl = `${window.location.pathname}?from=${encodeURIComponent(state.origin)}&to=${encodeURIComponent(state.dest)}${langSuffix}`;
    try {
      window.history.replaceState(null, '', nextUrl);
    } catch (_) {
      // 避免部分瀏覽器在 file:// 本機協定下拋出 SecurityError
    }
  }

  // =========================================
  // 7. 互動事件綁定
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
    updateUrlParams();
    renderResults();
  });

  searchBtn.addEventListener('click', () => {
    if (state.origin === state.dest) {
      alert('出發地與目的地不能相同！');
      return;
    }
    closeAllMenus();
    updateUrlParams();
    renderResults();
  });

  // 點擊「了解更多」開啟詳細說明彈窗
  resultsContainer.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-more');
    if (!btn) return;
    const card = currentCards[Number(btn.dataset.cardIndex)];
    if (!card) return;

    modalBadge.textContent = card.actionTitle;
    modalTitle.textContent = `${card.fromName} → ${card.toName}（${card.pinTag}）`;
    modalPin.textContent = card.pinTag;

    // 插座對照圖
    modalPlugs.innerHTML = `
      <figure class="modal-plug">
        <img src="${PLUG_ASSETS[card.fromPlug]}" alt="${card.fromName} TYPE - ${card.fromPlug} 插座">
        <figcaption>${card.fromName}</figcaption>
      </figure>
      <span class="modal-plug-line" aria-hidden="true"></span>
      <figure class="modal-plug">
        <img src="${PLUG_ASSETS[card.toPlug]}" alt="${card.toName} TYPE - ${card.toPlug} 插座">
        <figcaption>${card.toName}</figcaption>
      </figure>
    `;

    // 三欄數字：只留數字本身，單位與狀態放在下方小字
    const num = (v) => v.replace(/V|Hz/g, '');
    const voltNote = card.voltageTag.text.startsWith('高') ? '較高'
      : card.voltageTag.text.startsWith('低') ? '較低' : '相近';
    const sameFreq = card.fromFreq === card.toFreq;
    modalStats.innerHTML = `
      <div class="modal-stat">
        <span class="modal-stat-label">插頭</span>
        <span class="modal-stat-value">${card.fromPlug} → ${card.toPlug}</span>
        <span class="modal-stat-note">TYPE</span>
      </div>
      <div class="modal-stat">
        <span class="modal-stat-label">電壓</span>
        <span class="modal-stat-value">${num(card.fromVoltage)} → ${num(card.toVoltage)}</span>
        <span class="modal-stat-note ${card.voltageTag.isWarning ? 'is-warning' : ''}">V・${voltNote}</span>
      </div>
      <div class="modal-stat">
        <span class="modal-stat-label">頻率</span>
        <span class="modal-stat-value">${num(card.fromFreq)} → ${num(card.toFreq)}</span>
        <span class="modal-stat-note">Hz・${sameFreq ? '相同' : '不同'}</span>
      </div>
    `;

    modalTipsList.innerHTML = card.tips
      .map((tip, i) => `<li><span class="modal-tip-num">${String(i + 1).padStart(2, '0')}</span><span>${tip}</span></li>`)
      .join('');
    if (window.PlugAdapterBlueprint && modalBlueprint) {
      window.PlugAdapterBlueprint.render(modalBlueprint, card);
    }
    detailModal.classList.add('open');
    detailModal.setAttribute('aria-hidden', 'false');
  });

  function closeModal() {
    if (window.PlugAdapterBlueprint) {
      window.PlugAdapterBlueprint.stop();
    }
    detailModal.classList.remove('open');
    detailModal.setAttribute('aria-hidden', 'true');
  }

  modalBackdrop.addEventListener('click', closeModal);

  // 側邊選單開關
  function setDrawerOpen(open) {
    menuDrawer.classList.toggle('open', open);
    menuDrawer.setAttribute('aria-hidden', String(!open));
    menuBtn.setAttribute('aria-expanded', String(open));
  }

  menuBtn.addEventListener('click', () => setDrawerOpen(true));
  menuBackdrop.addEventListener('click', () => setDrawerOpen(false));
  menuCloseBtn.addEventListener('click', () => setDrawerOpen(false));

  // ESC 鍵關閉國家選擇器 / 彈窗 / 側邊欄
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllMenus();
      closeModal();
      setDrawerOpen(false);
    }
  });

  // 初始同步與渲染
  syncUI();
  renderResults();
});
