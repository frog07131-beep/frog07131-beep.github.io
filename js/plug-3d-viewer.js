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

  // Type-B 拱頂形截面（下方方正、上方圓拱包覆接地腳）
  function createTypeBShape() {
    const s = new THREE.Shape();
    s.moveTo(-0.76, -0.58);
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

  // 直線出線黑色圓尾線套（Family 1：A / B / C / J / L / N）
  function buildStraightCordTail(mats, zStart, length = 0.95, radius = 0.24) {
    const g = new THREE.Group();
    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.88, radius * 1.04, length, 28),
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

  // 黑色錐形直線握柄尾套（Family 3 & 4：G / I / O）
  function buildTaperedCordNeck(mats, zStart, length = 1.25, rFront = 0.42, rBack = 0.24) {
    const g = new THREE.Group();
    const cone = new THREE.Mesh(
      new THREE.CylinderGeometry(rBack, rFront, length, 32),
      mats.black
    );
    cone.rotation.x = Math.PI / 2;
    cone.position.z = zStart - length / 2;
    g.add(cone);

    const endCap = new THREE.Mesh(
      new THREE.SphereGeometry(rBack, 24, 16),
      mats.black
    );
    endCap.position.z = zStart - length;
    g.add(endCap);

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

  // Family 1 共用：白色扁六角主體＋黑色六角前面板＋黑色直線尾套（C / J / L / N）
  function buildHexWhiteBody(mats, { halfW = 0.92, halfH = 0.44, chamferX = 0.24, chamferY = 0.18, depth = 1.1 }) {
    const g = new THREE.Group();
    const shape = createHexPlugShape(halfW, halfH, chamferX, chamferY);

    const bodyGeo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 5
    });
    bodyGeo.center();
    const body = new THREE.Mesh(bodyGeo, mats.white);
    g.add(body);

    // 前端黑色六角面板
    const faceGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.09,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 3
    });
    faceGeo.center();
    const face = new THREE.Mesh(faceGeo, mats.black);
    face.position.z = depth / 2 + 0.08;
    g.add(face);

    // 後方黑色直線出線尾套
    g.add(buildStraightCordTail(mats, -depth / 2 - 0.04, 0.95, 0.21));

    return { group: g, frontZ: depth / 2 + 0.13 };
  }

  // Family 3 共用：白前圓盤＋黑厚弧形外殼＋黑錐形直線尾套（G / I）
  function buildDomeShellBase(mats, radius = 0.98) {
    const g = new THREE.Group();

    // 黑色外弧形機身
    const backShell = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius * 0.72, 0.56, 48),
      mats.black
    );
    backShell.rotation.x = Math.PI / 2;
    backShell.position.z = -0.14;
    g.add(backShell);

    // 白色圓形前面板
    const frontWhite = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.92, radius * 0.92, 0.14, 48),
      mats.white
    );
    frontWhite.rotation.x = Math.PI / 2;
    frontWhite.position.z = 0.15;
    g.add(frontWhite);

    // 黑色錐形尾套
    g.add(buildTaperedCordNeck(mats, -0.36, 1.18, radius * 0.52, 0.25));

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

        // 扁腳頂緣白邊點綴（還原原圖橘白黑俐落切面）
        [-0.36, 0.36].forEach((xPos, idx) => {
          const h = idx === 0 ? 0.36 : 0.30;
          const rim = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.032, 0.93), mats.whitePin);
          rim.position.set(xPos, h / 2 + 0.005, pinZ + 0.465);
          root.add(rim);
        });
        break;
      }

      case 'B': {
        // 白色拱頂機身 ＋ 黑前面板 ＋ 橘色雙扁腳（含孔）＋ 上方白圓柱接地腳（較長）
        const shape = createTypeBShape();
        const bodyGeo = new THREE.ExtrudeGeometry(shape, {
          depth: 1.05,
          bevelEnabled: true,
          bevelThickness: 0.08,
          bevelSize: 0.06,
          bevelSegments: 5
        });
        bodyGeo.center();
        root.add(new THREE.Mesh(bodyGeo, mats.white));

        const faceGeo = new THREE.ExtrudeGeometry(shape, {
          depth: 0.08,
          bevelEnabled: true,
          bevelThickness: 0.02,
          bevelSize: 0.02,
          bevelSegments: 3
        });
        faceGeo.center();
        const face = new THREE.Mesh(faceGeo, mats.black);
        face.position.z = 0.60;
        root.add(face);

        root.add(buildStraightCordTail(mats, -0.56, 0.92, 0.22));

        // 下排雙橘色扁腳
        [-0.38, 0.38].forEach((xPos) => {
          const blade = new THREE.Mesh(createFlatBladeWithHole(0.94, 0.32, 0.085, true), mats.orangePin);
          blade.position.set(xPos, -0.18, 0.63);
          root.add(blade);

          const rim = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 0.91), mats.whitePin);
          rim.position.set(xPos, -0.18 + 0.165, 0.63 + 0.455);
          root.add(rim);
        });

        // 上方較長圓柱接地腳（白柱＋橘色特徵線）
        root.add(buildRoundPin(mats, {
          x: 0,
          y: 0.44,
          zStart: 0.63,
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
        // 法規：圓形橘筒＋黑前面＋L 型垂柄＋雙粗圓腳＋上方白色接地圓孔
        const { group, frontZ } = buildCylindricalOrangePlugBase(mats, 0.88, 0.62);
        root.add(group);
        [-0.44, 0.44].forEach((xPos) => {
          root.add(buildRoundPin(mats, { x: xPos, y: -0.08, zStart: frontZ, length: 1.04, radius: 0.105, hasOrangeRing: true }));
        });
        // 上方接地插孔（白色外環＋純黑深孔）
        const holeRing = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.05, 28), mats.whitePin);
        holeRing.rotation.x = Math.PI / 2;
        holeRing.position.set(0, 0.46, frontZ + 0.01);
        root.add(holeRing);

        const holeCore = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.06, 24), mats.deepBlack);
        holeCore.rotation.x = Math.PI / 2;
        holeCore.position.set(0, 0.46, frontZ + 0.015);
        root.add(holeCore);
        break;
      }

      case 'F': {
        // 德規 Schuko：圓形橘筒（上下白色接地彈片槽＋兩側黑卡榫）＋黑前面＋L 型垂柄＋雙粗圓腳
        const { group, frontZ } = buildCylindricalOrangePlugBase(mats, 0.90, 0.64);
        root.add(group);
        [-0.44, 0.44].forEach((xPos) => {
          root.add(buildRoundPin(mats, { x: xPos, y: 0, zStart: frontZ, length: 1.04, radius: 0.105, hasOrangeRing: true }));
        });
        // 上下白色接地金屬彈片（沿桶身頂底延伸）
        [0.88, -0.88].forEach((yPos) => {
          const clip = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.10, 0.68), mats.whitePin);
          clip.position.set(0, yPos, 0.02);
          root.add(clip);
        });
        // 左右兩側導槽凸塊（黑色）
        [-0.90, 0.90].forEach((xPos) => {
          const ear = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.56), mats.black);
          ear.position.set(xPos, 0, 0.02);
          root.add(ear);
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
        // 泰國 TIS 166-2549：黑圓前面＋橘色寬中環＋黑背殼與錐形直線尾套＋等粗三圓腳（三角形排列）
        const r = 0.90;
        const frontDisc = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.20, 48), mats.black);
        frontDisc.rotation.x = Math.PI / 2;
        frontDisc.position.z = 0.26;
        root.add(frontDisc);

        const midOrange = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.01, r * 1.01, 0.34, 48), mats.orange);
        midOrange.rotation.x = Math.PI / 2;
        midOrange.position.z = 0;
        root.add(midOrange);

        const backBlack = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.96, r * 0.72, 0.28, 48), mats.black);
        backBlack.rotation.x = Math.PI / 2;
        backBlack.position.z = -0.30;
        root.add(backBlack);

        root.add(buildTaperedCordNeck(mats, -0.42, 1.15, 0.44, 0.24));

        const frontZ = 0.35;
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

    let rotX = PRESETS.iso.x;
    let rotY = PRESETS.iso.y;
    let velX = 0;
    let velY = 0;
    let targetX = null;
    let targetY = null;
    let zoomZ = 5.4;
    let targetZoomZ = 5.4;
    let isDragging = false;
    let autoSpin = false;
    let lastPtrX = 0;
    let lastPtrY = 0;

    function clampX(v) {
      return Math.max(-82, Math.min(82, v));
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
        targetZoomZ = 5.4;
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

    function stepType(delta) {
      const idx = Math.max(0, PLUG_ORDER.indexOf(currentType));
      const next = PLUG_ORDER[(idx + delta + PLUG_ORDER.length) % PLUG_ORDER.length];
      loadPlugType(next, true);
      onTypeChange(next);
      if (window.PlugSound) {
        window.PlugSound.play('page');
      }
    }

    // 360° 拖曳旋轉；若僅輕點未拖曳（移動 <= 6px）則直接關閉返回詳細頁
    let ptrDownX = 0;
    let ptrDownY = 0;
    let movedDist = 0;
    let suppressCloseClick = false;

    if (stageEl) {
      stageEl.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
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
        if (stageEl.setPointerCapture) {
          try { stageEl.setPointerCapture(e.pointerId); } catch (_) {}
        }
      });

      stageEl.addEventListener('pointermove', (e) => {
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
        if (!isDragging) return;
        isDragging = false;
        stageEl.classList.remove('is-dragging');
        if (stageEl.releasePointerCapture) {
          try { stageEl.releasePointerCapture(e.pointerId); } catch (_) {}
        }
        if (movedDist > 6) {
          // 剛剛是在旋轉模型，避免放開瞬間觸發外層點擊關閉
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
        targetZoomZ = Math.max(3.6, Math.min(7.8, targetZoomZ + e.deltaY * 0.0032));
      }, { passive: false });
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
        if (e.target.closest('button')) return;
        if (e.target.closest('#plug-3d-stage')) return; // 舞台純點擊已於 pointerup 處理
        close();
      });
    }

    document.addEventListener('keydown', (e) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        close();
      }
    });

    window.addEventListener('resize', () => {
      if (isOpen) resizeCanvas();
    });

    return { open, close, isOpen: () => isOpen };
  }

  window.createPlug3DViewer = createPlug3DViewer;
})();
