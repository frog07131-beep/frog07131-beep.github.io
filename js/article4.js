document.addEventListener('DOMContentLoaded', () => {
  const sheet04El = document.getElementById('chapter-sheet-04');
  if (!sheet04El) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // =========================================
  // 1. Hero 三顆主題膠囊標籤（純視覺呈現，不綁定點擊行為）
  // =========================================

  // =========================================
  // 3. 區塊一：商品行銷圖 4 張輪播
  // =========================================
  const carouselViewport = document.getElementById('ch4-carousel-viewport');
  const carouselTrack = document.getElementById('ch4-carousel-track');
  const carouselDots = Array.from(document.querySelectorAll('#ch4-carousel-dots .ch4-dot'));
  const prevSlideBtn = document.getElementById('ch4-carousel-prev');
  const nextSlideBtn = document.getElementById('ch4-carousel-next');

  if (carouselViewport && carouselTrack && carouselDots.length) {
    const originalSlides = Array.from(carouselTrack.children);
    const totalSlides = originalSlides.length;

    // 頭尾各複製一張建立無縫雙向無限輪播：[Clone 4][Real 1][Real 2][Real 3][Real 4][Clone 1]
    const firstClone = originalSlides[0].cloneNode(true);
    const lastClone = originalSlides[totalSlides - 1].cloneNode(true);
    [firstClone, lastClone].forEach((clone) => {
      clone.setAttribute('aria-hidden', 'true');
      clone.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
    });
    carouselTrack.insertBefore(lastClone, originalSlides[0]);
    carouselTrack.appendChild(firstClone);

    let trackPos = 1; // 1 ~ totalSlides 對應真實卡片；0 為尾張複製、totalSlides+1 為首張複製
    let autoplayTimer = null;
    let swipeStartX = 0;
    let isSwiping = false;

    function getRealIndex(pos) {
      return (((pos - 1) % totalSlides) + totalSlides) % totalSlides;
    }

    function updateDots(realIdx) {
      carouselDots.forEach((dot, idx) => {
        const active = idx === realIdx;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', String(active));
      });
    }

    function applyTrackPosition(pos, animate) {
      trackPos = pos;
      if (!animate || prefersReducedMotion) {
        carouselTrack.style.transition = 'none';
        carouselTrack.style.transform = `translate3d(-${trackPos * 100}%, 0, 0)`;
        carouselTrack.getBoundingClientRect();
        carouselTrack.style.transition = '';
      } else {
        carouselTrack.style.transform = `translate3d(-${trackPos * 100}%, 0, 0)`;
      }
      updateDots(getRealIndex(trackPos));
    }

    function settleLoopBoundary() {
      if (trackPos === 0) {
        applyTrackPosition(totalSlides, false);
      } else if (trackPos === totalSlides + 1) {
        applyTrackPosition(1, false);
      }
    }

    function stepSlide(delta) {
      // 若連點過快剛好停在頭尾複製格，先瞬移回對應真實格再持續往同方向推進
      settleLoopBoundary();
      const nextPos = Math.max(0, Math.min(totalSlides + 1, trackPos + delta));
      applyTrackPosition(nextPos, true);
    }

    function jumpToRealSlide(realIdx) {
      settleLoopBoundary();
      const clamped = ((realIdx % totalSlides) + totalSlides) % totalSlides;
      applyTrackPosition(clamped + 1, true);
    }

    carouselTrack.addEventListener('transitionend', (e) => {
      if (e.target !== carouselTrack || e.propertyName !== 'transform') return;
      settleLoopBoundary();
    });

    function startAutoplay() {
      if (prefersReducedMotion || autoplayTimer !== null) return;
      autoplayTimer = window.setInterval(() => stepSlide(1), 5200);
    }

    function stopAutoplay() {
      if (autoplayTimer === null) return;
      window.clearInterval(autoplayTimer);
      autoplayTimer = null;
    }

    carouselDots.forEach((dot) => {
      dot.addEventListener('click', () => {
        jumpToRealSlide(parseInt(dot.dataset.slide, 10) || 0);
      });
    });

    if (prevSlideBtn) prevSlideBtn.addEventListener('click', () => stepSlide(-1));
    if (nextSlideBtn) nextSlideBtn.addEventListener('click', () => stepSlide(1));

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
        stepSlide(deltaX < 0 ? 1 : -1);
      }
    });

    applyTrackPosition(1, false);
    startAutoplay();
  }

  // =========================================
  // 4. 區塊二：側視圖 SVG 內三組推桿（EU / AUS / UK）自動輪換＋點擊／水平拖曳互動
  // =========================================
  const sideSvg = document.getElementById('ch4-side-svg');
  const sideTile = sideSvg ? sideSvg.closest('.ch4-view-tile') : null;
  const sideRailGroups = sideSvg ? Array.from(sideSvg.querySelectorAll('.ch4-side-rail-group')) : [];
  if (sideSvg && sideRailGroups.length) {
    const SLIDE_MIN = -72; // 推至左側啟用態
    const SLIDE_MAX = 0;   // 收回右側待命態
    const RAIL_ORDER = ['eu', 'aus', 'uk'];
    const AUTO_CYCLE_MS = 2200;
    const RESUME_DELAY_MS = 3200;
    const railOffset = { eu: 0, aus: 0, uk: SLIDE_MIN };

    let currentActiveKey = 'uk';
    let autoCycleTimer = null;
    let resumeCycleTimer = null;
    let isHovered = false;
    let isDraggingAny = false;
    let isSideVisible = true;

    function setRailState(activeKey) {
      currentActiveKey = activeKey;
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

    function clearRailTimers() {
      if (autoCycleTimer !== null) {
        window.clearInterval(autoCycleTimer);
        autoCycleTimer = null;
      }
      if (resumeCycleTimer !== null) {
        window.clearTimeout(resumeCycleTimer);
        resumeCycleTimer = null;
      }
    }

    function advanceRailCycle() {
      if (prefersReducedMotion || document.hidden || isHovered || isDraggingAny || !isSideVisible) return;
      const curIdx = RAIL_ORDER.indexOf(currentActiveKey);
      const nextKey = RAIL_ORDER[(curIdx + 1) % RAIL_ORDER.length];
      setRailState(nextKey);
    }

    function startSideAutoCycle() {
      if (prefersReducedMotion || document.hidden || isHovered || isDraggingAny || !isSideVisible) return;
      if (autoCycleTimer !== null) return;
      autoCycleTimer = window.setInterval(advanceRailCycle, AUTO_CYCLE_MS);
    }

    function scheduleSideAutoCycle(delayMs = RESUME_DELAY_MS) {
      clearRailTimers();
      if (prefersReducedMotion || document.hidden || isHovered || isDraggingAny || !isSideVisible) return;
      resumeCycleTimer = window.setTimeout(() => {
        resumeCycleTimer = null;
        startSideAutoCycle();
      }, delayMs);
    }

    const hoverTarget = sideTile || sideSvg;
    hoverTarget.addEventListener('mouseenter', () => {
      isHovered = true;
      clearRailTimers();
    });
    hoverTarget.addEventListener('mouseleave', () => {
      isHovered = false;
      scheduleSideAutoCycle(1000);
    });

    if ('IntersectionObserver' in window) {
      const sideObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          isSideVisible = entry.isIntersecting;
          if (isSideVisible) {
            startSideAutoCycle();
          } else {
            clearRailTimers();
          }
        });
      }, { threshold: 0.15 });
      sideObserver.observe(hoverTarget);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        clearRailTimers();
      } else {
        startSideAutoCycle();
      }
    });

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
        isDraggingAny = true;
        clearRailTimers();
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
        isDraggingAny = false;
        group.classList.remove('is-dragging');
        if (group.releasePointerCapture) {
          try { group.releasePointerCapture(e.pointerId); } catch (_) {}
        }
        if (!moved) {
          setRailState(group.classList.contains('is-active') ? null : key);
        } else {
          const prevActiveEl = sideRailGroups.find((g) => g.classList.contains('is-active'));
          const prevActiveKey = prevActiveEl ? prevActiveEl.dataset.sideRail : null;
          setRailState(railOffset[key] < SLIDE_MIN * 0.45 ? key : (prevActiveKey === key ? null : prevActiveKey));
        }
        scheduleSideAutoCycle();
      }

      group.addEventListener('pointerup', finishRailDrag);
      group.addEventListener('pointercancel', finishRailDrag);
    });

    startSideAutoCycle();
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
      badge: 'AUS · TYPE-I',
      title: '大陸規格八字扁腳構造',
      desc: '推動 AUS 推桿即可伸出雙金屬八字斜角扁腳，對應中國大陸、澳洲與紐西蘭等地常見的 Type-I 斜角插座，結構緊湊牢固。',
      regions: '中國大陸、澳洲、紐西蘭、阿根廷',
      voltage: '220V–240V / 50Hz（最大負載 10A · 2500W）',
      tip: '前往 220V–240V 地區前，請先確認電器本體標示 INPUT 100–240V 寬電壓。'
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
        stencil: true,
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
      color: new THREE.Color('#222226').convertSRGBToLinear(),
      roughness: 0.84,
      metalness: 0.0
    });

    const darkRecessMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#0A0A0C').convertSRGBToLinear(),
      roughness: 0.92,
      metalness: 0.0
    });

    const chromeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#C8CCD2').convertSRGBToLinear(),
      roughness: 0.58,
      metalness: 0.32
    });

    const orangeTongueMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#D84506').convertSRGBToLinear(),
      roughness: 0.84,
      metalness: 0.0
    });

    // USB 內舌專用：繞過 ACES 高光偏黃映射，在頂光直射下仍精準呈現品牌橘 #E5550D
    const usbOrangeMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#E5550D').convertSRGBToLinear(),
      toneMapped: false
    });

    // 共用 Stencil 實體挖孔材質組（供 +Z 插腳孔、-X 副插座孔與 +Y USB 孔刻畫真實 3D 凹槽深度）
    const cavityStencilMaskMat = new THREE.MeshBasicMaterial({
      colorWrite: false,
      depthWrite: false,
      side: THREE.FrontSide,
      stencilWrite: true,
      stencilRef: 1,
      stencilFunc: THREE.AlwaysStencilFunc,
      stencilZPass: THREE.ReplaceStencilOp
    });
    const cavityWallMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#3B3F47').convertSRGBToLinear(),
      roughness: 0.56,
      metalness: 0.32,
      side: THREE.DoubleSide,
      stencilWrite: true,
      stencilRef: 1,
      stencilFunc: THREE.EqualStencilFunc
    });
    const cavityFloorMat = new THREE.MeshBasicMaterial({
      color: 0x050507,
      stencilWrite: true,
      stencilRef: 1,
      stencilFunc: THREE.EqualStencilFunc
    });

    function createCircleShape(radius) {
      const s = new THREE.Shape();
      s.absarc(0, 0, radius, 0, Math.PI * 2, false);
      return s;
    }

    function createCircleHole(radius) {
      const p = new THREE.Path();
      p.absarc(0, 0, radius, 0, Math.PI * 2, true);
      return p;
    }

    // 建立沿局部 -Z 深入機身的真實 3D 凹槽（外露口位於局部 z=0、法線朝 +Z）
    function createRecessedSlotGroup(width, height, radius, depth, isCircle) {
      const group = new THREE.Group();
      const holeShape = isCircle ? createCircleShape(radius) : createRoundedRectShape(width, height, radius);

      const maskMesh = new THREE.Mesh(new THREE.ShapeGeometry(holeShape, 14), cavityStencilMaskMat);
      maskMesh.position.z = 0.001;
      maskMesh.renderOrder = 1;
      group.add(maskMesh);

      const outerShape = isCircle
        ? createCircleShape(radius + 0.028)
        : createRoundedRectShape(width + 0.036, height + 0.036, radius + 0.012);
      outerShape.holes.push(
        isCircle ? createCircleHole(radius) : makeRoundedHole(0, 0, width, height, radius)
      );
      const wallGeo = new THREE.ExtrudeGeometry(outerShape, { depth, bevelEnabled: false, curveSegments: 12 });
      const wallMesh = new THREE.Mesh(wallGeo, cavityWallMat);
      wallMesh.position.z = -depth;
      wallMesh.renderOrder = 3;
      group.add(wallMesh);

      const floorMesh = new THREE.Mesh(new THREE.ShapeGeometry(holeShape, 14), cavityFloorMat);
      floorMesh.position.z = -depth + 0.005;
      floorMesh.renderOrder = 3;
      group.add(floorMesh);

      return group;
    }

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
    const bodyShellMat = bodyMat.clone();
    bodyShellMat.stencilWrite = true;
    bodyShellMat.stencilRef = 1;
    bodyShellMat.stencilFunc = THREE.NotEqualStencilFunc;
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyShellMat);
    bodyMesh.position.z = 0.14;
    bodyMesh.renderOrder = 2;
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

    // 2) +Z 插腳面貼圖（CE / RoHS 絲印與 EU 膠囊淺凹線；7 處插腳孔改由真實 3D Stencil 深凹通道刻畫）
    const plugFaceTex = makeCanvasTexture(1024, 1024, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      // 頂緣 EU 雙圓腳膠囊蓋板凹線
      drawRoundRect(ctx, 220, 44, 584, 152, 76);
      ctx.fillStyle = '#EAEBEF';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#C9CBD1';
      ctx.stroke();

      // 挖空 EU 雙圓孔貼圖區域，讓下方 3D 深凹圓孔通道完全透出
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      [345, 679].forEach((cx) => {
        ctx.beginPath();
        ctx.arc(cx, 120, 40, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      // EU 雙圓孔外緣細銀框
      [345, 679].forEach((cx) => {
        ctx.beginPath();
        ctx.arc(cx, 120, 41, 0, Math.PI * 2);
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#B8BAC2';
        ctx.stroke();
      });

      // CE / RoHS / FC 認證小標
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
    plugFacePlane.renderOrder = 4;
    adapterRoot.add(plugFacePlane);

    // +Z 插腳面 7 處真實 3D 深凹插孔通道（EU 雙圓孔、UK 三孔、AUS 雙斜槽）
    [-0.297, 0.297].forEach((xPos) => {
      const euSlot = createRecessedSlotGroup(0, 0, 0.073, 0.30, true);
      euSlot.position.set(xPos, 0.727, D / 2);
      adapterRoot.add(euSlot);
    });
    const ukEarthSlot = createRecessedSlotGroup(0.164, 0.312, 0.022, 0.34, false);
    ukEarthSlot.position.set(0, 0.330, D / 2);
    adapterRoot.add(ukEarthSlot);
    [-0.428, 0.428].forEach((xPos) => {
      const ukPowerSlot = createRecessedSlotGroup(0.316, 0.171, 0.022, 0.34, false);
      ukPowerSlot.position.set(xPos, -0.137, D / 2);
      adapterRoot.add(ukPowerSlot);
    });
    [-1, 1].forEach((dir) => {
      const ausSlot = createRecessedSlotGroup(0.072, 0.275, 0.014, 0.34, false);
      ausSlot.position.set(dir * 0.316, -0.479, D / 2);
      ausSlot.rotation.z = -dir * 0.463;
      adapterRoot.add(ausSlot);
    });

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

    // 5) +X 側推桿面（EU / AUS / UK 標籤絲印＋三條真實 3D Stencil 深凹滑槽＋防滑紋理立體推鈕）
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

        // 滑槽周緣細緻微凹陰影框（實際黑色滑槽由下方 3D Stencil 深凹通道構成）
        drawRoundRect(ctx, 126, row.y - 4, 772, 42, 21);
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.12)';
        ctx.stroke();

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
    sliderFacePlane.renderOrder = 4;
    adapterRoot.add(sliderFacePlane);

    // +X 側推桿面三條真實 3D 深凹滑槽（精準對齊 EU / AUS / UK 高度，深入機身 -X 方向 0.24 深度）
    const SLIDER_RAIL_Y = { eu: 0.474, aus: 0.057, uk: -0.360 };
    Object.values(SLIDER_RAIL_Y).forEach((yPos) => {
      const railSlot = createRecessedSlotGroup(1.73, 0.066, 0.032, 0.24, false);
      railSlot.rotation.y = Math.PI / 2;
      railSlot.position.set(W / 2, yPos, 0);
      adapterRoot.add(railSlot);
    });

    // 三顆真實立體推鈕（含深入滑槽連桿、階梯底座裙邊與 3 道立體防滑拇指條紋）
    const knobShape = createRoundedRectShape(0.32, 0.23, 0.075);
    const knobGeo = new THREE.ExtrudeGeometry(knobShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelThickness: 0.036,
      bevelSize: 0.036,
      bevelSegments: 4,
      curveSegments: 8
    });
    knobGeo.center();

    const knobSkirtShape = createRoundedRectShape(0.36, 0.27, 0.085);
    const knobSkirtGeo = new THREE.ExtrudeGeometry(knobSkirtShape, {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 2,
      curveSegments: 8
    });
    knobSkirtGeo.center();

    const knobStemGeo = new THREE.BoxGeometry(0.22, 0.052, 0.24);
    const knobRidgeGeo = new THREE.BoxGeometry(0.024, 0.165, 0.022);
    const blackRidgeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#383840').convertSRGBToLinear(),
      roughness: 0.72,
      metalness: 0.04
    });
    const orangeRidgeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#F26D24').convertSRGBToLinear(),
      roughness: 0.72,
      metalness: 0.0
    });

    function setSliderKnobActive(knobGroup, isActive) {
      const bodyTargetMat = isActive ? orangeTongueMat : matteBlackMat;
      const ridgeTargetMat = isActive ? orangeRidgeMat : blackRidgeMat;
      if (knobGroup.userData.bodyMeshes) {
        knobGroup.userData.bodyMeshes.forEach((m) => { m.material = bodyTargetMat; });
      }
      if (knobGroup.userData.ridgeMeshes) {
        knobGroup.userData.ridgeMeshes.forEach((m) => { m.material = ridgeTargetMat; });
      }
    }

    function createSliderKnob(yPos) {
      const g = new THREE.Group();

      // 深入 3D 凹槽內的滑動連桿柱（讓推鈕與滑槽實體相連不懸空）
      const stemMesh = new THREE.Mesh(knobStemGeo, darkRecessMat);
      stemMesh.position.x = -0.14;
      g.add(stemMesh);

      // 緊貼機身表面的階梯底座裙邊
      const skirtMesh = new THREE.Mesh(knobSkirtGeo, matteBlackMat);
      skirtMesh.rotation.y = Math.PI / 2;
      skirtMesh.position.x = -0.026;
      g.add(skirtMesh);

      // 主體圓角立體推鈕帽
      const mesh = new THREE.Mesh(knobGeo, matteBlackMat);
      mesh.rotation.y = Math.PI / 2;
      mesh.position.x = 0.036;
      g.add(mesh);

      // 推鈕頂面 3 道平行防滑拇指凸紋
      const ridgeMeshes = [-0.078, 0, 0.078].map((zOff) => {
        const ridge = new THREE.Mesh(knobRidgeGeo, blackRidgeMat);
        ridge.position.set(0.128, 0, zOff);
        g.add(ridge);
        return ridge;
      });

      g.userData.mesh = mesh;
      g.userData.bodyMeshes = [mesh, skirtMesh];
      g.userData.ridgeMeshes = ridgeMeshes;
      g.position.set(W / 2 + 0.045, yPos, -0.46);
      adapterRoot.add(g);
      return g;
    }

    const sliderKnobs = {
      eu: createSliderKnob(SLIDER_RAIL_Y.eu),
      aus: createSliderKnob(SLIDER_RAIL_Y.aus),
      uk: createSliderKnob(SLIDER_RAIL_Y.uk)
    };

    // 6) -X 另一側面：簡潔內凹雙扁孔副插座（雙扁孔改由真實 3D Stencil 深凹通道刻畫）
    const auxSideTex = makeCanvasTexture(1024, 1024, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);

      // 內凹圓角框
      drawRoundRect(ctx, 560, 220, 260, 440, 34);
      ctx.fillStyle = '#EFEFF2';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#C9CBD2';
      ctx.stroke();

      // 挖空雙扁平插槽區域，讓 3D 深凹內壁完整透出
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      drawRoundRect(ctx, 620, 326, 138, 34, 6);
      ctx.fill();
      drawRoundRect(ctx, 620, 520, 138, 34, 6);
      ctx.fill();
      ctx.restore();
    });

    const auxSidePlane = new THREE.Mesh(
      new THREE.PlaneGeometry(D - 0.3, H - 0.3),
      new THREE.MeshBasicMaterial({ map: auxSideTex, transparent: true })
    );
    auxSidePlane.position.x = -W / 2 - 0.004;
    auxSidePlane.rotation.y = -Math.PI / 2;
    auxSidePlane.renderOrder = 4;
    adapterRoot.add(auxSidePlane);

    // -X 副插座雙扁孔真實 3D 深凹通道（深入機身 +X 方向 0.30 深度）
    [0.320, -0.047].forEach((yPos) => {
      const auxSlot = createRecessedSlotGroup(0.313, 0.064, 0.012, 0.30, false);
      auxSlot.rotation.y = -Math.PI / 2;
      auxSlot.position.set(-W / 2, yPos, 0.401);
      adapterRoot.add(auxSlot);
    });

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
    usbFacePlane.renderOrder = 4;
    adapterRoot.add(usbFacePlane);

    // 實體深凹 3D USB-C2、USB-C1 與 USB-A1 內腔＋金屬內壁＋內縮立體橘舌（沿用共用 Stencil 真挖孔材質）
    const usbWallMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#3F434C').convertSRGBToLinear(),
      roughness: 0.48,
      metalness: 0.42,
      side: THREE.DoubleSide,
      stencilWrite: true,
      stencilRef: 1,
      stencilFunc: THREE.EqualStencilFunc
    });
    const usbTongueTopMat = usbOrangeMat.clone();
    usbTongueTopMat.stencilWrite = true;
    usbTongueTopMat.stencilRef = 1;
    usbTongueTopMat.stencilFunc = THREE.EqualStencilFunc;
    const usbTongueSideMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#B53E06').convertSRGBToLinear(),
      toneMapped: false,
      stencilWrite: true,
      stencilRef: 1,
      stencilFunc: THREE.EqualStencilFunc
    });
    const usbTongueMats = [usbTongueSideMat, usbTongueSideMat, usbTongueTopMat, usbTongueSideMat, usbTongueSideMat, usbTongueSideMat];
    const usbCRimMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#4A4E58').convertSRGBToLinear(),
      roughness: 0.5,
      metalness: 0.45
    });

    function buildRecessedUsbPort(cfg) {
      // 1. 頂面挖孔 Stencil 遮罩（僅正面可見，底部視角自動背面剔除）
      const holeShape = createRoundedRectShape(cfg.width, cfg.length, cfg.radius);
      const maskMesh = new THREE.Mesh(new THREE.ShapeGeometry(holeShape, 12), cavityStencilMaskMat);
      maskMesh.rotation.x = -Math.PI / 2;
      maskMesh.position.set(cfg.x, H / 2 + 0.001, cfg.z);
      maskMesh.renderOrder = 1;
      adapterRoot.add(maskMesh);

      // 2. 深入機身內部的 3D 金屬內腔側壁（旋轉 -90° 朝 -Y 延伸）
      const sleeveOuter = createRoundedRectShape(cfg.width + 0.036, cfg.length + 0.036, cfg.radius + 0.012);
      sleeveOuter.holes.push(makeRoundedHole(0, 0, cfg.width, cfg.length, cfg.radius));
      const sleeveGeo = new THREE.ExtrudeGeometry(sleeveOuter, { depth: cfg.depth, bevelEnabled: false, curveSegments: 10 });
      const sleeveMesh = new THREE.Mesh(sleeveGeo, usbWallMat);
      sleeveMesh.rotation.x = Math.PI / 2;
      sleeveMesh.position.set(cfg.x, H / 2, cfg.z);
      sleeveMesh.renderOrder = 3;
      adapterRoot.add(sleeveMesh);

      // 3. 凹槽最底端純黑深腔底板
      const floorMesh = new THREE.Mesh(new THREE.ShapeGeometry(holeShape, 12), cavityFloorMat);
      floorMesh.rotation.x = -Math.PI / 2;
      floorMesh.position.set(cfg.x, H / 2 - cfg.depth + 0.005, cfg.z);
      floorMesh.renderOrder = 3;
      adapterRoot.add(floorMesh);

      // 4. 內縮於深腔中的 3D 品牌橘舌片（頂面純橘、四側微暗橘呈現立體深度）
      const tongueH = cfg.depth - 0.055;
      const tongueMesh = new THREE.Mesh(new THREE.BoxGeometry(cfg.tongueW, tongueH, cfg.tongueL), usbTongueMats);
      tongueMesh.position.set(cfg.tongueX, H / 2 - cfg.depth + 0.005 + tongueH / 2, cfg.z);
      tongueMesh.renderOrder = 3;
      adapterRoot.add(tongueMesh);

      // 5. 孔口外緣細緻金屬導角框
      const rimOuter = createRoundedRectShape(cfg.width + cfg.rimPad, cfg.length + cfg.rimPad, cfg.radius + 0.01);
      rimOuter.holes.push(makeRoundedHole(0, 0, cfg.width, cfg.length, cfg.radius));
      const rimGeo = new THREE.ExtrudeGeometry(rimOuter, { depth: 0.012, bevelEnabled: false, curveSegments: 10 });
      const rimMesh = new THREE.Mesh(rimGeo, cfg.rimMat);
      rimMesh.rotation.x = Math.PI / 2;
      rimMesh.position.set(cfg.x, H / 2 + 0.005, cfg.z);
      rimMesh.renderOrder = 4;
      adapterRoot.add(rimMesh);
    }

    buildRecessedUsbPort({ x: -0.46, z: -0.08, width: 0.115, length: 0.34, radius: 0.052, depth: 0.26, tongueX: -0.46, tongueW: 0.028, tongueL: 0.23, rimPad: 0.024, rimMat: usbCRimMat });
    buildRecessedUsbPort({ x: 0, z: -0.08, width: 0.115, length: 0.34, radius: 0.052, depth: 0.26, tongueX: 0, tongueW: 0.028, tongueL: 0.23, rimPad: 0.024, rimMat: usbCRimMat });
    buildRecessedUsbPort({ x: 0.46, z: -0.08, width: 0.24, length: 0.46, radius: 0.024, depth: 0.30, tongueX: 0.515, tongueW: 0.072, tongueL: 0.37, rimPad: 0.032, rimMat: chromeMat });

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

    // 以目前建立完成的真 3D 模型切一張與商品參考圖同角度的透明去背圖，放入輪播第 1 張右側
    const heroProductImg = document.getElementById('ch4-slide-product-img');
    if (heroProductImg) {
      try {
        const snapSize = 760;
        renderer.setPixelRatio(1);
        renderer.setSize(snapSize, snapSize, false);
        camera.aspect = 1;
        // 擺放為立體俯視三面角：清楚露出上方 20W GaN + USB 介面、左側 UK 三腳完整不裁切、右側三組推桿與橘色 UK 鈕
        camera.position.set(0, 0, 7.85);
        camera.updateProjectionMatrix();

        shadowPlane.visible = false;
        ukGroup.position.z = D / 2 - 0.02;
        ukGroup.visible = true;
        ausGroup.visible = false;
        euGroup.visible = false;
        sliderKnobs.eu.position.z = -0.46;
        setSliderKnobActive(sliderKnobs.eu, false);
        sliderKnobs.aus.position.z = -0.46;
        setSliderKnobActive(sliderKnobs.aus, false);
        sliderKnobs.uk.position.z = 0.48;
        setSliderKnobActive(sliderKnobs.uk, true);

        adapterRoot.position.set(0.18, 0.12, 0);
        adapterRoot.rotation.order = 'XYZ';
        adapterRoot.rotation.set(
          THREE.MathUtils.degToRad(29),
          THREE.MathUtils.degToRad(-42),
          THREE.MathUtils.degToRad(-5)
        );
        renderer.render(scene, camera);

        const dataUrl = canvas3d.toDataURL('image/png');
        if (dataUrl && dataUrl.startsWith('data:image/png')) {
          // 同步更新真實第 1 張與無縫循環複製格的 3D 去背商品圖
          document.querySelectorAll('.ch4-slide-product-img').forEach((imgEl) => {
            imgEl.src = dataUrl;
            imgEl.classList.add('is-3d-snapshot');
            if (imgEl.parentElement) {
              imgEl.parentElement.classList.add('has-3d-snapshot');
            }
          });
        }
      } catch (_) {
        // 保留原始圖片作為備援
      } finally {
        shadowPlane.visible = true;
        adapterRoot.position.set(0, 0, 0);
        adapterRoot.rotation.order = 'XYZ';
        adapterRoot.rotation.set(0, 0, 0);
        camera.position.set(0, 0.18, 6.9);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        resizeRenderer();
      }
    }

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
        setSliderKnobActive(knob, p > 0.35);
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
      tag: 'SLIDE LOCK',
      title: '三軌互斥滑動插腳機構',
      specs: ['EU / AUS / UK 三軌獨立', '單手操作快速收納'],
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
      tag: 'UNIVERSAL SOCKET',
      title: '正面泛用插孔 × 背面多國插腳',
      specs: ['支援 150+ 國家插頭', '側邊雙孔擴充供電'],
      svg: `<svg viewBox="0 0 420 150" fill="none">
        <!-- 左：正面泛用插孔（與圖二一致） -->
        <g transform="translate(4.4 -5.56) scale(0.76)">
          <rect x="78" y="20" width="164" height="172" rx="28" fill="#000000" stroke="#E5550D" stroke-width="2.4"/>
          <rect x="150" y="44" width="20" height="24" rx="4" fill="#BEBBBA" stroke="#E5550D" stroke-width="1.8"/>
          <circle cx="160" cy="70" r="8" fill="#BEBBBA"/>
          <rect x="155" y="76" width="10" height="26" rx="4" fill="#BEBBBA"/>
          <path d="M126 78H136V96H118C118 88 121 82 126 78Z" fill="#BEBBBA" stroke="#BEBBBA" stroke-width="1.4"/>
          <path d="M194 78H184V96H202C202 88 199 82 194 78Z" fill="#BEBBBA" stroke="#BEBBBA" stroke-width="1.4"/>
          <path d="M112 110H142V126H122L112 118V110Z" fill="#BEBBBA" stroke="#E5550D" stroke-width="1.7"/>
          <path d="M208 110H178V126H198L208 118V110Z" fill="#BEBBBA" stroke="#E5550D" stroke-width="1.7"/>
          <rect x="152" y="114" width="16" height="18" rx="4" fill="#BEBBBA" stroke="#BEBBBA" stroke-width="1.4"/>
          <text x="160" y="160" text-anchor="middle" fill="#BEBBBA" font-size="13" font-weight="700" letter-spacing="3">PLUG-IN</text>
        </g>

        <!-- 右：背面多國伸縮插腳（與圖三一致） -->
        <g transform="translate(172.4 -7.08) scale(0.76)">
          <rect x="78" y="24" width="164" height="168" rx="26" fill="#FFFFFF" stroke="#111111" stroke-width="2.4"/>
          <rect x="114" y="34" width="92" height="22" rx="11" fill="#BEBBBA" stroke="#BEBBBA" stroke-width="1.4"/>
          <circle cx="136" cy="45" r="6" fill="#BEBBBA" stroke="#E5550D" stroke-width="1.8"/>
          <circle cx="184" cy="45" r="6" fill="#BEBBBA" stroke="#E5550D" stroke-width="1.8"/>
          <rect x="148" y="66" width="24" height="34" rx="4" fill="#1A1A1C"/>
          <rect x="106" y="114" width="36" height="16" rx="3" fill="#1A1A1C"/>
          <rect x="106" y="114" width="17" height="16" rx="2" fill="#BEBBBA"/>
          <rect x="178" y="114" width="36" height="16" rx="3" fill="#1A1A1C"/>
          <rect x="197" y="114" width="17" height="16" rx="2" fill="#BEBBBA"/>
          <line x1="130" y1="146" x2="142" y2="164" stroke="#BEBBBA" stroke-width="4.5" stroke-linecap="round"/>
          <line x1="190" y1="146" x2="178" y2="164" stroke="#BEBBBA" stroke-width="4.5" stroke-linecap="round"/>
        </g>
      </svg>`
    },
    {
      tag: '10A FUSE GUARD',
      title: '10A 過載熔斷保險絲保護',
      specs: ['額定 10A / 2500W', '過載自動熔斷切電'],
      svg: `<svg viewBox="0 0 420 150" fill="none">
        <rect x="44" y="42" width="332" height="66" rx="33" fill="#18181B" stroke="rgba(255,255,255,0.22)" stroke-width="1.8"/>
        <rect x="44" y="42" width="66" height="66" rx="16" fill="#BEBBBA"/>
        <rect x="310" y="42" width="66" height="66" rx="16" fill="#BEBBBA"/>
        <path d="M100 75H158L174 56L194 94L214 56L234 94L250 75H320" stroke="#E5550D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`
    },
    {
      tag: '20W GaN FAST CHARGE',
      title: '雙 USB-C × USB-A 20W 氮化鎵快充',
      specs: ['雙 Type-C + USB-A 三埠', '手機平板相機同時補電'],
      svg: `<svg viewBox="0 0 420 150" fill="none">
        <rect x="78" y="28" width="28" height="66" rx="14" fill="#121214" stroke="#E5550D" stroke-width="2.4"/>
        <rect x="89" y="42" width="6" height="38" rx="3" fill="#E5550D"/>
        <text x="92" y="116" text-anchor="middle" fill="#FFFFFF" font-size="11" font-weight="700" letter-spacing="1.5">USB-C2</text>
        <rect x="196" y="28" width="28" height="66" rx="14" fill="#121214" stroke="#E5550D" stroke-width="2.4"/>
        <rect x="207" y="42" width="6" height="38" rx="3" fill="#E5550D"/>
        <text x="210" y="116" text-anchor="middle" fill="#FFFFFF" font-size="11" font-weight="700" letter-spacing="1.5">USB-C1</text>
        <rect x="302" y="24" width="46" height="74" rx="8" fill="#121214" stroke="#FFFFFF" stroke-width="2"/>
        <rect x="325" y="34" width="13" height="54" rx="3" fill="#E5550D"/>
        <text x="325" y="116" text-anchor="middle" fill="#BEBBBA" font-size="11" font-weight="700" letter-spacing="1.5">USB-A1</text>
      </svg>`
    },
    {
      tag: 'MULTI-PROTECTION',
      title: '五重主動安全防護，用電層層把關',
      specs: ['過電壓 / 過電流保護', '過載 / 過熱斷電', '異常短路防護'],
      svg: `<svg viewBox="0 0 420 150" fill="none">
        <!-- 四向電路防護連線 -->
        <path d="M140 44H164L174 60" stroke="#E5550D" stroke-width="1.6" stroke-dasharray="4 4"/>
        <path d="M140 106H164L174 90" stroke="#E5550D" stroke-width="1.6" stroke-dasharray="4 4"/>
        <path d="M280 44H256L246 60" stroke="#E5550D" stroke-width="1.6" stroke-dasharray="4 4"/>
        <path d="M280 106H256L246 90" stroke="#E5550D" stroke-width="1.6" stroke-dasharray="4 4"/>

        <!-- 中央核心：Icon 風格多重安全防護盾牌與閃電 -->
        <path d="M210 22C222 30 236 33.5 247 35.5V72C247 98.5 231 116.5 210 126C189 116.5 173 98.5 173 72V35.5C184 33.5 198 30 210 22Z" fill="#121214" stroke="#E5550D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M213.5 52L196.5 76H209.5L206.5 96L223.5 72H210.5L213.5 52Z" fill="#E5550D" stroke="#E5550D" stroke-width="2" stroke-linejoin="round"/>

        <!-- 左上：過電壓 / 過電流保護（移除圓形底色與外框，保留簡潔閃電 icon） -->
        <rect x="18" y="20" width="122" height="46" rx="12" fill="#18181C" stroke="rgba(255,255,255,0.22)" stroke-width="1.5"/>
        <path d="M41.5 34.5L34.5 44H39.8L38.5 51.5L45.5 42H40.2L41.5 34.5Z" fill="#E5550D" stroke="#E5550D" stroke-width="1.1" stroke-linejoin="round"/>
        <text x="58" y="39" fill="#FFFFFF" font-size="10.5" font-weight="700" letter-spacing="1.2">過電壓保護</text>
        <text x="58" y="54" fill="#FFFFFF" font-size="10.5" font-weight="700" letter-spacing="1.2">過電流保護</text>

        <!-- 左下：過載保護（移除圓形底色與外框，保留儀表 icon） -->
        <rect x="18" y="84" width="122" height="46" rx="12" fill="#18181C" stroke="rgba(255,255,255,0.22)" stroke-width="1.5"/>
        <path d="M32.5 111.5C32.5 107.3 35.9 104 40 104C44.1 104 47.5 107.3 47.5 111.5" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="40" y1="111.5" x2="45" y2="105.5" stroke="#E5550D" stroke-width="2" stroke-linecap="round"/>
        <circle cx="40" cy="111.5" r="1.6" fill="#E5550D"/>
        <text x="59" y="111" fill="#FFFFFF" font-size="12" font-weight="700" letter-spacing="1.5">過載保護</text>

        <!-- 右上：過熱保護（移除圓形底色與外框，保留溫度計 icon） -->
        <rect x="280" y="20" width="122" height="46" rx="12" fill="#18181C" stroke="rgba(255,255,255,0.22)" stroke-width="1.5"/>
        <path d="M300 35.5C300 34.4 300.9 33.5 302 33.5C303.1 33.5 304 34.4 304 35.5V44.4C305.4 45.2 306.2 46.7 306 48.4C305.8 50.2 304.2 51.6 302.3 51.7C299.9 51.9 298 50 298 47.7C298 46.3 298.8 45.1 300 44.4V35.5Z" stroke="#FFFFFF" stroke-width="1.5" stroke-linejoin="round"/>
        <circle cx="302" cy="47.7" r="2.3" fill="#E5550D"/>
        <line x1="302" y1="41" x2="302" y2="47" stroke="#E5550D" stroke-width="1.8" stroke-linecap="round"/>
        <text x="321" y="47" fill="#FFFFFF" font-size="12" font-weight="700" letter-spacing="1.5">過熱保護</text>

        <!-- 右下：短路保護（移除圓形底色與外框，保留斷路 icon） -->
        <rect x="280" y="84" width="122" height="46" rx="12" fill="#18181C" stroke="rgba(255,255,255,0.22)" stroke-width="1.5"/>
        <line x1="294.5" y1="107" x2="299" y2="107" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
        <line x1="305" y1="107" x2="309.5" y2="107" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
        <line x1="299.5" y1="101" x2="304.5" y2="113" stroke="#E5550D" stroke-width="2" stroke-linecap="round"/>
        <text x="321" y="111" fill="#FFFFFF" font-size="12" font-weight="700" letter-spacing="1.5">短路保護</text>
      </svg>`
    },
    {
      tag: 'NO VOLTAGE CONVERSION',
      title: '重要提醒：僅轉接形狀，不具變壓功能',
      specs: ['適用 100–240V 寬電壓電器', '高功率家電需另配變壓器'],
      svg: `<svg viewBox="0 0 420 150" fill="none">
        <rect x="34" y="24" width="132" height="102" rx="14" fill="#1A1A1D" stroke="rgba(255,255,255,0.28)" stroke-width="1.6"/>
        <text x="100" y="68" text-anchor="middle" fill="#FFFFFF" font-size="22" font-weight="700">110V</text>
        <text x="100" y="96" text-anchor="middle" fill="rgba(255,255,255,0.65)" font-size="11" letter-spacing="1.5">單電壓家電</text>
        <line x1="186" y1="67" x2="234" y2="67" stroke="#E5550D" stroke-width="4" stroke-linecap="round"/>
        <line x1="186" y1="83" x2="234" y2="83" stroke="#E5550D" stroke-width="4" stroke-linecap="round"/>
        <line x1="224" y1="53" x2="196" y2="97" stroke="#E5550D" stroke-width="4" stroke-linecap="round"/>
        <rect x="254" y="24" width="132" height="102" rx="14" fill="rgba(229,85,13,0.16)" stroke="#E5550D" stroke-width="2"/>
        <text x="320" y="68" text-anchor="middle" fill="#E5550D" font-size="22" font-weight="700">220V</text>
        <text x="320" y="96" text-anchor="middle" fill="#FFFFFF" font-size="11" letter-spacing="1.5">不可直接轉換</text>
      </svg>`
    }
  ];

  if (appleItems.length && appleStageContent) {
    let openItemIdx = -1;
    let stageFeatureIdx = -1;
    let switchTimer = null;

    function closeAppleCards() {
      if (openItemIdx === -1) return;
      openItemIdx = -1;
      appleItems.forEach((item) => {
        item.classList.remove('is-open');
        const trigger = item.querySelector('.ch4-apple-trigger');
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
      });
    }

    function selectAppleFeature(idx, animate) {
      const feat = APPLE_FEATURES[idx];
      if (!feat) return;

      openItemIdx = idx;
      appleItems.forEach((item, i) => {
        const open = i === idx;
        item.classList.toggle('is-open', open);
        const trigger = item.querySelector('.ch4-apple-trigger');
        if (trigger) trigger.setAttribute('aria-expanded', String(open));
      });

      if (idx === stageFeatureIdx) return;
      stageFeatureIdx = idx;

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
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        if (idx === openItemIdx) {
          closeAppleCards();
        } else {
          selectAppleFeature(idx, true);
        }
      });
    });

    // 點擊畫面任一處皆可關閉展開中的卡片
    document.addEventListener('click', () => {
      closeAppleCards();
    });

    selectAppleFeature(0, false);
  }

  // =========================================
  // 0. 章節 4 SCROLL 下滑導引按鈕：點擊平滑捲動至序言開頭區塊
  // =========================================
  const ch4ScrollCueBtn = document.getElementById('ch4-scroll-cue');
  const ch4IntroEl = document.getElementById('ch4-intro-section');
  if (ch4ScrollCueBtn && ch4IntroEl) {
    ch4ScrollCueBtn.addEventListener('click', () => {
      const targetTop = ch4IntroEl.getBoundingClientRect().top + window.scrollY;
      const topOffset = window.innerHeight * 0.14; // 避開頂部固定 Logo / Menu 並讓序言完整置中
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const destY = Math.max(0, Math.min(maxScroll, targetTop - topOffset));
      window.scrollTo({
        top: destY,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }

  // =========================================
  // 7. 區塊六：萬用插頭使用限制與痛點（2×4 描邊格點擊展開／收合）
  // =========================================
  const painCards = Array.from(document.querySelectorAll('#ch4-pain-grid .ch4-pain-card'));
  if (painCards.length) {
    painCards.forEach((card) => {
      const trigger = card.querySelector('.ch4-pain-trigger');
      if (!trigger) return;
      trigger.addEventListener('click', () => {
        const willOpen = !card.classList.contains('is-open');
        painCards.forEach((other) => {
          const open = other === card && willOpen;
          other.classList.toggle('is-open', open);
          const otherTrigger = other.querySelector('.ch4-pain-trigger');
          if (otherTrigger) otherTrigger.setAttribute('aria-expanded', String(open));
        });
      });
    });
  }
});
