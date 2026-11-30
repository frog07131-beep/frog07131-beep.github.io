document.addEventListener('DOMContentLoaded', () => {
  // =========================================
  // 1. 側邊選單開合控制 (與全站一致)
  // =========================================
  const menuBtn = document.getElementById('menu-btn');
  const menuDrawer = document.getElementById('menu-drawer');
  const menuBackdrop = document.getElementById('menu-backdrop');
  const menuCloseBtn = document.getElementById('menu-close-btn');

  function setDrawerOpen(open) {
    menuDrawer.classList.toggle('open', open);
    menuDrawer.setAttribute('aria-hidden', String(!open));
    menuBtn.setAttribute('aria-expanded', String(open));
  }

  menuBtn.addEventListener('click', () => setDrawerOpen(true));
  menuBackdrop.addEventListener('click', () => setDrawerOpen(false));
  menuCloseBtn.addEventListener('click', () => setDrawerOpen(false));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setDrawerOpen(false);
    }
  });

  // 共用兩排四組統計數據（電壓具備 100→240 動態，引腳維持靜態 2 - 3）
  const DEFAULT_STATS = [
    { kicker: '種類', prefix: '', start: 0, target: 15, caption: '全世界的插頭種類數量' },
    { kicker: '頻率', prefix: '50 - ', start: 50, target: 60, caption: '常見的交流電頻率' },
    { kicker: '電壓', prefix: '100 - ', start: 100, target: 240, caption: '常見的電壓區間' },
    { kicker: '引腳', staticText: '2 - 3', caption: '每一插頭常見的引腳的數量' }
  ];

  // =========================================
  // 2. 四張文章卡片對應章節資料（左下角卡片 ?id=1 對應章節 2 / 02）
  // =========================================
  const CHAPTERS = {
    '1': {
      chapterLabel: '章節 2',
      number: '02',
      headingLines: ['你知道關於插頭的', '基本知識嗎？'],
      badge: 'PLUG-IN',
      body: '插頭是日常生活中不可或缺的電力連接工具，負責將電器與電源連接，讓電力順利傳輸。然而，不同國家因電力系統與安全規範不同，發展出各式各樣的插頭形狀與規格，從電壓、頻率到引腳數量，都藏著值得了解的小知識。',
      labels: ['電力規格解析', '全球插頭種類', '電壓與頻率'],
      stats: DEFAULT_STATS
    },
    featured: {
      theme: 'black',
      chapterLabel: '章節 1',
      number: '01',
      headingLines: ['關於插頭的', '為什麼、為什麼', '以及', '為什麼？'],
      badge: '',
      body: '每天插拔的插頭背後，藏著許多習以為常卻少有人深究的小疑問——從插片上的圓孔、浴室裡的防潮設計，到出國帶了萬用轉接頭為何仍需要變壓器。往下滑動，一起揭開關於插頭的六個關鍵「為什麼」。',
      labels: [],
      stats: []
    },
    '2': {
      theme: 'orange',
      chapterLabel: '章節 3',
      number: '03',
      headingLines: ['15種插頭你認識', '幾種？'],
      badge: '',
      body: '世界各國因為歷史背景、工業發展與用電安全標準不同，目前全球共演化出從 Type-A 到 Type-O 共十五種主要插頭規格。除了常見的兩腳扁平與圓柱外型，還包含專為高功率電器設計的三腳接地與內建保險絲結構。無論你是經常跨國旅行的旅人，或是對日常工業設計充滿好奇，認識這十五種插頭的差異，都能讓你更安心地連結世界各地的電力。',
      labels: [],
      stats: []
    },
    '3': {
      chapterLabel: '章節 4',
      number: '04',
      headingLines: ['資訊與文章 04', '內容預留區塊'],
      badge: 'PLUG-IN',
      body: '此區為下方右側小框卡片對應之獨立章節模板，後續可直接在此填入正式文章內容。',
      labels: ['電力規格解析', '全球插頭種類', '電壓與頻率'],
      stats: DEFAULT_STATS
    }
  };

  // 讀取網址 ?id= 參數：
  // - ?id=featured → 顯示章節 1（01 黑底＋滾動驅動標籤雲）
  // - ?id=1（章節 2）與 ?id=2（章節 3）→ 採同頁上下串接 Layered Parallax Scroll 疊卡模式
  // - 其餘（如 ?id=3）→ 維持單頁模板
  const params = new URLSearchParams(window.location.search);
  const chapterId = params.get('id') || '1';
  const isChapter01 = chapterId === 'featured';
  const isDeckMode = chapterId === '1' || chapterId === '2';
  const primaryData = isDeckMode ? CHAPTERS['1'] : (CHAPTERS[chapterId] || CHAPTERS['1']);

  const sheet01El = document.getElementById('chapter-sheet-01');
  const sheet02El = document.getElementById('chapter-sheet-02');
  const deck03El = document.getElementById('chapter-deck-03');
  const sheet03El = document.getElementById('chapter-sheet-03');
  const labelEl = document.getElementById('chapter-label');
  const numberEl = document.getElementById('chapter-number');
  const headingEl = document.getElementById('chapter-heading');
  const badgeEl = document.getElementById('chapter-brand-badge');
  const bodyEl = document.getElementById('chapter-body');
  const labelsWrap = document.getElementById('chapter-labels');
  const statsWrap = document.getElementById('chapter-stats');

  document.body.classList.toggle('is-deck-mode', isDeckMode);
  if (sheet01El) sheet01El.hidden = !isChapter01;
  if (sheet02El) sheet02El.hidden = isChapter01;
  if (deck03El) deck03El.hidden = !isDeckMode;

  document.title = `PLUG IN - ${(CHAPTERS[chapterId] || primaryData).chapterLabel}`;
  if (!isChapter01) {
    if (labelEl) labelEl.textContent = primaryData.chapterLabel;
    if (numberEl) {
      numberEl.textContent = primaryData.number;
      numberEl.setAttribute('aria-label', `章節編號 ${primaryData.number}`);
    }
    if (headingEl) {
      headingEl.innerHTML = primaryData.headingLines.join('<br>');
    }
    if (badgeEl) {
      badgeEl.textContent = primaryData.badge;
      badgeEl.hidden = !primaryData.badge;
    }
    if (bodyEl) {
      bodyEl.textContent = primaryData.body;
    }
  }

  // 渲染 3 顆膠囊標籤並支援點擊切換實心選取態
  if (!isChapter01 && labelsWrap && primaryData.labels.length) {
    const fragment = document.createDocumentFragment();
    primaryData.labels.forEach((text, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = idx === 0 ? 'chapter-pill is-active' : 'chapter-pill';
      btn.textContent = text;
      btn.addEventListener('click', () => {
        labelsWrap.querySelectorAll('.chapter-pill').forEach((el) => {
          el.classList.toggle('is-active', el === btn);
        });
      });
      fragment.appendChild(btn);
    });
    labelsWrap.replaceChildren(fragment);
  }

  // 渲染下方兩排重點統計數據（內嵌 .counter 供 GSAP 執行 Number Counter 動畫；靜態項目如「2 - 3」直接呈現）
  if (!isChapter01 && statsWrap && primaryData.stats.length) {
    const fragment = document.createDocumentFragment();
    primaryData.stats.forEach((item) => {
      const div = document.createElement('div');
      div.className = 'stat-item';
      const valueHtml = item.staticText
        ? item.staticText
        : `${item.prefix}<span class="counter" data-start="${item.start}" data-target="${item.target}">${item.start}</span>`;
      div.innerHTML = `
        <span class="stat-kicker">${item.kicker}</span>
        <strong class="stat-value">${valueHtml}</strong>
        <span class="stat-caption">${item.caption}</span>
      `;
      fragment.appendChild(div);
    });
    statsWrap.replaceChildren(fragment);
  }

  // =========================================
  // 3. GSAP + ScrollTrigger Number Counter 動畫（章節 2 使用）
  //    第一排「0 → 15」與「50 - 50 → 50 - 60」同步開跑；
  //    捲動至第二排時「100 - 100 → 100 - 240」接續開跑
  // =========================================
  const counterEls = !isChapter01 ? document.querySelectorAll('.counter') : [];
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // =========================================
  // 3-0. 章節 1（01）滾動驅動標籤雲（原生 sticky 舞台＋rAF 絲滑插值，離線亦 100% 穩定）
  //      先置中聚攏成扇形標籤堆 → 往下滑動時 360° 綻放歸位為整齊 4×3 陣列；往上滑反向聚攏
  // =========================================
  if (isChapter01) {
    const whySection = document.getElementById('why-cloud-section');
    const whyGrid = document.getElementById('why-cloud-grid');
    const whyPills = whyGrid ? Array.from(whyGrid.querySelectorAll('.why-pill')) : [];

    if (whySection && whyGrid && whyPills.length && !prefersReducedMotion) {
      // 為 12 顆膠囊設定聚攏時的扇形傾角、微距散點、層級與錯峰起始進度（外圈先綻放、內圈柔和跟隨）
      const clusterPresets = [
        { jx: -2.4, jy: -2.2, rot: -15, scale: 0.86, z: 4,  stagger: 0.00 },
        { jx: 0.6,  jy: -1.8, rot: 7,   scale: 0.96, z: 10, stagger: 0.08 },
        { jx: 2.6,  jy: -1.6, rot: 14,  scale: 0.86, z: 5,  stagger: 0.02 },
        { jx: -2.1, jy: -0.4, rot: -9,  scale: 0.94, z: 11, stagger: 0.10 },
        { jx: 0.0,  jy: 0.2,  rot: -4,  scale: 0.92, z: 8,  stagger: 0.16 },
        { jx: 2.2,  jy: 0.5,  rot: 10,  scale: 0.94, z: 12, stagger: 0.11 },
        { jx: -2.5, jy: 1.5,  rot: -13, scale: 0.88, z: 6,  stagger: 0.04 },
        { jx: -0.4, jy: 1.2,  rot: 6,   scale: 0.98, z: 13, stagger: 0.14 },
        { jx: 2.4,  jy: 1.8,  rot: 16,  scale: 0.88, z: 7,  stagger: 0.01 },
        { jx: -1.8, jy: 2.5,  rot: -8,  scale: 0.92, z: 9,  stagger: 0.09 },
        { jx: 0.5,  jy: 2.2,  rot: 5,   scale: 0.90, z: 3,  stagger: 0.18 },
        { jx: 1.9,  jy: 2.6,  rot: 12,  scale: 0.95, z: 14, stagger: 0.06 }
      ];

      // 快取每顆膠囊聚攏到容器中央所需的 (x, y) 偏移量（僅於初始化與 resize 讀取，動畫期間零 reflow）
      let pillOffsets = [];
      function measureClusterOffsets() {
        const gridW = whyGrid.offsetWidth;
        const gridH = whyGrid.offsetHeight;
        pillOffsets = whyPills.map((pill, idx) => {
          const preset = clusterPresets[idx % clusterPresets.length];
          pill.style.zIndex = String(preset.z);
          const pillCenterX = pill.offsetLeft + pill.offsetWidth / 2;
          const pillCenterY = pill.offsetTop + pill.offsetHeight / 2;
          return {
            x: gridW / 2 - pillCenterX + (preset.jx / 100) * window.innerWidth,
            y: gridH / 2 - pillCenterY + (preset.jy / 100) * window.innerHeight,
            rot: preset.rot,
            scale: preset.scale,
            stagger: preset.stagger
          };
        });
      }

      function getTargetProgress() {
        const rect = whySection.getBoundingClientRect();
        const maxTravel = Math.max(1, whySection.offsetHeight - window.innerHeight);
        // 舞台接近視窗頂端 (+20vh) 時柔和起跑，滑完 sticky 行程前 82% 完全展開並平穩停留供閱讀
        const startTop = window.innerHeight * 0.20;
        const endTop = -maxTravel * 0.82;
        return Math.max(0, Math.min(1, (startTop - rect.top) / (startTop - endTop)));
      }

      function applyCloudTransforms(progress) {
        whyPills.forEach((pill, idx) => {
          const item = pillOffsets[idx];
          if (!item) return;
          // 套用五次 smootherstep（起滑與落位加速度皆為零），消除起跑瞬間突兀感
          const t = Math.max(0, Math.min(1, (progress - item.stagger) / (1 - item.stagger)));
          const eased = t * t * t * (t * (t * 6 - 15) + 10);
          const inv = 1 - eased;

          const curX = item.x * inv;
          const curY = item.y * inv;
          const curRot = item.rot * inv;
          const curScale = item.scale + (1 - item.scale) * eased;

          pill.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0) rotate(${curRot.toFixed(2)}deg) scale(${curScale.toFixed(4)})`;
        });
      }

      let curProgress = 0;
      let targetProgress = 0;
      let cloudRafId = null;
      let lastCloudTime = 0;

      // 與螢幕更新率無關的指數平滑阻尼，自動抹平滑鼠滾輪每一格的段落感
      function tickCloud(now) {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastCloudTime) / 1000));
        lastCloudTime = now;

        const diff = targetProgress - curProgress;
        if (Math.abs(diff) < 0.0004) {
          curProgress = targetProgress;
          applyCloudTransforms(curProgress);
          cloudRafId = null;
          return;
        }
        curProgress += diff * (1 - Math.exp(-7.5 * dt));
        applyCloudTransforms(curProgress);
        cloudRafId = requestAnimationFrame(tickCloud);
      }

      function onCloudScroll() {
        targetProgress = getTargetProgress();
        if (cloudRafId === null) {
          lastCloudTime = performance.now();
          cloudRafId = requestAnimationFrame(tickCloud);
        }
      }

      measureClusterOffsets();
      curProgress = getTargetProgress();
      targetProgress = curProgress;
      applyCloudTransforms(curProgress);

      window.addEventListener('scroll', onCloudScroll, { passive: true });
      window.addEventListener('resize', () => {
        measureClusterOffsets();
        targetProgress = getTargetProgress();
        curProgress = targetProgress;
        applyCloudTransforms(curProgress);
      });
      window.addEventListener('load', () => {
        measureClusterOffsets();
        onCloudScroll();
      });
    }

    // =========================================
    // 3-1. 章節 1（01）分類篩選＋點擊問題膠囊快速滑動展開＋點擊標題列收合
    // =========================================
    const accordionSection = document.getElementById('why-accordion-section');
    const accordionItems = accordionSection
      ? Array.from(accordionSection.querySelectorAll('.why-accordion-item'))
      : [];
    const filterBarEl = accordionSection
      ? accordionSection.querySelector('.why-filter-bar')
      : null;
    const filterCountEl = document.getElementById('why-filter-count');
    const filterBtns = accordionSection
      ? Array.from(accordionSection.querySelectorAll('.why-filter-btn'))
      : [];
    const questionPills = whyGrid
      ? Array.from(whyGrid.querySelectorAll('.why-pill--question'))
      : [];

    if (accordionSection && accordionItems.length) {
      let scrollAnimId = null;

      function setAccordionOpen(item, open) {
        const headerBtn = item.querySelector('.why-accordion-header');
        const panel = item.querySelector('.why-accordion-panel');
        item.classList.toggle('is-open', open);
        if (headerBtn) headerBtn.setAttribute('aria-expanded', String(open));
        if (panel) panel.setAttribute('aria-hidden', String(!open));
      }

      // 切換主題篩選（ALL / #用電安全 / #日常保養 / #出國必備）並更新左側索引筆數
      function applyWhyFilter(tag) {
        let visibleCount = 0;
        accordionItems.forEach((item) => {
          const match = tag === 'all' || item.dataset.whyTag === tag;
          item.hidden = !match;
          if (!match) setAccordionOpen(item, false);
          if (match) visibleCount += 1;
        });

        filterBtns.forEach((btn) => {
          const active = btn.dataset.filter === tag;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-selected', String(active));
        });

        if (filterCountEl) {
          filterCountEl.textContent = `TOTAL · ${String(visibleCount).padStart(2, '0')}`;
        }
      }

      filterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          applyWhyFilter(btn.dataset.filter || 'all');
        });
      });

      // 快速俐落的平滑捲動至目標 Y（約 480ms 三次緩出，比原生 scrollIntoView 更明快順手）
      function fastSmoothScrollTo(destY) {
        if (scrollAnimId !== null) {
          cancelAnimationFrame(scrollAnimId);
          scrollAnimId = null;
        }
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        const targetY = Math.max(0, Math.min(maxScroll, destY));

        if (prefersReducedMotion) {
          window.scrollTo(0, targetY);
          return;
        }

        const startY = window.scrollY;
        const delta = targetY - startY;
        const durationMs = 480;
        const startTime = performance.now();

        function stepScroll(now) {
          const t = Math.min(1, (now - startTime) / durationMs);
          const eased = 1 - Math.pow(1 - t, 3);
          window.scrollTo(0, startY + delta * eased);
          if (t < 1) {
            scrollAnimId = requestAnimationFrame(stepScroll);
          } else {
            scrollAnimId = null;
          }
        }

        scrollAnimId = requestAnimationFrame(stepScroll);
      }

      // 點擊任一條標題長條：展開或收回該題白色內文
      accordionItems.forEach((item) => {
        const headerBtn = item.querySelector('.why-accordion-header');
        if (!headerBtn) return;
        headerBtn.addEventListener('click', () => {
          const isOpen = item.classList.contains('is-open');
          setAccordionOpen(item, !isOpen);
        });
      });

      // 點擊上方 4×3 標籤雲的任一問題膠囊：切回 ALL、展開對應 WHY 並快速下滑定位至該標題列
      questionPills.forEach((pill) => {
        pill.addEventListener('click', () => {
          const idx = parseInt(pill.dataset.whyIdx, 10);
          const targetItem = accordionItems[idx];
          if (!targetItem) return;

          applyWhyFilter('all');

          // 先收起其他已展開的題目並展開目標題目，精準鎖定最終高度位置
          accordionItems.forEach((item, i) => {
            setAccordionOpen(item, i === idx);
          });

          const sectionTop = accordionSection.getBoundingClientRect().top + window.scrollY;
          const filterBarH = filterBarEl ? filterBarEl.offsetHeight : 0;
          const headerEl = targetItem.querySelector('.why-accordion-header');
          const headerHeight = headerEl ? headerEl.offsetHeight : window.innerHeight * 0.0806;
          const topMargin = window.innerHeight * 0.14; // 避開頂部固定 Logo / Menu
          const finalY = sectionTop + filterBarH + idx * headerHeight - topMargin;

          fastSmoothScrollTo(finalY);
        });
      });
    }
  }

  if (counterEls.length && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined' && !prefersReducedMotion) {
    gsap.registerPlugin(ScrollTrigger);

    counterEls.forEach((el) => {
      const startVal = parseFloat(el.dataset.start) || 0;
      const targetVal = parseFloat(el.dataset.target);
      // 建立 proxy 物件讓 GSAP 操作數值（15 從 0 起跳、60 從 50 起跳、240 從 100 起跳）
      const counterObj = { val: startVal };

      gsap.to(counterObj, {
        val: targetVal,
        delay: 0.35,            // 滑到觸發後先停頓 0.35 秒再開始跑數
        duration: 1.6,          // 動畫總秒數
        ease: 'power3.out',     // 先快後慢的俐落減速感
        snap: { val: 1 },       // 每次跳動取整數
        scrollTrigger: {
          trigger: el,          // 元素頂部進入視窗 85% 高度時觸發（同排元素高度一致會同步觸發）
          start: 'top 85%',
          once: true            // 僅觸發一次
        },
        onUpdate: () => {
          el.textContent = counterObj.val;
        }
      });
    });
  } else if (counterEls.length) {
    // 若離線未載入 GSAP 或使用者開啟減少動態效果，直接顯示最終數值
    counterEls.forEach((el) => {
      el.textContent = el.dataset.target;
    });
  }

  // =========================================
  // 4. 章節 3（03）黑橘圓 360° 均勻環形字＋TYPE-A～TYPE-O 雙排反向輪播＋五圓同心互動展示
  //    （02 與 03 同頁串接模式皆啟用，往下滑即可無縫接續閱讀章節 3）
  // =========================================
  if (isDeckMode) {
    const SVG_NS = 'http://www.w3.org/2000/svg';

    // 共用工具：於指定 SVG 圓環以 360° 等角座標生成完全均勻的白色環形字
    function renderUniformRingText(svgEl, textStr, viewSize, radius, fontSize) {
      if (!svgEl) return;
      const center = viewSize / 2;
      const chars = Array.from(textStr);
      const stepDeg = 360 / chars.length;
      const frag = document.createDocumentFragment();

      chars.forEach((ch, idx) => {
        if (ch === ' ') return;
        const angle = idx * stepDeg;
        const textEl = document.createElementNS(SVG_NS, 'text');
        textEl.setAttribute('class', svgEl.id === 'plug-stamp-ring' ? 'plug-stamp-ring-glyph' : 'showcase-ring-glyph');
        if (fontSize) textEl.setAttribute('font-size', String(fontSize));
        textEl.setAttribute('x', String(center));
        textEl.setAttribute('y', String(center - radius));
        textEl.setAttribute('transform', `rotate(${angle.toFixed(3)} ${center} ${center})`);
        textEl.textContent = ch;
        frag.appendChild(textEl);
      });

      svgEl.replaceChildren(frag);
    }

    // 4-1. 上方文繞圖黑橘圓（270w 黑圈 / 180w 橘圈，環中心半徑 112.5）
    const stampRingSvg = document.getElementById('plug-stamp-ring');
    renderUniformRingText(stampRingSvg, 'TYPE-A · PLUG IN · TYPE-A · PLUG IN · ', 270, 112.5, 24);

    const PLUG_TYPES = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O'];
    const trackTop = document.getElementById('plug-marquee-track-top');
    const trackBottom = document.getElementById('plug-marquee-track-bottom');

    // 建立單組 A～O 完整序列（使用專案幾何字母圖與圓形插座圖）
    function createMarqueeGroup(isClone) {
      const group = document.createElement('div');
      group.className = 'plug-marquee-group';
      if (isClone) group.setAttribute('aria-hidden', 'true');

      PLUG_TYPES.forEach((type) => {
        const item = document.createElement('div');
        item.className = 'plug-marquee-item';
        item.innerHTML = `
          <span class="plug-marquee-word" aria-label="TYPE-${type}">
            <img src="./img/letter-T.png" alt="" class="plug-marquee-letter" decoding="async">
            <img src="./img/letter-Y.png" alt="" class="plug-marquee-letter" decoding="async">
            <img src="./img/letter-P.png" alt="" class="plug-marquee-letter" decoding="async">
            <img src="./img/letter-E.png" alt="" class="plug-marquee-letter" decoding="async">
            <span class="plug-marquee-dash" aria-hidden="true"></span>
            <img src="./img/letter-${type}.png" alt="" class="plug-marquee-letter" decoding="async">
          </span>
          <img src="./img/plug-type-${type}.png" alt="TYPE-${type} 插座圖示" class="plug-marquee-icon" decoding="async">
        `;
        group.appendChild(item);
      });

      return group;
    }

    // 雙排各放兩份完全相同的序列以達成無縫循環
    const marqueeRows = [
      { track: trackTop, dir: -1, pos: 0, width: 0, initialRatio: 0.34 },
      { track: trackBottom, dir: 1, pos: 0, width: 0, initialRatio: 0.42 }
    ];

    marqueeRows.forEach((row) => {
      if (!row.track) return;
      row.track.replaceChildren(createMarqueeGroup(false), createMarqueeGroup(true));
    });

    function measureMarqueeWidths(resetPhase) {
      marqueeRows.forEach((row) => {
        if (!row.track || !row.track.firstElementChild) return;
        const w = row.track.firstElementChild.getBoundingClientRect().width;
        if (w > 0) {
          if (resetPhase || row.width === 0) {
            row.pos = -w * row.initialRatio;
          } else {
            row.pos = ((row.pos % w) - w) % w;
          }
          row.width = w;
          row.track.style.transform = `translate3d(${row.pos}px, 0, 0)`;
        }
      });
    }

    measureMarqueeWidths(true);
    window.addEventListener('load', () => measureMarqueeWidths(false));
    window.addEventListener('resize', () => measureMarqueeWidths(false));

    // 圖片非同步載入完成時同步重算軌道寬度，確保接縫零誤差
    document.querySelectorAll('#plug-marquee-section img').forEach((img) => {
      if (!img.complete) {
        img.addEventListener('load', () => measureMarqueeWidths(false), { once: true });
      }
    });

    if (!prefersReducedMotion) {
      let scrollBoost = 0; // 滑動／滾輪觸發的額外加速量
      let lastScrollY = window.scrollY;
      let lastTime = performance.now();

      function addScrollBoost(rawDelta) {
        const scale = window.innerWidth / 1728;
        const maxBoost = 420 * scale;
        scrollBoost = Math.min(maxBoost, scrollBoost + Math.abs(rawDelta) * 2.4 * scale);
      }

      // 同時監聽頁面捲動與滾輪事件，確保任何滑動操作都能即時讓兩排輪播加速
      window.addEventListener('scroll', () => {
        const currentY = window.scrollY;
        const delta = currentY - lastScrollY;
        lastScrollY = currentY;
        if (delta !== 0) addScrollBoost(delta);
      }, { passive: true });

      window.addEventListener('wheel', (e) => {
        if (e.deltaY !== 0) addScrollBoost(e.deltaY * 0.65);
      }, { passive: true });

      function tickMarquee(now) {
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        const baseSpeed = 58 * (window.innerWidth / 1728);
        const speed = baseSpeed + scrollBoost;

        marqueeRows.forEach((row) => {
          if (!row.track || row.width <= 0) return;
          row.pos += row.dir * speed * dt;
          // 保持座標於 [-width, 0) 區間內，左右兩方向皆可無縫接軌
          if (row.pos <= -row.width) {
            row.pos += row.width;
          } else if (row.pos > 0) {
            row.pos -= row.width;
          }
          row.track.style.transform = `translate3d(${row.pos}px, 0, 0)`;
        });

        // 停止滑動後以指數平滑衰減回到原本自動播放速度
        scrollBoost *= Math.pow(0.05, dt);
        if (scrollBoost < 0.2) scrollBoost = 0;

        requestAnimationFrame(tickMarquee);
      }

      requestAnimationFrame(tickMarquee);
    }

    // =========================================
    // 5. 章節 3（03）五圓同心連續滑動輪播（15 顆圓圈本體隨滑鼠左右拖曳整體移動與縮放）
    //    - 中央（d=0）：450w 黑圈 / 270w 橘圈，顯示該型號彩色立體插圖（plug-3d-X）
    //    - 內側（d=±1）：270w 黑圈 / 180w 橘圈，顯示插座圖（plug-type-X）與白字環
    //    - 外側（d=±2）：180w 黑圈 / 135w 橘圈，顯示插座圖（plug-type-X）
    //    - 未拖曳點擊中央圓、TYPE-X 字標或舞台空白處 → 跳轉對應插頭圖鑑詳情頁
    //    - 未拖曳點擊側邊圓 → 整排圓圈平順滑動將該顆圓帶進中央
    // =========================================
    const showcaseEl = document.getElementById('chapter-plug-showcase');
    const stageEl = document.getElementById('showcase-stage');
    const cardsHost = document.getElementById('showcase-cards');

    if (showcaseEl && stageEl && cardsHost) {
      const total = PLUG_TYPES.length;
      const wordmarkWrap = document.getElementById('showcase-wordmark');
      const wordmarkTypeImg = document.getElementById('showcase-wordmark-type');

      // 連續浮點位置（0 = TYPE-A, 1 = TYPE-B ... 循環無限滑動）
      let carouselPos = 0;
      let targetPos = 0;
      let lastWordmarkIdx = -1;
      let isDragging = false;
      let rafId = null;
      let lastFrameTime = 0;

      function lerp(a, b, t) {
        return a + (b - a) * t;
      }

      function getDetailUrl(type) {
        return `./guide.html?view=detail&type=${type}`;
      }

      // 將任一索引相對於目前連續座標 carouselPos 轉換為 [-total/2, +total/2] 的最短循環偏移量
      function getSignedOffset(cardIndex, pos) {
        let d = (cardIndex - pos) % total;
        if (d > total / 2) d -= total;
        if (d < -total / 2) d += total;
        return d;
      }

      // 5-1. 建立全部 15 顆獨立圓圈卡（各含專屬 360° 環形字、插座圖與彩色 3D 插頭圖）
      const cardNodes = PLUG_TYPES.map((type, idx) => {
        const card = document.createElement('div');
        card.className = 'showcase-card';
        card.dataset.index = String(idx);
        card.dataset.type = type;
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', idx === 0 ? '0' : '-1');
        card.setAttribute('aria-label', `TYPE-${type}`);

        const ringWrap = document.createElement('div');
        ringWrap.className = 'showcase-ring-wrap';

        const ringSvg = document.createElementNS(SVG_NS, 'svg');
        ringSvg.setAttribute('class', 'showcase-ring-svg');
        ringSvg.setAttribute('viewBox', '0 0 450 450');
        ringSvg.setAttribute('aria-hidden', 'true');
        renderUniformRingText(
          ringSvg,
          `TYPE-${type} · PLUG IN · TYPE-${type} · PLUG IN · `,
          450,
          180, // (450/2 + 270/2) / 2 = 180，置中於黑環中線
          38
        );
        ringWrap.appendChild(ringSvg);

        const innerDisc = document.createElement('span');
        innerDisc.className = 'showcase-disc-inner';

        const socketImg = document.createElement('img');
        socketImg.src = `./img/plug-type-${type}.png`;
        socketImg.alt = `TYPE-${type} 插座圖示`;
        socketImg.className = 'showcase-socket-img';
        socketImg.draggable = false;
        socketImg.decoding = 'async';

        const plug3dImg = document.createElement('img');
        plug3dImg.src = `./img/plug-3d-${type}.png`;
        plug3dImg.alt = `TYPE-${type} 彩色立體插頭`;
        plug3dImg.className = 'showcase-3d-img';
        plug3dImg.draggable = false;
        plug3dImg.decoding = 'async';

        innerDisc.append(socketImg, plug3dImg);
        card.append(ringWrap, innerDisc);
        cardsHost.appendChild(card);

        return { card, ringWrap, innerDisc, socketImg, plug3dImg, idx, type };
      });

      // 5-2. 依目前連續位置 carouselPos 即時更新全部 15 顆圓圈的座標、縮放、圖層與淡入淡出
      function updateCardsLayout() {
        const nearestIdx = ((Math.round(carouselPos) % total) + total) % total;

        // 同步更新下方 TYPE - X 幾何字標與圖鑑跳轉連結
        if (nearestIdx !== lastWordmarkIdx) {
          lastWordmarkIdx = nearestIdx;
          const activeType = PLUG_TYPES[nearestIdx];
          const detailUrl = getDetailUrl(activeType);
          if (wordmarkTypeImg) {
            wordmarkTypeImg.src = `./img/letter-${activeType}.png`;
          }
          if (wordmarkWrap) {
            wordmarkWrap.href = detailUrl;
            wordmarkWrap.setAttribute('aria-label', `前往 TYPE-${activeType} 插頭圖鑑詳情`);
          }
        }

        cardNodes.forEach((node) => {
          const d = getSignedOffset(node.idx, carouselPos);
          const abs = Math.abs(d);

          // 超出左右第 3 層的圓圈完全隱藏，節省 GPU 合成成本
          if (abs >= 3) {
            node.card.style.visibility = 'hidden';
            node.card.style.pointerEvents = 'none';
            return;
          }

          node.card.style.visibility = 'visible';

          const sign = d < 0 ? -1 : 1;
          let xVw = 0;
          let outerScale = 1;
          let innerScale = 1;
          let ringOpacity = 1;
          let ringScale = 1;
          let cardOpacity = 1;

          if (abs <= 1) {
            // 中央（0）↔ 內側次圓（±1）：0 → ±315w、450w → 270w、內橘圓 270w → 180w
            xVw = sign * lerp(0, 18.23, abs);
            outerScale = lerp(1, 0.6, abs);
            innerScale = lerp(1, 1.1111, abs);
            ringScale = lerp(1, 1.042, abs);
            ringOpacity = 1;
          } else if (abs <= 2) {
            // 內側次圓（±1）↔ 外側小圓（±2）：±315w → ±465w、270w → 180w、內橘圓 180w → 135w
            const t = abs - 1;
            xVw = sign * lerp(18.23, 26.91, t);
            outerScale = lerp(0.6, 0.4, t);
            innerScale = lerp(1.1111, 1.25, t);
            ringScale = 1.042;
            ringOpacity = Math.max(0, 1 - t / 0.62);
          } else {
            // 外側小圓（±2）↔ 收進後方淡出（±3）
            const t = abs - 2;
            xVw = sign * lerp(26.91, 29.5, t);
            outerScale = lerp(0.4, 0.28, t);
            innerScale = 1.25;
            ringScale = 1.042;
            ringOpacity = 0;
            cardOpacity = Math.max(0, 1 - t);
          }

          // 中央區間平滑交錯淡變：僅中央顯示彩色 3D 插圖，離開中央立即還原為插座圖
          const rawCenter = Math.max(0, Math.min(1, (0.62 - abs) / 0.46));
          const centerMix = rawCenter * rawCenter * (3 - 2 * rawCenter);

          // 黑環旋轉文字變色：中央主圓（0）維持純白 #FFFFFF，滑至兩側內次圓（±1）平滑轉為 --hover-gray (#BEBBBA)
          const rawTextGray = Math.min(1, abs);
          const textGrayMix = rawTextGray * rawTextGray * (3 - 2 * rawTextGray);
          if (textGrayMix <= 0.001) {
            node.ringWrap.style.color = 'var(--pure-white)';
          } else if (textGrayMix >= 0.999) {
            node.ringWrap.style.color = 'var(--hover-gray)';
          } else {
            node.ringWrap.style.color = `color-mix(in srgb, var(--hover-gray) ${(textGrayMix * 100).toFixed(1)}%, var(--pure-white))`;
          }

          node.card.style.transform = `translate3d(calc(-50% + ${xVw.toFixed(3)}vw), -50%, 0) scale(${outerScale.toFixed(4)})`;
          node.card.style.opacity = cardOpacity.toFixed(3);
          node.card.style.zIndex = String(Math.round(100 - abs * 25));
          node.card.style.pointerEvents = abs <= 2.35 ? 'auto' : 'none';

          node.innerDisc.style.transform = `scale(${innerScale.toFixed(4)})`;
          node.ringWrap.style.opacity = ringOpacity.toFixed(3);
          node.ringWrap.style.transform = `scale(${ringScale.toFixed(4)})`;

          node.plug3dImg.style.opacity = centerMix.toFixed(3);
          node.socketImg.style.opacity = (1 - centerMix).toFixed(3);

          const isCenterCard = abs < 0.35;
          node.card.setAttribute('tabindex', isCenterCard ? '0' : '-1');
          node.card.setAttribute(
            'aria-label',
            isCenterCard ? `前往 TYPE-${node.type} 插頭圖鑑詳情` : `滑動切換至 TYPE-${node.type}`
          );
        });
      }

      // 5-3. 吸附平滑補間動畫迴圈（僅於滑動補間時運行，靜止後自動停止零耗能）
      function startCarouselLoop() {
        if (rafId !== null) return;
        lastFrameTime = performance.now();
        rafId = requestAnimationFrame(stepCarousel);
      }

      function stepCarousel(now) {
        const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
        lastFrameTime = now;

        if (!isDragging) {
          const diff = targetPos - carouselPos;
          if (Math.abs(diff) < 0.001 || prefersReducedMotion) {
            carouselPos = targetPos;
            // 靜止對齊整數後將座標折回 [0, total) 避免長時間操作數值過大
            const normalized = ((Math.round(carouselPos) % total) + total) % total;
            carouselPos = normalized;
            targetPos = normalized;
            updateCardsLayout();
            rafId = null;
            return;
          }
          // 柔和阻尼吸附曲線，讓整排圓圈滑順停在目標位置
          carouselPos += diff * (1 - Math.pow(0.001, dt));
        }

        updateCardsLayout();
        rafId = requestAnimationFrame(stepCarousel);
      }

      // 5-4. 滑鼠／觸控左右拖曳（整排圓圈 1:1 即時跟手移動＋鬆手慣性吸附）
      let isPointerDown = false;
      let activePointerId = null;
      let startX = 0;
      let lastX = 0;
      let lastMoveTime = 0;
      let totalMoved = 0;
      let velocityCardsPerSec = 0;

      stageEl.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        isPointerDown = true;
        activePointerId = e.pointerId;
        startX = e.clientX;
        lastX = e.clientX;
        lastMoveTime = performance.now();
        totalMoved = 0;
        velocityCardsPerSec = 0;
        // 若正在滑動補間中，點下立即接手目前位置
        targetPos = carouselPos;
      });

      window.addEventListener('pointermove', (e) => {
        if (!isPointerDown || e.pointerId !== activePointerId) return;
        const now = performance.now();
        const dx = e.clientX - lastX;
        const dt = Math.max(0.001, (now - lastMoveTime) / 1000);
        totalMoved = Math.max(totalMoved, Math.abs(e.clientX - startX));

        // 超過 5px 即啟動拖曳模式，整排圓圈直接跟隨滑鼠連續移動
        if (totalMoved > 5 && !isDragging) {
          isDragging = true;
          stageEl.classList.add('is-dragging');
          if (stageEl.setPointerCapture) {
            try {
              stageEl.setPointerCapture(activePointerId);
            } catch (_) {
              // 忽略不支援 capture 的瀏覽器情境
            }
          }
        }

        if (isDragging && dx !== 0) {
          // 1 張卡的基準拖曳距離對齊設計稿中央與次圓間距 315w (18.23vw)
          const dragUnitPx = Math.max(120, window.innerWidth * 0.1823);
          const deltaCards = -dx / dragUnitPx;
          carouselPos += deltaCards;
          targetPos = carouselPos;

          // 低通濾波計算鬆手瞬間速度，讓快速輕撥具自然慣性
          const instVel = deltaCards / dt;
          velocityCardsPerSec = velocityCardsPerSec * 0.55 + instVel * 0.45;

          updateCardsLayout();
        }

        lastX = e.clientX;
        lastMoveTime = now;
      });

      function endPointerInteraction(e, isCancel) {
        if (!isPointerDown || e.pointerId !== activePointerId) return;
        const wasDragging = isDragging || totalMoved > 8;
        isPointerDown = false;
        activePointerId = null;
        isDragging = false;
        stageEl.classList.remove('is-dragging');

        if (wasDragging || isCancel) {
          // 依釋放前最後 80ms 內的速度補上柔和慣性（最多加滑 1 張）後吸附到最近圓卡
          const recentFactor = performance.now() - lastMoveTime < 90 ? 1 : 0;
          const momentum = Math.max(-1.1, Math.min(1.1, velocityCardsPerSec * 0.15 * recentFactor));
          targetPos = Math.round(carouselPos + momentum);
          startCarouselLoop();
          return;
        }

        // 未拖曳（純點擊）：判斷點擊的是中央圓、側邊圓或舞台空白處
        const hitEl = document.elementFromPoint(e.clientX, e.clientY);
        const clickedCard = hitEl ? hitEl.closest('.showcase-card') : null;

        if (clickedCard) {
          const cardIdx = parseInt(clickedCard.dataset.index, 10);
          const signedD = getSignedOffset(cardIdx, carouselPos);
          if (Math.abs(signedD) < 0.35) {
            // 點擊中央主圓 → 導引至該型號對應的插頭圖鑑詳情頁
            window.location.href = getDetailUrl(PLUG_TYPES[cardIdx]);
          } else {
            // 點擊左右側邊圓 → 整排圓圈平順滑動將該圓帶進中央
            targetPos = Math.round(carouselPos) + Math.round(signedD);
            startCarouselLoop();
          }
        } else if (hitEl === stageEl || (hitEl && stageEl.contains(hitEl))) {
          // 點擊舞台內空白處 → 直接導引至當前中央型號的插頭圖鑑詳情頁
          const curIdx = ((Math.round(carouselPos) % total) + total) % total;
          window.location.href = getDetailUrl(PLUG_TYPES[curIdx]);
        }
      }

      window.addEventListener('pointerup', (e) => endPointerInteraction(e, false));
      window.addEventListener('pointercancel', (e) => endPointerInteraction(e, true));

      // 5-5. 支援鍵盤左右方向鍵滑動輪播與 Enter 進入當前插頭圖鑑
      showcaseEl.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          targetPos = Math.round(targetPos) - 1;
          startCarouselLoop();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          targetPos = Math.round(targetPos) + 1;
          startCarouselLoop();
        } else if (e.key === 'Enter' && e.target.classList.contains('showcase-card')) {
          const cardIdx = parseInt(e.target.dataset.index, 10);
          window.location.href = getDetailUrl(PLUG_TYPES[cardIdx]);
        }
      });

      // 初始化定位於 TYPE-A
      updateCardsLayout();
    }

    // =========================================
    // 6. 章節 3（03）四大規格插頭電線「長出」捲動動畫（GSAP + ScrollTrigger）
    //    滑動到位才依序觸發：電線自底板邊緣慢速伸出繞圈 → 插頭本體長出 → 上方引腳先伸出 → 下方引腳接續伸出
    // =========================================
    const specCordItems = document.querySelectorAll('#chapter-spec-cords .spec-cord-item');
    if (specCordItems.length && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined' && !prefersReducedMotion) {
      gsap.registerPlugin(ScrollTrigger);

      specCordItems.forEach((item) => {
        const cordPath = item.querySelector('.cord-line-path');
        const plugHead = item.querySelector('.cord-plug-head');
        const prongs = item.querySelectorAll('.cord-plug-prongs rect');
        if (!cordPath || !plugHead || prongs.length < 2) return;

        const pathLen = cordPath.getTotalLength();

        // 初始隱藏：電線退回底板邊緣、插頭與兩根引腳各自收合於連接點
        gsap.set(cordPath, {
          strokeDasharray: pathLen,
          strokeDashoffset: pathLen
        });
        gsap.set(plugHead, {
          scale: 0,
          opacity: 0,
          svgOrigin: '184 68'
        });
        gsap.set(prongs[0], {
          scaleX: 0,
          opacity: 0,
          svgOrigin: '98 42'
        });
        gsap.set(prongs[1], {
          scaleX: 0,
          opacity: 0,
          svgOrigin: '98 94'
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: item,
            start: 'top 62%', // 確切滑動至主要閱讀區才逐個觸發，避免多張提前同時開播
            once: true
          }
        });

        // 1. 電線自邊緣滑出並一筆繞完 270w 圓圈至插頭頸部（採 power3.out 先快後慢減速收尾）
        tl.to(cordPath, {
          strokeDashoffset: 0,
          duration: 2.7,
          ease: 'power3.out'
        });

        // 2. 電線抵達末端時，黑色插頭本體自線頭以 ease-out 平順長出（0.68s）
        tl.to(plugHead, {
          scale: 1,
          opacity: 1,
          duration: 0.68,
          ease: 'power3.out'
        }, '-=0.45');

        // 3. 兩根引腳一根接一根以 ease-out 依序向前伸出
        tl.to(prongs[0], {
          scaleX: 1,
          opacity: 1,
          duration: 0.48,
          ease: 'power3.out'
        }, '-=0.28');

        tl.to(prongs[1], {
          scaleX: 1,
          opacity: 1,
          duration: 0.48,
          ease: 'power3.out'
        }, '-=0.14');
      });

      // 待圖片與字體載入完成後重新校準觸發點位置
      window.addEventListener('load', () => ScrollTrigger.refresh());
    }

    // =========================================
    // 7. 章節 3（03）底部「編輯資訊」黑圓開關動效（ease-in）
    //    - 捲動到位時，540w 黑圓自膠囊軌道上方以 power3.in（ease-in）加速滑落卡進底部
    //    - 之後點擊（或按 Enter / 空白鍵）皆可在軌道上下兩端以 ease-in 切換開關位置
    // =========================================
    const editorialZone = document.getElementById('editorial-03-zone');
    const editorialCircle = document.getElementById('editorial-03-circle');

    if (editorialZone && editorialCircle) {
      let isSwitchDown = true;

      // 動態換算軌道可移動行程：扣掉上方 45h 安全間隙，確保移至頂端時絕不遮擋導覽按鈕
      function getSwitchUpY() {
        const padTop = parseFloat(window.getComputedStyle(editorialZone).paddingTop) || 0;
        const safeGap = window.innerHeight * 0.0403; // 45 / 1117
        return -Math.max(0, padTop - safeGap);
      }

      function moveSwitch(toDown, durationSec) {
        isSwitchDown = toDown;
        editorialCircle.setAttribute('aria-pressed', String(isSwitchDown));
        const targetY = isSwitchDown ? 0 : getSwitchUpY();

        if (typeof gsap !== 'undefined' && !prefersReducedMotion) {
          gsap.to(editorialCircle, {
            y: targetY,
            duration: durationSec,
            ease: 'power3.in', // ease-in 先慢後快加速落位，呈現實體開關的切換手感
            overwrite: 'auto'
          });
        } else {
          editorialCircle.style.transform = `translate3d(0, ${targetY}px, 0)`;
        }
      }

      // 捲動首次觸發：預先停在軌道上方，滑到該區時自動以 ease-in 滑落卡進底部
      if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined' && !prefersReducedMotion) {
        gsap.registerPlugin(ScrollTrigger);
        isSwitchDown = false;
        editorialCircle.setAttribute('aria-pressed', 'false');
        gsap.set(editorialCircle, { y: getSwitchUpY() });

        ScrollTrigger.create({
          trigger: editorialZone,
          start: 'top 68%',
          once: true,
          onEnter: () => {
            if (!isSwitchDown) {
              moveSwitch(true, 0.43);
            }
          }
        });
      }

      // 點擊或鍵盤操作：在膠囊軌道上下兩端自由以 ease-in 切換開關位置
      function handleSwitchToggle() {
        moveSwitch(!isSwitchDown, 0.37);
      }

      editorialCircle.addEventListener('click', handleSwitchToggle);
      editorialCircle.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleSwitchToggle();
        }
      });

      // 視窗縮放時若開關正停在上方，同步重新校準上端座標
      window.addEventListener('resize', () => {
        if (!isSwitchDown) {
          const updatedUpY = getSwitchUpY();
          if (typeof gsap !== 'undefined') {
            gsap.set(editorialCircle, { y: updatedUpY });
          } else {
            editorialCircle.style.transform = `translate3d(0, ${updatedUpY}px, 0)`;
          }
        }
      });
    }

    // =========================================
    // 8. 章節 02 ↔ 03 Layered Parallax Scroll 深度疊卡轉場與章節入口自動定位
    //    - 往下滑進 03 時：02 灰底板以視差放慢下沉 (+38vh) 並內縮至 0.88，03 橘底板大面積向上覆蓋收起 02
    //    - 由 ?id=2 進入時自動定位於章節 3 頂部，自然露出背後收窄的 02 層緣；往回滑順暢展開 02
    // =========================================
    if (sheet02El && deck03El && sheet03El) {
      if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        if (!prefersReducedMotion) {
          gsap.to(sheet02El, {
            scale: 0.88,
            y: () => window.innerHeight * 0.38,
            ease: 'none',
            scrollTrigger: {
              trigger: deck03El,
              start: 'top bottom',
              end: 'top top',
              scrub: 0.25,
              invalidateOnRefresh: true
            }
          });
        }

        // 捲動跨入／離開章節 3 時同步更新頁面標題與網址參數
        function syncActiveChapterMeta(activeId, label) {
          document.title = `PLUG IN - ${label}`;
          try {
            const nextUrl = `${window.location.pathname}?id=${activeId}`;
            window.history.replaceState(null, '', nextUrl);
          } catch (_) {
            // 避免 file:// 協定下部分瀏覽器拋出 SecurityError
          }
        }

        ScrollTrigger.create({
          trigger: sheet03El,
          start: 'top 45%',
          end: 'bottom top',
          onEnter: () => syncActiveChapterMeta('2', '章節 3'),
          onEnterBack: () => syncActiveChapterMeta('2', '章節 3'),
          onLeaveBack: () => syncActiveChapterMeta('1', '章節 2')
        });
      }

      // 若由 info.html 直接點擊章節 3（?id=2）進入，載入時即定位於章節 3 頂端並自然帶出背後收窄的 02 邊緣
      if (chapterId === '2') {
        const scrollToChapter03 = () => {
          const deckTop = deck03El.getBoundingClientRect().top + window.scrollY;
          const topOffset = window.innerHeight * 0.14; // 保留頂部黑帶與固定 Logo / Menu，同時微露背後收窄的 02 層緣
          window.scrollTo({ top: Math.max(0, deckTop - topOffset), behavior: 'instant' });
          if (typeof ScrollTrigger !== 'undefined') {
            ScrollTrigger.refresh();
          }
        };

        requestAnimationFrame(() => {
          scrollToChapter03();
          // 圖片與字體完載後若尚未手動捲動，微調確保停在 03 精準位置
          let userScrolled = false;
          const markScrolled = () => { userScrolled = true; };
          window.addEventListener('wheel', markScrolled, { once: true, passive: true });
          window.addEventListener('touchstart', markScrolled, { once: true, passive: true });
          window.addEventListener('load', () => {
            if (!userScrolled) scrollToChapter03();
          });
        });
      }
    }
  }
});
