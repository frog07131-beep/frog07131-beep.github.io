document.addEventListener('DOMContentLoaded', () => {
  // =========================================
  // 1. 側邊選單開合控制 (與全站一致)
  // =========================================
  const menuBtn = document.getElementById('menu-btn');
  const menuDrawer = document.getElementById('menu-drawer');
  const menuBackdrop = document.getElementById('menu-backdrop');
  const menuCloseBtn = document.getElementById('menu-close-btn');
  const menuPanel = menuDrawer ? menuDrawer.querySelector('.menu-drawer-panel') : null;
  const menuChapterLinks = Array.from(document.querySelectorAll('.menu-chapter-sublist a[data-chapter-jump]'));

  function setDrawerOpen(open) {
    menuDrawer.classList.toggle('open', open);
    menuDrawer.setAttribute('aria-hidden', String(!open));
    menuBtn.setAttribute('aria-expanded', String(open));
  }

  function syncMenuChapterActive(activeId) {
    menuChapterLinks.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.chapterJump === activeId);
    });
  }

  menuBtn.addEventListener('click', () => setDrawerOpen(true));
  menuBackdrop.addEventListener('click', () => setDrawerOpen(false));
  menuCloseBtn.addEventListener('click', () => setDrawerOpen(false));
  // 點擊選單黑色空白處任一位置即可關閉側邊抽屜
  if (menuPanel) {
    menuPanel.addEventListener('click', (e) => {
      if (!e.target.closest('a, button')) setDrawerOpen(false);
    });
  }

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
      headingLines: ['關於插頭的', '為什麼、為什麼', '以及為什麼？'],
      badge: '',
      body: '每天插拔的插頭背後，藏著許多習以為常卻少有人深究的小疑問——從插片上的圓孔、浴室裡的防潮設計，到出國帶了萬用轉接頭為何仍需要變壓器。往下滑動，一起揭開關於插頭的六個關鍵「為什麼」。',
      labels: [],
      stats: []
    },
    '2': {
      theme: 'orange',
      chapterLabel: '章節 3',
      number: '03',
      headingLines: ['15種插頭', '你認識幾種？'],
      badge: '',
      body: '世界各國因為歷史背景、工業發展與用電安全標準不同，目前全球共演化出從 Type-A 到 Type-O 共十五種主要插頭規格。除了常見的兩腳扁平與圓柱外型，還包含專為高功率電器設計的三腳接地與內建保險絲結構。無論你是經常跨國旅行的旅人，或是對日常工業設計充滿好奇，認識這十五種插頭的差異，都能讓你更安心地連結世界各地的電力。',
      labels: [],
      stats: []
    },
    '3': {
      chapterLabel: '章節 4',
      number: '04',
      headingLines: ['拆解萬用插頭：', '一顆插頭，', '走遍世界？'],
      badge: 'PLUG-IN',
      body: '出國旅行時，你是否曾經遇過插頭無法插入當地插座的問題？由於世界各國使用的插頭規格不盡相同，萬用插頭便成為許多旅人的必備用品。\n\n萬用插頭透過可切換或伸縮的插腳設計，讓同一個轉接器能夠對應多種國家的插座規格，省去攜帶多種轉接頭的麻煩。不過，它真的能夠解決所有用電問題嗎？',
      labels: ['萬用插頭構造', '多國插座對應', '安全與限制'],
      stats: []
    }
  };

  // 讀取網址 ?id= 參數：
  // - ?id=featured（章節 1）、?id=1（章節 2）、?id=2（章節 3）、?id=3（章節 4）→ 同頁上下串接四章節 Layered Parallax Scroll 疊卡模式（01 ↔ 02 ↔ 03 ↔ 04）
  const params = new URLSearchParams(window.location.search);
  const chapterId = params.get('id') || '1';
  const isDeckMode = chapterId === 'featured' || chapterId === '1' || chapterId === '2' || chapterId === '3';
  const hasChapter01 = isDeckMode;
  const primaryData = isDeckMode ? CHAPTERS['1'] : (CHAPTERS[chapterId] || CHAPTERS['1']);

  const sheet01El = document.getElementById('chapter-sheet-01');
  const deck02El = document.getElementById('chapter-deck-02');
  const sheet02El = document.getElementById('chapter-sheet-02');
  const deck03El = document.getElementById('chapter-deck-03');
  const sheet03El = document.getElementById('chapter-sheet-03');
  const deck04El = document.getElementById('chapter-deck-04');
  const sheet04El = document.getElementById('chapter-sheet-04');
  const labelEl = document.getElementById('chapter-label');
  const numberEl = document.getElementById('chapter-number');
  const headingEl = document.getElementById('chapter-heading');
  const badgeEl = document.getElementById('chapter-brand-badge');
  const bodyEl = document.getElementById('chapter-body');
  const labelsWrap = document.getElementById('chapter-labels');
  const statsWrap = document.getElementById('chapter-stats');

  document.body.classList.toggle('is-deck-mode', isDeckMode);
  syncMenuChapterActive(chapterId);

  // 側邊選單章節 1–4 點擊時於同頁平滑捲動至對應章節並關閉選單
  menuChapterLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      if (!isDeckMode) return;
      const targetId = link.dataset.chapterJump;
      const targetEl = targetId === '3'
        ? deck04El
        : (targetId === '2' ? deck03El : (targetId === '1' ? deck02El : null));
      e.preventDefault();
      setDrawerOpen(false);
      syncMenuChapterActive(targetId);
      const topY = targetEl
        ? Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - (targetEl === deck04El ? 0 : window.innerHeight * 0.14))
        : 0;
      window.scrollTo({ top: topY, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
  });
  if (sheet01El) sheet01El.hidden = !hasChapter01;
  if (deck02El) deck02El.hidden = false;
  if (sheet02El) sheet02El.hidden = false;
  if (deck03El) deck03El.hidden = !isDeckMode;
  if (deck04El) deck04El.hidden = !isDeckMode;

  document.title = `PLUG IN - ${(CHAPTERS[chapterId] || primaryData).chapterLabel}`;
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

  // 渲染章節 2 的 3 顆膠囊標籤並讓章節 1、2、3 所有主題標籤組皆支援點擊切換實心選取態
  if (labelsWrap && primaryData.labels.length) {
    const fragment = document.createDocumentFragment();
    primaryData.labels.forEach((text, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = idx === 0 ? 'chapter-pill is-active' : 'chapter-pill';
      btn.textContent = text;
      fragment.appendChild(btn);
    });
    labelsWrap.replaceChildren(fragment);
  }

  document.querySelectorAll('.chapter-labels').forEach((groupEl) => {
    const pills = groupEl.querySelectorAll('button.chapter-pill');
    if (!pills.length) return;
    pills.forEach((btn) => {
      btn.addEventListener('click', () => {
        pills.forEach((el) => {
          el.classList.toggle('is-active', el === btn);
        });
      });
    });
  });

  // 渲染下方兩排重點統計數據（內嵌 .counter 供 GSAP 執行 Number Counter 動畫；靜態項目如「2 - 3」直接呈現）
  if (statsWrap && primaryData.stats.length) {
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
  const counterEls = document.querySelectorAll('.counter');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 章節 2 / 3 下滑導引箭頭點擊平滑捲動至對應主體起點（不限單章或全章模式皆生效）
  [
    { btnId: 'ch2-scroll-cue', targetId: 'chapter-stats', offsetRatio: 0.14 },
    { btnId: 'ch3-scroll-cue', targetId: 'chapter-types-header', offsetRatio: 0.12 }
  ].forEach(({ btnId, targetId, offsetRatio }) => {
    const btn = document.getElementById(btnId);
    const targetEl = document.getElementById(targetId);
    if (!btn || !targetEl) return;
    btn.addEventListener('click', () => {
      const targetTop = targetEl.getBoundingClientRect().top + window.scrollY;
      const topOffset = window.innerHeight * offsetRatio;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const destY = Math.max(0, Math.min(maxScroll, targetTop - topOffset));
      window.scrollTo({
        top: destY,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  });

  // =========================================
  // 3-00. 章節 2（02）導線說明卡片：捲動進入視窗時逐字如打字機般一行行呈現
  // =========================================
  const wireCardsSection = document.querySelector('.chapter-wire-cards');
  if (wireCardsSection && !prefersReducedMotion) {
    const leftCards = Array.from(wireCardsSection.querySelectorAll('.wire-card-col--left .wire-card'));
    const rightCards = Array.from(wireCardsSection.querySelectorAll('.wire-card-col--right .wire-card'));
    const orderedWireCards = [];
    const maxRows = Math.max(leftCards.length, rightCards.length);
    for (let r = 0; r < maxRows; r += 1) {
      if (leftCards[r]) orderedWireCards.push(leftCards[r]);
      if (rightCards[r]) orderedWireCards.push(rightCards[r]);
    }

    const wireStates = [];
    orderedWireCards.forEach((card, orderIdx) => {
      const wireBody = card.querySelector('.wire-card-body');
      if (!wireBody) return;

      // 將原先 i18n 追蹤中的文字節點移入隱藏佔位層，兼顧完整高度預留與語系切換同步
      const ghostEl = document.createElement('span');
      ghostEl.className = 'wire-type-ghost';
      ghostEl.setAttribute('aria-hidden', 'true');
      while (wireBody.firstChild) {
        ghostEl.appendChild(wireBody.firstChild);
      }

      const liveEl = document.createElement('span');
      liveEl.className = 'wire-type-live';
      liveEl.setAttribute('data-no-i18n', '');
      const textSpan = document.createElement('span');
      textSpan.className = 'wire-type-text';
      const caretEl = document.createElement('span');
      caretEl.className = 'wire-type-caret';
      caretEl.setAttribute('aria-hidden', 'true');
      liveEl.appendChild(textSpan);
      liveEl.appendChild(caretEl);

      wireBody.appendChild(ghostEl);
      wireBody.appendChild(liveEl);

      wireStates.push({
        card,
        orderIdx,
        ghostEl,
        textSpan,
        caretEl,
        started: false,
        completed: false,
        timerId: null
      });
    });

    function runWireTypewriter(state, startDelayMs = 0) {
      if (state.started) return;
      state.started = true;

      const fullText = state.ghostEl.textContent || '';
      const chars = Array.from(fullText);
      if (!chars.length) {
        state.completed = true;
        return;
      }

      const isEnglish = document.documentElement.classList.contains('lang-en');
      const baseDelayMs = isEnglish ? 21 : 36; // 整體打字機節奏調整為原本 1.5 倍時長
      const CARET_HOLD_MS = 3000;              // 每張圖卡文字跑完後，橘色游標短線停留 3 秒才消失
      let cursor = 0;

      const typeNext = () => {
        if (state.completed) return;
        if (cursor === 0) {
          state.caretEl.classList.add('is-typing');
        }
        cursor += 1;
        state.textSpan.textContent = chars.slice(0, cursor).join('');

        if (cursor >= chars.length) {
          state.completed = true;
          state.timerId = window.setTimeout(() => {
            state.caretEl.classList.remove('is-typing');
            state.timerId = null;
          }, CARET_HOLD_MS);
          return;
        }

        const ch = chars[cursor - 1];
        let stepMs = baseDelayMs;
        if (ch === '。' || ch === '.' || ch === '！' || ch === '？') {
          stepMs += 195;
        } else if (ch === '，' || ch === '、' || ch === ',') {
          stepMs += 105;
        }
        state.timerId = window.setTimeout(typeNext, stepMs);
      };

      if (startDelayMs > 0) {
        state.timerId = window.setTimeout(typeNext, startDelayMs);
      } else {
        typeNext();
      }
    }

    if ('IntersectionObserver' in window) {
      const wireObserver = new IntersectionObserver((entries) => {
        const newlyVisible = entries
          .filter((entry) => entry.isIntersecting)
          .map((entry) => wireStates.find((st) => st.card === entry.target))
          .filter((st) => st && !st.started)
          .sort((a, b) => a.orderIdx - b.orderIdx);

        newlyVisible.forEach((st, batchIdx) => {
          wireObserver.unobserve(st.card);
          runWireTypewriter(st, batchIdx * 330);
        });
      }, {
        rootMargin: '0px 0px -12% 0px',
        threshold: 0.16
      });

      wireStates.forEach((st) => wireObserver.observe(st.card));
    } else {
      wireStates.forEach((st) => {
        st.textSpan.textContent = st.ghostEl.textContent || '';
        st.started = true;
        st.completed = true;
      });
    }

    window.addEventListener('plugin:langchange', () => {
      wireStates.forEach((st) => {
        if (st.timerId !== null) {
          window.clearTimeout(st.timerId);
          st.timerId = null;
        }
        st.caretEl.classList.remove('is-typing');
        const nextFullText = st.ghostEl.textContent || '';
        if (st.completed) {
          st.textSpan.textContent = nextFullText;
        } else if (st.started) {
          st.started = false;
          runWireTypewriter(st, 0);
        }
      });
    });
  }

  // =========================================
  // 3-0. 章節 1（01）滾動驅動標籤雲（原生 sticky 舞台＋rAF 絲滑插值，離線亦 100% 穩定）
  //      先置中聚攏成扇形標籤堆 → 往下滑動時 360° 綻放歸位為整齊 4×3 陣列；往上滑反向聚攏
  // =========================================
  if (hasChapter01) {
    // =========================================
    // 3-0A. 章節 1（01）下滑導引箭頭 ＋ 住宅起火因素統計儀表板（GSAP ScrollTrigger 動態＋更多因素展開）
    // =========================================
    const scrollCueBtn = document.getElementById('why-scroll-cue');
    const safetyLeadEl = document.getElementById('why-safety-lead');
    const fireDashEl = document.getElementById('fire-stats-dashboard');
    const fireMoreBtn = document.getElementById('fire-more-btn');
    const fireMorePanel = document.getElementById('fire-more-panel');

    if (scrollCueBtn && (fireDashEl || safetyLeadEl)) {
      scrollCueBtn.addEventListener('click', () => {
        const targetEl = fireDashEl || safetyLeadEl;
        const targetTop = targetEl.getBoundingClientRect().top + window.scrollY;
        const topOffset = window.innerHeight * 0.05; // 頂部保留約 5vh 留白，完整呈現標題與累積案例圖卡
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        const destY = Math.max(0, Math.min(maxScroll, targetTop - topOffset));
        window.scrollTo({
          top: destY,
          behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
      });
    }

    if (fireMoreBtn && fireMorePanel) {
      fireMoreBtn.addEventListener('click', () => {
        const nextOpen = !fireMorePanel.classList.contains('is-open');
        fireMorePanel.classList.toggle('is-open', nextOpen);
        fireMorePanel.setAttribute('aria-hidden', String(!nextOpen));
        fireMoreBtn.setAttribute('aria-expanded', String(nextOpen));
        fireMoreBtn.textContent = nextOpen ? '− 收合更多因素' : '+ 更多因素（其餘 11.6%）';
        if (typeof ScrollTrigger !== 'undefined') {
          window.setTimeout(() => ScrollTrigger.refresh(), 400);
        }
      });
    }

    // 生成圖一概念之 10×10 圓點矩陣（每卡 100 顆圓點，由下往上點亮）
    const matrixCards = fireDashEl
      ? Array.from(fireDashEl.querySelectorAll('.fire-matrix-card'))
      : [];
    const matrixLitDots = [];
    const canAnimateDash = !!(fireDashEl && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined' && !prefersReducedMotion);

    matrixCards.forEach((card) => {
      const grid = card.querySelector('.fire-dot-matrix');
      const dotCount = parseInt(card.dataset.dotCount, 10) || 0;
      if (!grid) return;

      const frag = document.createDocumentFragment();
      const dots = [];
      for (let i = 0; i < 100; i += 1) {
        const dot = document.createElement('span');
        dot.className = 'fire-dot';
        // 索引 0 為左上角，索引 99 為右下角；由最底列往上點亮 dotCount 顆
        const isLit = i >= 100 - dotCount;
        if (isLit && !canAnimateDash) {
          dot.classList.add('is-lit');
        }
        dots.push(dot);
        frag.appendChild(dot);
      }
      grid.replaceChildren(frag);

      // 依由底列往上、每列由右至左的順序收集要點亮的圓點（供 GSAP 逐顆由右到左點亮）
      const orderedLit = [];
      for (let row = 9; row >= 0; row -= 1) {
        for (let col = 9; col >= 0; col -= 1) {
          const idx = row * 10 + col;
          if (idx >= 100 - dotCount) {
            orderedLit.push(dots[idx]);
          }
        }
      }
      matrixLitDots.push(orderedLit);
    });

    if (canAnimateDash) {
      gsap.registerPlugin(ScrollTrigger);

      const heroCardEl = fireDashEl.querySelector('.fire-bento-hero');
      const metricsCardEl = fireDashEl.querySelector('.fire-bento-metrics');
      const kpisStripEl = document.getElementById('fire-dash-kpis');
      const stemBars = Array.from(fireDashEl.querySelectorAll('.fire-stem-bar'));
      const yearRows = Array.from(fireDashEl.querySelectorAll('.fire-year-row'));
      const peakValueEl = document.getElementById('fire-peak-value');
      const floatBadgeEl = document.getElementById('fire-float-badge');
      const floatValueEl = document.getElementById('fire-float-value');
      const kpiCards = Array.from(fireDashEl.querySelectorAll('.fire-kpi-card'));

      // 提問副標微幅上浮淡入（浮動 vh 位移）
      if (safetyLeadEl) {
        gsap.from('.why-safety-question', {
          y: '2.33vh',
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: safetyLeadEl,
            start: 'top 86%',
            once: true
          }
        });
      }

      // 初始化各區塊起點狀態
      gsap.set(stemBars, { scaleY: 0 });
      yearRows.forEach((row) => {
        const fill = row.querySelector('.fire-hairline-fill');
        if (fill) gsap.set(fill, { width: '0%' });
      });

      if (peakValueEl) peakValueEl.textContent = '4,017 件';
      if (floatBadgeEl) gsap.set(floatBadgeEl, { opacity: 0, scale: 0.94 });
      if (floatValueEl) floatValueEl.textContent = '0.0%';

      matrixCards.forEach((card) => {
        const pctEl = card.querySelector('.fire-bar-pct');
        if (pctEl) pctEl.textContent = '0.0%';
      });

      // 1) Bento 模組 1（累積案例柱線圖＋細線進度＋40.1% 橘標）：滑到該卡片時自動觸發
      if (heroCardEl) {
        const heroTl = gsap.timeline({
          scrollTrigger: {
            trigger: heroCardEl,
            start: 'top 72%',
            once: true
          }
        });

        if (stemBars.length) {
          heroTl.to(stemBars, {
            scaleY: 1,
            duration: 0.75,
            stagger: 0.045,
            ease: 'power2.out'
          }, 0);
        }

        const peakProxy = { val: 4017 };
        heroTl.to(peakProxy, {
          val: 11014,
          duration: 1.5,
          ease: 'none',
          onUpdate: () => {
            if (peakValueEl) {
              peakValueEl.textContent = `${Math.round(peakProxy.val).toLocaleString('en-US')} 件`;
            }
          }
        }, 0);

        yearRows.forEach((row, idx) => {
          const fill = row.querySelector('.fire-hairline-fill');
          const targetW = Number(row.dataset.trackW) || 100;
          if (fill) {
            heroTl.to(fill, {
              width: `${targetW}%`,
              duration: 0.95,
              ease: 'power2.out'
            }, 0.12 + idx * 0.14);
          }
        });

        if (floatBadgeEl) {
          const badgeProxy = { pct: 0 };
          heroTl.to(floatBadgeEl, {
            opacity: 1,
            scale: 1,
            duration: 0.5,
            ease: 'power2.out'
          }, 0.3);
          heroTl.to(badgeProxy, {
            pct: 40.1,
            duration: 1.15,
            ease: 'none',
            onUpdate: () => {
              if (floatValueEl) floatValueEl.textContent = `${badgeProxy.pct.toFixed(1)}%`;
            }
          }, 0.3);
        }
      }

      // 2) Bento 模組 2（三欄 10×10 圓點矩陣）：滑到此區才自動觸發；單卡耗時加倍（2.3s）且點擊任一卡片可獨立重播
      const matrixTimelines = new Array(matrixCards.length).fill(null);

      function playMatrixCard(card, idx, delaySec = 0) {
        if (matrixTimelines[idx]) {
          matrixTimelines[idx].kill();
          matrixTimelines[idx] = null;
        }

        const pctEl = card.querySelector('.fire-bar-pct');
        const targetPct = Number(card.dataset.barPct) || 0;
        const allDots = card.querySelectorAll('.fire-dot');
        const litDots = matrixLitDots[idx] || [];
        const dur = 2.3; // 原本 1.15s 增加一倍至 2.3s

        allDots.forEach((dot) => dot.classList.remove('is-lit'));
        if (pctEl) pctEl.textContent = '0.0%';

        const tl = gsap.timeline({ delay: delaySec });

        if (pctEl) {
          const barProxy = { val: 0 };
          tl.to(barProxy, {
            val: targetPct,
            duration: dur,
            ease: 'none',
            onUpdate: () => {
              pctEl.textContent = `${barProxy.val.toFixed(1)}%`;
            }
          }, 0);
        }

        if (litDots.length) {
          const dotProxy = { count: 0 };
          let litSoFar = 0;
          tl.to(dotProxy, {
            count: litDots.length,
            duration: dur,
            ease: 'none',
            onUpdate: () => {
              const targetIdx = Math.floor(dotProxy.count);
              while (litSoFar < targetIdx && litSoFar < litDots.length) {
                litDots[litSoFar].classList.add('is-lit');
                litSoFar += 1;
              }
            },
            onComplete: () => {
              while (litSoFar < litDots.length) {
                litDots[litSoFar].classList.add('is-lit');
                litSoFar += 1;
              }
            }
          }, 0);
        }

        matrixTimelines[idx] = tl;
      }

      if (metricsCardEl && matrixCards.length) {
        ScrollTrigger.create({
          trigger: metricsCardEl,
          start: 'top 72%',
          once: true,
          onEnter: () => {
            matrixCards.forEach((card, idx) => {
              const rtlDelay = (matrixCards.length - 1 - idx) * 0.24;
              playMatrixCard(card, idx, rtlDelay);
            });
          }
        });

        matrixCards.forEach((card, idx) => {
          card.addEventListener('click', () => {
            playMatrixCard(card, idx, 0);
          });
          card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              playMatrixCard(card, idx, 0);
            }
          });
        });
      }

      // 3) 下半橘色三欄 KPI 數字：機械滾輪式垂直滾動動態（滑到 KPI 橫幅自動觸發，點擊黑框可重播）
      if (kpisStripEl && kpiCards.length) {
        const kpiReelsByCard = [];
        const kpiCardTimelines = new Array(kpiCards.length).fill(null);

        kpiCards.forEach((card) => {
          const numEl = card.querySelector('.fire-kpi-num');
          if (!numEl) {
            kpiReelsByCard.push([]);
            return;
          }

          const targetText = numEl.textContent.trim();
          numEl.setAttribute('aria-label', targetText);

          const frag = document.createDocumentFragment();
          const reels = [];
          let digitOrder = 0;

          Array.from(targetText).forEach((ch) => {
            if (/[0-9]/.test(ch)) {
              const targetDigit = parseInt(ch, 10);
              const slot = document.createElement('span');
              slot.className = 'kpi-roll-slot';
              slot.setAttribute('aria-hidden', 'true');

              const reel = document.createElement('span');
              reel.className = 'kpi-roll-reel';

              // 每位數字先完整滾動一輪（右側位數多轉半輪～一輪，更有機械里程表層次）
              const extraSpins = digitOrder === 0 ? 1 : (digitOrder === 1 ? 1 : 2);
              const sequence = [];
              for (let s = 0; s < extraSpins; s += 1) {
                for (let d = 0; d <= 9; d += 1) {
                  sequence.push(d);
                }
              }
              for (let d = 0; d <= targetDigit; d += 1) {
                sequence.push(d);
              }

              sequence.forEach((d) => {
                const span = document.createElement('span');
                span.className = 'kpi-roll-digit';
                span.textContent = String(d);
                reel.appendChild(span);
              });

              slot.appendChild(reel);
              frag.appendChild(slot);
              reels.push({
                el: reel,
                targetYPercent: -((sequence.length - 1) / sequence.length) * 100
              });
              digitOrder += 1;
            } else {
              const staticEl = document.createElement('span');
              staticEl.className = 'kpi-roll-static';
              staticEl.setAttribute('aria-hidden', 'true');
              staticEl.textContent = ch;
              frag.appendChild(staticEl);
            }
          });

          numEl.replaceChildren(frag);
          kpiReelsByCard.push(reels);
        });

        function playKpiRoll(idx, delaySec = 0) {
          if (kpiCardTimelines[idx]) {
            kpiCardTimelines[idx].kill();
            kpiCardTimelines[idx] = null;
          }
          const reels = kpiReelsByCard[idx] || [];
          if (!reels.length) return;

          const tl = gsap.timeline({ delay: delaySec });
          reels.forEach((item, dIdx) => {
            gsap.set(item.el, { yPercent: 0 });
            tl.to(item.el, {
              yPercent: item.targetYPercent,
              duration: 1.05 + dIdx * 0.22,
              ease: 'power3.out'
            }, dIdx * 0.08);
          });
          kpiCardTimelines[idx] = tl;
        }

        ScrollTrigger.create({
          trigger: kpisStripEl,
          start: 'top 82%',
          once: true,
          onEnter: () => {
            kpiCards.forEach((_, idx) => {
              playKpiRoll(idx, idx * 0.14);
            });
          }
        });

        kpiCards.forEach((card, idx) => {
          const box = card.querySelector('.fire-kpi-box');
          if (!box) return;
          box.addEventListener('click', () => {
            playKpiRoll(idx, 0);
          });
        });
      }

      window.addEventListener('load', () => {
        ScrollTrigger.refresh();
      });
    }

    // =========================================
    // 3-0B. 章節 1（01）下拉選單式：電氣火災「起火設備與部位」圓餅圖＋進度條互動
    // =========================================
    const elecSection = document.getElementById('elec-breakdown-section');
    const elecTrigger = document.getElementById('elec-dropdown-trigger');
    const elecPanel = document.getElementById('elec-dropdown-panel');
    const elecPieDotsWrap = document.getElementById('elec-pie-dots');
    const elecPieCaption = document.getElementById('elec-pie-caption');
    const elecBarItems = elecSection
      ? Array.from(elecSection.querySelectorAll('.elec-bar-item'))
      : [];

    if (elecSection && elecTrigger && elecPanel) {
      // 生成 10×10 方形圓點矩陣（與上方點陣圖同款，每點代表 1% 佔比，由底列往上、每列由右至左依序點亮）
      const elecPieDots = [];
      if (elecPieDotsWrap) {
        const gridDots = [];
        const frag = document.createDocumentFragment();
        for (let i = 0; i < 100; i += 1) {
          const dot = document.createElement('span');
          dot.className = 'elec-pie-dot';
          gridDots.push(dot);
          frag.appendChild(dot);
        }
        elecPieDotsWrap.replaceChildren(frag);

        for (let row = 9; row >= 0; row -= 1) {
          for (let col = 9; col >= 0; col -= 1) {
            const idx = row * 10 + col;
            const dot = gridDots[idx];
            dot.style.setProperty('--dot-delay', `${(-elecPieDots.length * 0.028).toFixed(3)}s`);
            elecPieDots.push(dot);
          }
        }
      }

      let currentPiePct = 0;
      let pieAnimRaf = null;

      function applyPieState(pct, name) {
        const clamped = Math.max(0, Math.min(100, pct));
        currentPiePct = clamped;
        const litCount = Math.round(clamped);
        for (let i = 0; i < elecPieDots.length; i += 1) {
          elecPieDots[i].classList.toggle('is-lit', i < litCount);
        }
        if (elecPieCaption && name) {
          const nameEl = elecPieCaption.querySelector('.elec-pie-caption-name');
          const pctEl = elecPieCaption.querySelector('.elec-pie-caption-pct');
          if (nameEl) nameEl.textContent = name;
          if (pctEl) pctEl.textContent = `${clamped.toFixed(1)}%`;
        }
      }

      function animatePiePercentage(targetPct, name, durationMs = 560) {
        if (pieAnimRaf !== null) {
          window.cancelAnimationFrame(pieAnimRaf);
          pieAnimRaf = null;
        }
        const safeTarget = Math.max(0, Math.min(100, targetPct));
        if (prefersReducedMotion || durationMs <= 0) {
          applyPieState(safeTarget, name);
          return;
        }
        const startPct = currentPiePct;
        const startTime = performance.now();
        const step = (now) => {
          const t = Math.min(1, (now - startTime) / durationMs);
          const eased = 1 - Math.pow(1 - t, 3);
          const nextPct = startPct + (safeTarget - startPct) * eased;
          applyPieState(nextPct, name);
          if (t < 1) {
            pieAnimRaf = window.requestAnimationFrame(step);
          } else {
            pieAnimRaf = null;
            applyPieState(safeTarget, name);
          }
        };
        pieAnimRaf = window.requestAnimationFrame(step);
      }

      function getItemDisplayName(item) {
        const labelEl = item.querySelector('.elec-bar-label');
        return (labelEl && labelEl.textContent.trim()) || item.dataset.elecName || '';
      }

      function selectElecItem(targetItem) {
        elecBarItems.forEach((item) => {
          const active = item === targetItem;
          item.classList.toggle('is-active', active);
          const btn = item.querySelector('.elec-bar-btn');
          if (btn) btn.setAttribute('aria-expanded', String(active));
        });
        const pct = parseFloat(targetItem.dataset.elecPct) || 0;
        const name = getItemDisplayName(targetItem);
        animatePiePercentage(pct, name, 560);
      }

      const elecPieStage = document.getElementById('elec-pie-stage');
      if (elecPieStage && elecBarItems.length) {
        const cycleElecPie = () => {
          const curIdx = elecBarItems.findIndex((item) => item.classList.contains('is-active'));
          const nextIdx = (curIdx + 1) % elecBarItems.length;
          selectElecItem(elecBarItems[nextIdx]);
        };
        elecPieStage.addEventListener('click', cycleElecPie);
        elecPieStage.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            cycleElecPie();
          }
        });
      }

      elecTrigger.addEventListener('click', () => {
        const nextOpen = !elecSection.classList.contains('is-open');
        elecSection.classList.toggle('is-open', nextOpen);
        elecTrigger.setAttribute('aria-expanded', String(nextOpen));
        elecPanel.setAttribute('aria-hidden', String(!nextOpen));

        if (nextOpen) {
          const activeItem = elecBarItems.find((el) => el.classList.contains('is-active')) || elecBarItems[0];
          if (activeItem) {
            const pct = parseFloat(activeItem.dataset.elecPct) || 59.0;
            const name = getItemDisplayName(activeItem) || '電器產品本體';
            // 展開時從 0% 順時針點亮 100 顆圓點至目標佔比，並讓三條進度條同步伸縮進場
            if (!prefersReducedMotion) {
              applyPieState(0, name);
              elecBarItems.forEach((item) => {
                const fill = item.querySelector('.elec-bar-fill');
                if (fill) fill.style.width = '0%';
              });
              window.requestAnimationFrame(() => {
                window.requestAnimationFrame(() => {
                  animatePiePercentage(pct, name, 1050);
                  elecBarItems.forEach((item) => {
                    const fill = item.querySelector('.elec-bar-fill');
                    if (fill) {
                      const pctVal = fill.dataset.elecFill || item.dataset.elecPct || 0;
                      fill.style.width = `${pctVal}%`;
                    }
                  });
                });
              });
            } else {
              applyPieState(pct, name);
            }
          }
        } else {
          animatePiePercentage(0, '', 0);
        }

        if (typeof ScrollTrigger !== 'undefined') {
          window.setTimeout(() => ScrollTrigger.refresh(), 460);
        }
      });

      elecBarItems.forEach((item) => {
        const btn = item.querySelector('.elec-bar-btn');
        if (!btn) return;
        btn.addEventListener('click', () => {
          selectElecItem(item);
        });
      });
    }

    const whySection = document.getElementById('why-cloud-section');
    const whyGrid = document.getElementById('why-cloud-grid');
    const whyPills = whyGrid ? Array.from(whyGrid.querySelectorAll('.why-pill')) : [];

    if (whySection && whyGrid && whyPills.length && !prefersReducedMotion) {
      // 為 12 顆膠囊設定聚攏狀態：全部維持 0° 正立水平置中疊合（由最前方的 WHY 居中壓陣），往下滑再錯峰展開為 4×3 陣列
      const clusterPresets = [
        { jx: 0, jy: 0, rot: 0, scale: 0.90, z: 4,  stagger: 0.00 },
        { jx: 0, jy: 0, rot: 0, scale: 0.96, z: 10, stagger: 0.08 },
        { jx: 0, jy: 0, rot: 0, scale: 0.90, z: 5,  stagger: 0.02 },
        { jx: 0, jy: 0, rot: 0, scale: 0.94, z: 11, stagger: 0.10 },
        { jx: 0, jy: 0, rot: 0, scale: 0.92, z: 8,  stagger: 0.16 },
        { jx: 0, jy: 0, rot: 0, scale: 0.94, z: 12, stagger: 0.11 },
        { jx: 0, jy: 0, rot: 0, scale: 0.90, z: 6,  stagger: 0.04 },
        { jx: 0, jy: 0, rot: 0, scale: 1.00, z: 14, stagger: 0.14 },
        { jx: 0, jy: 0, rot: 0, scale: 0.90, z: 7,  stagger: 0.01 },
        { jx: 0, jy: 0, rot: 0, scale: 0.92, z: 9,  stagger: 0.09 },
        { jx: 0, jy: 0, rot: 0, scale: 0.92, z: 3,  stagger: 0.18 },
        { jx: 0, jy: 0, rot: 0, scale: 0.95, z: 13, stagger: 0.06 }
      ];

      // 快取每顆膠囊聚攏到容器中央所需的 (x, y) 偏移量（僅於初始化與 resize 讀取，動畫期間零 reflow）
      let pillOffsets = [];
      function measureClusterOffsets() {
        const gridW = whyGrid.offsetWidth;
        const gridH = whyGrid.offsetHeight;
        // 窄螢幕縮減聚攏隨機擴散振幅，避免膠囊超出卡片左右邊界
        const jitterScale = window.innerWidth <= 767 ? 0.42 : (window.innerWidth <= 1024 ? 0.72 : 1);
        pillOffsets = whyPills.map((pill, idx) => {
          const preset = clusterPresets[idx % clusterPresets.length];
          pill.style.zIndex = String(preset.z);
          const pillCenterX = pill.offsetLeft + pill.offsetWidth / 2;
          const pillCenterY = pill.offsetTop + pill.offsetHeight / 2;
          return {
            x: gridW / 2 - pillCenterX + (preset.jx * jitterScale / 100) * window.innerWidth,
            y: gridH / 2 - pillCenterY + (preset.jy * jitterScale / 100) * window.innerHeight,
            rot: preset.rot,
            scale: preset.scale,
            stagger: preset.stagger
          };
        });
      }

      function getTargetProgress() {
        return whySection.classList.contains('is-expanded') ? 1 : 0;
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

      function animateCloud() {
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

      whySection.addEventListener('click', (event) => {
        if (event.target.closest('.why-pill--question')) return;
        whySection.classList.toggle('is-expanded');
        animateCloud();
      });
      window.addEventListener('resize', () => {
        measureClusterOffsets();
        applyCloudTransforms(curProgress);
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
      const flipTimers = new Set();

      // 統一管理短暫動畫計時器，避免快速連點時殘留舊狀態
      function scheduleFlipTimer(fn, delayMs) {
        const id = window.setTimeout(() => {
          flipTimers.delete(id);
          fn();
        }, delayMs);
        flipTimers.add(id);
        return id;
      }

      function clearTransientFlipStates() {
        flipTimers.forEach((id) => window.clearTimeout(id));
        flipTimers.clear();
        accordionItems.forEach((el) => {
          el.classList.remove('is-flipping-open', 'is-flap-sweep', 'is-pushed-wave');
          el.style.removeProperty('--wave-delay');
        });
      }

      function setAccordionOpen(item, open) {
        const headerBtn = item.querySelector('.why-accordion-header');
        const panel = item.querySelector('.why-accordion-panel');
        item.classList.toggle('is-open', open);
        if (headerBtn) headerBtn.setAttribute('aria-expanded', String(open));
        if (panel) panel.setAttribute('aria-hidden', String(!open));
      }

      // 觸發「3D 翻牌彈入」與「下方列依序被下推的速度波浪」
      function triggerFlipFeedback(targetItem) {
        if (prefersReducedMotion || !targetItem) return;

        // 1. 標題列翻牌衝擊動畫（透過重排強制重播）
        targetItem.classList.remove('is-flipping-open');
        void targetItem.offsetWidth;
        targetItem.classList.add('is-flipping-open');
        scheduleFlipTimer(() => {
          targetItem.classList.remove('is-flipping-open');
        }, 420);

        // 2. 找出位於目標列下方的前 5 筆可見列，依序錯開 24ms 觸發下壓翻動波浪
        const visibleItems = accordionItems.filter((el) => !el.hidden);
        const startPos = visibleItems.indexOf(targetItem);
        if (startPos >= 0) {
          const downstream = visibleItems.slice(startPos + 1, startPos + 6);
          downstream.forEach((row, offset) => {
            row.classList.remove('is-pushed-wave');
            row.style.setProperty('--wave-delay', `${offset * 24}ms`);
            void row.offsetWidth;
            row.classList.add('is-pushed-wave');
            scheduleFlipTimer(() => {
              row.classList.remove('is-pushed-wave');
              row.style.removeProperty('--wave-delay');
            }, 420 + offset * 24);
          });
        }
      }

      // 切換主題篩選（ALL / #用電安全 / #日常保養 / #出國必備）並更新左側索引筆數
      function applyWhyFilter(tag) {
        clearTransientFlipStates();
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
          if (typeof ScrollTrigger !== 'undefined') {
            ScrollTrigger.refresh();
          }
        });
      });

      // 高速衝刺下滑至目標 Y（420ms 四次方緩出 easeOutQuart：起手極具速度感、到位急停煞車）
      function fastSmoothScrollTo(destY, { durationMs = 420, onProgress = null, onComplete = null } = {}) {
        if (scrollAnimId !== null) {
          cancelAnimationFrame(scrollAnimId);
          scrollAnimId = null;
        }
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        const targetY = Math.max(0, Math.min(maxScroll, destY));

        if (prefersReducedMotion) {
          window.scrollTo(0, targetY);
          if (onProgress) onProgress(1);
          if (onComplete) onComplete();
          return;
        }

        const startY = window.scrollY;
        const delta = targetY - startY;
        const startTime = performance.now();

        function stepScroll(now) {
          const t = Math.min(1, (now - startTime) / durationMs);
          // easeOutQuart：初速比原本三次方更快 33%，呈現俐落下衝＋急停煞車
          const eased = 1 - Math.pow(1 - t, 4);
          window.scrollTo(0, startY + delta * eased);
          if (onProgress) onProgress(t);
          if (t < 1) {
            scrollAnimId = requestAnimationFrame(stepScroll);
          } else {
            scrollAnimId = null;
            if (onComplete) onComplete();
          }
        }

        scrollAnimId = requestAnimationFrame(stepScroll);
      }

      // 點擊任一條標題長條：單開手風琴模式＋3D 翻牌展開與下方列下推速度波
      accordionItems.forEach((item) => {
        const headerBtn = item.querySelector('.why-accordion-header');
        if (!headerBtn) return;
        headerBtn.addEventListener('click', () => {
          const willOpen = !item.classList.contains('is-open');
          clearTransientFlipStates();
          accordionItems.forEach((other) => {
            setAccordionOpen(other, other === item ? willOpen : false);
          });
          if (willOpen) {
            triggerFlipFeedback(item);
          }
          if (typeof ScrollTrigger !== 'undefined') {
            window.setTimeout(() => ScrollTrigger.refresh(), 440);
          }
        });
      });

      // 點擊上方 4×3 標籤雲的任一問題膠囊：
      // 1. 先高速衝刺下滑並沿途觸發經過列的翻牌連拍（Split-Flap Sweep）
      // 2. 即將抵達目標列瞬間（進度 62%）才立體翻開目標 WHY，完整看見翻牌與下推速度感
      questionPills.forEach((pill) => {
        pill.addEventListener('click', () => {
          const idx = parseInt(pill.dataset.whyIdx, 10);
          const targetItem = accordionItems[idx];
          if (!targetItem) return;

          applyWhyFilter('all');

          // 先收起全部題目，確保目標列 Y 座標精準且在抵達瞬間再翻開
          accordionItems.forEach((item) => {
            setAccordionOpen(item, false);
          });

          const sectionTop = accordionSection.getBoundingClientRect().top + window.scrollY;
          const filterBarH = filterBarEl ? filterBarEl.offsetHeight : 0;
          const headerEl = targetItem.querySelector('.why-accordion-header');
          const headerHeight = headerEl ? headerEl.offsetHeight : window.innerHeight * 0.0806;
          const topMargin = window.innerHeight * 0.14; // 避開頂部固定 Logo / Menu
          const finalY = sectionTop + filterBarH + idx * headerHeight - topMargin;

          // 沿途翻牌連拍：由第 0 列高速掃掠至目標列前 1 列（間隔約 22ms～34ms）
          if (!prefersReducedMotion && idx > 0) {
            const stepDelay = Math.min(34, Math.max(18, Math.round(210 / idx)));
            for (let i = 0; i < idx; i += 1) {
              const row = accordionItems[i];
              scheduleFlipTimer(() => {
                row.classList.remove('is-flap-sweep');
                void row.offsetWidth;
                row.classList.add('is-flap-sweep');
                scheduleFlipTimer(() => {
                  row.classList.remove('is-flap-sweep');
                }, 230);
              }, 70 + i * stepDelay);
            }
          }

          let hasFlippedOpen = false;
          function openTargetWithFlip() {
            if (hasFlippedOpen) return;
            hasFlippedOpen = true;
            setAccordionOpen(targetItem, true);
            triggerFlipFeedback(targetItem);
            if (typeof ScrollTrigger !== 'undefined') {
              scheduleFlipTimer(() => ScrollTrigger.refresh(), 440);
            }
          }

          fastSmoothScrollTo(finalY, {
            durationMs: 420,
            onProgress: (t) => {
              // 捲動進入尾段急停瞬間觸發目標列 3D 翻牌展開
              if (t >= 0.62) {
                openTargetWithFlip();
              }
            },
            onComplete: () => {
              openTargetWithFlip();
            }
          });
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

        const baseSpeed = Math.max(32, 58 * ((window.innerWidth || 1728) / 1728));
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
          const spreadScale = (window.innerWidth || 1728) <= 767 ? 1.55 : ((window.innerWidth || 1728) <= 1024 ? 1.2 : 1);
          let xVw = 0;
          let outerScale = 1;
          let innerScale = 1;
          let ringOpacity = 1;
          let ringScale = 1;
          let cardOpacity = 1;

          if (abs <= 1) {
            // 中央（0）↔ 內側次圓（±1）：0 → ±315w、450w → 270w、內橘圓 270w → 180w
            xVw = sign * lerp(0, 18.23 * spreadScale, abs);
            outerScale = lerp(1, 0.6, abs);
            innerScale = lerp(1, 1.1111, abs);
            ringScale = lerp(1, 1.042, abs);
            ringOpacity = 1;
          } else if (abs <= 2) {
            // 內側次圓（±1）↔ 外側小圓（±2）：±315w → ±465w、270w → 180w、內橘圓 180w → 135w
            const t = abs - 1;
            xVw = sign * lerp(18.23 * spreadScale, 26.91 * spreadScale, t);
            outerScale = lerp(0.6, 0.4, t);
            innerScale = lerp(1.1111, 1.25, t);
            ringScale = 1.042;
            ringOpacity = Math.max(0, 1 - t / 0.62);
          } else {
            // 外側小圓（±2）↔ 收進後方淡出（±3）
            const t = abs - 2;
            xVw = sign * lerp(26.91 * spreadScale, 29.5 * spreadScale, t);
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
          // 1 張卡的基準拖曳距離對齊設計稿中央與次圓間距；手機端依比例調整靈敏度
          const unitRatio = (window.innerWidth || 1728) <= 767 ? 0.28 : 0.1823;
          const dragUnitPx = Math.max(100, window.innerWidth * unitRatio);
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

      // 初始化定位於 TYPE-A，視窗跨越桌機／手機斷點時同步重算圓盤展開間距
      updateCardsLayout();
      window.addEventListener('resize', updateCardsLayout);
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
    // 8. 章節 01 ↔ 02 ↔ 03 Layered Parallax Scroll 深度疊卡轉場與章節入口自動定位
    //    - 往下滑進 02 時：01 黑底板以視差放慢下沉 (+38vh) 並內縮至 0.88，02 灰底板向上覆蓋收起 01
    //    - 往下滑進 03 時：02 灰底板以視差放慢下沉 (+38vh) 並內縮至 0.88，03 橘底板向上覆蓋收起 02
    //    - 由 ?id=1 或 ?id=2 進入時自動定位於對應章節頂端，往回滑可順暢展開上一章節
    // =========================================
    if (sheet02El && deck03El && sheet03El) {
      if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        if (!prefersReducedMotion) {
          if (sheet01El && deck02El) {
            gsap.to(sheet01El, {
              scale: 0.88,
              y: () => window.innerHeight * 0.38,
              ease: 'none',
              scrollTrigger: {
                trigger: deck02El,
                start: 'top 78%',
                end: 'top top',
                scrub: 0.25,
                invalidateOnRefresh: true,
                // 往回滑回章節 1 時清除 transform，確保內部 .why-cloud-stage 的 position: sticky 正常作用
                onLeaveBack: () => gsap.set(sheet01El, { clearProps: 'transform' })
              }
            });
          }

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

          if (deck04El) {
            // 章節 3 滑到底後固定於原地並保留約 3 下滾輪（270px）停頓緩衝，滑第 3 下才開始由章節 4 白色背板向上覆蓋
            const CH4_SCROLL_HOLD = 270;
            gsap.to(sheet03El, {
              y: () => window.innerHeight + CH4_SCROLL_HOLD,
              ease: 'none',
              scrollTrigger: {
                trigger: deck04El,
                start: `top-=${CH4_SCROLL_HOLD} bottom`,
                end: 'top top',
                scrub: true,
                invalidateOnRefresh: true
              }
            });
          }
        }

        // 捲動跨入／離開各章節時同步更新頁面標題與網址參數
        function syncActiveChapterMeta(activeId, label) {
          document.title = `PLUG IN - ${label}`;
          syncMenuChapterActive(activeId);
          try {
            const nextUrl = `${window.location.pathname}?id=${activeId}`;
            window.history.replaceState(null, '', nextUrl);
          } catch (_) {
            // 避免 file:// 協定下部分瀏覽器拋出 SecurityError
          }
        }

        if (sheet01El && deck02El) {
          ScrollTrigger.create({
            trigger: sheet02El,
            start: 'top 45%',
            end: 'bottom top',
            onEnter: () => syncActiveChapterMeta('1', '章節 2'),
            onEnterBack: () => syncActiveChapterMeta('1', '章節 2'),
            onLeaveBack: () => syncActiveChapterMeta('featured', '章節 1')
          });
        }

        ScrollTrigger.create({
          trigger: sheet03El,
          start: 'top 45%',
          end: 'bottom top',
          onEnter: () => syncActiveChapterMeta('2', '章節 3'),
          onEnterBack: () => syncActiveChapterMeta('2', '章節 3'),
          onLeaveBack: () => syncActiveChapterMeta('1', '章節 2')
        });

        if (deck04El && sheet04El) {
          ScrollTrigger.create({
            trigger: deck04El,
            start: 'top 45%',
            end: 'bottom top',
            onEnter: () => syncActiveChapterMeta('3', '章節 4'),
            onEnterBack: () => syncActiveChapterMeta('3', '章節 4'),
            onLeaveBack: () => syncActiveChapterMeta('2', '章節 3')
          });
        }
      }

      // 若由 info.html 直接點擊章節 2（?id=1）、章節 3（?id=2）或章節 4（?id=3）進入，
      // 先在隱藏狀態下等字體就緒、完成精準定位與 ScrollTrigger 校準後再淡入，徹底消除閃屏與二次亂跳
      const initialDeckEl = chapterId === '3'
        ? deck04El
        : (chapterId === '2' ? deck03El : (chapterId === '1' ? deck02El : null));
      if (initialDeckEl) {
        const scrollToInitialChapter = () => {
          const deckTop = initialDeckEl.getBoundingClientRect().top + window.scrollY;
          // 章節 4 為全白滿版背板（本身已有 14vh 頂部內距），直接貼齊頂端；章節 2 / 3 保留 14vh 黑帶
          const topOffset = initialDeckEl === deck04El ? 0 : window.innerHeight * 0.14;
          window.scrollTo({ top: Math.max(0, deckTop - topOffset), behavior: 'instant' });
          if (typeof ScrollTrigger !== 'undefined') {
            ScrollTrigger.refresh();
          }
        };

        let isRevealed = false;
        const finishBootAndReveal = () => {
          if (isRevealed) return;
          isRevealed = true;
          scrollToInitialChapter();
          requestAnimationFrame(() => {
            scrollToInitialChapter();
            document.documentElement.classList.remove('is-chapter-booting');
          });
        };

        // 先定位一次，再等字體就緒（最多等 380ms 避免離線卡住）後精準校正並平滑淡入
        scrollToInitialChapter();
        const fontsReady = (document.fonts && document.fonts.ready)
          ? document.fonts.ready
          : Promise.resolve();
        const fallbackTimer = new Promise((resolve) => window.setTimeout(resolve, 380));

        Promise.race([fontsReady, fallbackTimer]).then(finishBootAndReveal);
        // 雙重保險：確保任何情境下 500ms 內必定顯示
        window.setTimeout(finishBootAndReveal, 500);
      } else {
        document.documentElement.classList.remove('is-chapter-booting');
      }
    }
  }

  // =========================================
  // 9. 固定右下角：四段式返回章節／架構頁圓形進度按鈕（直徑 90w、距右 80w、距底 40h）
  //    - 外圈品牌橘進度環隨整頁四章節閱讀進度順時針填滿（0% → 100%）
  //    - 點擊採四段式依序停留：
  //      • 第 4 段（章節 4）→ 停留在章節 3 頂部（返回章節 3）
  //      • 第 3 段（章節 3）→ 停留在章節 2 頂部（返回章節 2）
  //      • 第 2 段（章節 2）→ 停留在章節 1 頂部（返回章節 1）
  //      • 第 1 段（章節 1）→ 切換為「返回架構頁」圖示，點擊導向 ./info.html?view=board
  //    - 同步偵測章節 4 全白背板是否已滑至頂部導覽列，動態反轉右上漢堡選單第三條短線色彩
  // =========================================
  const chapterTopBtn = document.getElementById('chapter-top-btn');
  const chapterTopProgressEl = document.getElementById('chapter-top-progress');
  const chapterTopTooltipEl = document.getElementById('chapter-top-tooltip');

  if (chapterTopBtn && chapterTopProgressEl) {
    const OVERVIEW_URL = './info.html?view=board';
    const progressRadius = parseFloat(chapterTopProgressEl.getAttribute('r')) || 38;
    const progressCircumference = 2 * Math.PI * progressRadius;
    chapterTopProgressEl.style.strokeDasharray = `${progressCircumference.toFixed(2)}`;
    chapterTopProgressEl.style.strokeDashoffset = `${progressCircumference.toFixed(2)}`;
    chapterTopProgressEl.style.strokeOpacity = '0';

    let topBtnRafId = null;
    let lastTopLabel = '';
    let lastOverviewMode = null;

    function getStageNavigationState() {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const vh = window.innerHeight || 1;
      const maxScrollY = Math.max(1, document.documentElement.scrollHeight - vh);
      const overallProgress = Math.min(1, Math.max(0, scrollY / maxScrollY));

      if (isDeckMode && deck02El && deck03El) {
        const topOffset = vh * 0.14;
        const deck02Top = deck02El.getBoundingClientRect().top + scrollY;
        const deck03Top = deck03El.getBoundingClientRect().top + scrollY;
        const ch2EnterY = deck02Top - vh * 0.45;
        const ch3EnterY = deck03Top - vh * 0.45;
        const ch2TopY = Math.max(0, deck02Top - topOffset);
        const ch3TopY = Math.max(0, deck03Top - topOffset);

        if (deck04El) {
          const deck04Top = deck04El.getBoundingClientRect().top + scrollY;
          const ch4EnterY = deck04Top - vh * 0.45;
          // 第 4 段（章節 4）→ 先停留在第 3 段（章節 3 頂部）
          if (scrollY >= ch4EnterY) {
            return {
              isOverview: false,
              label: '返回章節 3',
              targetY: ch3TopY,
              progress: overallProgress
            };
          }
        }

        // 第 3 段（章節 3）→ 停留在第 2 段（章節 2 頂部）
        if (scrollY >= ch3EnterY) {
          return {
            isOverview: false,
            label: '返回章節 2',
            targetY: ch2TopY,
            progress: overallProgress
          };
        }

        // 第 2 段（章節 2）→ 返回第 1 章（章節 1 頂部）
        if (scrollY >= ch2EnterY) {
          return {
            isOverview: false,
            label: '返回章節 1',
            targetY: 0,
            progress: overallProgress
          };
        }

        // 第 1 段（章節 1）→ 切換為「返回架構頁」
        return {
          isOverview: true,
          label: '返回架構頁',
          targetY: null,
          progress: overallProgress
        };
      }

      const topThreshold = Math.max(110, vh * 0.14);
      if (scrollY > topThreshold) {
        return {
          isOverview: false,
          label: `返回${primaryData.chapterLabel || '章節'}頂部`,
          targetY: 0,
          progress: overallProgress
        };
      }

      return {
        isOverview: true,
        label: '返回架構頁',
        targetY: null,
        progress: overallProgress
      };
    }

    function renderChapterTopButton() {
      topBtnRafId = null;
      const state = getStageNavigationState();
      const dashOffset = progressCircumference * (1 - state.progress);
      chapterTopProgressEl.style.strokeDashoffset = dashOffset.toFixed(2);
      chapterTopProgressEl.style.strokeOpacity = state.progress > 0.002 ? '1' : '0';

      if (deck04El) {
        const isOverCh4 = deck04El.getBoundingClientRect().top <= (window.innerHeight || 1) * 0.1;
        document.body.classList.toggle('is-chapter-04-active', isOverCh4);
      }

      if (!chapterTopBtn.classList.contains('is-visible')) {
        chapterTopBtn.classList.add('is-visible');
      }

      if (state.isOverview !== lastOverviewMode) {
        lastOverviewMode = state.isOverview;
        chapterTopBtn.classList.toggle('is-overview-mode', state.isOverview);
      }

      if (state.label !== lastTopLabel) {
        lastTopLabel = state.label;
        chapterTopBtn.setAttribute('aria-label', state.label);
        chapterTopBtn.setAttribute('title', state.label);
        if (chapterTopTooltipEl) {
          chapterTopTooltipEl.textContent = state.label;
        }
      }
    }

    function scheduleChapterTopUpdate() {
      if (topBtnRafId !== null) return;
      topBtnRafId = window.requestAnimationFrame(renderChapterTopButton);
    }

    chapterTopBtn.addEventListener('click', () => {
      const state = getStageNavigationState();
      chapterTopBtn.blur();
      if (state.isOverview) {
        window.location.href = OVERVIEW_URL;
        return;
      }
      window.scrollTo({
        top: state.targetY,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });

    window.addEventListener('scroll', scheduleChapterTopUpdate, { passive: true });
    window.addEventListener('resize', scheduleChapterTopUpdate);
    window.addEventListener('load', scheduleChapterTopUpdate);
    scheduleChapterTopUpdate();
  }
});
