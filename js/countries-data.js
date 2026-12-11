/**
 * PLUG IN — 全站旅遊國家與插座規格共享資料庫
 * 供 travel.html 與 search.html 共用：
 * - 熱門國家（5 國，保留原選單國家）：TW, JP, US, CN, UK
 * - 歐洲（10 國）、亞洲（10 國）、非洲（3 國）、美洲（7 國），共 30 個獨立國家（原 5 國＋擴充 25 國）
 */
(function () {
  const PLUG_ASSETS = {
    A: './img/plug-type-A.png',
    B: './img/plug-type-B.png',
    C: './img/plug-type-C.png',
    D: './img/plug-type-D.png',
    E: './img/plug-type-E.png',
    F: './img/plug-type-F.png',
    G: './img/plug-type-G.png',
    H: './img/plug-type-H.png',
    I: './img/plug-type-I.png',
    J: './img/plug-type-J.png',
    K: './img/plug-type-K.png',
    L: './img/plug-type-L.png',
    M: './img/plug-type-M.png',
    N: './img/plug-type-N.png',
    O: './img/plug-type-O.png'
  };

  const COUNTRIES = {
    /* ==================== 熱門國家 / 原有 5 國 ==================== */
    TW: {
      code: 'TW',
      name: '臺灣',
      enName: 'Taiwan',
      voltage: '110V',
      voltageNum: 110,
      freq: '60Hz',
      plugs: { threePin: 'B', twoPin: 'A' },
      socketTypes: ['A', 'B'],
      tip: '臺灣常見雙扁腳 Type-A 與三孔接地 Type-B 插座。'
    },
    JP: {
      code: 'JP',
      name: '日本',
      enName: 'Japan',
      voltage: '100V',
      voltageNum: 100,
      freq: '50/60Hz',
      plugs: { threePin: 'A', twoPin: 'A' },
      socketTypes: ['A'],
      tip: '日本東部 50Hz、西部 60Hz；牆面多為兩孔插座，三孔插頭要準備 3 轉 2 轉接頭。'
    },
    US: {
      code: 'US',
      name: '美國',
      enName: 'United States',
      voltage: '120V',
      voltageNum: 120,
      freq: '60Hz',
      plugs: { threePin: 'B', twoPin: 'A' },
      socketTypes: ['A', 'B'],
      tip: '美國與臺灣同為 Type-A／B 插座，一般電器可以直接插。'
    },
    CN: {
      code: 'CN',
      name: '中國',
      enName: 'China',
      voltage: '220V',
      voltageNum: 220,
      freq: '50Hz',
      plugs: { threePin: 'I', twoPin: 'A' },
      socketTypes: ['A', 'C', 'I'],
      tip: '中國常見兩孔 Type-A 與八字三孔 Type-I 複合插座，美規三孔插頭插不進去。'
    },
    UK: {
      code: 'UK',
      name: '英國',
      enName: 'United Kingdom',
      voltage: '230V',
      voltageNum: 230,
      freq: '50Hz',
      plugs: { threePin: 'G', twoPin: 'G' },
      socketTypes: ['G'],
      tip: '英國插座多附獨立開關，插上後要打開才會通電。'
    },

    /* ==================== 歐洲擴充（9 國＋英國 = 10 國） ==================== */
    FR: {
      code: 'FR',
      name: '法國',
      enName: 'France',
      voltage: '230V',
      voltageNum: 230,
      freq: '50Hz',
      plugs: { threePin: 'E', twoPin: 'C' },
      socketTypes: ['C', 'E'],
      tip: '法國插座為附突出接地柱的 Type-E，也相容雙圓腳 Type-C 插頭。'
    },
    DE: {
      code: 'DE',
      name: '德國',
      enName: 'Germany',
      voltage: '230V',
      voltageNum: 230,
      freq: '50Hz',
      plugs: { threePin: 'F', twoPin: 'C' },
      socketTypes: ['C', 'F'],
      tip: '德國為深凹型德規 Type-F（Schuko）插座，須選腳位較長的歐規轉接頭。'
    },
    IT: {
      code: 'IT',
      name: '義大利',
      enName: 'Italy',
      voltage: '230V',
      voltageNum: 230,
      freq: '50Hz',
      plugs: { threePin: 'L', twoPin: 'C' },
      socketTypes: ['C', 'F', 'L'],
      tip: '義大利常見一字三圓孔 Type-L 與複合插座，雙圓腳 Type-C 多數可直接插入。'
    },
    CH: {
      code: 'CH',
      name: '瑞士',
      enName: 'Switzerland',
      voltage: '230V',
      voltageNum: 230,
      freq: '50Hz',
      plugs: { threePin: 'J', twoPin: 'C' },
      socketTypes: ['C', 'J'],
      tip: '瑞士採用六角凹槽 Type-J 插座，粗腳德規 Type-F 插不進去，建議準備細腳 Type-C 或瑞士專用轉接頭。'
    },
    ES: {
      code: 'ES',
      name: '西班牙',
      enName: 'Spain',
      voltage: '230V',
      voltageNum: 230,
      freq: '50Hz',
      plugs: { threePin: 'F', twoPin: 'C' },
      socketTypes: ['C', 'F'],
      tip: '西班牙通行歐規 Type-C／F 插座，電壓為 230V，高功率電器須確認是否支援寬電壓。'
    },
    NL: {
      code: 'NL',
      name: '荷蘭',
      enName: 'Netherlands',
      voltage: '230V',
      voltageNum: 230,
      freq: '50Hz',
      plugs: { threePin: 'F', twoPin: 'C' },
      socketTypes: ['C', 'F'],
      tip: '荷蘭全境使用歐規 Type-C／F 圓腳插座，帶德規或歐規雙圓腳轉接頭即可通用。'
    },
    AT: {
      code: 'AT',
      name: '奧地利',
      enName: 'Austria',
      voltage: '230V',
      voltageNum: 230,
      freq: '50Hz',
      plugs: { threePin: 'F', twoPin: 'C' },
      socketTypes: ['C', 'F'],
      tip: '奧地利採用與德國相同的 Type-F 深凹插座，兩腳歐規 Type-C 亦可相容。'
    },
    DK: {
      code: 'DK',
      name: '丹麥',
      enName: 'Denmark',
      voltage: '230V',
      voltageNum: 230,
      freq: '50Hz',
      plugs: { threePin: 'K', twoPin: 'C' },
      socketTypes: ['C', 'E', 'F', 'K'],
      tip: '丹麥特有的笑臉造型 Type-K 插座相容歐規 Type-C／F，多數飯店亦有獨立開關。'
    },
    SE: {
      code: 'SE',
      name: '瑞典',
      enName: 'Sweden',
      voltage: '230V',
      voltageNum: 230,
      freq: '50Hz',
      plugs: { threePin: 'F', twoPin: 'C' },
      socketTypes: ['C', 'F'],
      tip: '瑞典標準為歐規 Type-C／F 圓腳插座（230V / 50Hz），出發前備妥歐規轉接頭即可。'
    },

    /* ==================== 亞洲擴充（7 國＋臺日中 = 10 國） ==================== */
    KR: {
      code: 'KR',
      name: '韓國',
      enName: 'South Korea',
      voltage: '220V',
      voltageNum: 220,
      freq: '60Hz',
      plugs: { threePin: 'F', twoPin: 'C' },
      socketTypes: ['C', 'F'],
      tip: '韓國使用深凹雙圓孔 Type-C／F（俗稱豬鼻子），建議選用 4.8mm 粗圓腳轉接頭較不易鬆脫。'
    },
    HK: {
      code: 'HK',
      name: '香港',
      enName: 'Hong Kong',
      voltage: '220V',
      voltageNum: 220,
      freq: '50Hz',
      plugs: { threePin: 'G', twoPin: 'G' },
      socketTypes: ['G'],
      tip: '香港全面採用英規三方腳 Type-G 插座，多附獨立開關，須使用英規轉接頭。'
    },
    SG: {
      code: 'SG',
      name: '新加坡',
      enName: 'Singapore',
      voltage: '230V',
      voltageNum: 230,
      freq: '50Hz',
      plugs: { threePin: 'G', twoPin: 'G' },
      socketTypes: ['G'],
      tip: '新加坡採用英規三方腳 Type-G（230V），飯店插座通常附開關，插上後記得開啟。'
    },
    TH: {
      code: 'TH',
      name: '泰國',
      enName: 'Thailand',
      voltage: '230V',
      voltageNum: 230,
      freq: '50Hz',
      plugs: { threePin: 'O', twoPin: 'A' },
      socketTypes: ['A', 'B', 'C', 'O'],
      tip: '泰國多為扁圓共用複合插座，支援 Type-A／B／C／O，但電壓高達 230V，須留意非寬電壓電器。'
    },
    VN: {
      code: 'VN',
      name: '越南',
      enName: 'Vietnam',
      voltage: '220V',
      voltageNum: 220,
      freq: '50Hz',
      plugs: { threePin: 'C', twoPin: 'A' },
      socketTypes: ['A', 'C'],
      tip: '越南常見可同時插入扁腳 Type-A 與圓腳 Type-C 的萬用牆壁插座，但三孔插頭通常需轉接頭。'
    },
    MY: {
      code: 'MY',
      name: '馬來西亞',
      enName: 'Malaysia',
      voltage: '240V',
      voltageNum: 240,
      freq: '50Hz',
      plugs: { threePin: 'G', twoPin: 'G' },
      socketTypes: ['G'],
      tip: '馬來西亞使用英規三方腳 Type-G 且電壓達 240V，需準備英規轉接頭並確認電器電壓。'
    },
    IN: {
      code: 'IN',
      name: '印度',
      enName: 'India',
      voltage: '230V',
      voltageNum: 230,
      freq: '50Hz',
      plugs: { threePin: 'D', twoPin: 'C' },
      socketTypes: ['C', 'D', 'M'],
      tip: '印度以品字形三圓腳 Type-D（及大電流 Type-M）為主，一般歐規轉接頭未必穩固，建議備妥 Type-D 轉接頭。'
    },

    /* ==================== 非洲（3 國） ==================== */
    EG: {
      code: 'EG',
      name: '埃及',
      enName: 'Egypt',
      voltage: '220V',
      voltageNum: 220,
      freq: '50Hz',
      plugs: { threePin: 'F', twoPin: 'C' },
      socketTypes: ['C', 'F'],
      tip: '埃及通行歐規雙圓孔 Type-C／F 插座（220V / 50Hz），帶歐規轉接頭即可。'
    },
    ZA: {
      code: 'ZA',
      name: '南非',
      enName: 'South Africa',
      voltage: '230V',
      voltageNum: 230,
      freq: '50Hz',
      plugs: { threePin: 'M', twoPin: 'C' },
      socketTypes: ['C', 'M', 'N'],
      tip: '南非特規大型三圓腳 Type-M 與一般萬用轉接頭多不相容，建議出發前專程備妥南非專用轉接頭。'
    },
    MA: {
      code: 'MA',
      name: '摩洛哥',
      enName: 'Morocco',
      voltage: '220V',
      voltageNum: 220,
      freq: '50Hz',
      plugs: { threePin: 'E', twoPin: 'C' },
      socketTypes: ['C', 'E'],
      tip: '摩洛哥沿用法規 Type-C／E 圓腳插座（220V / 50Hz），使用歐規轉接頭即可。'
    },

    /* ==================== 美洲擴充（6 國＋美國 = 7 國） ==================== */
    CA: {
      code: 'CA',
      name: '加拿大',
      enName: 'Canada',
      voltage: '120V',
      voltageNum: 120,
      freq: '60Hz',
      plugs: { threePin: 'B', twoPin: 'A' },
      socketTypes: ['A', 'B'],
      tip: '加拿大與美國、臺灣規格相同（Type-A／B、120V / 60Hz），大多數電器免轉接頭可直插。'
    },
    MX: {
      code: 'MX',
      name: '墨西哥',
      enName: 'Mexico',
      voltage: '127V',
      voltageNum: 127,
      freq: '60Hz',
      plugs: { threePin: 'B', twoPin: 'A' },
      socketTypes: ['A', 'B'],
      tip: '墨西哥使用美規 Type-A／B 插座，但部分舊建築僅有兩孔 Type-A，三孔插頭可備 3 轉 2 轉接頭。'
    },
    BR: {
      code: 'BR',
      name: '巴西',
      enName: 'Brazil',
      voltage: '127/220V',
      voltageNum: 220,
      freq: '60Hz',
      plugs: { threePin: 'N', twoPin: 'C' },
      socketTypes: ['C', 'N'],
      tip: '巴西各地電壓不統一（聖保羅、里約多為 127V，巴西利亞等地為 220V），插座為 Type-N／C，插電前務必確認當地電壓。'
    },
    AR: {
      code: 'AR',
      name: '阿根廷',
      enName: 'Argentina',
      voltage: '220V',
      voltageNum: 220,
      freq: '50Hz',
      plugs: { threePin: 'I', twoPin: 'C' },
      socketTypes: ['C', 'I'],
      tip: '阿根廷採用八字三孔 Type-I（與澳規同型）及舊式雙圓孔 Type-C，電壓為 220V。'
    },
    CL: {
      code: 'CL',
      name: '智利',
      enName: 'Chile',
      voltage: '220V',
      voltageNum: 220,
      freq: '50Hz',
      plugs: { threePin: 'L', twoPin: 'C' },
      socketTypes: ['C', 'L'],
      tip: '智利使用與義大利相同的一字三圓孔 Type-L 及雙圓孔 Type-C，攜帶歐規細圓腳轉接頭最方便。'
    },
    PE: {
      code: 'PE',
      name: '秘魯',
      enName: 'Peru',
      voltage: '220V',
      voltageNum: 220,
      freq: '60Hz',
      plugs: { threePin: 'B', twoPin: 'A' },
      socketTypes: ['A', 'B', 'C'],
      tip: '秘魯常見美規扁腳與歐規圓腳共用插座，但電壓為 220V，插孔相容仍須注意電器電壓！'
    }
  };

  /* 分區配置（精準對應設計稿：熱門 5、歐洲 10、亞洲 10、非洲 3、美洲 7） */
  const COUNTRY_GROUPS = [
    {
      id: 'popular',
      title: '熱門國家',
      codes: ['TW', 'JP', 'US', 'CN', 'UK']
    },
    {
      id: 'europe',
      title: '歐洲',
      codes: ['UK', 'FR', 'DE', 'IT', 'CH', 'ES', 'NL', 'AT', 'DK', 'SE']
    },
    {
      id: 'asia',
      title: '亞洲',
      codes: ['TW', 'JP', 'CN', 'KR', 'HK', 'SG', 'TH', 'VN', 'MY', 'IN']
    },
    {
      id: 'africa',
      title: '非洲',
      codes: ['EG', 'ZA', 'MA']
    },
    {
      id: 'americas',
      title: '美洲',
      codes: ['US', 'CA', 'MX', 'BR', 'AR', 'CL', 'PE']
    }
  ];

  function createCountryPicker(options = {}) {
    const pickerEl = document.getElementById('country-picker');
    const panelEl = pickerEl ? pickerEl.querySelector('.country-picker-panel') : null;
    const backdropEl = document.getElementById('country-picker-backdrop');
    const closeBtn = document.getElementById('country-picker-close');
    const titleEl = document.getElementById('country-picker-title');
    const badgeEl = document.getElementById('country-picker-badge');
    const bodyEl = document.getElementById('country-picker-body');

    if (!pickerEl || !panelEl || !bodyEl) {
      return {
        open() {},
        close() {},
        sync() {},
        isOpen() { return false; }
      };
    }

    // 依分區配置（熱門 5 常駐顯示；歐洲 10 / 亞洲 10 / 非洲 3 / 美洲 7 預設收合，鼠標移到該洲展開）
    const frag = document.createDocumentFragment();
    COUNTRY_GROUPS.forEach((group) => {
      const isPopular = group.id === 'popular';
      const section = document.createElement('section');
      section.className = isPopular
        ? 'country-group country-group--popular is-expanded'
        : 'country-group country-group--collapsible';
      section.dataset.group = group.id;

      if (isPopular) {
        const head = document.createElement('div');
        head.className = 'country-group-head';
        const heading = document.createElement('h3');
        heading.className = 'country-group-title';
        heading.textContent = group.title;
        head.appendChild(heading);
        section.appendChild(head);
      } else {
        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'country-group-toggle';
        toggleBtn.setAttribute('aria-expanded', 'false');
        toggleBtn.innerHTML = `
          <span class="country-group-title">${group.title}</span>
          <svg class="country-group-chevron" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 9L12 15L18 9" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        `;
        section.appendChild(toggleBtn);
      }

      const panelWrap = document.createElement('div');
      panelWrap.className = 'country-group-panel';
      const panelInner = document.createElement('div');
      panelInner.className = 'country-group-panel-inner';

      const grid = document.createElement('div');
      grid.className = 'country-group-grid';

      group.codes.forEach((code) => {
        const c = COUNTRIES[code];
        if (!c) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'country-chip';
        btn.dataset.value = c.code;
        btn.dataset.label = c.name;

        const nameSpan = document.createElement('span');
        nameSpan.className = 'country-chip-name';
        nameSpan.textContent = c.name;

        const codeSpan = document.createElement('span');
        codeSpan.className = 'country-chip-code';
        codeSpan.textContent = c.code;

        btn.appendChild(nameSpan);
        btn.appendChild(codeSpan);
        grid.appendChild(btn);
      });

      panelInner.appendChild(grid);
      panelWrap.appendChild(panelInner);
      section.appendChild(panelWrap);
      frag.appendChild(section);
    });
    bodyEl.replaceChildren(frag);

    const chips = Array.from(bodyEl.querySelectorAll('.country-chip'));
    const collapsibleGroups = Array.from(bodyEl.querySelectorAll('.country-group--collapsible'));
    let activeField = null;
    let lastHoverOpenedAt = 0;

    // 依上方查詢膠囊底緣計算面板最大高度，再向上加高 +90h (8.06vh) 消除捲軸並確保頂緣不蓋過導覽列
    function updatePanelBounds() {
      const gap15h = window.innerHeight * (15 / 1117);
      const extra90h = window.innerHeight * (90 / 1117);
      const maxSafeH = window.innerHeight * 0.82;
      const anchorEl = activeField && options.getAnchorEl ? options.getAnchorEl(activeField) : null;
      if (anchorEl) {
        const rect = anchorEl.getBoundingClientRect();
        const available = Math.min(
          maxSafeH,
          Math.max(260, window.innerHeight - rect.bottom - gap15h + extra90h)
        );
        panelEl.style.setProperty('--picker-max-h', `${available.toFixed(1)}px`);
      } else {
        panelEl.style.removeProperty('--picker-max-h');
      }
    }

    function expandContinent(targetSec, byHover = false) {
      let changed = false;
      collapsibleGroups.forEach((sec) => {
        const shouldOpen = sec === targetSec;
        const wasOpen = sec.classList.contains('is-expanded');
        if (shouldOpen !== wasOpen) changed = true;
        sec.classList.toggle('is-expanded', shouldOpen);
        const btn = sec.querySelector('.country-group-toggle');
        if (btn) btn.setAttribute('aria-expanded', String(shouldOpen));
      });
      if (changed && byHover) {
        lastHoverOpenedAt = performance.now();
      }
    }

    function collapseAllContinents() {
      collapsibleGroups.forEach((sec) => {
        sec.classList.remove('is-expanded');
        const btn = sec.querySelector('.country-group-toggle');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
    }

    function syncStates() {
      if (!activeField) return;
      const selectedCode = options.getSelectedCode ? options.getSelectedCode(activeField) : '';
      const disabledCode = options.getDisabledCode ? options.getDisabledCode(activeField) : '';

      chips.forEach((chip) => {
        const code = chip.dataset.value;
        const isDisabled = Boolean(disabledCode && code === disabledCode);
        const isSelected = Boolean(selectedCode && code === selectedCode);
        chip.classList.toggle('is-disabled', isDisabled);
        chip.classList.toggle('is-selected', isSelected);
        chip.disabled = isDisabled;
        chip.setAttribute('aria-pressed', String(isSelected));
      });
    }

    function open(field) {
      activeField = field;
      if (titleEl) {
        titleEl.textContent = field === 'origin' ? '你想從哪裡出發？' : '你想去哪裡？';
      }
      if (badgeEl) {
        badgeEl.textContent = field === 'origin' ? '出發地' : '目的地';
      }
      collapseAllContinents();
      syncStates();
      updatePanelBounds();
      bodyEl.scrollTop = 0;
      pickerEl.classList.add('open');
      pickerEl.setAttribute('aria-hidden', 'false');
    }

    function close() {
      if (!pickerEl.classList.contains('open')) return;
      activeField = null;
      collapseAllContinents();
      pickerEl.classList.remove('open');
      pickerEl.setAttribute('aria-hidden', 'true');
      if (options.onClose) options.onClose();
    }

    // 滑鼠移到洲別區（標題或內部卡片）即展開該洲並收合其他洲；觸控裝置改由點擊切換
    collapsibleGroups.forEach((sec) => {
      sec.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse') return;
        if (!sec.classList.contains('is-expanded')) {
          expandContinent(sec, true);
        }
      });
    });

    // 滑鼠離開整個選單面板回到上方背景遮罩時，自動收合各洲回到預設簡潔狀態
    panelEl.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return;
      collapseAllContinents();
    });

    bodyEl.addEventListener('click', (e) => {
      // 支援點擊／鍵盤操作展開與收合；若剛由滑鼠懸停展開於 350ms 內則忽略重複點擊誤關
      const toggleBtn = e.target.closest('.country-group-toggle');
      if (toggleBtn) {
        const section = toggleBtn.closest('.country-group--collapsible');
        if (!section) return;
        const isExpanded = section.classList.contains('is-expanded');
        if (isExpanded && performance.now() - lastHoverOpenedAt < 350) {
          return;
        }
        if (isExpanded) {
          collapseAllContinents();
        } else {
          expandContinent(section, false);
        }
        return;
      }

      const chip = e.target.closest('.country-chip');
      if (!chip || chip.classList.contains('is-disabled') || !activeField) return;
      const country = COUNTRIES[chip.dataset.value];
      if (!country) return;
      const pickedField = activeField;
      close();
      if (options.onSelect) options.onSelect(pickedField, country);
    });

    if (backdropEl) backdropEl.addEventListener('click', close);
    if (closeBtn) closeBtn.addEventListener('click', close);
    window.addEventListener('resize', () => {
      if (pickerEl.classList.contains('open')) updatePanelBounds();
    });

    return {
      open,
      close,
      sync: syncStates,
      isOpen() { return pickerEl.classList.contains('open'); },
      getActiveField() { return activeField; }
    };
  }

  window.PLUG_COUNTRIES_DATA = {
    PLUG_ASSETS,
    COUNTRIES,
    COUNTRY_GROUPS,
    createCountryPicker
  };
})();
