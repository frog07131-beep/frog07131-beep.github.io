document.addEventListener('DOMContentLoaded', () => {
  const sheet04El = document.getElementById('chapter-sheet-04');
  if (!sheet04El) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // =========================================
  // 1. Hero 三顆主題膠囊標籤（切換選取態並平滑導向對應區塊）
  // =========================================
  const heroPills = Array.from(document.querySelectorAll('#chapter-labels-04 .chapter-pill'));
  heroPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      heroPills.forEach((el) => el.classList.toggle('is-active', el === pill));
      const selector = pill.dataset.scrollTarget;
      const targetEl = selector ? document.querySelector(selector) : null;
      if (targetEl) {
        const destY = Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.12);
        window.scrollTo({ top: destY, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    });
  });

  // =========================================
  // 3. 區塊一：商品行銷圖 4 張輪播
  // =========================================
  const carouselViewport = document.getElementById('ch4-carousel-viewport');
  const carouselTrack = document.getElementById('ch4-carousel-track');
  const carouselDots = Array.from(document.querySelectorAll('#ch4-carousel-dots .ch4-dot'));
  const prevSlideBtn = document.getElementById('ch4-carousel-prev');
  const nextSlideBtn = document.getElementById('ch4-carousel-next');

  if (carouselViewport && carouselTrack && carouselDots.length) {
    const totalSlides = carouselDots.length;
    let slideIdx = 0;
    let autoplayTimer = null;
    let swipeStartX = 0;
    let isSwiping = false;

    function goToSlide(nextIndex) {
      slideIdx = ((nextIndex % totalSlides) + totalSlides) % totalSlides;
      carouselTrack.style.transform = `translate3d(-${slideIdx * 100}%, 0, 0)`;
      carouselDots.forEach((dot, idx) => {
        const active = idx === slideIdx;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', String(active));
      });
    }

    function startAutoplay() {
      if (prefersReducedMotion || autoplayTimer !== null) return;
      autoplayTimer = window.setInterval(() => goToSlide(slideIdx + 1), 5200);
    }

    function stopAutoplay() {
      if (autoplayTimer === null) return;
      window.clearInterval(autoplayTimer);
      autoplayTimer = null;
    }

    carouselDots.forEach((dot) => {
      dot.addEventListener('click', () => {
        goToSlide(parseInt(dot.dataset.slide, 10) || 0);
      });
    });

    if (prevSlideBtn) prevSlideBtn.addEventListener('click', () => goToSlide(slideIdx - 1));
    if (nextSlideBtn) nextSlideBtn.addEventListener('click', () => goToSlide(slideIdx + 1));

    carouselViewport.addEventListener('mouseenter', stopAutoplay);
    carouselViewport.addEventListener('mouseleave', startAutoplay);
    carouselViewport.addEventListener('focusin', stopAutoplay);
    carouselViewport.addEventListener('focusout', startAutoplay);

    carouselViewport.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      isSwiping = true;
      swipeStartX = e.clientX;
    });

    carouselViewport.addEventListener('pointerup', (e) => {
      if (!isSwiping) return;
      isSwiping = false;
      const deltaX = e.clientX - swipeStartX;
      if (Math.abs(deltaX) > 40) {
        goToSlide(deltaX < 0 ? slideIdx + 1 : slideIdx - 1);
      }
    });

    goToSlide(0);
    startAutoplay();
  }

  // =========================================
  // 4. 區塊二：Analogue 風格 2×2 四視圖點擊詳細介紹 Modal
  // =========================================
  const CH4_VIEWS = [
    {
      id: 'front',
      kicker: 'VIEW 01 / 04 · FRONT FACE',
      title: '正視圖 Front — 多國泛用 AC 插孔面',
      lead: '正面集合全球常見插頭幾何開孔，透過複合銅片結構讓美、歐、英、澳規插頭都能穩定插入供電。',
      points: [
        '<strong>多規複合孔位</strong>：同時支援 Type-A/B 扁腳、Type-C 圓腳、Type-G 英規與 Type-I 八字插頭。',
        '<strong>高彈性磷青銅夾片</strong>：提升插拔緊密度，減少接觸不良導致的異常升溫。',
        '<strong>雙極兒童安全保護門</strong>：必須雙腳同時施力才能推開擋片，防止單孔異物誤插。'
      ]
    },
    {
      id: 'side',
      kicker: 'VIEW 02 / 04 · SIDE FACE',
      title: '側視圖 Side — 三組獨立滑動推桿面',
      lead: '機身右側配置 EU、AUS、UK 三條獨立滑軌與立體圓角黑色推鈕，並清晰絲印國際電壓與最大負載資訊。',
      points: [
        '<strong>三軌互斥機械鎖定</strong>：單手向前推到底即自動卡扣固定，插入牆面插座時插腳不會縮回。',
        '<strong>規格絲印一目了然</strong>：清楚標示 Max.10A / Max.2500W / 100-250V~ 額定範圍。',
        '<strong>壓按解鎖快速收納</strong>：使用完畢輕推解鎖即可將金屬插腳平整收回機身內。'
      ]
    },
    {
      id: 'rear',
      kicker: 'VIEW 03 / 04 · REAR FACE',
      title: '後視圖 Rear — 可伸縮多國插腳面',
      lead: '背面整合英規三腳、美澳扁腳與歐規雙圓腳三組金屬插腳模組，平時完全平整隱藏於機身內不刮傷行李。',
      points: [
        '<strong>UK 半絕緣護套插腳</strong>：底腳前段具黑色絕緣包覆與導角金屬尖端，避免插拔時誤觸導電面。',
        '<strong>AUS / US 扁平雙腳</strong>：輕巧俐落，涵蓋澳洲、紐西蘭、美加、日本與臺灣等地區。',
        '<strong>EU 頂緣雙圓柱腳</strong>：對應歐洲大陸多數國家與韓國凹槽插座標準。'
      ]
    },
    {
      id: 'ports',
      kicker: 'VIEW 04 / 04 · 20W GaN PORTS',
      title: '介面視圖 Ports — 20W GaN 快充與副插座',
      lead: '集結雙 Type-C 與 USB-A 氮化鎵直流快充埠、工作指示燈，以及側面 USA/JP 雙孔副插座。',
      points: [
        '<strong>雙 USB-C ＋ USB-A（橘色內舌）</strong>：20W GaN 氮化鎵快充，手機、相機與平板同步補電。',
        '<strong>側邊 USA/JP 雙扁副插座</strong>：額外提供美／日／臺兩孔 AC 輸出，擴充同時供電彈性。',
        '<strong>10A 過載保險絲守護</strong>：總電流超標自動熔斷切電，提升跨國旅行用電安全性。'
      ]
    }
  ];

  const viewTiles = Array.from(document.querySelectorAll('.ch4-view-tile'));
  const viewModal = document.getElementById('ch4-view-modal');
  const modalBackdrop = document.getElementById('ch4-modal-backdrop');
  const modalCloseBtn = document.getElementById('ch4-modal-close');
  const modalVisual = document.getElementById('ch4-modal-visual');
  const modalKicker = document.getElementById('ch4-modal-kicker');
  const modalTitle = document.getElementById('ch4-modal-title');
  const modalLead = document.getElementById('ch4-modal-lead');
  const modalPoints = document.getElementById('ch4-modal-points');
  const modalPrevBtn = document.getElementById('ch4-modal-prev');
  const modalNextBtn = document.getElementById('ch4-modal-next');

  if (viewTiles.length && viewModal) {
    let currentViewIdx = 0;

    function renderViewModal(idx) {
      currentViewIdx = ((idx % CH4_VIEWS.length) + CH4_VIEWS.length) % CH4_VIEWS.length;
      const viewData = CH4_VIEWS[currentViewIdx];
      const sourceTile = viewTiles.find((el) => el.dataset.ch4View === viewData.id);
      const sourceSvg = sourceTile ? sourceTile.querySelector('.ch4-view-svg') : null;

      if (modalVisual && sourceSvg) {
        modalVisual.innerHTML = sourceSvg.outerHTML;
      }
      if (modalKicker) modalKicker.textContent = viewData.kicker;
      if (modalTitle) modalTitle.textContent = viewData.title;
      if (modalLead) modalLead.textContent = viewData.lead;
      if (modalPoints) {
        modalPoints.innerHTML = viewData.points.map((html) => `<li><span>${html}</span></li>`).join('');
      }
    }

    function setViewModalOpen(open) {
      viewModal.classList.toggle('is-open', open);
      viewModal.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
    }

    let suppressViewModalUntil = 0;

    viewTiles.forEach((tile) => {
      tile.addEventListener('click', (e) => {
        if (Date.now() < suppressViewModalUntil || e.target.closest('.ch4-side-rail-group')) return;
        const foundIdx = CH4_VIEWS.findIndex((item) => item.id === tile.dataset.ch4View);
        renderViewModal(foundIdx >= 0 ? foundIdx : 0);
        setViewModalOpen(true);
      });
    });

    // 側視圖 SVG 內三組推桿（EU / AUS / UK）支援點擊切換與水平拖曳互動（互斥鎖定）
    const sideSvg = document.getElementById('ch4-side-svg');
    const sideRailGroups = sideSvg ? Array.from(sideSvg.querySelectorAll('.ch4-side-rail-group')) : [];
    if (sideSvg && sideRailGroups.length) {
      const SLIDE_MIN = -72; // 推至左側啟用態
      const SLIDE_MAX = 0;   // 收回右側待命態
      const railOffset = { eu: 0, aus: 0, uk: SLIDE_MIN };

      function setRailState(activeKey) {
        sideRailGroups.forEach((group) => {
          const key = group.dataset.sideRail;
          const isOn = key === activeKey;
          railOffset[key] = isOn ? SLIDE_MIN : SLIDE_MAX;
          group.classList.toggle('is-active', isOn);
          const knob = group.querySelector('.ch4-side-knob');
          const txt = group.querySelector('.ch4-side-rail-text');
          if (knob) {
            knob.style.transform = `translateX(${railOffset[key]}px)`;
            knob.setAttribute('fill', isOn ? '#E5550D' : '#111111');
          }
          if (txt) txt.setAttribute('fill', isOn ? '#E5550D' : '#555555');
        });
      }

      sideRailGroups.forEach((group) => {
        const key = group.dataset.sideRail;
        const knob = group.querySelector('.ch4-side-knob');
        let dragging = false;
        let moved = false;
        let startClientX = 0;
        let startOffset = 0;

        group.addEventListener('pointerdown', (e) => {
          e.stopPropagation();
          e.preventDefault();
          dragging = true;
          moved = false;
          startClientX = e.clientX;
          startOffset = railOffset[key] || 0;
          group.classList.add('is-dragging');
          if (group.setPointerCapture) {
            try { group.setPointerCapture(e.pointerId); } catch (_) {}
          }
        });

        group.addEventListener('pointermove', (e) => {
          if (!dragging || !knob) return;
          e.stopPropagation();
          const rect = sideSvg.getBoundingClientRect();
          const scale = 320 / Math.max(1, rect.width);
          const dx = (e.clientX - startClientX) * scale;
          if (Math.abs(dx) > 3) moved = true;
          const nextX = Math.max(SLIDE_MIN, Math.min(SLIDE_MAX, startOffset + dx));
          railOffset[key] = nextX;
          knob.style.transform = `translateX(${nextX.toFixed(1)}px)`;
          knob.setAttribute('fill', nextX < SLIDE_MIN * 0.5 ? '#E5550D' : '#111111');
        });

        function finishRailDrag(e) {
          if (!dragging) return;
          e.stopPropagation();
          dragging = false;
          group.classList.remove('is-dragging');
          suppressViewModalUntil = Date.now() + 260;
          if (group.releasePointerCapture) {
            try { group.releasePointerCapture(e.pointerId); } catch (_) {}
          }
          if (!moved) {
            // 純點擊：若已推出則收回，否則推出並互斥收回其他推桿
            setRailState(group.classList.contains('is-active') ? null : key);
          } else {
            // 拖曳放開：過半即推出並互斥收回其他推桿，否則保留既有狀態或彈回收回
            const prevActiveEl = sideRailGroups.find((g) => g.classList.contains('is-active'));
            const prevActiveKey = prevActiveEl ? prevActiveEl.dataset.sideRail : null;
            setRailState(railOffset[key] < SLIDE_MIN * 0.45 ? key : (prevActiveKey === key ? null : prevActiveKey));
          }
        }

        group.addEventListener('pointerup', finishRailDrag);
        group.addEventListener('pointercancel', finishRailDrag);
      });
    }

    if (modalCloseBtn) modalCloseBtn.addEventListener('click', () => setViewModalOpen(false));
    if (modalBackdrop) modalBackdrop.addEventListener('click', () => setViewModalOpen(false));
    if (modalPrevBtn) modalPrevBtn.addEventListener('click', () => renderViewModal(currentViewIdx - 1));
    if (modalNextBtn) modalNextBtn.addEventListener('click', () => renderViewModal(currentViewIdx + 1));

    document.addEventListener('keydown', (e) => {
      if (!viewModal.classList.contains('is-open')) return;
      if (e.key === 'Escape') {
        setViewModalOpen(false);
      } else if (e.key === 'ArrowLeft') {
        renderViewModal(currentViewIdx - 1);
      } else if (e.key === 'ArrowRight') {
        renderViewModal(currentViewIdx + 1);
      }
    });
  }

  // =========================================
  // 5. 區塊三：Three.js WebGL 真 3D 萬用插頭模型（對照實拍四圖還原六面細節）
  //    - 圓角導邊霧白 ABS 機身＋前後蓋分模線
  //    - +Z 插腳面：立體 UK 半絕緣三腳、AUS 扁腳、EU 雙圓腳（隨推桿平滑伸縮）＋ CE/RoHS 絲印
  //    - -Z 插孔面：高解析複合泛用 AC 插孔凹槽＋ PLUG-IN 絲印
  //    - +X 推桿面：EU / AUS / UK 三軌凹槽＋三顆立體黑色圓角推鈕（同步滑動）＋ Max.10A 絲印
  //    - -X 副插座面：USA/JP Socket 內凹雙扁副插座與機身立體折線
  //    - +Y 快充面：雙直向 USB-C（橘舌）＋直向 USB-A（橘舌）＋ LED 指示燈＋ 20W GaN 絲印
  //    - -Y 底面：10A 保險絲倉與非變壓器提醒刻字
  // =========================================
  const stage3d = document.getElementById('ch4-3d-stage');
  const canvas3d = document.getElementById('ch4-webgl-canvas');
  const fallbackNotice = document.getElementById('ch4-fallback-notice');
  const angleLabel = document.getElementById('ch4-3d-angle');
  const presetBtns = Array.from(document.querySelectorAll('.ch4-3d-preset[data-preset]'));
  const autoSpinBtn = document.getElementById('ch4-3d-autospin');
  const specTabs = Array.from(document.querySelectorAll('.ch4-spec-tab'));
  const infoBadgeEl = document.getElementById('ch4-3d-info-badge');
  const infoTitleEl = document.getElementById('ch4-3d-info-title');
  const infoDescEl = document.getElementById('ch4-3d-info-desc');
  const infoRegionsEl = document.getElementById('ch4-3d-info-regions');
  const infoVoltageEl = document.getElementById('ch4-3d-info-voltage');
  const infoTipEl = document.getElementById('ch4-3d-info-tip');

  const CH4_SPECS = {
    uk: {
      badge: 'UK · TYPE-G',
      title: '英規三腳半絕緣構造',
      desc: '推下 UK 推桿即可同步伸出三支矩形插腳：上方較長的黑色接地腳會先行推開英式插座安全門，下方兩支金屬腳具半絕緣護套與導角金屬尖端，有效避免插拔時誤觸導電面。',
      regions: '英國、香港、澳門、新加坡、馬來西亞、愛爾蘭',
      voltage: '220V–240V / 50Hz（最大負載 10A · 2500W）',
      tip: '轉接頭不具變壓功能，僅適用標示 100–240V 寬電壓電器。'
    },
    aus: {
      badge: 'AUS / US · TYPE-A / I',
      title: '美規平行與澳規八字扁腳',
      desc: '推動 AUS 推桿伸出雙扁平金屬插腳，可依當地插座調整為八字斜角（澳／紐／中）或平行（美／加／日／臺），體積最為輕巧俐落。',
      regions: '澳洲、紐西蘭、中國大陸、美國、加拿大、日本、臺灣',
      voltage: '100V–120V（美日臺）／ 220V–240V（澳紐中）',
      tip: '跨區前往 230V 國家前，請先檢查充電器背面是否標示 INPUT 100–240V。'
    },
    eu: {
      badge: 'EU · TYPE-C',
      title: '歐規雙圓柱插腳構造',
      desc: '推動 EU 推桿即可從頂緣凹槽伸出兩支 4.0mm 圓柱插腳，適用於歐洲大陸多數國家與韓國等地區，底部具絕緣基座確保插入凹槽插座時的安全性。',
      regions: '法國、德國、義大利、西班牙、荷蘭、瑞士、韓國',
      voltage: '220V–240V / 50Hz（韓國為 220V / 60Hz）',
      tip: '部分歐洲深凹型插座若需接地保護，高功率設備建議改用專用 Type-F 轉接頭。'
    }
  };

  function updateSpecInfoCard(specKey) {
    const data = CH4_SPECS[specKey];
    if (!data) return;
    specTabs.forEach((tab) => {
      const active = tab.dataset.spec === specKey;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    if (infoBadgeEl) infoBadgeEl.textContent = data.badge;
    if (infoTitleEl) infoTitleEl.textContent = data.title;
    if (infoDescEl) infoDescEl.textContent = data.desc;
    if (infoRegionsEl) infoRegionsEl.textContent = data.regions;
    if (infoVoltageEl) infoVoltageEl.textContent = data.voltage;
    if (infoTipEl) infoTipEl.textContent = data.tip;
  }

  // 輔助：建立圓角矩形 2D Shape（供 ExtrudeGeometry 生成真實導角圓邊機身與推鈕）
  function createRoundedRectShape(width, height, radius) {
    const s = new THREE.Shape();
    const x = -width / 2;
    const y = -height / 2;
    const r = Math.min(radius, width / 2, height / 2);
    s.moveTo(x + r, y);
    s.lineTo(x + width - r, y);
    s.quadraticCurveTo(x + width, y, x + width, y + r);
    s.lineTo(x + width, y + height - r);
    s.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    s.lineTo(x + r, y + height);
    s.quadraticCurveTo(x, y + height, x, y + height - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  // 輔助：建立高解析 CanvasTexture
  function makeCanvasTexture(sizeW, sizeH, drawFn) {
    const c = document.createElement('canvas');
    c.width = sizeW;
    c.height = sizeH;
    const ctx = c.getContext('2d');
    drawFn(ctx, sizeW, sizeH);
    const tex = new THREE.CanvasTexture(c);
    if ('sRGBEncoding' in THREE) {
      tex.encoding = THREE.sRGBEncoding;
    }
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  }

  // 圓角矩形 Canvas 輔助繪製
  function drawRoundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function initThreeAdapter() {
    if (!stage3d || !canvas3d || typeof THREE === 'undefined') {
      if (fallbackNotice) fallbackNotice.hidden = false;
      specTabs.forEach((tab) => tab.addEventListener('click', () => updateSpecInfoCard(tab.dataset.spec)));
      updateSpecInfoCard('uk');
      return;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas3d,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch (_) {
      if (fallbackNotice) fallbackNotice.hidden = false;
      specTabs.forEach((tab) => tab.addEventListener('click', () => updateSpecInfoCard(tab.dataset.spec)));
      updateSpecInfoCard('uk');
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    if ('sRGBEncoding' in THREE) renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0.18, 6.9);

    // 棚拍四點光源（還原柔和白棚與金屬高光質感）
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xc4c8d1, 0.92);
    hemiLight.position.set(0, 8, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 0.95);
    keyLight.position.set(4.5, 6.5, 6.2);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xeef3ff, 0.48);
    fillLight.position.set(-6.0, 2.8, 3.6);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xfff4ea, 0.62);
    rimLight.position.set(-1.5, 4.5, -6.5);
    scene.add(rimLight);

    // 柔和地面懸浮陰影
    const shadowTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
      const grad = ctx.createRadialGradient(w / 2, h / 2, 12, w / 2, h / 2, w / 2);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0.26)');
      grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.09)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    });
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 4.2),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.72;
    scene.add(shadowPlane);

    // -----------------------------------------
    // 萬用插頭實體 3D 結構（尺寸比例 2.16 × 2.24 × 2.62）
    // -----------------------------------------
    const W = 2.16;
    const H = 2.24;
    const D = 2.62;
    const BEVEL = 0.16;

    const adapterRoot = new THREE.Group();
    scene.add(adapterRoot);

    // PBR 材質庫
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: 0xf6f6f7,
      roughness: 0.34,
      metalness: 0.02,
      clearcoat: 0.2,
      clearcoatRoughness: 0.42
    });

    const seamMat = new THREE.MeshStandardMaterial({
      color: 0xd6d7dc,
      roughness: 0.55,
      metalness: 0.04
    });

    const matteBlackMat = new THREE.MeshStandardMaterial({
      color: 0x1b1b1f,
      roughness: 0.46,
      metalness: 0.08
    });

    const darkRecessMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#0A0A0C').convertSRGBToLinear(),
      roughness: 0.9,
      metalness: 0.0
    });

    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xe6e8ee,
      roughness: 0.18,
      metalness: 0.92
    });

    const orangeTongueMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#D84506').convertSRGBToLinear(),
      roughness: 0.48,
      metalness: 0.0
    });

    // USB 內舌專用：繞過 ACES 高光偏黃映射，在頂光直射下仍精準呈現品牌橘 #E5550D
    const usbOrangeMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#E5550D').convertSRGBToLinear(),
      toneMapped: false
    });

    // 1) 主體圓角霧白 ABS 機身（12 條邊與 8 角皆具平滑圓弧導角；背面預留 0.28 深度供深層 3D 凹陷插孔面板嵌合）
    const bodyShape = createRoundedRectShape(W - BEVEL * 2, H - BEVEL * 2, 0.24);
    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: D - BEVEL * 2 - 0.28,
      bevelEnabled: true,
      bevelThickness: BEVEL,
      bevelSize: BEVEL,
      bevelSegments: 7,
      curveSegments: 12
    });
    bodyGeo.center();
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.position.z = 0.14;
    adapterRoot.add(bodyMesh);

    // 正面（插腳端）細緻分模線
    const seamShape = createRoundedRectShape(W - 0.14, H - 0.14, 0.3);
    const seamHole = createRoundedRectShape(W - 0.2, H - 0.2, 0.27);
    seamShape.holes.push(seamHole);
    const seamGeo = new THREE.ExtrudeGeometry(seamShape, { depth: 0.015, bevelEnabled: false, curveSegments: 10 });
    seamGeo.center();

    const frontSeam = new THREE.Mesh(seamGeo, seamMat);
    frontSeam.position.z = D / 2 - 0.004;
    adapterRoot.add(frontSeam);

    // 2) +Z 插腳面貼圖（CE / RoHS 絲印、EU 頂緣凹槽、UK/AUS 孔槽）
    const plugFaceTex = makeCanvasTexture(1024, 1024, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      // 頂緣 EU 雙圓腳膠囊蓋板凹線（還原圖二頂側長圓蓋板）
      drawRoundRect(ctx, 220, 44, 584, 152, 76);
      ctx.fillStyle = '#EAEBEF';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#C9CBD1';
      ctx.stroke();

      // EU 雙圓孔
      [345, 679].forEach((cx) => {
        ctx.beginPath();
        ctx.arc(cx, 120, 40, 0, Math.PI * 2);
        ctx.fillStyle = '#2A2A2E';
        ctx.fill();
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#B8BAC2';
        ctx.stroke();
      });

      // UK 上方直向地線槽
      drawRoundRect(ctx, 466, 250, 92, 168, 12);
      ctx.fillStyle = '#1D1D21';
      ctx.fill();

      // UK 下方左右橫向插槽
      drawRoundRect(ctx, 182, 540, 178, 92, 12);
      ctx.fill();
      drawRoundRect(ctx, 664, 540, 178, 92, 12);
      ctx.fill();

      // AUS/US 斜向八字插槽
      ctx.save();
      ctx.translate(334, 770);
      ctx.rotate(-0.48);
      drawRoundRect(ctx, -20, -74, 40, 148, 8);
      ctx.fillStyle = '#26262B';
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(690, 770);
      ctx.rotate(0.48);
      drawRoundRect(ctx, -20, -74, 40, 148, 8);
      ctx.fillStyle = '#26262B';
      ctx.fill();
      ctx.restore();

      // CE / RoHS / FC 認證小標（移除下方小字保持面板簡潔）
      ctx.fillStyle = '#7A7C84';
      ctx.font = '700 42px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('CE   RoHS   FC', w / 2, 492);
    });

    const plugFacePlane = new THREE.Mesh(
      new THREE.PlaneGeometry(W - 0.34, H - 0.34),
      new THREE.MeshBasicMaterial({ map: plugFaceTex, transparent: true })
    );
    plugFacePlane.position.z = D / 2 + 0.004;
    adapterRoot.add(plugFacePlane);

    // 3) 實體 3D 三規伸縮插腳群組（座標精準換算自 plugFacePlane 1.82 × 1.90，與孔槽 100% 置中對齊零錯位）
    // 3A. UK Type-G 三腳（上方長黑地腳 + 下方半絕緣金屬雙腳）
    const ukGroup = new THREE.Group();
    adapterRoot.add(ukGroup);

    const ukEarthGeo = new THREE.BoxGeometry(0.156, 0.304, 0.96);
    const ukEarth = new THREE.Mesh(ukEarthGeo, matteBlackMat);
    ukEarth.position.set(0, 0.33, 0.48);
    ukGroup.add(ukEarth);

    function createUkPowerPin(xPos) {
      const g = new THREE.Group();
      // 後段黑色半絕緣護套
      const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.312, 0.166, 0.42), matteBlackMat);
      sleeve.position.set(xPos, -0.137, 0.21);
      g.add(sleeve);
      // 前段拋光金屬導電端
      const metal = new THREE.Mesh(new THREE.BoxGeometry(0.296, 0.154, 0.42), chromeMat);
      metal.position.set(xPos, -0.137, 0.62);
      g.add(metal);
      // 尖端微導角收尾
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.07), chromeMat);
      tip.position.set(xPos, -0.137, 0.85);
      g.add(tip);
      return g;
    }
    ukGroup.add(createUkPowerPin(-0.428));
    ukGroup.add(createUkPowerPin(0.428));

    // 3B. AUS / US 雙金屬扁腳（精準對齊斜向八字孔槽中心與角度）
    const ausGroup = new THREE.Group();
    adapterRoot.add(ausGroup);
    [-1, 1].forEach((dir) => {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.268, 0.82), chromeMat);
      blade.position.set(dir * 0.316, -0.479, 0.41);
      blade.rotation.z = -dir * 0.463;
      ausGroup.add(blade);
    });

    // 3C. EU Type-C 雙圓柱插腳（精準對齊頂緣雙圓孔圓心）
    const euGroup = new THREE.Group();
    adapterRoot.add(euGroup);
    [-0.297, 0.297].forEach((xPos) => {
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.42, 24), matteBlackMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(xPos, 0.727, 0.21);
      euGroup.add(collar);

      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.44, 24), chromeMat);
      rod.rotation.x = Math.PI / 2;
      rod.position.set(xPos, 0.727, 0.63);
      euGroup.add(rod);

      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.066, 20, 14), chromeMat);
      cap.position.set(xPos, 0.727, 0.85);
      euGroup.add(cap);
    });

    // 4) -Z 正面多國泛用 AC 插孔面：真實 3D 鏤空凹陷面板（具實體壁厚與導角）＋ 內部深色安全門腔室 ＋ PLUG-IN 絲印
    function makePolygonHole(points) {
      const p = new THREE.Path();
      p.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length; i += 1) {
        p.lineTo(points[i][0], points[i][1]);
      }
      p.closePath();
      return p;
    }

    function makeRoundedHole(cx, cy, w, h, r) {
      const p = new THREE.Path();
      const x = cx - w / 2;
      const y = cy - h / 2;
      const rad = Math.min(r, w / 2, h / 2);
      p.moveTo(x + rad, y);
      p.lineTo(x + w - rad, y);
      p.quadraticCurveTo(x + w, y, x + w, y + rad);
      p.lineTo(x + w, y + h - rad);
      p.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
      p.lineTo(x + rad, y + h);
      p.quadraticCurveTo(x, y + h, x, y + h - rad);
      p.lineTo(x, y + rad);
      p.quadraticCurveTo(x, y, x + rad, y);
      return p;
    }

    const socketCapShape = createRoundedRectShape(W - 0.24, H - 0.24, 0.24);
    // 孔 1：上方英規地線＋中央複合直孔
    socketCapShape.holes.push(makePolygonHole([
      [-0.095, 0.72], [0.095, 0.72], [0.095, 0.45], [0.11, 0.41], [0.11, 0.36],
      [0.068, 0.33], [0.068, 0.06], [-0.068, 0.06], [-0.068, 0.33],
      [-0.11, 0.36], [-0.11, 0.41], [-0.095, 0.45]
    ]));
    // 孔 2 & 3：中排左右複合扁＋圓孔
    socketCapShape.holes.push(makePolygonHole([
      [-0.36, 0.42], [-0.24, 0.42], [-0.24, 0.15], [-0.50, 0.15],
      [-0.50, 0.24], [-0.43, 0.30], [-0.36, 0.30]
    ]));
    socketCapShape.holes.push(makePolygonHole([
      [0.24, 0.42], [0.36, 0.42], [0.36, 0.30], [0.43, 0.30],
      [0.50, 0.24], [0.50, 0.15], [0.24, 0.15]
    ]));
    // 孔 4 & 5：下排左右寬斜角複合插孔
    socketCapShape.holes.push(makePolygonHole([
      [-0.62, 0.02], [-0.19, 0.02], [-0.19, -0.17], [-0.43, -0.17], [-0.62, -0.09]
    ]));
    socketCapShape.holes.push(makePolygonHole([
      [0.19, 0.02], [0.62, 0.02], [0.62, -0.09], [0.43, -0.17], [0.19, -0.17]
    ]));
    // 孔 6：下方中央圓角插孔
    socketCapShape.holes.push(makeRoundedHole(0, -0.13, 0.175, 0.18, 0.04));

    const socketCapGeo = new THREE.ExtrudeGeometry(socketCapShape, {
      depth: 0.29,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.012,
      bevelSegments: 3,
      curveSegments: 8
    });
    const socketCapMesh = new THREE.Mesh(socketCapGeo, bodyMat);
    socketCapMesh.position.z = -D / 2 + 0.014;
    adapterRoot.add(socketCapMesh);

    // 孔內 2 倍深度的純黑腔室底板（不受燈光灰化，呈現深邃立體凹槽對比）
    const cavityBackMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.48, 1.18),
      new THREE.MeshBasicMaterial({ color: 0x060608 })
    );
    cavityBackMesh.position.set(0, 0.24, -D / 2 + 0.276);
    cavityBackMesh.rotation.y = Math.PI;
    adapterRoot.add(cavityBackMesh);

    // 面板下方 PLUG-IN 絲印（獨立貼於孔位下方，採品牌橘字色）
    const brandWordTex = makeCanvasTexture(512, 160, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#E5550D';
      ctx.font = '700 84px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('PLUG-IN', w / 2, h / 2);
    });
    const brandWordPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.96, 0.30),
      new THREE.MeshBasicMaterial({ map: brandWordTex, transparent: true })
    );
    brandWordPlane.position.set(0, -0.58, -D / 2 - 0.002);
    brandWordPlane.rotation.y = Math.PI;
    adapterRoot.add(brandWordPlane);

    // 5) +X 側推桿面（EU / AUS / UK 三軌凹槽絲印＋三顆真實立體黑色圓角推鈕）
    const sliderFaceTex = makeCanvasTexture(1024, 1024, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const rows = [
        { label: 'EU', y: 245 },
        { label: 'AUS', y: 465 },
        { label: 'UK', y: 685 }
      ];

      rows.forEach((row) => {
        ctx.fillStyle = '#7E8088';
        ctx.font = '600 44px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(row.label, 128, row.y - 34);

        // 細長內凹滑軌槽（左側靠 +Z 插腳端，右側靠 -Z 插孔端）
        drawRoundRect(ctx, 130, row.y, 764, 34, 17);
        ctx.fillStyle = '#1E1E22';
        ctx.fill();

        // 滑軌下方細微裝飾橫線
        ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
        ctx.fillRect(130, row.y + 68, 764, 4);
      });
    });

    const sliderFacePlane = new THREE.Mesh(
      new THREE.PlaneGeometry(D - 0.3, H - 0.3),
      new THREE.MeshBasicMaterial({ map: sliderFaceTex, transparent: true })
    );
    sliderFacePlane.position.x = W / 2 + 0.004;
    sliderFacePlane.rotation.y = Math.PI / 2;
    adapterRoot.add(sliderFacePlane);

    // 三顆真實立體圓角推鈕（啟用時整顆切換為品牌橘，收回時恢復深灰黑）
    const knobShape = createRoundedRectShape(0.32, 0.24, 0.08);
    const knobGeo = new THREE.ExtrudeGeometry(knobShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 4,
      curveSegments: 8
    });
    knobGeo.center();

    function createSliderKnob(yPos) {
      const g = new THREE.Group();
      const mesh = new THREE.Mesh(knobGeo, matteBlackMat);
      mesh.rotation.y = Math.PI / 2;
      g.add(mesh);
      g.userData.mesh = mesh;
      g.position.set(W / 2 + 0.06, yPos, -0.46);
      adapterRoot.add(g);
      return g;
    }

    const sliderKnobs = {
      eu: createSliderKnob(0.47),
      aus: createSliderKnob(0.03),
      uk: createSliderKnob(-0.41)
    };

    // 6) -X 另一側面：簡潔內凹雙扁孔副插座
    const auxSideTex = makeCanvasTexture(1024, 1024, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);

      // 內凹圓角框
      drawRoundRect(ctx, 560, 220, 260, 440, 34);
      ctx.fillStyle = '#EFEFF2';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#C9CBD2';
      ctx.stroke();

      // 雙扁平插槽
      drawRoundRect(ctx, 620, 326, 138, 34, 6);
      ctx.fillStyle = '#1C1C20';
      ctx.fill();
      drawRoundRect(ctx, 620, 520, 138, 34, 6);
      ctx.fill();
    });

    const auxSidePlane = new THREE.Mesh(
      new THREE.PlaneGeometry(D - 0.3, H - 0.3),
      new THREE.MeshBasicMaterial({ map: auxSideTex, transparent: true })
    );
    auxSidePlane.position.x = -W / 2 - 0.004;
    auxSidePlane.rotation.y = -Math.PI / 2;
    adapterRoot.add(auxSidePlane);

    // 7) +Y 頂部快充面：雙 USB-C + USB-A（品牌橘內舌）＋ 20W GaN 絲印
    const usbFaceTex = makeCanvasTexture(1024, 1024, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);

      // 埠位絲印標籤
      ctx.fillStyle = '#75777F';
      ctx.font = '600 32px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('USB-C2', 260, 622);
      ctx.fillText('USB-C1', 512, 622);
      ctx.fillText('USB-A1', 764, 636);

      // 左下角 20W GaN 經典排版（還原圖三～五）
      ctx.textAlign = 'left';
      ctx.fillStyle = '#55575E';
      ctx.font = '300 146px Inter, sans-serif';
      ctx.fillText('20', 112, 892);
      ctx.font = '700 44px Inter, sans-serif';
      ctx.fillStyle = '#E5550D';
      ctx.fillText('GaN', 292, 818);
      ctx.font = '500 76px Inter, sans-serif';
      ctx.fillStyle = '#55575E';
      ctx.fillText('W', 292, 892);
    });

    const usbFacePlane = new THREE.Mesh(
      new THREE.PlaneGeometry(W - 0.28, D - 0.28),
      new THREE.MeshBasicMaterial({ map: usbFaceTex, transparent: true })
    );
    usbFacePlane.position.y = H / 2 + 0.004;
    usbFacePlane.rotation.x = -Math.PI / 2;
    adapterRoot.add(usbFacePlane);

    // 實體 3D USB-C2、USB-C1 與 USB-A1 內凹孔＋橘色內舌（凸顯立體層次）
    [-0.46, 0].forEach((xPos) => {
      const cBezel = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.03, 0.34), darkRecessMat);
      cBezel.position.set(xPos, H / 2 + 0.003, -0.08);
      adapterRoot.add(cBezel);

      const cTongue = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.035, 0.22), usbOrangeMat);
      cTongue.position.set(xPos, H / 2 + 0.004, -0.08);
      adapterRoot.add(cTongue);
    });

    const aBezel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.46), darkRecessMat);
    aBezel.position.set(0.46, H / 2 + 0.003, -0.08);
    adapterRoot.add(aBezel);

    const aMetalRim = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.018, 0.49), chromeMat);
    aMetalRim.position.set(0.46, H / 2 + 0.001, -0.08);
    adapterRoot.add(aMetalRim);

    const aTongue = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.036, 0.36), usbOrangeMat);
    aTongue.position.set(0.51, H / 2 + 0.004, -0.08);
    adapterRoot.add(aTongue);

    // 8) -Y 底面：10A 保險絲槽與提醒絲印
    const bottomFaceTex = makeCanvasTexture(1024, 1024, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      drawRoundRect(ctx, 280, 360, 464, 170, 28);
      ctx.fillStyle = '#EBECEF';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#C7C9D0';
      ctx.stroke();

      ctx.fillStyle = '#E5550D';
      ctx.font = '700 44px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('10A SPARE FUSE', w / 2, 460);

      ctx.fillStyle = '#7C7E86';
      ctx.font = '500 28px Inter, sans-serif';
      ctx.fillText('DOES NOT CONVERT VOLTAGE', w / 2, 690);
    });
    const bottomFacePlane = new THREE.Mesh(
      new THREE.PlaneGeometry(W - 0.34, D - 0.34),
      new THREE.MeshBasicMaterial({ map: bottomFaceTex, transparent: true })
    );
    bottomFacePlane.position.y = -H / 2 - 0.004;
    bottomFacePlane.rotation.x = Math.PI / 2;
    adapterRoot.add(bottomFacePlane);

    // -----------------------------------------
    // 視角、阻尼慣性 360° 旋轉與推桿伸縮動畫狀態機
    // -----------------------------------------
    const PRESET_ANGLES = {
      iso: { x: 20, y: -36 },
      prongs: { x: 8, y: -14 },
      sliders: { x: 10, y: -82 },
      socket: { x: 14, y: 160 },
      usb: { x: 76, y: -16 }
    };

    let rotX = 20;
    let rotY = -36;
    let velX = 0;
    let velY = 0;
    let targetX = null;
    let targetY = null;
    let isDragging = false;
    let autoSpin = false;
    let lastPtrX = 0;
    let lastPtrY = 0;
    let activeSpec = 'uk';

    // 各規格目前的伸出進度（0 = 收回機身內、1 = 完全推出）
    const extProgress = { uk: 1, aus: 0, eu: 0 };

    function clampX(val) {
      return Math.max(-84, Math.min(84, val));
    }

    function normalizeAngle(deg) {
      return Math.round((((deg + 180) % 360) + 360) % 360 - 180);
    }

    function animateToAngle(x, y) {
      autoSpin = false;
      if (autoSpinBtn) autoSpinBtn.setAttribute('aria-pressed', 'false');
      velX = 0;
      velY = 0;
      const curMod = ((rotY % 360) + 360) % 360;
      const dstMod = ((y % 360) + 360) % 360;
      let diff = dstMod - curMod;
      if (diff > 180) diff -= 360;
      if (diff < -180) diff += 360;
      targetX = clampX(x);
      targetY = rotY + diff;
      if (prefersReducedMotion) {
        rotX = targetX;
        rotY = targetY;
        targetX = null;
        targetY = null;
      }
    }

    function applySpec(specKey, shouldOrient) {
      if (!CH4_SPECS[specKey]) return;
      activeSpec = specKey;
      updateSpecInfoCard(specKey);
      if (shouldOrient) {
        presetBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.preset === 'iso'));
        animateToAngle(PRESET_ANGLES.iso.x, PRESET_ANGLES.iso.y);
      }
    }

    // 響應式畫布尺寸同步
    function resizeRenderer() {
      const rect = stage3d.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }

    resizeRenderer();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(resizeRenderer);
      ro.observe(stage3d);
    } else {
      window.addEventListener('resize', resizeRenderer);
    }

    // 360° 拖曳事件
    stage3d.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      isDragging = true;
      autoSpin = false;
      targetX = null;
      targetY = null;
      velX = 0;
      velY = 0;
      if (autoSpinBtn) autoSpinBtn.setAttribute('aria-pressed', 'false');
      presetBtns.forEach((b) => b.classList.remove('is-active'));
      lastPtrX = e.clientX;
      lastPtrY = e.clientY;
      stage3d.classList.add('is-dragging');
      if (stage3d.setPointerCapture) {
        try { stage3d.setPointerCapture(e.pointerId); } catch (_) {}
      }
    });

    stage3d.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPtrX;
      const dy = e.clientY - lastPtrY;
      lastPtrX = e.clientX;
      lastPtrY = e.clientY;
      velY = dx * 0.45;
      velX = dy * 0.38;
      rotY += velY;
      rotX = clampX(rotX + velX);
    });

    function endDrag(e) {
      if (!isDragging) return;
      isDragging = false;
      stage3d.classList.remove('is-dragging');
      if (stage3d.releasePointerCapture) {
        try { stage3d.releasePointerCapture(e.pointerId); } catch (_) {}
      }
    }

    stage3d.addEventListener('pointerup', endDrag);
    stage3d.addEventListener('pointercancel', endDrag);

    stage3d.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); animateToAngle(rotX, rotY - 30); }
      if (e.key === 'ArrowRight') { e.preventDefault(); animateToAngle(rotX, rotY + 30); }
      if (e.key === 'ArrowUp') { e.preventDefault(); animateToAngle(rotX - 18, rotY); }
      if (e.key === 'ArrowDown') { e.preventDefault(); animateToAngle(rotX + 18, rotY); }
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = PRESET_ANGLES[btn.dataset.preset];
        if (!preset) return;
        presetBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        animateToAngle(preset.x, preset.y);
      });
    });

    if (autoSpinBtn) {
      autoSpinBtn.addEventListener('click', () => {
        autoSpin = !autoSpin;
        autoSpinBtn.setAttribute('aria-pressed', String(autoSpin));
        if (autoSpin) {
          targetX = null;
          targetY = null;
          presetBtns.forEach((b) => b.classList.remove('is-active'));
        }
      });
    }

    specTabs.forEach((tab) => {
      tab.addEventListener('click', () => applySpec(tab.dataset.spec, true));
    });

    updateSpecInfoCard('uk');

    // 主渲染迴圈（搭配 IntersectionObserver：僅於滑近或停留在章節 4 3D 舞台時啟動 WebGL 渲染，避免在章節 1–3 耗費 GPU）
    let clockT = 0;
    let isStageNearView = true;
    let hasPaintedOnce = false;

    if (typeof IntersectionObserver !== 'undefined') {
      const stageObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isStageNearView = entry.isIntersecting;
          });
        },
        { rootMargin: '300px 0px' }
      );
      stageObserver.observe(stage3d);
    }

    function renderLoop() {
      window.requestAnimationFrame(renderLoop);
      if (document.hidden || (!isStageNearView && hasPaintedOnce)) return;
      hasPaintedOnce = true;

      clockT += 0.016;

      // 旋轉物理更新
      if (targetX !== null && targetY !== null && !isDragging) {
        const dx = targetX - rotX;
        const dy = targetY - rotY;
        rotX += dx * 0.12;
        rotY += dy * 0.12;
        if (Math.abs(dx) < 0.08 && Math.abs(dy) < 0.08) {
          rotX = targetX;
          rotY = targetY;
          targetX = null;
          targetY = null;
        }
      } else if (!isDragging) {
        if (autoSpin && !prefersReducedMotion) {
          rotY -= 0.42;
        } else if (Math.abs(velX) > 0.02 || Math.abs(velY) > 0.02) {
          rotY += velY;
          rotX = clampX(rotX + velX);
          velY *= 0.92;
          velX *= 0.90;
        } else {
          velX = 0;
          velY = 0;
        }
      }

      // 推桿與 3D 金屬插腳同步伸縮（Lerp 絲滑過渡）
      const lerpSpeed = prefersReducedMotion ? 1 : 0.16;
      ['uk', 'aus', 'eu'].forEach((key) => {
        const goal = activeSpec === key ? 1 : 0;
        extProgress[key] += (goal - extProgress[key]) * lerpSpeed;
        if (Math.abs(goal - extProgress[key]) < 0.002) extProgress[key] = goal;
      });

      // 套用三組插腳的 Z 軸推出位置與可見度（收回時平整隱沒於機身內）
      ukGroup.position.z = D / 2 - 0.94 + extProgress.uk * 0.92;
      ukGroup.visible = extProgress.uk > 0.02;

      ausGroup.position.z = D / 2 - 0.84 + extProgress.aus * 0.82;
      ausGroup.visible = extProgress.aus > 0.02;

      euGroup.position.z = D / 2 - 0.90 + extProgress.eu * 0.88;
      euGroup.visible = extProgress.eu > 0.02;

      // 套用右側三顆立體推鈕沿滑軌前後位移，啟用中推鈕整顆轉為品牌橘
      Object.keys(sliderKnobs).forEach((key) => {
        const knob = sliderKnobs[key];
        const p = extProgress[key];
        knob.position.z = -0.46 + p * 0.94;
        if (knob.userData.mesh) {
          knob.userData.mesh.material = p > 0.35 ? orangeTongueMat : matteBlackMat;
        }
      });

      // 機身微幅懸浮感（如 Stripe Press 實物漂浮呼吸感）
      const floatY = prefersReducedMotion ? 0 : Math.sin(clockT * 1.45) * 0.045;
      adapterRoot.position.y = floatY;
      adapterRoot.rotation.x = THREE.MathUtils.degToRad(rotX);
      adapterRoot.rotation.y = THREE.MathUtils.degToRad(rotY);

      // 陰影隨旋轉與懸浮高度微妙縮放偏移
      const shadowScale = 1 - floatY * 0.65;
      shadowPlane.scale.set(shadowScale, shadowScale, 1);
      shadowPlane.position.x = Math.sin(adapterRoot.rotation.y) * 0.12;

      if (angleLabel) {
        angleLabel.textContent = `Y ${normalizeAngle(rotY)}° · X ${Math.round(rotX)}°`;
      }

      renderer.render(scene, camera);
    }

    renderLoop();
  }

  initThreeAdapter();

  // =========================================
  // 6. 區塊四：Apple / iPhone 官網風格 6 項互動介紹
  // =========================================
  const appleItems = Array.from(document.querySelectorAll('#ch4-apple-section .ch4-apple-item'));
  const appleStageContent = document.getElementById('ch4-apple-stage-content');
  const appleStageTag = document.getElementById('ch4-apple-stage-tag');
  const appleStageTitle = document.getElementById('ch4-apple-stage-title');
  const appleStageGraphic = document.getElementById('ch4-apple-stage-graphic');
  const appleStageSpecs = document.getElementById('ch4-apple-stage-specs');

  const APPLE_FEATURES = [
    {
      tag: 'FEATURE 01 / 06 · SLIDE LOCK',
      title: '三軌互斥滑動插腳機構',
      specs: ['EU / AUS / UK 三軌獨立', '推到底自動防回縮鎖定', '單手操作快速收納'],
      svg: `<svg viewBox="0 0 420 150" fill="none">
        <rect x="26" y="18" width="368" height="114" rx="16" fill="#141416" stroke="rgba(255,255,255,0.16)" stroke-width="1.5"/>
        <text x="56" y="52" fill="#E5550D" font-size="12" font-weight="700" letter-spacing="2">EU</text>
        <rect x="112" y="42" width="248" height="10" rx="5" fill="#2A2A2E"/>
        <rect x="292" y="34" width="44" height="26" rx="7" fill="#FFFFFF"/>
        <text x="56" y="84" fill="#999999" font-size="12" font-weight="700" letter-spacing="2">AUS</text>
        <rect x="112" y="74" width="248" height="10" rx="5" fill="#2A2A2E"/>
        <rect x="192" y="66" width="44" height="26" rx="7" fill="#3B3B40"/>
        <text x="56" y="116" fill="#E5550D" font-size="12" font-weight="700" letter-spacing="2">UK</text>
        <rect x="112" y="106" width="248" height="10" rx="5" fill="#2A2A2E"/>
        <rect x="122" y="98" width="44" height="26" rx="7" fill="#E5550D"/>
      </svg>`
    },
    {
      tag: 'FEATURE 02 / 06 · UNIVERSAL SOCKET',
      title: '正面泛用插孔 × 側邊 USA/JP 副插座',
      specs: ['支援 150+ 國家插頭', '高彈性磷青銅夾片', '側邊雙孔擴充供電'],
      svg: `<svg viewBox="0 0 420 150" fill="none">
        <rect x="124" y="14" width="172" height="122" rx="22" fill="#18181B" stroke="#E5550D" stroke-width="2"/>
        <rect x="200" y="28" width="20" height="28" rx="4" fill="#E5550D"/>
        <path d="M152 72H186V90H170V110H152V72Z" fill="#2A2A2E" stroke="#FFFFFF" stroke-width="1.6"/>
        <path d="M268 72H234V90H250V110H268V72Z" fill="#2A2A2E" stroke="#FFFFFF" stroke-width="1.6"/>
        <circle cx="171" cy="88" r="9" fill="#0B0B0D" stroke="#E5550D" stroke-width="1.8"/>
        <circle cx="249" cy="88" r="9" fill="#0B0B0D" stroke="#E5550D" stroke-width="1.8"/>
        <line x1="46" y1="75" x2="112" y2="75" stroke="rgba(229,85,13,0.65)" stroke-dasharray="4 4" stroke-width="1.6"/>
        <line x1="308" y1="75" x2="374" y2="75" stroke="rgba(229,85,13,0.65)" stroke-dasharray="4 4" stroke-width="1.6"/>
      </svg>`
    },
    {
      tag: 'FEATURE 03 / 06 · 10A FUSE GUARD',
      title: '10A 過載熔斷保險絲保護',
      specs: ['額定 10A / 2500W', '過載自動熔斷切電', '內附備用保險絲管'],
      svg: `<svg viewBox="0 0 420 150" fill="none">
        <rect x="44" y="42" width="332" height="66" rx="33" fill="#18181B" stroke="rgba(255,255,255,0.22)" stroke-width="1.8"/>
        <rect x="44" y="42" width="66" height="66" rx="16" fill="#D9D9D9"/>
        <rect x="310" y="42" width="66" height="66" rx="16" fill="#D9D9D9"/>
        <path d="M110 75H158L174 56L194 94L214 56L234 94L250 75H310" stroke="#E5550D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="210" y="132" text-anchor="middle" fill="rgba(255,255,255,0.7)" font-size="11" letter-spacing="2">OVERLOAD AUTO-CUTOFF · 10A</text>
      </svg>`
    },
    {
      tag: 'FEATURE 04 / 06 · 20W GaN FAST CHARGE',
      title: '雙 USB-C × USB-A 20W 氮化鎵快充',
      specs: ['雙 Type-C + USB-A 三埠', '20W GaN 體積更小低發熱', '手機平板相機同時補電'],
      svg: `<svg viewBox="0 0 420 150" fill="none">
        <rect x="78" y="28" width="28" height="66" rx="14" fill="#121214" stroke="#E5550D" stroke-width="2.4"/>
        <rect x="89" y="42" width="6" height="38" rx="3" fill="#E5550D"/>
        <text x="92" y="116" text-anchor="middle" fill="#FFFFFF" font-size="11" font-weight="700" letter-spacing="1.5">USB-C2</text>
        <rect x="196" y="28" width="28" height="66" rx="14" fill="#121214" stroke="#E5550D" stroke-width="2.4"/>
        <rect x="207" y="42" width="6" height="38" rx="3" fill="#E5550D"/>
        <text x="210" y="116" text-anchor="middle" fill="#FFFFFF" font-size="11" font-weight="700" letter-spacing="1.5">USB-C1</text>
        <rect x="302" y="24" width="46" height="74" rx="8" fill="#121214" stroke="#FFFFFF" stroke-width="2"/>
        <rect x="325" y="34" width="13" height="54" rx="3" fill="#E5550D"/>
        <text x="325" y="116" text-anchor="middle" fill="#D9D9D9" font-size="11" font-weight="700" letter-spacing="1.5">USB-A1</text>
      </svg>`
    },
    {
      tag: 'FEATURE 05 / 06 · SAFETY SHUTTER',
      title: '雙極同步兒童安全保護門',
      specs: ['防單孔異物誤插', '75N 雙極平衡開啟', '阻燃防火外殼材質'],
      svg: `<svg viewBox="0 0 420 150" fill="none">
        <path d="M210 18L286 46V82C286 114 252 132 210 142C168 132 134 114 134 82V46L210 18Z" fill="#18181B" stroke="#E5550D" stroke-width="2.4"/>
        <rect x="176" y="64" width="24" height="32" rx="5" fill="#E5550D"/>
        <rect x="220" y="64" width="24" height="32" rx="5" fill="#FFFFFF"/>
        <path d="M168 50H252" stroke="rgba(255,255,255,0.45)" stroke-width="2" stroke-dasharray="5 4"/>
      </svg>`
    },
    {
      tag: 'FEATURE 06 / 06 · NO VOLTAGE CONVERSION',
      title: '重要提醒：僅轉接形狀，不具變壓功能',
      specs: ['適用 100–240V 寬電壓電器', '110V 吹風機請勿直插 220V', '高功率家電需另配變壓器'],
      svg: `<svg viewBox="0 0 420 150" fill="none">
        <rect x="34" y="24" width="132" height="102" rx="14" fill="#1A1A1D" stroke="rgba(255,255,255,0.28)" stroke-width="1.6"/>
        <text x="100" y="68" text-anchor="middle" fill="#FFFFFF" font-size="22" font-weight="700">110V</text>
        <text x="100" y="96" text-anchor="middle" fill="rgba(255,255,255,0.65)" font-size="11" letter-spacing="1.5">單電壓家電</text>
        <path d="M182 75H238" stroke="#E5550D" stroke-width="3" stroke-linecap="round"/>
        <line x1="198" y1="58" x2="222" y2="92" stroke="#E5550D" stroke-width="3.6" stroke-linecap="round"/>
        <line x1="222" y1="58" x2="198" y2="92" stroke="#E5550D" stroke-width="3.6" stroke-linecap="round"/>
        <rect x="254" y="24" width="132" height="102" rx="14" fill="rgba(229,85,13,0.16)" stroke="#E5550D" stroke-width="2"/>
        <text x="320" y="68" text-anchor="middle" fill="#E5550D" font-size="22" font-weight="700">220V</text>
        <text x="320" y="96" text-anchor="middle" fill="#FFFFFF" font-size="11" letter-spacing="1.5">不可直接轉換</text>
      </svg>`
    }
  ];

  if (appleItems.length && appleStageContent) {
    let activeFeatureIdx = -1;
    let switchTimer = null;

    function selectAppleFeature(idx, animate) {
      if (idx === activeFeatureIdx) return;
      activeFeatureIdx = idx;
      const feat = APPLE_FEATURES[idx];
      if (!feat) return;

      appleItems.forEach((item, i) => {
        const open = i === idx;
        item.classList.toggle('is-open', open);
        const trigger = item.querySelector('.ch4-apple-trigger');
        if (trigger) trigger.setAttribute('aria-expanded', String(open));
      });

      const applyStage = () => {
        if (appleStageTag) appleStageTag.textContent = feat.tag;
        if (appleStageTitle) appleStageTitle.textContent = feat.title;
        if (appleStageGraphic) appleStageGraphic.innerHTML = feat.svg;
        if (appleStageSpecs) {
          appleStageSpecs.innerHTML = feat.specs
            .map((text) => `<span class="ch4-apple-spec-pill">${text}</span>`)
            .join('');
        }
        appleStageContent.classList.remove('is-switching');
      };

      if (switchTimer !== null) {
        window.clearTimeout(switchTimer);
        switchTimer = null;
      }

      if (animate && !prefersReducedMotion) {
        appleStageContent.classList.add('is-switching');
        switchTimer = window.setTimeout(() => {
          switchTimer = null;
          applyStage();
        }, 170);
      } else {
        applyStage();
      }
    }

    appleItems.forEach((item, idx) => {
      const trigger = item.querySelector('.ch4-apple-trigger');
      if (trigger) {
        trigger.addEventListener('click', () => selectAppleFeature(idx, true));
      }
    });

    selectAppleFeature(0, false);
  }
});
