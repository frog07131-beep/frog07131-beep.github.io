document.addEventListener('DOMContentLoaded', () => {
  // =========================================
  // 1. 插頭完整資料庫 (A–O，文字與規格完全對應 Figma 1-2 / 1-3)
  // =========================================
  const DEFAULT_PIN_INFO = [
    '引腳數-2',
    '引腳中心距- 12.7毫米',
    '引腳寬度- 1.5毫米',
    '引腳高度- 6.3-7.9 毫米',
    '引腳長度- 15.875-18.23毫米'
  ].join('\n');

  const PLUG_DATA = {
    A: {
      id: 'A',
      serial: 'NEMA 1-15',
      desc: '臺灣主要插頭，適配美墨及臺日等多國',
      countries: '美國、墨西哥、加拿大、臺灣、日本等',
      voltage: '100-127V',
      current: '15A',
      pins: DEFAULT_PIN_INFO,
      socket: 'Type-B',
      appearance: '兩根平行的扁平金屬腳',
      safety: '無接地設計。美規插頭通常有「極性」之分（一寬一窄，寬為零線）。使用時需注意電壓（110-120V），避免將電器誤插。',
      photo: './img/plug-3d-A.png'
    },
    B: {
      id: 'B',
      serial: 'NEMA 5-15',
      desc: '臺灣主要插頭，適配美墨及臺日等多國',
      countries: '美國、墨西哥、加拿大、臺灣、日本等',
      voltage: '100-127V',
      current: '15A',
      pins: [
        '引腳數-3／兩片扁腳尺寸同 A 型',
        '引腳中心距- 12.7毫米',
        '引腳寬度- 1.5毫米',
        '引腳高度- 6.3-7.9 毫米',
        '引腳長度- 15.875-18.23毫米'
      ].join('\n'),
      socket: '無',
      appearance: '兩根平行扁腳，加上柱狀的接地腳',
      safety: '具備標準接地保護。其插頭可以插入 Type-B 的插座中。若電器本身帶有 Type-B 插頭，請勿硬塞進 Type A 插座，需使用轉接頭。',
      photo: './img/plug-3d-B.png'
    },
    C: {
      id: 'C',
      serial: 'CEE 7/16',
      desc: '最通用插頭，適用全歐洲（除英倫三島）多國',
      countries: '歐洲、韓國、中國、印度、巴西、泰國',
      voltage: '220–240 V',
      current: '2.5A',
      pins: DEFAULT_PIN_INFO,
      socket: 'Type-C、E、F',
      appearance: '兩根圓柱腳，本體多為扁平菱形',
      safety: '全球最通用的規格。最大安全電流僅 2.5A，僅限手機充電器、雙層絕緣小家電使用，絕對不可用於吹風機或微波爐等高功率設備。',
      photo: './img/plug-3d-C.png'
    },
    D: {
      id: 'D',
      serial: 'BS 546',
      desc: '印度次大陸等多國通用插頭',
      countries: '印度',
      voltage: '220–240 V',
      current: '約 5–6 A',
      pins: DEFAULT_PIN_INFO,
      socket: '無',
      appearance: '三根圓柱腳呈三角形排列，上方接地腳較粗',
      safety: '屬於舊英式標準，與 Type-M 外觀雷同但互不相容，購買轉接頭時極易混淆，需特別核對實體大小。',
      photo: './img/plug-3d-D.png'
    },
    E: {
      id: 'E',
      serial: 'CEE 7/5',
      desc: '法國標準插頭，適用許多前法屬殖民地',
      countries: '法國、波蘭、捷克等前法國殖民地',
      voltage: '220–240 V',
      current: '16A',
      pins: DEFAULT_PIN_INFO,
      socket: 'Type-E（E/F 混合插頭可兩用）',
      appearance: '兩圓柱腳，上有一孔，用來接凸出的接地柱',
      safety: '需依賴插座上的接地柱才能完成接地。現代電器多配備「CEE 7/7」混合插頭，可同時相容 Type E 與 Type F。',
      photo: './img/plug-3d-E.png'
    },
    F: {
      id: 'F',
      serial: 'CEE 7/4',
      desc: '北歐主要插頭規格，無極性設計',
      countries: '德國、西班牙、瑞典、韓國',
      voltage: '220–240 V',
      current: '16A',
      pins: DEFAULT_PIN_INFO,
      socket: 'Type-F（E/F 混合插頭可兩用）',
      appearance: '兩圓柱腳，上下兩側帶有金屬接地片',
      safety: '依靠側邊彈片接地。若將 Type E/F 插頭硬插進無對應接地設計的相容插座（如丹麥 Type K），電器雖能運作但將失去接地保護。',
      photo: './img/plug-3d-F.png'
    },
    G: {
      id: 'G',
      serial: 'BS 1363',
      desc: '世界上最安全的插頭，英國國協區域部分使用',
      countries: '英國、新加坡、馬來西亞等多國',
      voltage: '220–250 V',
      current: '13A',
      pins: DEFAULT_PIN_INFO,
      socket: '無',
      appearance: '三根粗的矩形扁腳呈「品」字排列',
      safety: '全球安全標準最高的設計。插頭內部強制內建保險絲（通常為 3A 或 13A），且插座配有安全防護門，需由較長的接地腳推開機關，火/零線孔才會開啟。',
      photo: './img/plug-3d-G.png'
    },
    H: {
      id: 'H',
      serial: 'SI 32',
      desc: '單一國家插頭規格，極具地域性',
      countries: '以色列、巴勒斯坦地區',
      voltage: '220–240V',
      current: '16A',
      pins: DEFAULT_PIN_INFO,
      socket: 'Type - C',
      appearance: '三根腳呈倒三角排列',
      safety: '特有規格。但其現代插座孔洞經過特殊設計（呈中心圓外擴扁槽狀），可直接完美相容無接地的 Type C 插頭。',
      photo: './img/plug-3d-H.png'
    },
    I: {
      id: 'I',
      serial: 'NZS 3112',
      desc: '被美國放棄的選項',
      countries: '澳洲、紐西蘭、中國',
      voltage: '220–240V',
      current: '10A',
      pins: DEFAULT_PIN_INFO,
      socket: '無',
      appearance: '兩八字型扁腳，多數有一垂直接地腳',
      safety: '中澳插座安裝方向相反（中國接地朝上，紐澳朝下）。在阿根廷使用時需注意，其火線與零線的接線極性與中澳完全相反，舊式精密設備需謹慎。',
      photo: './img/plug-3d-I.png'
    },
    J: {
      id: 'J',
      serial: 'SEV 1011',
      desc: '瑞士限定：緊湊的六角形三圓腳',
      countries: '瑞士',
      voltage: '220–240V',
      current: '10A',
      pins: DEFAULT_PIN_INFO,
      socket: 'Type - C',
      appearance: '三根圓腳，中間的接地腳稍微偏移',
      safety: '外觀與 Type-N 極度相似，但接地腳的偏移距離不同，互不相容。Type-C 插頭可安全插入 Type J 插座，但粗圓腳的歐規 Type-E/F 無法插入。',
      photo: './img/plug-3d-J.png'
    },
    K: {
      id: 'K',
      serial: 'DS 60884-2-D1',
      desc: '北歐主要插頭規格，無極性設計',
      countries: '丹麥、格陵蘭、法羅群島',
      voltage: '220–240V',
      current: '16A',
      pins: DEFAULT_PIN_INFO,
      socket: 'Type - C',
      appearance: '兩根圓腳，加上一半圓形接地腳',
      safety: '若將帶有接地的歐規 Type E/F 插頭插入這個笑臉插座，可以通電，但半圓形接地孔會空接，導致高功率電器失去接地保護。',
      photo: './img/plug-3d-K.png'
    },
    L: {
      id: 'L',
      serial: 'CEI 23-16/VII',
      desc: '義大利主要插頭規格，一字型無極性設計',
      countries: '義大利',
      voltage: '220–240V',
      current: '10 A／16 A',
      pins: DEFAULT_PIN_INFO,
      socket: 'Type - C',
      appearance: '三根圓腳呈「一」字型直線排列',
      safety: '分為 10A 與 16A 兩種版本，兩者的腳互不相容。Type-C 可插入 10A 版本的插座。現代義大利已大量普及能同時相容 Type-L 與 Type-F 的「Bipasso」萬用插座。',
      photo: './img/plug-3d-L.png'
    },
    M: {
      id: 'M',
      serial: 'BS 546',
      desc: '南非主要插頭規格',
      countries: '印度、南非',
      voltage: '220–240V',
      current: '15A',
      pins: DEFAULT_PIN_INFO,
      socket: '無',
      appearance: '與 D 型一樣的佈局，但更粗大也更寬',
      safety: '專為大功率設計（最高 15A）。絕對無法與看起來相似的 Type-D 混用，強行硬塞會損壞牆面插座。',
      photo: './img/plug-3d-M.png'
    },
    N: {
      id: 'N',
      serial: 'IEC 60906-1',
      desc: '巴西南非的新規格',
      countries: '巴西、南非',
      voltage: '127 V 或 220 V；230 V',
      current: '10 A／20 A',
      pins: DEFAULT_PIN_INFO,
      socket: 'Type - C',
      appearance: '三圓腳呈扁平三角形，接地腳近中心',
      safety: '分為 10A 與 20A 兩版（20A 腳位較粗）。Type-C 可相容 10A 插座。巴西是少數全國同時存在 127V 與 220V 電網的國家，插入 Type-N 插座前必須先確認當地牆壁電壓。',
      photo: './img/plug-3d-N.png'
    },
    O: {
      id: 'O',
      serial: 'TIS 166-2549',
      desc: '泰國專屬三圓腳',
      countries: '泰國',
      voltage: '220–240 V',
      current: '16 A',
      pins: DEFAULT_PIN_INFO,
      socket: 'Type - C',
      appearance: '三根同等圓腳，下半部帶有絕緣套',
      safety: '泰國特有規格。其插座設計可以完美且安全地插入 Type-C 插頭。泰國牆面多為能同時插入 Type A、B、C、O 的多孔複合插座。',
      photo: './img/plug-3d-O.png'
    }
  };

  // 1-2 各規格篩選對應的卡片順序 (對應 Figma 1-2-1 ～ 1-2-6)
  const SPEC_GROUPS = {
    all: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O'],
    mainland: ['C', 'E', 'F', 'H', 'I', 'J', 'K'],
    us: ['A', 'B'],
    uk: ['G'],
    'old-uk': ['D', 'M']
  };

  const PAGE_SIZE = 10; // ALL 第一頁 A-J (10張)，第二頁 K-O (5張)

  // =========================================
  // 2. DOM 元素參照
  // =========================================
  const views = {
    map: document.getElementById('view-map'),
    gallery: document.getElementById('view-gallery'),
    detail: document.getElementById('view-detail')
  };

  // 頂部與側邊選單
  const menuBtn = document.getElementById('menu-btn');
  const menuDrawer = document.getElementById('menu-drawer');
  const menuBackdrop = document.getElementById('menu-backdrop');
  const menuCloseBtn = document.getElementById('menu-close-btn');

  // 1-1 地圖控制
  const mapStage = document.getElementById('map-stage');
  const mapZoomCanvas = document.getElementById('map-zoom-canvas');
  const mapBaseSvg = document.getElementById('map-base-svg');
  const mapCountryDotsSvg = document.getElementById('map-country-dots-svg');
  const mapConnectorSvg = document.getElementById('map-connector-svg');
  const mapFocusHud = document.getElementById('map-focus-hud');
  const focusHudName = document.getElementById('focus-hud-name');
  const focusHudCode = document.getElementById('focus-hud-code');
  const focusHudPlugs = document.getElementById('focus-hud-plugs');
  const focusHudTip = document.getElementById('focus-hud-tip');
  const focusHudDetailBtn = document.getElementById('focus-hud-detail-btn');
  const focusHudTravelLink = document.getElementById('focus-hud-travel-link');
  const regionButtons = document.querySelectorAll('.region-btn');
  const regionLayers = document.querySelectorAll('.map-region-layer');
  const mapToGalleryBtn = document.getElementById('map-to-gallery-btn');
  const mapSpecCountries = document.getElementById('map-spec-countries');
  const specCountryMarqueeTrack = document.getElementById('spec-country-marquee-track');

  // 1-2 圖鑑控制
  const specTabs = document.querySelectorAll('.spec-tab');
  const specSlidingPill = document.getElementById('spec-sliding-pill');
  const galleryCardGrid = document.getElementById('gallery-card-grid');
  const galleryPrevBtn = document.getElementById('gallery-prev-btn');
  const galleryPrevLabel = document.getElementById('gallery-prev-label');
  const galleryNextBtn = document.getElementById('gallery-next-btn');

  // 1-3 詳細頁控制
  const detailLetterImg = document.getElementById('detail-letter-img');
  const detailSerial = document.getElementById('detail-serial');
  const detailDesc = document.getElementById('detail-desc');
  const detailDiagramImg = document.getElementById('detail-diagram-img');
  const detailPhotoImg = document.getElementById('detail-photo-img');
  const detailCountries = document.getElementById('detail-countries');
  const detailVoltage = document.getElementById('detail-voltage');
  const detailCurrent = document.getElementById('detail-current');
  const detailPins = document.getElementById('detail-pins');
  const detailSocket = document.getElementById('detail-socket');
  const detailAppearance = document.getElementById('detail-appearance');
  const detailSafety = document.getElementById('detail-safety');
  const detailBackBtn = document.getElementById('detail-back-btn');
  const detailPrevBtn = document.getElementById('detail-prev-btn');
  const detailBackPlugBtn = document.getElementById('detail-back-plug-btn');

  const accordionSpecs = document.getElementById('accordion-specs');
  const accordionSafety = document.getElementById('accordion-safety');
  const toggleSpecsBtn = document.getElementById('toggle-specs-btn');
  const toggleSafetyBtn = document.getElementById('toggle-safety-btn');
  const dropdownSpecs = document.getElementById('dropdown-specs');
  const dropdownSafety = document.getElementById('dropdown-safety');

  // =========================================
  // 3. 應用程式狀態
  // =========================================
  const state = {
    view: 'map',          // 'map' | 'gallery' | 'detail'
    activeRegion: null,   // 單選：null | 'usa' | 'mainland' | 'uk' | 'old-uk'
    focusedCountry: null, // 地圖特寫國家代碼：null | 'TW' | 'JP' | ...
    spec: 'all',          // 'all' | 'mainland' | 'us' | 'uk' | 'old-uk'
    page: 1,              // 1 (A-J) | 2 (K-O)
    plugType: 'F'         // 'A'..'O'
  };

  // =========================================
  // 4. URL 與視圖切換
  // =========================================
  function readStateFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const viewParam = params.get('view');
    const specParam = params.get('spec');
    const pageParam = Number(params.get('page'));
    const typeParam = (params.get('type') || '').toUpperCase();

    state.spec = SPEC_GROUPS[specParam] ? specParam : 'all';
    state.page = pageParam === 2 && state.spec === 'all' ? 2 : 1;
    state.plugType = PLUG_DATA[typeParam] ? typeParam : 'F';

    if (viewParam === 'gallery' || viewParam === 'detail' || viewParam === 'map') {
      state.view = viewParam;
    } else if (PLUG_DATA[typeParam]) {
      state.view = 'detail';
    } else {
      state.view = 'map';
    }
  }

  function pushUrlState(replace = false) {
    const params = new URLSearchParams();
    params.set('view', state.view);
    if (state.view === 'gallery') {
      params.set('spec', state.spec);
      if (state.spec === 'all') {
        params.set('page', String(state.page));
      }
    } else if (state.view === 'detail') {
      params.set('type', state.plugType);
    }

    const nextUrl = `${window.location.pathname}?${params.toString()}`;
    try {
      if (replace) {
        window.history.replaceState({ ...state }, '', nextUrl);
      } else {
        window.history.pushState({ ...state }, '', nextUrl);
      }
    } catch (_) {
      // 避免部分瀏覽器在 file:// 本機協定下拋出 SecurityError 中斷視圖切換
    }
  }

  // 對應 img/map-base.png (68 欄 × 37 橫排) 每橫排實際白點的起訖欄索引 [minCol, maxCol]
  const MAP_GRID_COLS = 68;
  const MAP_GRID_ROWS = 37;
  const MAP_ROW_SPANS = [
    [17, 30], [15, 51], [11, 52], [10, 60], [9, 59], [2, 66], [0, 67], [2, 67],
    [1, 65], [2, 63], [2, 63], [1, 62], [9, 62], [9, 60], [9, 59], [10, 62],
    [11, 61], [11, 60], [13, 57], [13, 58], [16, 56], [16, 60], [17, 61], [17, 60],
    [17, 62], [17, 63], [18, 59], [19, 60], [19, 61], [19, 61], [19, 61], [19, 66],
    [19, 65], [19, 64], [19, 20], [19, 21], [20, 20]
  ];
  let mapScanVeil = null;
  let mapScanEndTimer = null;
  let mapScanTotalMs = 2900;

  function ensureMapScanVeil() {
    if (mapScanVeil || !mapStage) return mapScanVeil;
    const baseLayer = mapBaseSvg || mapStage.querySelector('.map-base-svg');
    if (!baseLayer) return null;

    const veil = document.createElement('div');
    veil.className = 'map-scan-veil';
    veil.setAttribute('aria-hidden', 'true');

    const rowStaggerMs = 62;
    const colStepMs = 11;
    const minRowGapMs = 52;
    const schedules = [];
    let maxEndMs = 0;

    MAP_ROW_SPANS.forEach(([minCol, maxCol], rowIdx) => {
      const span = maxCol - minCol + 1;
      const dur = Math.max(45, Math.round(span * colStepMs));
      let delay = rowIdx * rowStaggerMs;

      // 依 CSS steps(span, end) 實際揭露時點，確保底端短排（如南美尾端 34–36 排）不搶先在上方長排之前出現
      for (let p = 0; p < rowIdx; p++) {
        const prev = schedules[p];
        const oMin = Math.max(minCol, prev.minCol);
        const oMax = Math.min(maxCol, prev.maxCol);
        for (let col = oMin; col <= oMax; col++) {
          const prevReveal = prev.delay + ((prev.maxCol - col + 1) / prev.span) * prev.dur;
          const curOffset = ((maxCol - col + 1) / span) * dur;
          const neededDelay = Math.ceil(prevReveal + minRowGapMs - curOffset);
          if (neededDelay > delay) delay = neededDelay;
        }
      }

      schedules.push({ minCol, maxCol, span, delay, dur });
      if (delay + dur > maxEndMs) maxEndMs = delay + dur;

      const rowEl = document.createElement('span');
      rowEl.className = 'map-scan-row';
      rowEl.style.top = `calc(${(rowIdx / MAP_GRID_ROWS) * 100}% - 0.5px)`;
      rowEl.style.height = `calc(${100 / MAP_GRID_ROWS}% + 1px)`;
      // 左右各擴展 1.5px 覆蓋 SVG 邊界圓弧溢位，避免掃描前左側邊緣閃現細微白點
      rowEl.style.left = `calc(${(minCol / MAP_GRID_COLS) * 100}% - 1.5px)`;
      rowEl.style.width = `calc(${(span / MAP_GRID_COLS) * 100}% + 3px)`;
      rowEl.style.setProperty('--row-steps', String(span));
      rowEl.style.setProperty('--row-dur', `${dur}ms`);
      rowEl.style.setProperty('--row-delay', `${delay}ms`);
      veil.appendChild(rowEl);
    });

    mapScanTotalMs = maxEndMs + 140;
    baseLayer.insertAdjacentElement('afterend', veil);
    mapScanVeil = veil;
    return mapScanVeil;
  }

  function clearMapScanVeil() {
    if (mapScanEndTimer) {
      clearTimeout(mapScanEndTimer);
      mapScanEndTimer = null;
    }
    if (mapStage) {
      mapStage.classList.remove('is-map-scanning');
    }
  }

  // 地圖規格按鈕與國家跑馬燈共用閒置循序閃爍控制器（對齊首頁 B-2，滑鼠移入即停止）
  const IDLE_TRIGGER_EVENTS = ['click', 'pointerdown', 'touchstart', 'keydown'];
  let mapIdleRescheduleTimer = null;

  /** 建立可重用的閒置循序閃爍提示控制器（支援滑鼠移入即停與動態取得可視目標） */
  function createIdleAttractController({
    delayMs = 5000,
    holdMs = 750,
    stepIntervalMs = 1150,
    canRun,
    getTargets,
    getClearScope,
    isTargetStillValid,
    onBeforeStart
  }) {
    let waitTimer = null;
    const stepTimers = [];
    let dismissed = false;

    function clearHighlight() {
      getClearScope().forEach((el) => el.classList.remove('is-idle-clicked'));
    }

    function stop() {
      if (waitTimer) {
        clearTimeout(waitTimer);
        waitTimer = null;
      }
      while (stepTimers.length) {
        clearTimeout(stepTimers.pop());
      }
      clearHighlight();
    }

    function isEligible() {
      return !dismissed && !document.hidden && canRun();
    }

    function schedule() {
      if (waitTimer) {
        clearTimeout(waitTimer);
        waitTimer = null;
      }
      if (!isEligible()) return;
      waitTimer = setTimeout(() => {
        waitTimer = null;
        start();
      }, delayMs);
    }

    function start() {
      stop();
      if (!isEligible()) return;
      if (onBeforeStart) onBeforeStart();
      const targets = getTargets();
      if (!targets.length) return;

      targets.forEach((el, index) => {
        const startTimer = setTimeout(() => {
          if (!isEligible()) {
            stop();
            return;
          }
          clearHighlight();
          if (!isTargetStillValid || isTargetStillValid(el)) {
            el.classList.add('is-idle-clicked');
          }

          const holdTimer = setTimeout(() => {
            el.classList.remove('is-idle-clicked');
            if (index === targets.length - 1) {
              schedule();
            }
          }, holdMs);
          stepTimers.push(holdTimer);
        }, index * stepIntervalMs);

        stepTimers.push(startTimer);
      });
    }

    return {
      stop,
      schedule,
      dismiss() {
        dismissed = true;
        stop();
      },
      resetDismissed() {
        dismissed = false;
      }
    };
  }

  function canRunMapBaseIdle() {
    return (
      state.view === 'map' &&
      !state.focusedCountry &&
      !(menuDrawer && menuDrawer.classList.contains('open'))
    );
  }

  function getVisibleCountryChips() {
    if (!mapSpecCountries || !specCountryMarqueeTrack) return [];
    const box = mapSpecCountries.getBoundingClientRect();
    if (box.width <= 0 || box.height <= 0) return [];
    const chips = Array.from(specCountryMarqueeTrack.querySelectorAll('.spec-country-chip'));
    const edgeMargin = box.width * 0.05;
    const measured = chips
      .map((chip) => ({ chip, rect: chip.getBoundingClientRect() }))
      .filter(({ rect }) => rect.width > 0 && rect.height > 0);
    const inSafeBand = measured.filter(({ rect }) => {
      const cx = rect.left + rect.width * 0.5;
      return cx >= box.left + edgeMargin && cx <= box.right - edgeMargin;
    });
    const candidates = inSafeBand.length
      ? inSafeBand
      : measured.filter(({ rect }) => {
          const cx = rect.left + rect.width * 0.5;
          return cx >= box.left && cx <= box.right;
        });
    candidates.sort((a, b) => a.rect.left - b.rect.left);
    return candidates.map((item) => item.chip);
  }

  const regionIdleAttract = createIdleAttractController({
    delayMs: 5000,
    holdMs: 750,
    stepIntervalMs: 1150,
    canRun: () =>
      regionButtons.length > 0 &&
      canRunMapBaseIdle() &&
      Array.from(regionButtons).some((btn) => !btn.classList.contains('is-active')),
    getTargets: () => Array.from(regionButtons).filter((btn) => !btn.classList.contains('is-active')),
    getClearScope: () => regionButtons,
    // 確保進場動畫已鎖定為完成態，避免後續切換閃爍樣式時觸發動畫重播
    onBeforeStart: () => regionButtons.forEach((btn) => btn.classList.add('has-entered'))
  });

  const countryIdleAttract = createIdleAttractController({
    delayMs: 800,
    holdMs: 650,
    stepIntervalMs: 750,
    canRun: () =>
      Boolean(
        state.activeRegion &&
          mapSpecCountries &&
          specCountryMarqueeTrack &&
          !mapMarqueeState.hovered &&
          canRunMapBaseIdle() &&
          specCountryMarqueeTrack.querySelector('.spec-country-chip') !== null
      ),
    getTargets: getVisibleCountryChips,
    getClearScope: () =>
      specCountryMarqueeTrack ? specCountryMarqueeTrack.querySelectorAll('.spec-country-chip') : [],
    isTargetStillValid: (chip) => {
      if (!chip.isConnected || !mapSpecCountries) return false;
      const box = mapSpecCountries.getBoundingClientRect();
      const rect = chip.getBoundingClientRect();
      return rect.width > 0 && rect.right > box.left + 8 && rect.left < box.right - 8;
    }
  });

  function stopAllMapIdleAttract() {
    if (mapIdleRescheduleTimer) {
      clearTimeout(mapIdleRescheduleTimer);
      mapIdleRescheduleTimer = null;
    }
    regionIdleAttract.stop();
    countryIdleAttract.stop();
  }

  function scheduleActiveMapIdleAttract() {
    regionIdleAttract.schedule();
    if (state.activeRegion) {
      countryIdleAttract.schedule();
    } else {
      countryIdleAttract.stop();
    }
  }

  function triggerMapRowScan() {
    if (!mapStage) return;
    ensureMapScanVeil();
    clearMapScanVeil();
    stopAllMapIdleAttract();
    regionButtons.forEach((btn) => btn.classList.remove('has-entered'));
    const mapControls = views.map ? views.map.querySelector('.map-controls') : null;
    if (mapControls) {
      mapControls.classList.remove('is-map-entering');
    }
    void mapStage.offsetWidth;
    mapStage.classList.add('is-map-scanning');
    if (mapControls) {
      mapControls.classList.add('is-map-entering');
    }
    regionIdleAttract.schedule();
    // 全部 37 排掃描結束後自動移除掃描狀態，避免殘留遮擋 z-index 1 白底
    mapScanEndTimer = setTimeout(() => {
      mapScanEndTimer = null;
      if (mapStage) mapStage.classList.remove('is-map-scanning');
    }, mapScanTotalMs);
  }

  function switchView(nextView, options = {}) {
    const viewChanged = state.view !== nextView;
    state.view = nextView;
    if (options.spec && SPEC_GROUPS[options.spec]) {
      state.spec = options.spec;
    }
    if (typeof options.page === 'number') {
      state.page = options.page;
    }
    if (options.type && PLUG_DATA[options.type]) {
      state.plugType = options.type;
    }

    document.body.dataset.view = state.view;
    Object.entries(views).forEach(([key, el]) => {
      el.classList.toggle('is-active', key === state.view);
    });

    if (state.view === 'map') {
      triggerMapRowScan();
      if (state.activeRegion) {
        requestAnimationFrame(() => {
          measureMapMarquee(false);
          startMapMarquee();
          countryIdleAttract.schedule();
        });
      }
    } else {
      clearMapScanVeil();
      regionIdleAttract.resetDismissed();
      countryIdleAttract.resetDismissed();
      stopAllMapIdleAttract();
      stopMapMarquee();
      clearCountryFocus();
      if (state.view === 'gallery') {
        renderGallery(viewChanged);
      } else if (state.view === 'detail') {
        renderDetail(state.plugType);
      }
    }
    syncDetailPhoto3D();

    if (!options.skipHistory) {
      pushUrlState(Boolean(options.replaceHistory));
    }

    if (viewChanged) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }

  // =========================================
  // 5. 1-1-1 / 1-1-2 國家規格單選切換（與純向量白底網格圓心鎖齊）
  // =========================================

  // 僅保留旅行查詢器選單 (COUNTRY_GROUPS) 內收錄的國家，依選單群組順序建立不重複名單
  function getTravelMenuCountries() {
    const data = window.PLUG_COUNTRIES_DATA;
    if (!data || !data.COUNTRIES || !Array.isArray(data.COUNTRY_GROUPS)) return [];
    const seen = new Set();
    const list = [];
    data.COUNTRY_GROUPS.forEach((group) => {
      (group.codes || []).forEach((code) => {
        if (seen.has(code) || !data.COUNTRIES[code]) return;
        seen.add(code);
        list.push(data.COUNTRIES[code]);
      });
    });
    return list;
  }

  const TRAVEL_MENU_COUNTRIES = getTravelMenuCountries();
  const PLUG_ICON_ASSETS = (window.PLUG_COUNTRIES_DATA && window.PLUG_COUNTRIES_DATA.PLUG_ASSETS) || {};

  function filterCountriesByPlugs(plugKeys) {
    const keySet = new Set(plugKeys);
    const primary = [];
    const hybrid = [];
    TRAVEL_MENU_COUNTRIES.forEach((c) => {
      if (keySet.has(c.plugs.threePin)) {
        primary.push(c);
      } else if (c.socketTypes.some((s) => keySet.has(s))) {
        hybrid.push(c);
      }
    });
    return primary.concat(hybrid);
  }

  const REGION_META = {
    usa: {
      title: '美式規格',
      types: 'TYPE-A / B',
      plugIcons: ['A', 'B'],
      desc: '雙平行扁腳（含美加臺日與部分亞太複合孔）',
      getCountries: () => filterCountriesByPlugs(['A', 'B'])
    },
    mainland: {
      title: '大陸規格',
      types: 'TYPE-C / E / F / I',
      plugIcons: ['C', 'E', 'F', 'I'],
      desc: '歐規圓腳與八字斜角扁腳（歐陸、中韓、非洲與南美）',
      getCountries: () =>
        TRAVEL_MENU_COUNTRIES.filter((c) =>
          ['C', 'E', 'F', 'H', 'I', 'J', 'K', 'L', 'N', 'O'].includes(c.plugs.threePin)
        )
    },
    uk: {
      title: '英式規格',
      types: 'TYPE-G',
      plugIcons: ['G'],
      desc: '英式三方腳附獨立防護門與保險絲',
      getCountries: () => filterCountriesByPlugs(['G']).filter((c) => c.code !== 'TZ')
    },
    'old-uk': {
      title: '舊英規格',
      types: 'TYPE-D / M',
      plugIcons: ['D', 'M'],
      desc: '早期英式三粗圓腳系統（D／M 型）',
      getCountries: () => filterCountriesByPlugs(['D', 'M'])
    }
  };

  const TRAVEL_COUNTRIES_BY_CODE = (window.PLUG_COUNTRIES_DATA && window.PLUG_COUNTRIES_DATA.COUNTRIES) || {};
  const mapMarqueeState = {
    rafId: null,
    pos: 0,
    width: 0,
    lastTime: 0,
    hovered: false,
    reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches
  };

  function createCountryPinSvg() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'spec-country-pin');
    svg.setAttribute('viewBox', '0 0 24 30');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute(
      'd',
      'M13.8278 13.7454C14.3311 13.2457 14.5828 12.6407 14.5828 11.9306C14.5828 11.2204 14.3311 10.6155 13.8278 10.1157C13.3245 9.61599 12.7152 9.36612 12 9.36612C11.2848 9.36612 10.6755 9.61599 10.1722 10.1157C9.66887 10.6155 9.41722 11.2204 9.41722 11.9306C9.41722 12.6407 9.66887 13.2457 10.1722 13.7454C10.6755 14.2451 11.2848 14.495 12 14.495C12.7152 14.495 13.3245 14.2451 13.8278 13.7454ZM12 30C8 26.5597 5.00133 23.3561 3.00397 20.3893C1.00662 17.4224 0.00529801 14.7028 0 12.2304C0 8.59022 1.18676 5.64177 3.56027 3.38506C5.93378 1.12835 8.74702 0 12 0C15.253 0 18.0662 1.12835 20.4397 3.38506C22.8132 5.64177 24 8.59022 24 12.2304C24 14.708 23.0013 17.4303 21.004 20.3972C19.0066 23.364 16.0053 26.565 12 30Z'
    );
    path.setAttribute('fill', 'currentColor');
    svg.appendChild(path);
    return svg;
  }

  function createMarqueeChip(c) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'spec-country-chip';
    btn.dataset.countryCode = c.code;
    btn.title = `${c.name} · ${c.voltage} · Type-${c.socketTypes.join('/')}`;

    btn.appendChild(createCountryPinSvg());

    const nameSpan = document.createElement('span');
    nameSpan.className = 'spec-country-name';
    nameSpan.textContent = c.name;
    btn.appendChild(nameSpan);

    const codeSpan = document.createElement('span');
    codeSpan.className = 'spec-country-code';
    codeSpan.textContent = c.code;
    btn.appendChild(codeSpan);
    return btn;
  }

  function measureMapMarquee(reset = false) {
    if (!specCountryMarqueeTrack) return;
    const firstGroup = specCountryMarqueeTrack.firstElementChild;
    if (!firstGroup) {
      mapMarqueeState.width = 0;
      return;
    }
    const w = firstGroup.getBoundingClientRect().width;
    if (w > 0) {
      mapMarqueeState.width = w;
      if (reset) {
        mapMarqueeState.pos = 0;
      } else {
        mapMarqueeState.pos = ((mapMarqueeState.pos % w) - w) % w;
        if (mapMarqueeState.pos === -w) mapMarqueeState.pos = 0;
      }
      specCountryMarqueeTrack.style.transform = `translate3d(${mapMarqueeState.pos.toFixed(2)}px, 0, 0)`;
    }
  }

  function stopMapMarquee() {
    if (mapMarqueeState.rafId) {
      cancelAnimationFrame(mapMarqueeState.rafId);
      mapMarqueeState.rafId = null;
    }
  }

  function tickMapMarquee(now) {
    if (!state.activeRegion || state.view !== 'map' || mapMarqueeState.reduced) {
      mapMarqueeState.rafId = null;
      return;
    }
    const dt = Math.min(0.05, Math.max(0, (now - mapMarqueeState.lastTime) / 1000));
    mapMarqueeState.lastTime = now;

    if (!mapMarqueeState.hovered && mapMarqueeState.width > 0 && specCountryMarqueeTrack) {
      // 窄螢幕維持可讀下限速度，避免跑馬燈過慢
      const speed = Math.max(34, 58 * ((window.innerWidth || 1728) / 1728));
      mapMarqueeState.pos -= speed * dt;
      if (mapMarqueeState.pos <= -mapMarqueeState.width) {
        mapMarqueeState.pos += mapMarqueeState.width;
      }
      specCountryMarqueeTrack.style.transform = `translate3d(${mapMarqueeState.pos.toFixed(2)}px, 0, 0)`;
    }
    mapMarqueeState.rafId = requestAnimationFrame(tickMapMarquee);
  }

  function startMapMarquee() {
    if (mapMarqueeState.reduced) return;
    stopMapMarquee();
    mapMarqueeState.lastTime = performance.now();
    mapMarqueeState.rafId = requestAnimationFrame(tickMapMarquee);
  }

  function renderSpecCountryPanel() {
    if (!views.map || !mapSpecCountries || !specCountryMarqueeTrack) return;
    const meta = state.activeRegion ? REGION_META[state.activeRegion] : null;
    views.map.classList.toggle('has-active-region', Boolean(meta));

    if (!meta) {
      stopMapMarquee();
      countryIdleAttract.stop();
      clearCountryFocus();
      mapSpecCountries.classList.remove('is-visible');
      mapSpecCountries.setAttribute('aria-hidden', 'true');
      specCountryMarqueeTrack.replaceChildren();
      return;
    }

    const countries = meta.getCountries();
    const repeatCount = Math.max(1, Math.ceil(16 / Math.max(1, countries.length)));
    const groupA = document.createElement('div');
    groupA.className = 'map-marquee-group';
    for (let i = 0; i < repeatCount; i++) {
      countries.forEach((c) => {
        groupA.appendChild(createMarqueeChip(c));
      });
    }

    const groupB = groupA.cloneNode(true);
    groupB.setAttribute('aria-hidden', 'true');
    specCountryMarqueeTrack.replaceChildren(groupA, groupB);

    mapSpecCountries.classList.add('is-visible');
    mapSpecCountries.setAttribute('aria-hidden', 'false');
    countryIdleAttract.stop();
    countryIdleAttract.schedule();

    requestAnimationFrame(() => {
      measureMapMarquee(true);
      startMapMarquee();
    });
  }

  // 3200×1745 世界地圖底圖精準點陣座標轉換（保證每個國家至少有一個明確點位）
  // 3200×1745 世界地圖純向量點陣座標（底圖、四區覆蓋層與國家特寫皆共用同一圓心與半徑 21）
  const MAP_SVG_NS = 'http://www.w3.org/2000/svg';
  const MAP_SVG_W = 3200;
  const MAP_SVG_H = 1745;
  const MAP_DOT_X0 = 20.5;
  const MAP_DOT_Y0 = 20.5;
  const MAP_DOT_STEP_X = 47.127;
  const MAP_DOT_STEP_Y = 47.306;
  const MAP_DOT_RADIUS = 21;
  // 與五張原始設計稿一致之基底橘色，半徑與白底完全相同以消除雙層重影與邊緣膨脹
  const REGION_OVERLAY_COLOR = '#D95314';
  const REGION_OVERLAY_DOT_R = MAP_DOT_RADIUS;
  let activeZoomMeta = null;

  // 全世界 1,012 顆圓點網格幾何（# 為圓點、. 為留白），供 SVG 向量渲染無失真呈現
  const MAP_BASE_ROWS = [
    '.................####.#########',
    '...............#####.#########......###...###.....##',
    '...........###..##..##########......###............##',
    '..........########..##########.............###...######...###',
    '.........##########...########.............#..###########..#',
    '..##################..#######.......###.....###################.###',
    '##################.##..#####.......######.##########################',
    '..###################..###..##.....#################################',
    '.####################..##.........##.#############################',
    '..###..##############...#.......#.##.########################.##',
    '..#....###############.........##..########################...##',
    '.#......###############........#############################..#',
    '.........##############..........###########################..#',
    '.........#############..........#######..##.#################',
    '.........###########...........###.########.################',
    '..........##########...........####....###################.#.##',
    '...........#######.#.............##########################.##',
    '...........######..#..........#############.##############..#',
    '.............####............###############..####.#######',
    '.............####.###........###############..####..#####.#',
    '................##...........###############...##....####',
    '................#######.......#############....#......###...#',
    '.................#######.......###########......#..#.###..#.##',
    '.................########.........#######..........##########',
    '.................##########........######...........####..#####',
    '.................##########........######.............#..#.##..#',
    '..................########.........#######..............####',
    '...................#######.........#####.#.............######',
    '...................######..........#####.#............########',
    '...................#####............###...............########',
    '...................####.............##................########',
    '...................###.....................................###...##',
    '...................##............................................#',
    '...................##.......................................#...#',
    '...................##',
    '...................###',
    '....................#'
  ];

  // 保留原四區設計稿覆蓋範圍（後續會再與各區跑馬燈國家之 mapDots 聯集）
  const REGION_PNG_BASE_ROWS = {
    usa: [
      '.................####',
      '...............#####',
      '...........###..##',
      '..........########',
      '.........##########',
      '..##################',
      '##################.##',
      '..###################',
      '.####################',
      '..###..##############',
      '..#....###############',
      '.#......###############',
      '.........##############',
      '.........#############',
      '.........###########',
      '..........##########.........................................##',
      '...........#######.#........................................##',
      '...........######..#........................................#',
      '.............####',
      '.............####.###.................................###.#',
      '................##....................................###',
      '................####...................................##...#',
      '.................###........................................##',
      '.................###',
      '.................###',
      '.................###',
      '..................##'
    ],
    mainland: [
      '......................#########',
      '.....................#########......###...###.....##',
      '....................##########......###............##',
      '....................##########.............###...######...###',
      '......................########.............#..###########..#',
      '......................#######.......###.....###################.###',
      '.......................#####.......######.##########################',
      '.......................###..##.....#################################',
      '.......................##.........##.#############################',
      '........................#.......#.##.########################.##',
      '...............................##..########################...##',
      '...............................#############################..#',
      '.................................#######################..##..#',
      '................................#######..##.####...###.....##',
      '...............................###.########.####...........#',
      '...............................####....########............#',
      '.................................#######...###',
      '..............................##########....#',
      '.............................###########',
      '.............................#########..#',
      '.............................#########..###',
      '...................####.......########...##...........#',
      '...................#####.......#######.............#.###..#',
      '...................######.........####.............##########',
      '...................########........###..#...........####..#####',
      '...................########........###..#.............#....##..#',
      '...................#######.........###..##',
      '...................##..###...............#',
      '...................###.##................#',
      '...................#...#',
      '...................#',
      '...................#',
      '...................#',
      '...................#',
      '...................#',
      '...................###',
      '....................#'
    ],
    uk: [
      '', '', '', '', '', '', '', '', '',
      '................................#',
      '...............................##',
      '...............................##',
      '', '', '', '', '', '',
      '....................................................#',
      '......................................##...#........##',
      '......................................##...#.........#',
      '......................................###',
      '......................................####',
      '......................................###',
      '',
      '',
      '......................................##',
      '......................................##'
    ],
    'old-uk': [
      '', '', '', '', '', '', '', '', '', '', '', '',
      '',
      '',
      '',
      '...............................................##',
      '........................................###...#####',
      '........................................###..#######',
      '........................................####..####',
      '.........................................##...####',
      '...............................................##',
      '...............................................#',
      '................................................#',
      '', '',
      '.........................................................#',
      '........................................................####',
      '...................................###.................######',
      '...................................#####..............########',
      '....................................###...............########',
      '....................................##................########',
      '...........................................................###...##',
      '.................................................................#',
      '............................................................#...#'
    ]
  };

  const baseDotByKey = new Map();
  const regionDotKeyMap = {};

  /** 將點陣 [col, row] 轉換為 3200×1745 SVG 座標 */
  function getDotSvgCenter(col, row) {
    return {
      cx: MAP_DOT_X0 + col * MAP_DOT_STEP_X,
      cy: MAP_DOT_Y0 + row * MAP_DOT_STEP_Y
    };
  }

  /** 逐格走訪字元點陣並回傳每個 '#' 對應的 [col, row] */
  function forEachGridRowDot(rowStrings, callback) {
    rowStrings.forEach((line, row) => {
      for (let col = 0; col < line.length; col++) {
        if (line[col] === '#') callback(col, row);
      }
    });
  }

  /** 建立純向量底圖 1,012 顆白色圓點，並索引供規格切換與聚焦消隱共用 */
  function renderBaseMapDots() {
    if (!mapBaseSvg) return;
    baseDotByKey.clear();
    const frag = document.createDocumentFragment();
    forEachGridRowDot(MAP_BASE_ROWS, (col, row) => {
      const key = `${col},${row}`;
      const { cx, cy } = getDotSvgCenter(col, row);
      const circle = document.createElementNS(MAP_SVG_NS, 'circle');
      circle.setAttribute('class', 'map-base-dot');
      circle.setAttribute('cx', cx.toFixed(1));
      circle.setAttribute('cy', cy.toFixed(1));
      circle.setAttribute('r', String(MAP_DOT_RADIUS));
      circle.setAttribute('fill', '#FFFFFF');
      frag.appendChild(circle);
      baseDotByKey.set(key, circle);
    });
    mapBaseSvg.replaceChildren(frag);
  }

  /** 依目前啟用的規格標記被橘點覆蓋之底圖白點，聚焦放大時自動消隱避免白邊 */
  function syncBaseCoveredState() {
    const activeSet = state.activeRegion ? regionDotKeyMap[state.activeRegion] : null;
    baseDotByKey.forEach((circleEl, key) => {
      circleEl.classList.toggle('is-region-covered', Boolean(activeSet && activeSet.has(key)));
    });
  }

  /**
   * 結合四區原設計點陣與 REGION_META 各國 mapDots 繪製純向量橘點，
   * 確保切到任一規格時所有國家皆有精準圓點且與底圖零誤差疊合。
   */
  function syncRegionOverlayDots() {
    document.querySelectorAll('.region-sync-dots-svg[data-region-dots]').forEach((svgEl) => {
      const regionKey = svgEl.dataset.regionDots;
      const meta = REGION_META[regionKey];
      const baseRows = REGION_PNG_BASE_ROWS[regionKey] || [];
      if (!meta || typeof meta.getCountries !== 'function') {
        svgEl.replaceChildren();
        return;
      }

      const seen = new Set();
      const frag = document.createDocumentFragment();
      const appendDot = (col, row) => {
        const key = `${col},${row}`;
        if (seen.has(key)) return;
        seen.add(key);

        const { cx, cy } = getDotSvgCenter(col, row);
        const circle = document.createElementNS(MAP_SVG_NS, 'circle');
        circle.setAttribute('cx', cx.toFixed(1));
        circle.setAttribute('cy', cy.toFixed(1));
        circle.setAttribute('r', String(REGION_OVERLAY_DOT_R));
        circle.setAttribute('fill', REGION_OVERLAY_COLOR);
        frag.appendChild(circle);
      };

      forEachGridRowDot(baseRows, appendDot);
      meta.getCountries().forEach((country) => {
        const dots = Array.isArray(country.mapDots) ? country.mapDots : [];
        dots.forEach(([col, row]) => appendDot(col, row));
      });

      regionDotKeyMap[regionKey] = seen;
      svgEl.replaceChildren(frag);
    });
    syncBaseCoveredState();
  }

  function syncMarqueeFocusState() {
    if (!specCountryMarqueeTrack) return;
    specCountryMarqueeTrack.querySelectorAll('.spec-country-chip').forEach((chip) => {
      chip.classList.toggle('is-focused', Boolean(state.focusedCountry && chip.dataset.countryCode === state.focusedCountry));
    });
  }

  function updateMapConnector() {
    if (!mapConnectorSvg) return;
    // 平板與手機尺寸採底部浮動資訊卡，不繪製地圖跨側連線
    if (window.innerWidth <= 1024 || !state.focusedCountry || !activeZoomMeta || !mapStage || !mapFocusHud) {
      mapConnectorSvg.classList.remove('is-visible');
      mapConnectorSvg.replaceChildren();
      return;
    }

    const stageW = mapStage.clientWidth;
    const stageH = mapStage.clientHeight;
    if (!stageW || !stageH) return;

    const { dots, tx, ty, zoomScale, isWest } = activeZoomMeta;
    const hudEdgeX = isWest
      ? mapFocusHud.offsetLeft
      : mapFocusHud.offsetLeft + mapFocusHud.offsetWidth;
    const hudCenterY = mapFocusHud.offsetTop;
    const hudH = mapFocusHud.offsetHeight;
    const hudTop = hudCenterY - hudH / 2;
    const hudBottom = hudCenterY + hudH / 2;

    const dotOuterR = ((MAP_DOT_RADIUS + 2) / MAP_SVG_W) * zoomScale * stageW;
    const screenDots = dots.map(({ cx, cy }) => ({
      sx: (tx + (cx / MAP_SVG_W) * zoomScale) * stageW,
      sy: (ty + (cy / MAP_SVG_H) * zoomScale) * stageH
    }));

    const clearDots = isWest
      ? screenDots.filter((d) => d.sx + dotOuterR + 12 < hudEdgeX)
      : screenDots.filter((d) => d.sx - dotOuterR - 12 > hudEdgeX);
    const pool = clearDots.length > 0 ? clearDots : screenDots;

    let anchor = pool[0];
    if (pool.length > 1) {
      const edgeLimit = isWest
        ? Math.max(...pool.map((d) => d.sx))
        : Math.min(...pool.map((d) => d.sx));
      const frontierDots = pool.filter((d) =>
        isWest ? d.sx >= edgeLimit - 16 : d.sx <= edgeLimit + 16
      );
      frontierDots.forEach((d, i) => {
        if (i === 0 || Math.abs(d.sy - hudCenterY) < Math.abs(anchor.sy - hudCenterY)) {
          anchor = d;
        }
      });
    }

    const x1 = isWest ? anchor.sx + dotOuterR + 5 : anchor.sx - dotOuterR - 5;
    const y1 = anchor.sy;
    const x2 = hudEdgeX;
    if ((isWest && x2 - x1 < 8) || (!isWest && x1 - x2 < 8)) {
      mapConnectorSvg.classList.remove('is-visible');
      mapConnectorSvg.replaceChildren();
      return;
    }

    const safePad = Math.min(28, hudH * 0.25);
    const y2 = Math.max(hudTop + safePad, Math.min(hudBottom - safePad, y1));

    const svgNs = 'http://www.w3.org/2000/svg';
    mapConnectorSvg.setAttribute('viewBox', `0 0 ${stageW} ${stageH}`);
    mapConnectorSvg.setAttribute('preserveAspectRatio', 'none');

    const frag = document.createDocumentFragment();
    const path = document.createElementNS(svgNs, 'path');
    path.setAttribute('class', 'map-connector-line');
    if (Math.abs(y2 - y1) < 2) {
      path.setAttribute('d', `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`);
    } else {
      const midX = (x1 + x2) / 2;
      path.setAttribute(
        'd',
        `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${midX.toFixed(1)} ${y1.toFixed(1)}, ${midX.toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`
      );
    }
    frag.appendChild(path);

    const startNode = document.createElementNS(svgNs, 'circle');
    startNode.setAttribute('class', 'map-connector-node');
    startNode.setAttribute('cx', x1.toFixed(1));
    startNode.setAttribute('cy', y1.toFixed(1));
    startNode.setAttribute('r', '4.5');
    frag.appendChild(startNode);

    const endNode = document.createElementNS(svgNs, 'circle');
    endNode.setAttribute('class', 'map-connector-target');
    endNode.setAttribute('cx', x2.toFixed(1));
    endNode.setAttribute('cy', y2.toFixed(1));
    endNode.setAttribute('r', '4');
    frag.appendChild(endNode);

    mapConnectorSvg.replaceChildren(frag);
    mapConnectorSvg.classList.add('is-visible');
  }

  function clearCountryFocus() {
    state.focusedCountry = null;
    activeZoomMeta = null;
    if (mapStage) mapStage.classList.remove('is-country-focused');
    if (mapZoomCanvas) mapZoomCanvas.style.transform = 'translate3d(0, 0, 0) scale(1)';
    if (mapCountryDotsSvg) mapCountryDotsSvg.replaceChildren();
    if (mapConnectorSvg) {
      mapConnectorSvg.classList.remove('is-visible');
      mapConnectorSvg.replaceChildren();
    }
    if (mapFocusHud) {
      mapFocusHud.classList.remove('is-visible', 'is-right');
      mapFocusHud.setAttribute('aria-hidden', 'true');
    }
    syncMarqueeFocusState();
    if (state.view === 'map' && state.activeRegion) {
      countryIdleAttract.schedule();
    }
  }

  function focusCountryOnMap(code) {
    const c = TRAVEL_COUNTRIES_BY_CODE[code];
    if (!c || !mapStage || !mapZoomCanvas) return;
    if (state.focusedCountry === code) {
      clearCountryFocus();
      return;
    }

    countryIdleAttract.stop();
    state.focusedCountry = code;

    const rawDots = Array.isArray(c.mapDots) && c.mapDots.length > 0 ? c.mapDots : [[34, 15]];
    const dotPoints = [];
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    const dotFrag = mapCountryDotsSvg ? document.createDocumentFragment() : null;
    rawDots.forEach(([col, row]) => {
      const { cx, cy } = getDotSvgCenter(col, row);
      dotPoints.push({ cx, cy });
      if (cx < minX) minX = cx;
      if (cx > maxX) maxX = cx;
      if (cy < minY) minY = cy;
      if (cy > maxY) maxY = cy;

      if (dotFrag) {
        const pulse = document.createElementNS(MAP_SVG_NS, 'circle');
        pulse.setAttribute('class', 'country-dot-pulse');
        pulse.setAttribute('cx', cx.toFixed(1));
        pulse.setAttribute('cy', cy.toFixed(1));
        pulse.setAttribute('r', '26');
        dotFrag.appendChild(pulse);

        const core = document.createElementNS(MAP_SVG_NS, 'circle');
        core.setAttribute('class', 'country-dot-core');
        core.setAttribute('cx', cx.toFixed(1));
        core.setAttribute('cy', cy.toFixed(1));
        core.setAttribute('r', String(MAP_DOT_RADIUS));
        dotFrag.appendChild(core);
      }
    });
    if (mapCountryDotsSvg && dotFrag) {
      mapCountryDotsSvg.replaceChildren(dotFrag);
    }

    const centerPx = ((minX + maxX) / 2) / MAP_SVG_W;
    const centerPy = ((minY + maxY) / 2) / MAP_SVG_H;
    const spanX = Math.max(0.035, (maxX - minX + 120) / MAP_SVG_W);
    const spanY = Math.max(0.06, (maxY - minY + 120) / MAP_SVG_H);
    const zoomScale = Math.max(1.85, Math.min(3.2, Math.min(0.36 / spanX, 0.56 / spanY)));

    const isWest = centerPx < 0.50;
    const targetX = isWest ? 0.32 : 0.68;
    const targetY = 0.48;
    const tx = Math.max(1 - zoomScale, Math.min(0, targetX - centerPx * zoomScale));
    const ty = Math.max(1 - zoomScale, Math.min(0, targetY - centerPy * zoomScale));

    activeZoomMeta = { dots: dotPoints, tx, ty, zoomScale, isWest };

    mapStage.classList.add('is-country-focused');
    mapZoomCanvas.style.transform = `translate3d(${(tx * 100).toFixed(2)}%, ${(ty * 100).toFixed(2)}%, 0) scale(${zoomScale.toFixed(3)})`;

    if (mapConnectorSvg) {
      mapConnectorSvg.classList.remove('is-visible');
    }

    if (mapFocusHud) {
      mapFocusHud.classList.toggle('is-right', isWest);
      if (focusHudName) focusHudName.textContent = c.name;
      if (focusHudCode) focusHudCode.textContent = c.code;
      if (focusHudTip) focusHudTip.textContent = c.tip;
      if (focusHudDetailBtn) {
        focusHudDetailBtn.onclick = () => {
          clearCountryFocus();
          switchView('detail', { type: c.plugs.threePin });
        };
      }
      if (focusHudTravelLink) {
        focusHudTravelLink.href = c.code === 'TW'
          ? './travel.html'
          : `./search.html?from=TW&to=${c.code}`;
      }

      if (focusHudPlugs) {
        const plugEntries = c.plugs.threePin === c.plugs.twoPin
          ? [{ type: c.plugs.threePin, role: '當地主要規格' }]
          : [
              { type: c.plugs.threePin, role: '三孔規格' },
              { type: c.plugs.twoPin, role: '二孔規格' }
            ];
        const frag = document.createDocumentFragment();
        plugEntries.forEach(({ type, role }) => {
          const plug = PLUG_DATA[type];
          const row = document.createElement('div');
          row.className = 'focus-hud-plug-row';

          const orb = document.createElement('button');
          orb.type = 'button';
          orb.className = 'focus-hud-orb';
          orb.setAttribute('aria-label', `開啟 TYPE-${type} 3D 檢視`);
          const img3d = document.createElement('img');
          img3d.src = (plug && plug.photo) || `./img/plug-3d-${type}.png`;
          img3d.alt = `TYPE-${type}`;
          orb.appendChild(img3d);
          orb.addEventListener('click', (ev) => {
            ev.stopPropagation();
            if (plug3DViewer) plug3DViewer.open(type);
          });
          row.appendChild(orb);

          const meta = document.createElement('div');
          meta.className = 'focus-hud-plug-meta';
          const typeLine = document.createElement('div');
          typeLine.className = 'focus-hud-type-line';
          const sock = document.createElement('img');
          sock.className = 'focus-hud-socket-icon';
          sock.src = PLUG_ICON_ASSETS[type] || `./img/plug-type-${type}.png`;
          sock.alt = '';
          typeLine.appendChild(sock);
          const typeTxt = document.createElement('span');
          typeTxt.className = 'focus-hud-type';
          typeTxt.textContent = `TYPE-${type}`;
          typeLine.appendChild(typeTxt);
          const roleTxt = document.createElement('span');
          roleTxt.className = 'focus-hud-role';
          roleTxt.textContent = role;
          typeLine.appendChild(roleTxt);
          meta.appendChild(typeLine);

          row.appendChild(meta);
          frag.appendChild(row);
        });
        focusHudPlugs.replaceChildren(frag);
      }

      mapFocusHud.classList.add('is-visible');
      mapFocusHud.setAttribute('aria-hidden', 'false');
    }

    syncMarqueeFocusState();
    requestAnimationFrame(() => {
      updateMapConnector();
    });
  }

  if (mapSpecCountries) {
    mapSpecCountries.addEventListener('pointerenter', (e) => {
      mapMarqueeState.hovered = true;
      // 滑鼠移入國家跑馬燈列即停止提示閃爍效果（當次造訪地圖頁）
      if (e.pointerType !== 'touch') {
        countryIdleAttract.dismiss();
      }
    });
    mapSpecCountries.addEventListener('pointerleave', () => {
      mapMarqueeState.hovered = false;
    });
    mapSpecCountries.addEventListener('focusin', () => {
      mapMarqueeState.hovered = true;
      countryIdleAttract.stop();
    });
    mapSpecCountries.addEventListener('focusout', () => {
      mapMarqueeState.hovered = false;
      countryIdleAttract.schedule();
    });
  }

  if (specCountryMarqueeTrack) {
    specCountryMarqueeTrack.addEventListener('click', (e) => {
      const chip = e.target.closest('.spec-country-chip');
      if (!chip) return;
      focusCountryOnMap(chip.dataset.countryCode);
    });
  }

  if (views.map) {
    views.map.addEventListener('click', (e) => {
      if (!state.focusedCountry) return;
      if (
        e.target.closest('#map-focus-hud') ||
        e.target.closest('.spec-country-chip') ||
        e.target.closest('.region-btn') ||
        e.target.closest('.circle-arrow-btn')
      ) {
        return;
      }
      clearCountryFocus();
    });
  }

  window.addEventListener('resize', () => {
    if (state.view === 'map' && state.activeRegion) {
      measureMapMarquee(false);
    }
    if (state.view === 'map' && state.focusedCountry) {
      updateMapConnector();
    }
  });

  function syncMapRegions() {
    clearCountryFocus();
    regionButtons.forEach((btn) => {
      const isActive = btn.dataset.region === state.activeRegion;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-checked', String(isActive));
    });

    if (state.view === 'map') {
      regionIdleAttract.stop();
      regionIdleAttract.schedule();
    }

    regionLayers.forEach((layer) => {
      const isVisible = layer.dataset.regionLayer === state.activeRegion;
      layer.classList.toggle('is-visible', isVisible);
    });

    syncBaseCoveredState();
    renderSpecCountryPanel();
  }

  regionButtons.forEach((btn) => {
    btn.addEventListener('animationend', (e) => {
      if (e.animationName === 'mapBtnSlideInRight') {
        btn.classList.add('has-entered');
      }
    });

    // 滑鼠指標一移入規格按鈕即永久停止提示閃爍效果（當次造訪地圖頁）
    btn.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'touch') return;
      regionIdleAttract.dismiss();
    });

    btn.addEventListener('click', () => {
      clearMapScanVeil();
      regionIdleAttract.stop();
      const region = btn.dataset.region;
      // 單選邏輯：點擊未選項目直接切換；再次點擊已選項目則取消回到純白地圖
      state.activeRegion = state.activeRegion === region ? null : region;
      syncMapRegions();
    });
  });

  // 有操作時暫停提示並於閒置後重新計時；於 event bubble 結束後評估目前狀態
  function onMapIdleUserActivity() {
    if (state.view !== 'map') return;
    stopAllMapIdleAttract();
    mapIdleRescheduleTimer = setTimeout(() => {
      mapIdleRescheduleTimer = null;
      scheduleActiveMapIdleAttract();
    }, 0);
  }

  IDLE_TRIGGER_EVENTS.forEach((evt) => {
    document.addEventListener(evt, onMapIdleUserActivity, true);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopAllMapIdleAttract();
    } else {
      scheduleActiveMapIdleAttract();
    }
  });

  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      regionIdleAttract.resetDismissed();
      countryIdleAttract.resetDismissed();
      scheduleActiveMapIdleAttract();
    }
  });

  mapToGalleryBtn.addEventListener('click', () => {
    // 若已單選某規格，前往圖鑑時直接對應開啟該規格；未選則開 ALL
    let targetSpec = 'all';
    if (state.activeRegion) {
      targetSpec = state.activeRegion === 'usa' ? 'us' : state.activeRegion;
    }
    switchView('gallery', { spec: targetSpec, page: 1 });
  });

  // =========================================
  // 6. 1-2-1 ～ 1-2-6 插頭圖鑑 (Sliding Pill + Slide-to-Confirm 卡片)
  // =========================================
  let pillInitialized = false;

  function updateSlidingPill(immediate = false) {
    const activeTab = document.querySelector('.spec-tab.is-active');
    if (!activeTab || !specSlidingPill) return;

    const useInstant = immediate || !pillInitialized;
    specSlidingPill.classList.toggle('no-transition', useInstant);
    specSlidingPill.style.width = `${activeTab.offsetWidth}px`;
    specSlidingPill.style.transform = `translateX(${activeTab.offsetLeft}px)`;

    // 窄螢幕可橫向捲動規格列時，自動將選中規格置入可視範圍
    const tabsBar = specSlidingPill.parentElement;
    if (tabsBar && tabsBar.scrollWidth > tabsBar.clientWidth + 2) {
      activeTab.scrollIntoView({ behavior: useInstant ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
    }

    if (useInstant) {
      // 強制 reflow 後再恢復動畫，確保初次進入不閃跳
      void specSlidingPill.offsetWidth;
      specSlidingPill.classList.remove('no-transition');
      pillInitialized = true;
    }
  }

  // 預先建立並快取 15 張卡片 DOM，避免切換規格時重複銷毀重建 innerHTML 與重新解碼大量 PNG
  const cardNodeCache = new Map();

  function getPlugCardElement(typeKey) {
    if (cardNodeCache.has(typeKey)) {
      return cardNodeCache.get(typeKey);
    }

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'plug-card';
    btn.dataset.plugType = typeKey;
    btn.setAttribute('aria-label', `查看 TYPE-${typeKey} 插頭詳細介紹`);
    btn.innerHTML = `
      <span class="plug-card-icon-wrap">
        <img src="./img/plug-type-${typeKey}.png" alt="TYPE-${typeKey} 插頭圖示" class="plug-card-icon" decoding="async">
      </span>
      <span class="plug-card-gray-bar" aria-hidden="true"></span>
      <span class="plug-card-type-prefix" aria-hidden="true">
        <span class="plug-card-type-word">
          <img src="./img/letter-T.png" alt="" decoding="async">
          <img src="./img/letter-Y.png" alt="" decoding="async">
          <img src="./img/letter-P.png" alt="" decoding="async">
          <img src="./img/letter-E.png" alt="" decoding="async">
        </span>
        <span class="plug-card-type-dash"></span>
      </span>
      <img src="./img/letter-${typeKey}.png" alt="${typeKey}" class="plug-card-letter" decoding="async">
    `;
    cardNodeCache.set(typeKey, btn);
    return btn;
  }

  function renderGallery(viewChanged = false) {
    specTabs.forEach((tab) => {
      const isActive = tab.dataset.spec === state.spec;
      tab.classList.toggle('is-active', isActive);
      tab.setAttribute('aria-current', isActive ? 'true' : 'false');
    });

    // 跨頁切入圖鑑時直接定位至目前規格，避免視窗縮放後返回出現滑動閃跳；同頁切換則滑動過渡
    if (viewChanged) {
      requestAnimationFrame(() => updateSlidingPill(true));
    } else {
      updateSlidingPill(false);
    }

    const fullList = SPEC_GROUPS[state.spec] || SPEC_GROUPS.all;
    const totalPages = Math.max(1, Math.ceil(fullList.length / PAGE_SIZE));
    if (state.page > totalPages) state.page = 1;

    const start = (state.page - 1) * PAGE_SIZE;
    const pageItems = fullList.slice(start, start + PAGE_SIZE);

    const fragment = document.createDocumentFragment();
    pageItems.forEach((typeKey) => {
      fragment.appendChild(getPlugCardElement(typeKey));
    });
    galleryCardGrid.replaceChildren(fragment);

    // 左下按鈕：ALL 第 2 頁回第 1 頁顯示 PREV，其餘回地圖頁顯示 BACK（與 quiz.js 一致）
    const isSubPage = state.spec === 'all' && state.page > 1;
    if (galleryPrevLabel) {
      galleryPrevLabel.textContent = isSubPage ? 'PREV' : 'BACK';
    }
    galleryPrevBtn.setAttribute('aria-label', isSubPage ? '上一頁' : '返回插座世界地圖');

    // 控制右下角下一頁按鈕顯示（僅 ALL 第一頁有下一頁 K-O）
    galleryNextBtn.classList.toggle('is-hidden', state.page >= totalPages);
  }

  window.addEventListener('resize', () => {
    if (state.view === 'gallery') {
      updateSlidingPill(true);
    }
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (state.view === 'gallery') {
        updateSlidingPill(true);
      }
    });
  }

  specTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      switchView('gallery', { spec: tab.dataset.spec, page: 1 });
    });
  });

  galleryCardGrid.addEventListener('click', (e) => {
    const card = e.target.closest('.plug-card');
    if (!card) return;
    const plugType = card.dataset.plugType;
    if (!PLUG_DATA[plugType]) return;
    switchView('detail', { type: plugType });
  });

  galleryPrevBtn.addEventListener('click', () => {
    if (state.spec === 'all' && state.page > 1) {
      switchView('gallery', { spec: 'all', page: 1 });
    } else {
      switchView('map');
    }
  });

  galleryNextBtn.addEventListener('click', () => {
    const totalPages = Math.ceil((SPEC_GROUPS[state.spec] || []).length / PAGE_SIZE);
    if (state.page < totalPages) {
      switchView('gallery', { spec: state.spec, page: state.page + 1 });
    }
  });

  // =========================================
  // 7. 1-3 插頭詳細頁渲染與 Drop-down Menu 展開／收回
  // =========================================
  function setAccordionState(accordionEl, btnEl, menuEl, isOpen, label) {
    accordionEl.classList.toggle('is-open', isOpen);
    btnEl.setAttribute('aria-expanded', String(isOpen));
    btnEl.setAttribute('aria-label', `${isOpen ? '收回' : '展開'}${label}`);
    menuEl.setAttribute('aria-hidden', String(!isOpen));
  }

  function renderDetail(typeKey) {
    const data = PLUG_DATA[typeKey] || PLUG_DATA.F;

    detailLetterImg.src = `./img/letter-${data.id}.png`;
    detailLetterImg.alt = data.id;
    detailSerial.textContent = data.serial;
    detailDesc.textContent = data.desc;

    detailDiagramImg.src = `./img/plug-type-${data.id}.png`;
    detailDiagramImg.alt = `TYPE-${data.id} 平面規格圖`;

    // 載入 A–O 各型號專屬 3D 插圖（保留平面規格圖 fallback 以防圖片載入失敗）
    const diagramFallback = `./img/plug-type-${data.id}.png`;
    detailPhotoImg.onerror = () => {
      detailPhotoImg.onerror = null;
      detailPhotoImg.src = diagramFallback;
    };
    detailPhotoImg.dataset.plugType = data.id;
    detailPhotoImg.src = data.photo || `./img/plug-3d-${data.id}.png`;
    detailPhotoImg.alt = `TYPE-${data.id} 實體示意圖`;

    detailCountries.textContent = data.countries;
    detailVoltage.textContent = data.voltage;
    detailCurrent.textContent = data.current;
    detailPins.textContent = data.pins;

    detailSocket.textContent = data.socket;
    detailAppearance.textContent = data.appearance;
    detailSafety.textContent = data.safety;

    // 桌機維持進入 1-3 時預設收回；平板與手機等窄螢幕直接展開方便觸控閱讀
    const defaultOpen = window.innerWidth <= 1024;
    setAccordionState(accordionSpecs, toggleSpecsBtn, dropdownSpecs, defaultOpen, '技術規格');
    setAccordionState(accordionSafety, toggleSafetyBtn, dropdownSafety, defaultOpen, '安全指引與補充');
  }

  // 滑鼠滑入「技術規格」或「安全指引與補充」欄位（含標題與正下方黑區）時各自自動展開；
  // 收合僅透過點擊右上角 ✕ 觸發，且因使用 mouseenter，點擊關閉當下不會立即重複彈開
  accordionSpecs.addEventListener('mouseenter', () => {
    if (!accordionSpecs.classList.contains('is-open')) {
      setAccordionState(accordionSpecs, toggleSpecsBtn, dropdownSpecs, true, '技術規格');
    }
  });

  accordionSafety.addEventListener('mouseenter', () => {
    if (!accordionSafety.classList.contains('is-open')) {
      setAccordionState(accordionSafety, toggleSafetyBtn, dropdownSafety, true, '安全指引與補充');
    }
  });

  // 觸控或點擊標題列空白與文字處亦可直接切換展開／收合
  const specsHeading = accordionSpecs.querySelector('.accordion-heading');
  const safetyHeading = accordionSafety.querySelector('.accordion-heading');
  if (specsHeading) {
    specsHeading.addEventListener('click', (e) => {
      if (e.target.closest('.btn-turn-toggle')) return;
      const nextOpen = !accordionSpecs.classList.contains('is-open');
      setAccordionState(accordionSpecs, toggleSpecsBtn, dropdownSpecs, nextOpen, '技術規格');
    });
  }
  if (safetyHeading) {
    safetyHeading.addEventListener('click', (e) => {
      if (e.target.closest('.btn-turn-toggle')) return;
      const nextOpen = !accordionSafety.classList.contains('is-open');
      setAccordionState(accordionSafety, toggleSafetyBtn, dropdownSafety, nextOpen, '安全指引與補充');
    });
  }

  toggleSpecsBtn.addEventListener('click', () => {
    const nextOpen = !accordionSpecs.classList.contains('is-open');
    setAccordionState(accordionSpecs, toggleSpecsBtn, dropdownSpecs, nextOpen, '技術規格');
  });

  toggleSafetyBtn.addEventListener('click', () => {
    const nextOpen = !accordionSafety.classList.contains('is-open');
    setAccordionState(accordionSafety, toggleSafetyBtn, dropdownSafety, nextOpen, '安全指引與補充');
  });

  detailBackBtn.addEventListener('click', () => {
    switchView('gallery', { spec: state.spec, page: state.page });
  });

  // 1-3 右側 PREV / BACK 循環切換（A–O 頭尾相連：O 按 PREV 跳回 A，A 按 BACK 跳回 O）
  function flashPagerButton(btnEl) {
    if (!btnEl) return;
    if (btnEl._pressTimer) {
      clearTimeout(btnEl._pressTimer);
    }
    btnEl.classList.add('is-pressed');
    btnEl._pressTimer = setTimeout(() => {
      btnEl.classList.remove('is-pressed');
      btnEl._pressTimer = null;
    }, 180);
  }

  function stepDetailPlug(delta, btnEl) {
    const order = SPEC_GROUPS.all; // ['A' .. 'O']
    const currentIdx = Math.max(0, order.indexOf(state.plugType));
    const nextType = order[(currentIdx + delta + order.length) % order.length];
    flashPagerButton(btnEl);
    switchView('detail', { type: nextType });
  }

  if (detailPrevBtn) {
    detailPrevBtn.addEventListener('click', () => stepDetailPlug(1, detailPrevBtn));
  }

  if (detailBackPlugBtn) {
    detailBackPlugBtn.addEventListener('click', () => stepDetailPlug(-1, detailBackPlugBtn));
  }

  // 下圓插頭圖樣單一 rAF 慣性類 3D 微幅懸浮＋滑鼠視差（平滑混合、無頓挫與裁切）
  const detailPhotoCircle = document.getElementById('detail-photo-circle');
  const detailPhotoStage = document.getElementById('detail-photo-stage');
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const photo3d = {
    rafId: null,
    hovering: false,
    hoverBlend: 0,
    targetNx: 0,
    targetNy: 0,
    curRx: 0,
    curRy: 0,
    curTx: 0,
    curTy: 0,
    curScale: 1
  };

  function stepDetailPhoto3D(now) {
    if (state.view !== 'detail' || reducedMotionQuery.matches || !detailPhotoStage) {
      photo3d.rafId = null;
      return;
    }

    const t = now * 0.001;
    const hoverTarget = photo3d.hovering ? 1 : 0;
    photo3d.hoverBlend += (hoverTarget - photo3d.hoverBlend) * 0.08;
    const ambWeight = 1 - photo3d.hoverBlend * 0.78;

    const targetRx = Math.sin(t * 1.15) * 1.8 * ambWeight + (-photo3d.targetNy * 6.5) * photo3d.hoverBlend;
    const targetRy = Math.cos(t * 0.9) * 3.2 * ambWeight + (photo3d.targetNx * 8.0) * photo3d.hoverBlend;
    const targetTx = (photo3d.targetNx * 4.0) * photo3d.hoverBlend;
    const targetTy = Math.sin(t * 1.15 + 0.6) * 2.4 * ambWeight + (photo3d.targetNy * 4.0) * photo3d.hoverBlend;
    const targetScale = 1 + 0.02 * photo3d.hoverBlend;

    photo3d.curRx += (targetRx - photo3d.curRx) * 0.085;
    photo3d.curRy += (targetRy - photo3d.curRy) * 0.085;
    photo3d.curTx += (targetTx - photo3d.curTx) * 0.085;
    photo3d.curTy += (targetTy - photo3d.curTy) * 0.085;
    photo3d.curScale += (targetScale - photo3d.curScale) * 0.085;

    detailPhotoStage.style.transform =
      `rotateX(${photo3d.curRx.toFixed(2)}deg) rotateY(${photo3d.curRy.toFixed(2)}deg) ` +
      `translate3d(${photo3d.curTx.toFixed(2)}px, ${photo3d.curTy.toFixed(2)}px, 0) ` +
      `scale(${photo3d.curScale.toFixed(4)})`;

    photo3d.rafId = requestAnimationFrame(stepDetailPhoto3D);
  }

  function syncDetailPhoto3D() {
    if (!detailPhotoStage) return;
    if (state.view === 'detail' && !reducedMotionQuery.matches) {
      if (!photo3d.rafId) {
        photo3d.rafId = requestAnimationFrame(stepDetailPhoto3D);
      }
    } else {
      if (photo3d.rafId) {
        cancelAnimationFrame(photo3d.rafId);
        photo3d.rafId = null;
      }
      photo3d.hovering = false;
      photo3d.hoverBlend = 0;
      photo3d.targetNx = 0;
      photo3d.targetNy = 0;
      detailPhotoStage.style.transform = '';
    }
  }

  if (detailPhotoCircle && detailPhotoStage) {
    detailPhotoCircle.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const rect = detailPhotoCircle.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      let nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      let ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      const dist = Math.hypot(nx, ny);
      if (dist > 1) {
        nx /= dist;
        ny /= dist;
      }
      photo3d.hovering = true;
      photo3d.targetNx = nx;
      photo3d.targetNy = ny;
    });

    detailPhotoCircle.addEventListener('pointerleave', () => {
      photo3d.hovering = false;
      photo3d.targetNx = 0;
      photo3d.targetNy = 0;
    });
  }

  // 點擊下圓橘底插頭（A–O 皆支援）展開置中 3D 互動檢視視窗
  const plug3DViewer = typeof window.createPlug3DViewer === 'function'
    ? window.createPlug3DViewer({
        getPlugMeta: (typeKey) => PLUG_DATA[typeKey],
        onTypeChange: (nextType) => {
          if (state.view === 'detail' && PLUG_DATA[nextType]) {
            switchView('detail', { type: nextType, replaceHistory: true });
          }
        }
      })
    : null;

  if (detailPhotoCircle && plug3DViewer) {
    const openCurrentPlug3D = () => {
      if (state.view !== 'detail') return;
      plug3DViewer.open(state.plugType);
    };

    detailPhotoCircle.addEventListener('click', openCurrentPlug3D);
    detailPhotoCircle.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openCurrentPlug3D();
      }
    });
  }

  // =========================================
  // 8. 頂部導覽與側邊選單互動
  // =========================================
  function setDrawerOpen(open) {
    menuDrawer.classList.toggle('open', open);
    menuDrawer.setAttribute('aria-hidden', String(!open));
    menuBtn.setAttribute('aria-expanded', String(open));
  }

  menuBtn.addEventListener('click', () => setDrawerOpen(true));
  menuBackdrop.addEventListener('click', () => setDrawerOpen(false));
  menuCloseBtn.addEventListener('click', () => setDrawerOpen(false));

  document.querySelectorAll('[data-nav-view]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetView = link.dataset.navView;
      setDrawerOpen(false);
      if (targetView === 'gallery') {
        switchView('gallery', { spec: 'all', page: 1 });
      } else {
        switchView('map');
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (plug3DViewer && typeof plug3DViewer.isOpen === 'function' && plug3DViewer.isOpen()) {
        return;
      }
      clearCountryFocus();
      setDrawerOpen(false);
    }
  }, true);

  window.addEventListener('popstate', () => {
    readStateFromUrl();
    switchView(state.view, { skipHistory: true });
  });

  // =========================================
  // 9. 初始化純向量世界地圖與規格點陣
  // =========================================
  readStateFromUrl();
  renderBaseMapDots();
  syncRegionOverlayDots();
  syncMapRegions();
  switchView(state.view, { replaceHistory: true });
});
