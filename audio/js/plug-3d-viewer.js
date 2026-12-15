/* =========================================
   PLUG IN 15 款插頭真 3D 互動檢視器 (plug-3d-viewer.js)
   - 使用 Three.js 建立 TYPE-A ～ TYPE-O 共 15 款立體模型
   - 嚴格沿用原本插圖的「橘 (#E5550D)、黑 (#141416)、白 (#F4F4F6)」三色幾何美學
   - 支援滑鼠／觸控 360° 慣性拖曳旋轉、滾輪縮放、快捷視角、自動旋轉與左右切換 A–O
   ========================================= */
(() => {
  const PLUG_ORDER = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O'];

  // =========================================
  // 1. 輔助幾何工具：建立圓角矩形、六角形與自訂輪廓 Shape
  // =========================================
  function createRoundedRectShape(w, h, r) {
    const s = new THREE.Shape();
    const x = -w / 2;
    const y = -h / 2;
    const rad = Math.min(r, w / 2, h / 2);
    s.moveTo(x + rad, y);
    s.lineTo(x + w - rad, y);
    s.quadraticCurveTo(x + w, y, x + w, y + rad);
    s.lineTo(x + w, y + h - rad);
    s.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    s.lineTo(x + rad, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - rad);
    s.lineTo(x, y + rad);
    s.quadraticCurveTo(x, y, x + rad, y);
    return s;
  }

  // 歐規／瑞士／義大利／巴西扁平六角形插頭截面（C / J / L / N）
  function createHexPlugShape(halfW, halfH, chamferX, chamferY) {
    const s = new THREE.Shape();
    s.moveTo(-halfW + chamferX, -halfH);
    s.lineTo(halfW - chamferX, -halfH);
    s.lineTo(halfW, -halfH + chamferY);
    s.lineTo(halfW, halfH - chamferY);
    s.lineTo(halfW - chamferX, halfH);
    s.lineTo(-halfW + chamferX, halfH);
    s.lineTo(-halfW, halfH - chamferY);
    s.lineTo(-halfW, -halfH + chamferY);
    s.closePath();
    return s;
  }

  // Type-A 俯視輪廓（前寬方正、中段雙側弧形收腰、尾端微喇叭外擴，對應實拍塑模結構）
  function createContouredPlugPlanShape() {
    const s = new THREE.Shape();
    const rFront = 0.12;
    // 從右前角內側出發，逆時針繪製對稱輪廓（y=+0.64 為前端，y=-1.16 為喇叭尾端）
    s.moveTo(-0.72 + rFront, 0.64);
    s.lineTo(0.72 - rFront, 0.64);
    s.quadraticCurveTo(0.72, 0.64, 0.72, 0.64 - rFront);
    s.lineTo(0.72, 0.16);
    // 右側人體工學弧形收腰
    s.bezierCurveTo(0.72, -0.22, 0.42, -0.34, 0.42, -0.66);
    // 右尾端微喇叭外擴
    s.bezierCurveTo(0.42, -0.92, 0.54, -1.04, 0.58, -1.16);
    // 尾端微內凹收邊
    s.quadraticCurveTo(0, -1.06, -0.58, -1.16);
    // 左尾端微喇叭外擴（鏡像）
    s.bezierCurveTo(-0.54, -1.04, -0.42, -0.92, -0.42, -0.66);
    // 左側人體工學弧形收腰（鏡像）
    s.bezierCurveTo(-0.42, -0.34, -0.72, -0.22, -0.72, 0.16);
    s.lineTo(-0.72, 0.64 - rFront);
    s.quadraticCurveTo(-0.72, 0.64, -0.72 + rFront, 0.64);
    s.closePath();
    return s;
  }

  // Type-B 拱頂形截面（自底部正中 (0, -0.58) 逆時針 CCW 起繪，方便與後段收肩握柄做無扭轉放樣）
  function createTypeBShape() {
    const s = new THREE.Shape();
    s.moveTo(0, -0.58);
    s.lineTo(0.76, -0.58);
    s.quadraticCurveTo(0.86, -0.58, 0.86, -0.46);
    s.lineTo(0.86, 0.16);
    s.quadraticCurveTo(0.86, 0.36, 0.56, 0.42);
    s.quadraticCurveTo(0.42, 0.45, 0.38, 0.62);
    s.absarc(0, 0.62, 0.38, 0, Math.PI, false);
    s.quadraticCurveTo(-0.42, 0.45, -0.56, 0.42);
    s.quadraticCurveTo(-0.86, 0.36, -0.86, 0.16);
    s.lineTo(-0.86, -0.46);
    s.quadraticCurveTo(-0.86, -0.58, -0.76, -0.58);
    s.lineTo(0, -0.58);
    return s;
  }

  // 帶末端圓孔的扁平金屬插片（Type-A / B）
  function createFlatBladeWithHole(length, height, thickness, hasHole = true) {
    const s = new THREE.Shape();
    const r = 0.04;
    s.moveTo(0, -height / 2);
    s.lineTo(length - r, -height / 2);
    s.quadraticCurveTo(length, -height / 2, length, -height / 2 + r);
    s.lineTo(length, height / 2 - r);
    s.quadraticCurveTo(length, height / 2, length - r, height / 2);
    s.lineTo(0, height / 2);
    s.closePath();

    if (hasHole) {
      const hole = new THREE.Path();
      hole.absarc(length * 0.72, 0, height * 0.21, 0, Math.PI * 2, true);
      s.holes.push(hole);
    }

    const geo = new THREE.ExtrudeGeometry(s, {
      depth: thickness,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.01,
      bevelSegments: 2,
      curveSegments: 16
    });
    // 旋轉使插片沿 +Z 軸往前伸出、厚度沿 X 軸
    geo.translate(0, 0, -thickness / 2);
    geo.rotateY(-Math.PI / 2);
    return geo;
  }

  // 與 createFlatBladeWithHole 完全貼合的頂緣白邊包覆條（沿用相同前緣圓角與導角半徑，零縫隙不翹邊）
  function createFlushBladeTopRim(length, height, thickness) {
    const s = new THREE.Shape();
    const r = 0.04;
    const yTop = height / 2;
    const yBot = yTop - 0.018;
    // 沿前緣圓角二次貝茲曲線收至 yBot，確保頂邊與前圓角無縫密合
    const tEnd = Math.sqrt((yTop - yBot) / r);
    const xEnd = length - r * Math.pow(1 - tEnd, 2);
    const cx = length - r + (r * tEnd);

    s.moveTo(0, yBot);
    s.lineTo(xEnd, yBot);
    s.quadraticCurveTo(cx, yTop, length - r, yTop);
    s.lineTo(0, yTop);
    s.closePath();

    const geo = new THREE.ExtrudeGeometry(s, {
      depth: thickness,
      bevelEnabled: true,
      bevelThickness: 0.0126,
      bevelSize: 0.0106,
      bevelSegments: 2,
      curveSegments: 16
    });
    geo.translate(0, 0, -thickness / 2);
    geo.rotateY(-Math.PI / 2);
    return geo;
  }

  // 建立高解析 CanvasTexture（地面柔和投影）
  function createShadowTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 128);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.48)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.16)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  // =========================================
  // 2. 品牌三色材質庫（精準轉換 Linear 色彩空間，避免高光泛黃，維持飽和品牌橘 #E5550D、深黑、純白）
  // =========================================
  function createPaletteMaterials() {
    const toLinear = (hex) => new THREE.Color(hex).convertSRGBToLinear();

    const orange = new THREE.MeshStandardMaterial({
      color: toLinear('#E5550D'),
      roughness: 0.52,
      metalness: 0.02
    });

    const black = new THREE.MeshStandardMaterial({
      color: toLinear('#16161A'),
      roughness: 0.46,
      metalness: 0.06
    });

    const deepBlack = new THREE.MeshStandardMaterial({
      color: toLinear('#09090B'),
      roughness: 0.72,
      metalness: 0.02
    });

    const white = new THREE.MeshStandardMaterial({
      color: toLinear('#F4F4F6'),
      roughness: 0.36,
      metalness: 0.02
    });

    const whitePin = new THREE.MeshStandardMaterial({
      color: toLinear('#FFFFFF'),
      roughness: 0.28,
      metalness: 0.1
    });

    const orangePin = new THREE.MeshStandardMaterial({
      color: toLinear('#E5550D'),
      roughness: 0.44,
      metalness: 0.06
    });

    // 淺灰微陰影材質（用於白色外殼防滑紋與凹槽立體分層）
    const softGray = new THREE.MeshStandardMaterial({
      color: toLinear('#D8D8DC'),
      roughness: 0.48,
      metalness: 0.04
    });

    return { orange, black, deepBlack, white, whitePin, orangePin, softGray };
  }

  // =========================================
  // 3. 共用零組件（線尾、圓柱插腳、L 型直角握柄、錐形尾套）
  // =========================================

  // 圓柱插腳（白色主體＋橘色底座環＋橘色縱向特徵線／半絕緣護套）
  function buildRoundPin(mats, {
    x = 0,
    y = 0,
    zStart = 0,
    length = 1.05,
    radius = 0.095,
    hasOrangeRing = true,
    hasOrangeStripe = true,
    sleeveRatio = 0
  }) {
    const g = new THREE.Group();
    g.position.set(x, y, zStart);

    // 腳根橘色環圈（呼應原插圖 D/E/F/K/O 橘色底座圈）
    if (hasOrangeRing) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 1.24, radius * 0.26, 14, 28),
        mats.orange
      );
      ring.position.z = 0.015;
      g.add(ring);
    }

    // 若具半絕緣護套（如 C / J / L / N / O），後段加上橘或黑護套層次
    const sleeveLen = length * sleeveRatio;
    if (sleeveLen > 0.02) {
      const sleeve = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 1.03, radius * 1.03, sleeveLen, 24),
        mats.black
      );
      sleeve.rotation.x = Math.PI / 2;
      sleeve.position.z = sleeveLen / 2;
      g.add(sleeve);
    }

    // 白色圓柱金屬針體＋圓頭
    const rodLen = Math.max(0.1, length - sleeveLen - radius);
    const rod = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, rodLen, 28),
      mats.whitePin
    );
    rod.rotation.x = Math.PI / 2;
    rod.position.z = sleeveLen + rodLen / 2;
    g.add(rod);

    const tip = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 24, 16),
      mats.whitePin
    );
    tip.position.z = sleeveLen + rodLen;
    g.add(tip);

    // 原插圖經典橘色線條點綴（沿針身兩側呈現橘白高對比線條）
    if (hasOrangeStripe) {
      const stripeGeo = new THREE.BoxGeometry(radius * 2.06, radius * 0.34, length * 0.72);
      const stripe = new THREE.Mesh(stripeGeo, mats.orangePin);
      stripe.position.z = length * 0.42;
      g.add(stripe);
    }

    return g;
  }

  // 直線出線黑色圓尾線套（Family 1：A / B / C / J / L / N；前端粗貼合機身、尾端細接圓帽）
  function buildStraightCordTail(mats, zStart, length = 0.95, radius = 0.24) {
    const g = new THREE.Group();
    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.04, radius * 0.88, length, 28),
      mats.black
    );
    neck.rotation.x = Math.PI / 2;
    neck.position.z = zStart - length / 2;
    g.add(neck);

    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 0.88, 24, 16),
      mats.black
    );
    cap.position.z = zStart - length;
    g.add(cap);

    return g;
  }

  // 黑色直角向下出線握柄（Family 2：D / E / F / H / K / M）
  function buildRightAngleHandle(mats, radius = 0.86, zBack = -0.34) {
    const g = new THREE.Group();

    // 背側黑色圓蓋與向下延伸方形握柄
    const backCap = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.98, radius * 0.98, 0.24, 40),
      mats.black
    );
    backCap.rotation.x = Math.PI / 2;
    backCap.position.z = zBack - 0.1;
    g.add(backCap);

    const handleShape = createRoundedRectShape(radius * 0.86, 1.55, 0.22);
    const handleGeo = new THREE.ExtrudeGeometry(handleShape, {
      depth: 0.44,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 4
    });
    handleGeo.center();
    const handle = new THREE.Mesh(handleGeo, mats.black);
    handle.position.set(0, -0.78, zBack - 0.14);
    g.add(handle);

    // 下方出線圓柱接頭
    const cordOut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.16, 0.56, 24),
      mats.black
    );
    cordOut.position.set(0, -1.78, zBack - 0.14);
    g.add(cordOut);

    const cordEnd = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 20, 14),
      mats.black
    );
    cordEnd.position.set(0, -2.06, zBack - 0.14);
    g.add(cordEnd);

    return g;
  }

  // Family 2 共用：圓形橘側邊環＋黑圓前面板＋L 型向下握柄
  function buildCylindricalOrangePlugBase(mats, radius = 0.86, bodyDepth = 0.62) {
    const g = new THREE.Group();

    // 中段橘色圓筒身
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, bodyDepth, 48),
      mats.orange
    );
    barrel.rotation.x = Math.PI / 2;
    g.add(barrel);

    // 前方純黑圓面盤
    const frontDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.995, radius * 0.995, 0.08, 48),
      mats.black
    );
    frontDisc.rotation.x = Math.PI / 2;
    frontDisc.position.z = bodyDepth / 2 + 0.02;
    g.add(frontDisc);

    // 後方黑色直角向下出線握柄
    g.add(buildRightAngleHandle(mats, radius, -bodyDepth / 2));

    return { group: g, frontZ: bodyDepth / 2 + 0.05 };
  }

  // Family 1A：Type-A 專用流線收腰＋喇叭尾端白色塑模外殼
  // 含側面中線合模縫、腰部四條防滑橫紋與尾端黑色膠囊狀電線尾套
  function buildContouredABody(mats, { bodyDepth = 0.64 } = {}) {
    const g = new THREE.Group();
    const planShape = createContouredPlugPlanShape();
    const bevelT = 0.14;
    const halfH = bodyDepth / 2 + bevelT;

    // 1. 白色流線收腰主殼（繞 X 軸轉 90° 使俯視輪廓落於 X-Z 平面，厚度沿 Y 軸）
    const shellGeo = new THREE.ExtrudeGeometry(planShape, {
      depth: bodyDepth,
      bevelEnabled: true,
      bevelThickness: bevelT,
      bevelSize: 0.11,
      bevelSegments: 6,
      curveSegments: 24
    });
    shellGeo.translate(0, 0, -bodyDepth / 2);
    shellGeo.rotateX(Math.PI / 2);
    g.add(new THREE.Mesh(shellGeo, mats.white));

    // 2. 側面中線合模細縫（沿整圈外緣包覆）
    const seamGeo = new THREE.ExtrudeGeometry(planShape, {
      depth: 0.016,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.114,
      bevelSegments: 2,
      curveSegments: 24
    });
    seamGeo.translate(0, 0, -0.008);
    seamGeo.rotateX(Math.PI / 2);
    g.add(new THREE.Mesh(seamGeo, mats.deepBlack));

    // 3. 收腰處上下四條平行防滑橫紋（||||）
    const ribZs = [-0.48, -0.60, -0.72, -0.84];
    [halfH + 0.002, -(halfH + 0.002)].forEach((yPos) => {
      ribZs.forEach((zPos) => {
        const rib = new THREE.Mesh(
          new THREE.BoxGeometry(0.46, 0.022, 0.044),
          mats.softGray
        );
        rib.position.set(0, yPos, zPos);
        g.add(rib);
      });
    });

    // 4. 尾端向後延伸的黑色膠囊狀電線尾套（圓柱＋半球收尾）
    g.add(buildStraightCordTail(mats, -1.12, 0.88, 0.24));

    return { group: g, frontZ: 0.75, halfH };
  }

  // Family 1 共用：歐規／瑞士／義大利／巴西（C / J / L / N）
  // 黑色六角前面板 ＋ 前寬中收腰流線六角白身 ＋ 後端圓角長方指握擋板（寬高突緣）＋ 黑色直線收細尾套
  function buildHexWhiteBody(mats, { halfW = 0.92, halfH = 0.44, chamferX = 0.24, chamferY = 0.18, depth = 1.12 }) {
    const g = new THREE.Group();
    const hexShape = createHexPlugShape(halfW, halfH, chamferX, chamferY);

    // 1. 以 28 層放樣環（Loft BufferGeometry）建構前段六角柱身：
    //    自前端六角面平順微收腰（上下明顯收束），尾端再以凹弧過渡銜接至後方圓角指握擋板
    const ringCount = 28;
    const basePts = hexShape.getSpacedPoints(64);
    // 去除末尾與起點重複的點，維持純粹 CCW 封閉環
    if (basePts.length > 1 && basePts[0].distanceTo(basePts[basePts.length - 1]) < 1e-4) {
      basePts.pop();
    }
    const segs = basePts.length;
    const zFront = depth * 0.86;       // 拉長中段六角柱身（總長提升約 45%，更貼合實物修長比例）
    const zFlangeJoin = -depth * 0.68;

    const positions = [];
    const indices = [];

    for (let k = 0; k <= ringCount; k += 1) {
      const t = k / ringCount; // 0 = 前端接黑面，1 = 後端接擋板
      const z = zFront + (zFlangeJoin - zFront) * t;

      // 橫向與縱向收腰＋尾端外擴弧線（精準還原參考圖一的修長流線頸部與擋板過渡）
      let sx;
      let sy;
      if (t <= 0.78) {
        const u = t / 0.78;
        const ease = u * u * (3 - 2 * u); // smoothstep
        sx = 1.0 - 0.13 * ease;           // 1.00 → 0.87（微收窄）
        sy = 1.0 - 0.22 * ease;           // 1.00 → 0.78（上下明顯收腰）
      } else {
        const u = (t - 0.78) / 0.22;
        const flare = u * u;              // 平滑凹弧外展接入擋板
        sx = 0.87 + 0.17 * flare;         // 0.87 → 1.04
        sy = 0.78 + 0.56 * flare;         // 0.78 → 1.34
      }

      for (let i = 0; i < segs; i += 1) {
        positions.push(basePts[i].x * sx, basePts[i].y * sy, z);
      }
    }

    // 確保外法線朝外：basePts 為 XY 平面 CCW、z 遞減 → (a, d, c) & (a, c, b) 法線朝外
    for (let k = 0; k < ringCount; k += 1) {
      const rowA = k * segs;
      const rowB = (k + 1) * segs;
      for (let i = 0; i < segs; i += 1) {
        const nextI = (i + 1) % segs;
        const a = rowA + i;
        const b = rowA + nextI;
        const c = rowB + nextI;
        const d = rowB + i;
        indices.push(a, d, c, a, c, b);
      }
    }

    const loftGeo = new THREE.BufferGeometry();
    loftGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    loftGeo.setIndex(indices);
    loftGeo.computeVertexNormals();
    g.add(new THREE.Mesh(loftGeo, mats.white));

    // 2. 後端圓角長方指握擋板（比六角柱身明顯高聳且略寬，邊緣圓潤飽滿，對應參考圖一）
    const flangeW = halfW * 2.18;
    const flangeH = halfH * 3.12;
    const flangeShape = createRoundedRectShape(flangeW, flangeH, Math.min(0.34, flangeH * 0.26));
    const flangeDepth = 0.24;
    const flangeGeo = new THREE.ExtrudeGeometry(flangeShape, {
      depth: flangeDepth,
      bevelEnabled: true,
      bevelThickness: 0.11,
      bevelSize: 0.085,
      bevelSegments: 6,
      curveSegments: 16
    });
    flangeGeo.center();
    const flange = new THREE.Mesh(flangeGeo, mats.white);
    flange.position.z = zFlangeJoin - flangeDepth * 0.45;
    g.add(flange);

    // 3. 前端黑色六角面板
    const faceGeo = new THREE.ExtrudeGeometry(hexShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 3
    });
    faceGeo.center();
    const face = new THREE.Mesh(faceGeo, mats.black);
    face.position.z = zFront + 0.04;
    g.add(face);

    // 4. 後方黑色直線出線尾套（自指握擋板背面中央平順延伸）
    const flangeBackZ = flange.position.z - flangeDepth / 2 - 0.07;
    g.add(buildStraightCordTail(mats, flangeBackZ, 0.88, 0.21));

    return { group: g, frontZ: zFront + 0.085 };
  }

  // Family 3 共用：白前圓盤＋一體成型流線曲度鐘形黑色外殼（G / I）
  // 圓潤飽滿前肩 → 明顯內凹收腰曲度 → 飽滿微弧圓尾握柄
  function buildDomeShellBase(mats, radius = 0.98) {
    const g = new THREE.Group();

    // 依序自尾端圓弧頂點（y = -2.10）向前端圓肩（y = +0.09）描繪流線輪廓，確保旋轉面法線朝外
    const tipR = radius * 0.40;
    const capLen = radius * 0.28;
    const tipCenterY = -1.82;
    const lathePts = [];

    // 1. 飽滿柔和的圓弧封尾（0° → 90°）
    const capSteps = 14;
    for (let i = 0; i <= capSteps; i += 1) {
      const a = (i / capSteps) * (Math.PI / 2);
      lathePts.push(new THREE.Vector2(
        Math.sin(a) * tipR,
        tipCenterY - Math.cos(a) * capLen
      ));
    }

    // 2. 較修長的尾段握柄微弧過渡至內凹收腰處（拉長約 26%，保留流線曲度）
    const tailCurve = new THREE.CubicBezierCurve(
      new THREE.Vector2(tipR, tipCenterY),
      new THREE.Vector2(radius * 0.42, -1.48),
      new THREE.Vector2(radius * 0.36, -1.08),
      new THREE.Vector2(radius * 0.44, -0.74)
    );
    const tailPts = tailCurve.getPoints(24);
    for (let i = 1; i < tailPts.length; i += 1) {
      lathePts.push(tailPts[i]);
    }

    // 3. 收腰凹弧平順外展至飽滿圓拱前肩（避免生硬直線錐面）
    const shoulderCurve = new THREE.CubicBezierCurve(
      new THREE.Vector2(radius * 0.44, -0.74),
      new THREE.Vector2(radius * 0.51, -0.46),
      new THREE.Vector2(radius * 0.99, -0.34),
      new THREE.Vector2(radius * 1.00, 0.00)
    );
    const shoulderPts = shoulderCurve.getPoints(28);
    for (let i = 1; i < shoulderPts.length; i += 1) {
      lathePts.push(shoulderPts[i]);
    }

    // 4. 前端圓潤倒角收緣與封口
    const lipCurve = new THREE.QuadraticBezierCurve(
      new THREE.Vector2(radius * 1.00, 0.00),
      new THREE.Vector2(radius * 1.00, 0.09),
      new THREE.Vector2(radius * 0.93, 0.09)
    );
    const lipPts = lipCurve.getPoints(8);
    for (let i = 1; i < lipPts.length; i += 1) {
      lathePts.push(lipPts[i]);
    }
    lathePts.push(new THREE.Vector2(0, 0.09));

    const shellGeo = new THREE.LatheGeometry(lathePts, 60);
    shellGeo.rotateX(Math.PI / 2);
    g.add(new THREE.Mesh(shellGeo, mats.black));

    // 白色圓形前面板（鑲嵌於圓拱黑殼前端）
    const frontWhite = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.92, radius * 0.92, 0.14, 48),
      mats.white
    );
    frontWhite.rotation.x = Math.PI / 2;
    frontWhite.position.z = 0.15;
    g.add(frontWhite);

    return { group: g, frontZ: 0.21 };
  }

  // =========================================
  // 4. 15 款插頭個別 3D 建構器（TYPE-A ～ TYPE-O）
  // =========================================
  function buildPlugModel(typeKey, mats) {
    const root = new THREE.Group();

    switch (typeKey) {
      case 'A': {
        // 實拍流線收腰白色塑模外殼 ＋ 黑色前面板 ＋ 橘色雙平行扁腳（含末端圓孔）
        const { group, frontZ } = buildContouredABody(mats);
        root.add(group);

        const faceShape = createRoundedRectShape(1.56, 0.86, 0.14);
        const faceGeo = new THREE.ExtrudeGeometry(faceShape, {
          depth: 0.08,
          bevelEnabled: true,
          bevelThickness: 0.02,
          bevelSize: 0.02,
          bevelSegments: 3
        });
        faceGeo.center();
        const face = new THREE.Mesh(faceGeo, mats.black);
        face.position.z = frontZ + 0.02;
        root.add(face);

        const pinZ = frontZ + 0.05;

        // 兩片平行橘色扁腳（左中性腳微寬、右火線腳略窄，並加白色頂緣高光條）
        const leftBlade = new THREE.Mesh(createFlatBladeWithHole(0.96, 0.36, 0.085, true), mats.orangePin);
        leftBlade.position.set(-0.36, 0, pinZ);
        root.add(leftBlade);

        const rightBlade = new THREE.Mesh(createFlatBladeWithHole(0.96, 0.30, 0.085, true), mats.orangePin);
        rightBlade.position.set(0.36, 0, pinZ);
        root.add(rightBlade);

        // 扁腳頂緣服貼白邊（沿用相同前圓角與導角幾何，緊密貼合橘片頂面）
        [-0.36, 0.36].forEach((xPos, idx) => {
          const h = idx === 0 ? 0.36 : 0.30;
          const rim = new THREE.Mesh(createFlushBladeTopRim(0.96, h, 0.085), mats.whitePin);
          rim.position.set(xPos, 0, pinZ);
          root.add(rim);
        });
        break;
      }

      case 'B': {
        // 前端保留經典白色拱頂造型，中後段頂部平滑下斜過渡為「正圓形」圓柱握柄，尾端接黑色圓頭線套
        const frontShape = createTypeBShape();

        // 後段收肩後的正圓形截面（中心 (0, -0.08)、半徑 0.50，自底部正中 (0, -0.58) 逆時針 CCW 起繪確保零扭轉）
        const rearShape = new THREE.Shape();
        const rearCenterY = -0.08;
        const rearR = 0.50;
        rearShape.absarc(0, rearCenterY, rearR, -Math.PI / 2, Math.PI * 1.5, false);

        const segs = 72;
        const fPts = frontShape.getSpacedPoints(segs);
        const rPts = rearShape.getSpacedPoints(segs);
        fPts.pop();
        rPts.pop();

        // 沿 Z 軸 42 層平滑放樣：前段拱頂 (+0.56 → +0.16) → S 曲線平滑過渡為圓柱 (+0.16 → -0.40) → 加長後段圓柱握柄 (-0.40 → -1.24) → 圓潤背緣 (-1.24 → -1.42)
        const rings = 42;
        const zFront = 0.56;
        const zRear = -1.42;
        const positions = [];
        const indices = [];

        for (let k = 0; k <= rings; k += 1) {
          const t = k / rings;
          const z = zFront + (zRear - zFront) * t;

          // 依實際 Z 座標控制拱頂轉圓柱過渡，拉長後段圓柱時不拉伸前段拱頂與斜肩比例
          let morph = 0;
          if (z < 0.16 && z > -0.40) {
            const u = (0.16 - z) / 0.56;
            morph = u * u * (3 - 2 * u); // 平滑 S 曲線過渡
          } else if (z <= -0.40) {
            morph = 1;
          }

          // 後端圓柱背緣柔順倒角收邊（最後 0.18 區段）
          let backBevel = 1;
          if (z < -1.24) {
            const u = (-1.24 - z) / (-1.24 - zRear);
            backBevel = 1 - 0.18 * (1 - Math.cos(u * (Math.PI / 2)));
          }

          for (let i = 0; i < segs; i += 1) {
            let x = fPts[i].x + (rPts[i].x - fPts[i].x) * morph;
            let y = fPts[i].y + (rPts[i].y - fPts[i].y) * morph;
            if (backBevel < 1) {
              x *= backBevel;
              y = rearCenterY + (y - rearCenterY) * backBevel;
            }
            positions.push(x, y, z);
          }
        }

        for (let k = 0; k < rings; k += 1) {
          const rowA = k * segs;
          const rowB = (k + 1) * segs;
          for (let i = 0; i < segs; i += 1) {
            const nextI = (i + 1) % segs;
            const a = rowA + i;
            const b = rowA + nextI;
            const c = rowB + nextI;
            const d = rowB + i;
            indices.push(a, d, c, a, c, b);
          }
        }

        // 封閉後端背面圓蓋（法線朝 -Z）
        const backCenterIdx = positions.length / 3;
        positions.push(0, rearCenterY, zRear);
        const lastRow = rings * segs;
        for (let i = 0; i < segs; i += 1) {
          const nextI = (i + 1) % segs;
          indices.push(backCenterIdx, lastRow + nextI, lastRow + i);
        }

        const bodyGeo = new THREE.BufferGeometry();
        bodyGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        bodyGeo.setIndex(indices);
        bodyGeo.computeVertexNormals();
        root.add(new THREE.Mesh(bodyGeo, mats.white));

        // 前端黑色拱頂面板（僅沿 Z 置中，保留與放樣白身一致的 X/Y 座標）
        const faceGeo = new THREE.ExtrudeGeometry(frontShape, {
          depth: 0.08,
          bevelEnabled: true,
          bevelThickness: 0.02,
          bevelSize: 0.02,
          bevelSegments: 3
        });
        faceGeo.translate(0, 0, -0.04);
        const face = new THREE.Mesh(faceGeo, mats.black);
        face.position.z = zFront + 0.04;
        root.add(face);

        // 後端黑色圓頭出線尾套（對齊後段握柄垂直中心 y = -0.08）
        const cordTail = buildStraightCordTail(mats, zRear + 0.02, 0.96, 0.22);
        cordTail.position.y = rearCenterY;
        root.add(cordTail);

        const pinZ = zFront + 0.08;

        // 下排雙橘色扁腳（對齊 frontShape 下半部中軸 y = +0.02，搭配服貼頂緣白邊）
        [-0.38, 0.38].forEach((xPos) => {
          const blade = new THREE.Mesh(createFlatBladeWithHole(0.94, 0.32, 0.085, true), mats.orangePin);
          blade.position.set(xPos, 0.02, pinZ);
          root.add(blade);

          const rim = new THREE.Mesh(createFlushBladeTopRim(0.94, 0.32, 0.085), mats.whitePin);
          rim.position.set(xPos, 0.02, pinZ);
          root.add(rim);
        });

        // 上方較長圓柱接地腳（對齊上方圓拱中心 y = +0.64）
        root.add(buildRoundPin(mats, {
          x: 0,
          y: 0.64,
          zStart: pinZ,
          length: 1.12,
          radius: 0.092,
          hasOrangeRing: false,
          hasOrangeStripe: true
        }));
        break;
      }

      case 'C': {
        // 扁平六角形白體＋黑面＋雙細圓腳（4.0mm，半絕緣＋橘線）
        const { group, frontZ } = buildHexWhiteBody(mats, { halfW: 0.94, halfH: 0.42, chamferX: 0.24, chamferY: 0.17, depth: 1.15 });
        root.add(group);
        [-0.44, 0.44].forEach((xPos) => {
          root.add(buildRoundPin(mats, {
            x: xPos,
            y: 0,
            zStart: frontZ,
            length: 1.06,
            radius: 0.082,
            hasOrangeRing: false,
            hasOrangeStripe: true,
            sleeveRatio: 0.38
          }));
        });
        break;
      }

      case 'D': {
        // 舊英式 5A：圓形橘筒＋黑前面＋L 型垂柄＋三角形三圓腳（上粗長、下兩細）
        const { group, frontZ } = buildCylindricalOrangePlugBase(mats, 0.86, 0.60);
        root.add(group);
        root.add(buildRoundPin(mats, { x: 0, y: 0.42, zStart: frontZ, length: 1.18, radius: 0.125, hasOrangeRing: true }));
        root.add(buildRoundPin(mats, { x: -0.40, y: -0.26, zStart: frontZ, length: 0.96, radius: 0.092, hasOrangeRing: true }));
        root.add(buildRoundPin(mats, { x: 0.40, y: -0.26, zStart: frontZ, length: 0.96, radius: 0.092, hasOrangeRing: true }));
        break;
      }

      case 'E': {
        // 法規 CEE 7/5：圓形橘筒與黑前面板於上方真實挖空成深凹接地圓孔（內嵌白色金屬孔壁＋深黑孔底）＋L 型垂柄＋雙粗圓腳
        const r = 0.88;
        const bodyDepth = 0.62;
        const holeY = 0.46;
        const holeR = 0.135;

        // 建立上方帶真實圓孔的截面（外圓 CCW、內孔 CW）
        const eShape = new THREE.Shape();
        eShape.absarc(0, 0, r, 0, Math.PI * 2, false);
        const holePath = new THREE.Path();
        holePath.absarc(0, holeY, holeR, 0, Math.PI * 2, true);
        eShape.holes.push(holePath);

        // 1. 中段橘色圓筒身（上方貫穿開孔，z = -0.31 ～ +0.31）
        const barrelGeo = new THREE.ExtrudeGeometry(eShape, {
          depth: bodyDepth,
          bevelEnabled: false,
          curveSegments: 48
        });
        barrelGeo.translate(0, 0, -bodyDepth / 2);
        root.add(new THREE.Mesh(barrelGeo, mats.orange));

        // 2. 前方純黑開孔面盤（緊貼 z = +0.31 ～ +0.39，與橘筒零重疊防閃爍）
        const frontGeo = new THREE.ExtrudeGeometry(eShape, {
          depth: 0.08,
          bevelEnabled: false,
          curveSegments: 48
        });
        frontGeo.translate(0, 0, -0.04);
        const frontDisc = new THREE.Mesh(frontGeo, mats.black);
        frontDisc.position.z = bodyDepth / 2 + 0.04;
        root.add(frontDisc);

        const frontFaceZ = bodyDepth / 2 + 0.08; // +0.39

        // 3. 後方黑色直角向下出線握柄（同時自然封閉圓孔後端）
        root.add(buildRightAngleHandle(mats, r, -bodyDepth / 2));

        // 4. 真實凹進去的白色金屬孔壁（BackSide 空心內管自孔口 z = +0.39 深入機身內部至 z = -0.11）
        const boreDepth = 0.50;
        const boreWallMat = mats.whitePin.clone();
        boreWallMat.side = THREE.BackSide;
        const boreWall = new THREE.Mesh(
          new THREE.CylinderGeometry(holeR - 0.004, holeR - 0.004, boreDepth, 36, 1, true),
          boreWallMat
        );
        boreWall.rotation.x = Math.PI / 2;
        boreWall.position.set(0, holeY, frontFaceZ - boreDepth / 2);
        root.add(boreWall);

        // 5. 深處純黑孔底圓盤（位於凹孔最深處 z = -0.11）
        const boreBottom = new THREE.Mesh(
          new THREE.CircleGeometry(holeR, 32),
          mats.deepBlack
        );
        boreBottom.position.set(0, holeY, frontFaceZ - boreDepth + 0.005);
        root.add(boreBottom);

        // 6. 孔口外緣貼齊的白色金屬環圈（空心環不遮蔽凹孔，正面與斜角皆保有俐落白環）
        const rimShape = new THREE.Shape();
        rimShape.absarc(0, 0, holeR + 0.042, 0, Math.PI * 2, false);
        const rimCut = new THREE.Path();
        rimCut.absarc(0, 0, holeR - 0.004, 0, Math.PI * 2, true);
        rimShape.holes.push(rimCut);
        const rimGeo = new THREE.ExtrudeGeometry(rimShape, {
          depth: 0.012,
          bevelEnabled: false,
          curveSegments: 36
        });
        const holeRim = new THREE.Mesh(rimGeo, mats.whitePin);
        holeRim.position.set(0, holeY, frontFaceZ);
        root.add(holeRim);

        // 7. 雙粗白圓柱插腳（橘色底座套環）
        [-0.44, 0.44].forEach((xPos) => {
          root.add(buildRoundPin(mats, { x: xPos, y: -0.08, zStart: frontFaceZ - 0.005, length: 1.04, radius: 0.105, hasOrangeRing: true }));
        });
        break;
      }

      case 'F': {
        // 德規 Schuko：具真實「內凹」上下接地彈片溝槽的圓形橘筒＋同輪廓黑前面板＋凹槽內嵌白色金屬接地片＋兩側黑卡榫＋L 型垂柄
        const r = 0.90;
        const bodyDepth = 0.64;
        const halfSlotW = 0.14;
        const slotFloorY = 0.70; // 較外圓半徑 0.90 實質內凹 0.20，形成清楚立體凹槽
        const yEdge = Math.sqrt(r * r - halfSlotW * halfSlotW);
        const aTopRight = Math.atan2(yEdge, halfSlotW);
        const aTopLeft = Math.PI - aTopRight;
        const aBotLeft = Math.PI + aTopRight;
        const aBotRight = Math.PI * 2 - aTopRight;

        // 建立頂底開槽內凹的 Schuko 圓形截面（CCW）
        const schukoShape = new THREE.Shape();
        schukoShape.moveTo(halfSlotW, yEdge);
        schukoShape.lineTo(halfSlotW, slotFloorY);
        schukoShape.lineTo(-halfSlotW, slotFloorY);
        schukoShape.lineTo(-halfSlotW, yEdge);
        schukoShape.absarc(0, 0, r, aTopLeft, aBotLeft, false);
        schukoShape.lineTo(-halfSlotW, -slotFloorY);
        schukoShape.lineTo(halfSlotW, -slotFloorY);
        schukoShape.lineTo(halfSlotW, -yEdge);
        schukoShape.absarc(0, 0, r, aBotRight, Math.PI * 2 + aTopRight, false);
        schukoShape.closePath();

        // 1. 中段橘色開槽圓筒身（上下帶真實內凹接地溝槽）
        const barrelGeo = new THREE.ExtrudeGeometry(schukoShape, {
          depth: bodyDepth,
          bevelEnabled: false,
          curveSegments: 48
        });
        barrelGeo.translate(0, 0, -bodyDepth / 2);
        root.add(new THREE.Mesh(barrelGeo, mats.orange));

        // 2. 前方純黑開槽面盤（精準緊貼橘筒前端 z = +0.32 不重疊，徹底消除橘黑交界 Z-fighting 閃爍雜訊）
        const frontGeo = new THREE.ExtrudeGeometry(schukoShape, {
          depth: 0.08,
          bevelEnabled: false,
          curveSegments: 48
        });
        frontGeo.translate(0, 0, -0.04);
        const frontDisc = new THREE.Mesh(frontGeo, mats.black);
        frontDisc.position.z = bodyDepth / 2 + 0.04;
        root.add(frontDisc);

        // 3. 後方黑色直角向下出線握柄
        root.add(buildRightAngleHandle(mats, r, -bodyDepth / 2));

        // 4. 上下內凹溝槽底部的白色金屬接地片（貼合槽底微距 0.004 防共面閃爍，低於外圓輪廓 0.90）
        [1, -1].forEach((dir) => {
          const clip = new THREE.Mesh(new THREE.BoxGeometry(halfSlotW * 1.84, 0.055, bodyDepth + 0.07), mats.whitePin);
          clip.position.set(0, dir * (slotFloorY + 0.032), 0.04);
          root.add(clip);
        });

        // 5. 左右兩側導槽凸塊（黑色）
        [-r, r].forEach((xPos) => {
          const ear = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.56), mats.black);
          ear.position.set(xPos, 0, 0.02);
          root.add(ear);
        });

        // 6. 雙粗白圓柱插腳（橘色底座套環）
        const frontZ = bodyDepth / 2 + 0.075;
        [-0.44, 0.44].forEach((xPos) => {
          root.add(buildRoundPin(mats, { x: xPos, y: 0, zStart: frontZ, length: 1.04, radius: 0.105, hasOrangeRing: true }));
        });
        break;
      }

      case 'G': {
        // 英規 BS 1363：白前圓盤＋黑弧形後殼＋錐形直線尾套＋三支粗矩形品字排列橘腳（後段黑護套＋黑切尖）
        const { group, frontZ } = buildDomeShellBase(mats, 1.0);
        root.add(group);

        // 輔助：單支英規矩形扁腳（後段黑絕緣＋中段亮橘＋前端黑導角尖端）
        function buildUkBlade(w, h, len, x, y) {
          const bg = new THREE.Group();
          bg.position.set(x, y, frontZ);

          const baseBlack = new THREE.Mesh(new THREE.BoxGeometry(w, h, len * 0.36), mats.black);
          baseBlack.position.z = len * 0.18;
          bg.add(baseBlack);

          const midOrange = new THREE.Mesh(new THREE.BoxGeometry(w, h, len * 0.52), mats.orangePin);
          midOrange.position.z = len * 0.36 + len * 0.26;
          bg.add(midOrange);

          const tipBlack = new THREE.Mesh(new THREE.BoxGeometry(w * 0.84, h * 0.84, len * 0.14), mats.black);
          tipBlack.position.z = len * 0.88 + len * 0.07;
          bg.add(tipBlack);
          return bg;
        }

        // 上方較長直向接地扁腳
        root.add(buildUkBlade(0.16, 0.34, 1.16, 0, 0.44));
        // 下排左右橫向扁腳
        root.add(buildUkBlade(0.32, 0.16, 0.96, -0.44, -0.26));
        root.add(buildUkBlade(0.32, 0.16, 0.96, 0.44, -0.26));
        break;
      }

      case 'H': {
        // 以色列：圓形橘筒＋黑前面＋L 型垂柄＋倒三角形排列三圓腳（下單腳）
        const { group, frontZ } = buildCylindricalOrangePlugBase(mats, 0.86, 0.60);
        root.add(group);
        root.add(buildRoundPin(mats, { x: -0.42, y: 0.24, zStart: frontZ, length: 1.02, radius: 0.095, hasOrangeRing: false }));
        root.add(buildRoundPin(mats, { x: 0.42, y: 0.24, zStart: frontZ, length: 1.02, radius: 0.095, hasOrangeRing: false }));
        root.add(buildRoundPin(mats, { x: 0, y: -0.38, zStart: frontZ, length: 1.06, radius: 0.095, hasOrangeRing: false }));
        break;
      }

      case 'I': {
        // 澳規／中國：白前圓盤＋黑弧形後殼＋錐形尾套＋上方兩八字斜角橘扁腳＋下方垂直橘接地扁腳
        const { group, frontZ } = buildDomeShellBase(mats, 0.96);
        root.add(group);

        function buildAngledFlatPin(x, y, rotZ, len = 0.94, h = 0.32) {
          const pg = new THREE.Group();
          pg.position.set(x, y, frontZ);
          pg.rotation.z = rotZ;
          const blade = new THREE.Mesh(new THREE.BoxGeometry(0.085, h, len), mats.orangePin);
          blade.position.z = len / 2;
          pg.add(blade);
          // 黑邊外緣強化原圖立體對比
          const edge = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.03, len * 0.98), mats.black);
          edge.position.set(0, h / 2, len / 2);
          pg.add(edge);
          return pg;
        }

        // 上排八字扁腳（±30°）
        root.add(buildAngledFlatPin(-0.36, 0.24, -Math.PI / 6, 0.92, 0.30));
        root.add(buildAngledFlatPin(0.36, 0.24, Math.PI / 6, 0.92, 0.30));
        // 下方垂直接地扁腳（略長）
        root.add(buildAngledFlatPin(0, -0.38, 0, 1.06, 0.34));
        break;
      }

      case 'J': {
        // 瑞士：扁平六角白體＋黑面＋三圓腳（中間接地腳明顯下偏）
        const { group, frontZ } = buildHexWhiteBody(mats, { halfW: 0.98, halfH: 0.46, chamferX: 0.26, chamferY: 0.19, depth: 1.12 });
        root.add(group);
        root.add(buildRoundPin(mats, { x: -0.50, y: 0.08, zStart: frontZ, length: 1.02, radius: 0.082, hasOrangeRing: false, sleeveRatio: 0.32 }));
        root.add(buildRoundPin(mats, { x: 0.50, y: 0.08, zStart: frontZ, length: 1.02, radius: 0.082, hasOrangeRing: false, sleeveRatio: 0.32 }));
        root.add(buildRoundPin(mats, { x: 0, y: -0.22, zStart: frontZ, length: 1.08, radius: 0.082, hasOrangeRing: false, sleeveRatio: 0.28 }));
        break;
      }

      case 'K': {
        // 丹麥「笑臉」：圓形橘筒＋黑前面＋L 型垂柄＋上雙白圓腳＋下方橘白半圓 U 型接地腳
        const { group, frontZ } = buildCylindricalOrangePlugBase(mats, 0.88, 0.62);
        root.add(group);
        root.add(buildRoundPin(mats, { x: -0.44, y: 0.22, zStart: frontZ, length: 1.02, radius: 0.098, hasOrangeRing: false }));
        root.add(buildRoundPin(mats, { x: 0.44, y: 0.22, zStart: frontZ, length: 1.02, radius: 0.098, hasOrangeRing: false }));

        // 下方半圓 D 型接地腳（上平白面＋下弧橘底，對齊 plug-3d-K.png）
        const dShape = new THREE.Shape();
        dShape.moveTo(-0.22, 0.04);
        dShape.lineTo(0.22, 0.04);
        dShape.absarc(0, 0.04, 0.22, 0, Math.PI, true);
        dShape.closePath();
        const dGeo = new THREE.ExtrudeGeometry(dShape, {
          depth: 0.98,
          bevelEnabled: true,
          bevelThickness: 0.02,
          bevelSize: 0.015,
          bevelSegments: 3
        });
        const dPin = new THREE.Mesh(dGeo, mats.orangePin);
        dPin.position.set(0, -0.34, frontZ);
        root.add(dPin);

        // 上平面白色頂條
        const dTop = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.045, 0.96), mats.whitePin);
        dTop.position.set(0, -0.29, frontZ + 0.49);
        root.add(dTop);
        break;
      }

      case 'L': {
        // 義大利：寬六角白體＋黑面＋一字直線三圓腳
        const { group, frontZ } = buildHexWhiteBody(mats, { halfW: 1.06, halfH: 0.42, chamferX: 0.24, chamferY: 0.17, depth: 1.12 });
        root.add(group);
        [-0.56, 0, 0.56].forEach((xPos) => {
          root.add(buildRoundPin(mats, {
            x: xPos,
            y: 0,
            zStart: frontZ,
            length: 1.04,
            radius: 0.084,
            hasOrangeRing: false,
            sleeveRatio: 0.35
          }));
        });
        break;
      }

      case 'M': {
        // 南非大功率 15A：加粗加厚版圓形橘筒＋黑前面＋L 型垂柄＋三支超粗大圓腳
        const { group, frontZ } = buildCylindricalOrangePlugBase(mats, 0.98, 0.68);
        root.add(group);
        root.add(buildRoundPin(mats, { x: 0, y: 0.48, zStart: frontZ, length: 1.24, radius: 0.155, hasOrangeRing: false }));
        root.add(buildRoundPin(mats, { x: -0.46, y: -0.30, zStart: frontZ, length: 1.06, radius: 0.132, hasOrangeRing: false }));
        root.add(buildRoundPin(mats, { x: 0.46, y: -0.30, zStart: frontZ, length: 1.06, radius: 0.132, hasOrangeRing: false }));
        break;
      }

      case 'N': {
        // 巴西／南非新規格：緊湊六角白體＋黑面＋三圓腳（中間接地腳微偏上）
        const { group, frontZ } = buildHexWhiteBody(mats, { halfW: 0.96, halfH: 0.46, chamferX: 0.25, chamferY: 0.18, depth: 1.12 });
        root.add(group);
        root.add(buildRoundPin(mats, { x: -0.48, y: -0.06, zStart: frontZ, length: 1.02, radius: 0.084, hasOrangeRing: false, sleeveRatio: 0.34 }));
        root.add(buildRoundPin(mats, { x: 0.48, y: -0.06, zStart: frontZ, length: 1.02, radius: 0.084, hasOrangeRing: false, sleeveRatio: 0.34 }));
        root.add(buildRoundPin(mats, { x: 0, y: 0.18, zStart: frontZ, length: 1.06, radius: 0.084, hasOrangeRing: false, sleeveRatio: 0.28 }));
        break;
      }

      case 'O':
      default: {
        // 泰國 TIS 166-2549：黑圓前面＋橘色寬中環＋比照 Type-G/I 的一體流線曲度黑背握柄＋等粗三圓腳（三角形排列）
        const r = 0.90;
        const frontDisc = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.20, 48), mats.black);
        frontDisc.rotation.x = Math.PI / 2;
        frontDisc.position.z = 0.27;
        root.add(frontDisc);

        const midOrange = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.01, r * 1.01, 0.34, 48), mats.orange);
        midOrange.rotation.x = Math.PI / 2;
        midOrange.position.z = 0;
        root.add(midOrange);

        // 後段黑色機身比照 Type-G 一體成型流線曲度鐘形輪廓（接於橘環背面 z = -0.17）
        const tipR = r * 0.40;
        const capLen = r * 0.28;
        const tipCenterY = -1.96;
        const lathePts = [];
        const capSteps = 14;
        for (let i = 0; i <= capSteps; i += 1) {
          const a = (i / capSteps) * (Math.PI / 2);
          lathePts.push(new THREE.Vector2(Math.sin(a) * tipR, tipCenterY - Math.cos(a) * capLen));
        }
        const tailCurve = new THREE.CubicBezierCurve(
          new THREE.Vector2(tipR, tipCenterY),
          new THREE.Vector2(r * 0.42, -1.62),
          new THREE.Vector2(r * 0.36, -1.24),
          new THREE.Vector2(r * 0.44, -0.90)
        );
        tailCurve.getPoints(24).slice(1).forEach((p) => lathePts.push(p));

        const shoulderCurve = new THREE.CubicBezierCurve(
          new THREE.Vector2(r * 0.44, -0.90),
          new THREE.Vector2(r * 0.51, -0.62),
          new THREE.Vector2(r * 0.99, -0.50),
          new THREE.Vector2(r * 1.00, -0.17)
        );
        shoulderCurve.getPoints(28).slice(1).forEach((p) => lathePts.push(p));
        lathePts.push(new THREE.Vector2(0, -0.17));

        const backGeo = new THREE.LatheGeometry(lathePts, 60);
        backGeo.rotateX(Math.PI / 2);
        root.add(new THREE.Mesh(backGeo, mats.black));

        const frontZ = 0.37;
        root.add(buildRoundPin(mats, { x: 0, y: 0.40, zStart: frontZ, length: 1.06, radius: 0.095, hasOrangeRing: false }));
        root.add(buildRoundPin(mats, { x: -0.40, y: -0.24, zStart: frontZ, length: 1.06, radius: 0.095, hasOrangeRing: false }));
        root.add(buildRoundPin(mats, { x: 0.40, y: -0.24, zStart: frontZ, length: 1.06, radius: 0.095, hasOrangeRing: false }));
        break;
      }
    }

    // 依包圍盒自動置中模型重心，讓 15 款插頭旋轉時皆以自身幾何中心穩穩自轉
    const box = new THREE.Box3().setFromObject(root);
    const center = box.getCenter(new THREE.Vector3());
    root.children.forEach((child) => {
      child.position.sub(center);
    });

    return root;
  }

  // =========================================
  // 5. 3D 檢視彈窗控制器（單例 Three.js 畫布，開啟時即時渲染、關閉時完全休眠零耗能）
  // =========================================
  function createPlug3DViewer(options = {}) {
    const modal = document.getElementById('plug-3d-modal');
    if (!modal) return null;

    const backdrop = document.getElementById('plug-3d-backdrop');
    const modalBox = modal.querySelector('.plug-3d-box');
    const stageEl = document.getElementById('plug-3d-stage');
    const canvasEl = document.getElementById('plug-3d-canvas');
    const titleTypeEl = document.getElementById('plug-3d-type-badge');
    const serialEl = document.getElementById('plug-3d-serial');
    const descEl = document.getElementById('plug-3d-desc');
    const presetBtns = Array.from(modal.querySelectorAll('.plug-3d-preset[data-preset]'));
    const autoSpinBtn = document.getElementById('plug-3d-autospin');
    const rotLeftBtn = document.getElementById('plug-3d-rot-left');
    const rotRightBtn = document.getElementById('plug-3d-rot-right');
    const zoomDialEl = document.getElementById('plug-3d-zoom');
    const zoomTrackEl = document.getElementById('plug-3d-zoom-track');
    const zoomValueEl = document.getElementById('plug-3d-zoom-value');

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const getPlugMeta = typeof options.getPlugMeta === 'function' ? options.getPlugMeta : () => ({});
    const onTypeChange = typeof options.onTypeChange === 'function' ? options.onTypeChange : () => {};

    let isOpen = false;
    let currentType = 'F';

    // Three.js 執行環境狀態
    let hasWebGL = false;
    let renderer = null;
    let scene = null;
    let camera = null;
    let pivotGroup = null;
    let currentModel = null;
    let shadowPlane = null;
    let materials = null;
    let rafId = null;
    let clockT = 0;

    // 互動旋轉與縮放狀態
    const PRESETS = {
      iso: { x: 18, y: -38 },
      front: { x: 4, y: 0 },
      side: { x: 8, y: -86 }
    };

    // 縮放邊界對稱於預設值 5.4（3.6 = 1.50× 放大、5.4 = 1.0× 正中、7.2 = 0.75× 縮小），共 10 格 11 條刻度
    const MIN_ZOOM_Z = 3.6;
    const DEFAULT_ZOOM_Z = 5.4;
    const MAX_ZOOM_Z = 7.2;
    const DIAL_STEPS = 10;
    const DIAL_STEP_PX = 16;

    // 初始化底部鐘形滑動刻度盤（與側邊 Menu 音量尺相同機構）
    let zoomTickBars = [];
    let zoomTicks = [];
    let lastSoundStep = 5;
    let isDialDragging = false;

    if (zoomTrackEl) {
      zoomTrackEl.innerHTML = Array.from({ length: DIAL_STEPS + 1 }, (_, i) => {
        const zAtStep = MAX_ZOOM_Z - (i / DIAL_STEPS) * (MAX_ZOOM_Z - MIN_ZOOM_Z);
        const ratioAtStep = (DEFAULT_ZOOM_Z / zAtStep).toFixed(1);
        return `
          <button type="button" class="plug-3d-zoom-tick" data-zoom-step="${i}" tabindex="-1" aria-label="縮放 ${ratioAtStep}×">
            <span class="plug-3d-zoom-tick-bar"></span>
          </button>
        `;
      }).join('');
      zoomTicks = Array.from(zoomTrackEl.querySelectorAll('.plug-3d-zoom-tick'));
      zoomTickBars = zoomTicks.map((t) => t.querySelector('.plug-3d-zoom-tick-bar'));
      zoomTicks.forEach((tick, idx) => {
        tick.style.left = `${idx * DIAL_STEP_PX}px`;
      });
    }

    let rotX = PRESETS.iso.x;
    let rotY = PRESETS.iso.y;
    let velX = 0;
    let velY = 0;
    let targetX = null;
    let targetY = null;
    let zoomZ = DEFAULT_ZOOM_Z;
    let targetZoomZ = DEFAULT_ZOOM_Z;
    let isDragging = false;
    let autoSpin = false;
    let lastPtrX = 0;
    let lastPtrY = 0;

    function clampX(v) {
      return Math.max(-82, Math.min(82, v));
    }

    function clampZoomZ(z) {
      return Math.max(MIN_ZOOM_Z, Math.min(MAX_ZOOM_Z, z));
    }

    function posFromZoomZ(z) {
      const clamped = clampZoomZ(z);
      return ((MAX_ZOOM_Z - clamped) / (MAX_ZOOM_Z - MIN_ZOOM_Z)) * DIAL_STEPS;
    }

    function zoomZFromPos(pos) {
      const clampedPos = Math.max(0, Math.min(DIAL_STEPS, pos));
      return MAX_ZOOM_Z - (clampedPos / DIAL_STEPS) * (MAX_ZOOM_Z - MIN_ZOOM_Z);
    }

    function renderZoomDialAt(pos) {
      if (!zoomTrackEl) return;
      zoomTrackEl.style.transform = `translate3d(${(-pos * DIAL_STEP_PX).toFixed(2)}px, 0, 0)`;
      const activeStep = Math.round(pos);
      zoomTickBars.forEach((bar, idx) => {
        const dist = Math.abs(idx - pos);
        // 高斯鐘形曲線：靠近中央橘針拔高至 29px，兩側漸收至 11px
        const bell = Math.exp(-(dist * dist) / (2 * 2.0 * 2.0));
        const heightPx = 11 + 18 * bell;
        // 正對中央指針的刻度略為隱藏，讓橘針乾淨呈現
        const centerFade = dist < 0.28 ? dist / 0.28 : 1;
        const opacity = (0.48 + 0.52 * bell) * centerFade;
        bar.style.height = `${heightPx.toFixed(2)}px`;
        bar.style.opacity = opacity.toFixed(3);
        zoomTicks[idx].classList.toggle('is-filled', idx <= activeStep && activeStep > 0);
      });
    }

    function syncZoomIndicator(currentZ) {
      const z = clampZoomZ(currentZ);
      const pos = posFromZoomZ(z);
      const ratio = DEFAULT_ZOOM_Z / z;
      const ratioText = `${ratio.toFixed(1)}×`;
      const pct = Math.round(ratio * 100);
      renderZoomDialAt(pos);
      if (zoomValueEl && zoomValueEl.textContent !== ratioText) {
        zoomValueEl.textContent = ratioText;
      }
      if (zoomDialEl) {
        zoomDialEl.setAttribute('aria-valuenow', String(pct));
        zoomDialEl.setAttribute('aria-valuetext', ratioText);
      }
    }

    function setTargetZoom(nextZ, withTickSound = false) {
      targetZoomZ = clampZoomZ(nextZ);
      const nextStep = Math.round(posFromZoomZ(targetZoomZ));
      if (withTickSound && nextStep !== lastSoundStep) {
        lastSoundStep = nextStep;
        if (window.PlugSound) {
          window.PlugSound.play('counterTick', nextStep / DIAL_STEPS);
        }
      } else {
        lastSoundStep = nextStep;
      }
      if (!hasWebGL || isDialDragging) {
        zoomZ = targetZoomZ;
        syncZoomIndicator(zoomZ);
      }
    }

    function initWebGLOnce() {
      if (renderer || typeof THREE === 'undefined' || !canvasEl) return hasWebGL;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas: canvasEl,
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance'
        });
      } catch (_) {
        hasWebGL = false;
        return false;
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      if ('sRGBEncoding' in THREE) renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.toneMapping = THREE.NoToneMapping;

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
      camera.position.set(0, 0.15, zoomZ);

      // 柔和棚拍燈光（控制主光強度避免過曝偏黃，讓品牌橘 #E5550D 與黑白三色精準顯色）
      const hemi = new THREE.HemisphereLight(0xffffff, 0x404048, 0.72);
      hemi.position.set(0, 8, 0);
      scene.add(hemi);

      const key = new THREE.DirectionalLight(0xffffff, 0.78);
      key.position.set(4.5, 6.2, 6.5);
      scene.add(key);

      const fill = new THREE.DirectionalLight(0xf2f5ff, 0.36);
      fill.position.set(-5.8, 2.4, 3.8);
      scene.add(fill);

      const rim = new THREE.DirectionalLight(0xffffff, 0.42);
      rim.position.set(-1.5, 4.8, -6.2);
      scene.add(rim);

      // 柔和地面懸浮陰影
      shadowPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(4.4, 4.4),
        new THREE.MeshBasicMaterial({
          map: createShadowTexture(),
          transparent: true,
          depthWrite: false
        })
      );
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.y = -1.65;
      scene.add(shadowPlane);

      pivotGroup = new THREE.Group();
      scene.add(pivotGroup);

      materials = createPaletteMaterials();
      hasWebGL = true;
      return true;
    }

    function resizeCanvas() {
      if (!hasWebGL || !renderer || !stageEl) return;
      const rect = stageEl.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    function rotateByDelta(deltaDeg) {
      autoSpin = false;
      if (autoSpinBtn) autoSpinBtn.setAttribute('aria-pressed', 'false');
      presetBtns.forEach((b) => b.classList.remove('is-active'));
      velX = 0;
      velY = 0;
      const baseX = targetX !== null ? targetX : rotX;
      const baseY = targetY !== null ? targetY : rotY;
      targetX = clampX(baseX);
      targetY = baseY + deltaDeg;
      if (prefersReducedMotion || !hasWebGL) {
        rotX = targetX;
        rotY = targetY;
        targetX = null;
        targetY = null;
      }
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

    function disposeObject(obj) {
      if (!obj) return;
      obj.traverse((child) => {
        if (child.isMesh && child.geometry) {
          child.geometry.dispose();
        }
      });
    }

    function loadPlugType(typeKey, resetAngle = true) {
      const normalized = PLUG_ORDER.includes(typeKey) ? typeKey : 'F';
      currentType = normalized;
      const meta = getPlugMeta(normalized) || {};

      if (titleTypeEl) titleTypeEl.textContent = `TYPE - ${normalized}`;
      if (serialEl) serialEl.textContent = meta.serial || '';
      if (descEl) descEl.textContent = meta.desc || '';

      if (hasWebGL && pivotGroup && materials) {
        if (currentModel) {
          pivotGroup.remove(currentModel);
          disposeObject(currentModel);
        }
        currentModel = buildPlugModel(normalized, materials);
        pivotGroup.add(currentModel);
      }

      if (resetAngle) {
        presetBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.preset === 'iso'));
        rotX = PRESETS.iso.x;
        rotY = PRESETS.iso.y;
        velX = 0;
        velY = 0;
        targetX = null;
        targetY = null;
        zoomZ = DEFAULT_ZOOM_Z;
        targetZoomZ = DEFAULT_ZOOM_Z;
        lastSoundStep = Math.round(posFromZoomZ(DEFAULT_ZOOM_Z));
        syncZoomIndicator(DEFAULT_ZOOM_Z);
      }
    }

    function renderLoop() {
      if (!isOpen || !hasWebGL) {
        rafId = null;
        return;
      }
      rafId = window.requestAnimationFrame(renderLoop);
      if (document.hidden) return;

      clockT += 0.016;

      if (targetX !== null && targetY !== null && !isDragging) {
        const dx = targetX - rotX;
        const dy = targetY - rotY;
        rotX += dx * 0.13;
        rotY += dy * 0.13;
        if (Math.abs(dx) < 0.08 && Math.abs(dy) < 0.08) {
          rotX = targetX;
          rotY = targetY;
          targetX = null;
          targetY = null;
        }
      } else if (!isDragging) {
        if (autoSpin && !prefersReducedMotion) {
          rotY -= 0.55;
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

      zoomZ += (targetZoomZ - zoomZ) * 0.14;
      camera.position.z = zoomZ;
      syncZoomIndicator(zoomZ);

      const floatY = prefersReducedMotion ? 0 : Math.sin(clockT * 1.5) * 0.055;
      pivotGroup.position.y = floatY;
      pivotGroup.rotation.x = THREE.MathUtils.degToRad(rotX);
      pivotGroup.rotation.y = THREE.MathUtils.degToRad(rotY);

      if (shadowPlane) {
        const s = 1 - floatY * 0.7;
        shadowPlane.scale.set(s, s, 1);
      }

      renderer.render(scene, camera);
    }

    function open(typeKey) {
      const ok = initWebGLOnce();
      loadPlugType(typeKey, true);
      isOpen = true;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';

      if (window.PlugSound) {
        window.PlugSound.play('elecPlug');
      }

      window.requestAnimationFrame(() => {
        resizeCanvas();
        if (ok && !rafId) {
          renderLoop();
        }
      });
    }

    function close() {
      if (!isOpen) return;
      isOpen = false;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (window.PlugSound) {
        window.PlugSound.play('switchOff');
      }
    }

    // 360° 拖曳旋轉與雙指捏合縮放；若僅輕點未拖曳（移動 <= 6px）則直接關閉返回詳細頁
    let ptrDownX = 0;
    let ptrDownY = 0;
    let movedDist = 0;
    let suppressCloseClick = false;
    const activePointers = new Map();
    let lastPinchDist = null;

    if (stageEl) {
      stageEl.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button, .plug-3d-zoom')) return;
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (stageEl.setPointerCapture) {
          try { stageEl.setPointerCapture(e.pointerId); } catch (_) {}
        }

        if (activePointers.size === 2) {
          const pts = Array.from(activePointers.values());
          lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          isDragging = false;
          movedDist = Math.max(movedDist, 12);
          return;
        }

        isDragging = true;
        autoSpin = false;
        targetX = null;
        targetY = null;
        velX = 0;
        velY = 0;
        if (autoSpinBtn) autoSpinBtn.setAttribute('aria-pressed', 'false');
        presetBtns.forEach((b) => b.classList.remove('is-active'));
        ptrDownX = e.clientX;
        ptrDownY = e.clientY;
        lastPtrX = e.clientX;
        lastPtrY = e.clientY;
        movedDist = 0;
        stageEl.classList.add('is-dragging');
      });

      stageEl.addEventListener('pointermove', (e) => {
        if (activePointers.has(e.pointerId)) {
          activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        }

        if (activePointers.size >= 2) {
          const pts = Array.from(activePointers.values());
          const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          if (lastPinchDist !== null && lastPinchDist > 0) {
            const delta = dist - lastPinchDist;
            setTargetZoom(targetZoomZ - delta * 0.012);
          }
          lastPinchDist = dist;
          movedDist = Math.max(movedDist, 12);
          return;
        }

        if (!isDragging) return;
        const dx = e.clientX - lastPtrX;
        const dy = e.clientY - lastPtrY;
        lastPtrX = e.clientX;
        lastPtrY = e.clientY;
        movedDist = Math.max(movedDist, Math.hypot(e.clientX - ptrDownX, e.clientY - ptrDownY));
        if (movedDist > 6) {
          velY = dx * 0.48;
          velX = dy * 0.40;
          rotY += velY;
          rotX = clampX(rotX + velX);
        }
      });

      const endDrag = (e, isCancel) => {
        activePointers.delete(e.pointerId);
        if (activePointers.size < 2) {
          lastPinchDist = null;
        }
        if (stageEl.releasePointerCapture) {
          try { stageEl.releasePointerCapture(e.pointerId); } catch (_) {}
        }
        if (activePointers.size === 1) {
          const remaining = Array.from(activePointers.values())[0];
          lastPtrX = remaining.x;
          lastPtrY = remaining.y;
          return;
        }
        if (!isDragging && movedDist <= 6) return;
        isDragging = false;
        stageEl.classList.remove('is-dragging');
        if (movedDist > 6) {
          // 剛剛是在旋轉或縮放模型，避免放開瞬間觸發外層點擊關閉
          suppressCloseClick = true;
          window.setTimeout(() => { suppressCloseClick = false; }, 60);
        } else if (!isCancel) {
          // 未拖曳（純點擊舞台任一處）→ 直接返回詳細頁
          close();
        }
      };

      stageEl.addEventListener('pointerup', (e) => endDrag(e, false));
      stageEl.addEventListener('pointercancel', (e) => endDrag(e, true));

      // 滾輪縮放檢視細節
      stageEl.addEventListener('wheel', (e) => {
        if (!isOpen || !hasWebGL) return;
        e.preventDefault();
        setTargetZoom(targetZoomZ + e.deltaY * 0.0032);
      }, { passive: false });
    }

    // 左右 360° 旋轉提示按鈕：點擊順／逆時針旋轉目前 3D 模型（不切換型號）
    if (rotLeftBtn) {
      rotLeftBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        rotateByDelta(-60);
      });
    }

    if (rotRightBtn) {
      rotRightBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        rotateByDelta(60);
      });
    }

    // 右下角 Menu 同款刻度縮放盤互動：往左拖曳放大、往右拖曳縮小、滾輪微調與點擊中央膠囊重設 1.0×
    syncZoomIndicator(DEFAULT_ZOOM_Z);

    if (zoomValueEl) {
      zoomValueEl.addEventListener('pointerdown', (e) => e.stopPropagation());
      zoomValueEl.addEventListener('click', (e) => {
        e.stopPropagation();
        setTargetZoom(DEFAULT_ZOOM_Z, true);
      });
    }

    if (zoomDialEl) {
      let dialPtrId = null;
      let dialStartX = 0;
      let dialStartPos = posFromZoomZ(zoomZ);
      let dialMoved = false;

      zoomDialEl.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        if (e.target.closest('.plug-3d-zoom-badge-btn')) return;
        dialPtrId = e.pointerId;
        dialStartX = e.clientX;
        dialStartPos = posFromZoomZ(zoomZ);
        dialMoved = false;
        isDialDragging = true;
        zoomDialEl.classList.add('is-dragging');
        if (zoomDialEl.setPointerCapture) {
          try { zoomDialEl.setPointerCapture(e.pointerId); } catch (_) {}
        }
      });

      zoomDialEl.addEventListener('pointermove', (e) => {
        if (!isDialDragging || e.pointerId !== dialPtrId) return;
        const dx = e.clientX - dialStartX;
        if (Math.abs(dx) > 4) dialMoved = true;
        const nextPos = Math.max(0, Math.min(DIAL_STEPS, dialStartPos - dx / DIAL_STEP_PX));
        setTargetZoom(zoomZFromPos(nextPos), true);
      });

      const finishDialDrag = (e) => {
        if (!isDialDragging || (e && e.pointerId !== dialPtrId)) return;
        isDialDragging = false;
        zoomDialEl.classList.remove('is-dragging');
        if (dialPtrId !== null && zoomDialEl.hasPointerCapture && zoomDialEl.hasPointerCapture(dialPtrId)) {
          try { zoomDialEl.releasePointerCapture(dialPtrId); } catch (_) {}
        }
        dialPtrId = null;

        // 若僅輕點軌道而非拖曳，依點擊位置對應刻度步進
        if (!dialMoved && e) {
          const rect = zoomDialEl.getBoundingClientRect();
          const centerX = rect.left + rect.width / 2;
          const clickedPos = Math.max(0, Math.min(DIAL_STEPS, Math.round(posFromZoomZ(zoomZ) + (e.clientX - centerX) / DIAL_STEP_PX)));
          setTargetZoom(zoomZFromPos(clickedPos), true);
        }
      };

      zoomDialEl.addEventListener('pointerup', finishDialDrag);
      zoomDialEl.addEventListener('pointercancel', finishDialDrag);
      zoomDialEl.addEventListener('click', (e) => e.stopPropagation());

      zoomDialEl.addEventListener('wheel', (e) => {
        if (!isOpen) return;
        e.preventDefault();
        e.stopPropagation();
        const dir = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : -e.deltaY) > 0 ? 1 : -1;
        const nextPos = Math.max(0, Math.min(DIAL_STEPS, posFromZoomZ(targetZoomZ) + dir * 0.8));
        setTargetZoom(zoomZFromPos(nextPos), true);
      }, { passive: false });

      zoomDialEl.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
          e.preventDefault();
          e.stopPropagation();
          setTargetZoom(zoomZFromPos(posFromZoomZ(targetZoomZ) + 1), true);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
          e.preventDefault();
          e.stopPropagation();
          setTargetZoom(zoomZFromPos(posFromZoomZ(targetZoomZ) - 1), true);
        } else if (e.key === 'Home') {
          e.preventDefault();
          e.stopPropagation();
          setTargetZoom(MAX_ZOOM_Z, true);
        } else if (e.key === 'End') {
          e.preventDefault();
          e.stopPropagation();
          setTargetZoom(MIN_ZOOM_Z, true);
        }
      });
    }

    // 快捷視角與自動旋轉
    presetBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const preset = PRESETS[btn.dataset.preset];
        if (!preset) return;
        presetBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        animateToAngle(preset.x, preset.y);
      });
    });

    if (autoSpinBtn) {
      autoSpinBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        autoSpin = !autoSpin;
        autoSpinBtn.setAttribute('aria-pressed', String(autoSpin));
        if (autoSpin) {
          targetX = null;
          targetY = null;
          presetBtns.forEach((b) => b.classList.remove('is-active'));
        }
      });
    }

    // 點擊背景暗幕或彈窗內任一非控制按鈕處（非拖曳）即可返回
    if (backdrop) backdrop.addEventListener('click', close);
    if (modalBox) {
      modalBox.addEventListener('click', (e) => {
        if (suppressCloseClick) return;
        if (e.target.closest('button, .plug-3d-zoom')) return;
        if (e.target.closest('#plug-3d-stage')) return; // 舞台純點擊已於 pointerup 處理
        close();
      });
    }

    document.addEventListener('keydown', (e) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        close();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        rotateByDelta(-45);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        rotateByDelta(45);
      }
    });

    window.addEventListener('resize', () => {
      if (isOpen) resizeCanvas();
    });

    return { open, close, isOpen: () => isOpen };
  }

  window.createPlug3DViewer = createPlug3DViewer;
})();
