/* =========================================
   PLUG IN — 轉接頭 3D 自由視角爆炸構造圖模組 (adapter-blueprint.js)
   功能設計：
   - 以每個獨立凸多面體的真實 3D 法線做背面剔除與內部嚴格畫序（側壁 → 可見蓋面），消除任意角度下的破面與掉格
   - 依攝影機高低視角自動切換各層與插腳的遮擋前後關係，並即時裁切插入孔內的插腳長度
   - 限縮安全舒適的 3D 旋轉與平移範圍（yaw ±55°、pitch 8°–48°、zoom 0.82x–1.45x），維持清晰視覺與標註可讀性
   ========================================= */
(() => {
  const VIEW_W = 408;
  const VIEW_H = 368;
  const SCALE = 38.5;
  const CAM_DIST = 920;
  const Z_PIVOT = 114;

  // 預設 3D 攝影機視角與限縮後的安全可旋轉範圍
  const DEFAULT_CAM = {
    yaw: -18,    // 水平旋轉基準 (°)
    pitch: 24,   // 俯仰角基準 (°)
    roll: 34,    // 斜向對角展開角 (°)
    panX: 0,     // 水平平移（預設僅顯示模型圓點時置中呈現）
    panY: 4,     // 垂直平移（平衡放大後含握柄與插座之上下留白）
    zoom: 1      // 縮放倍率
  };

  const CAM_LIMITS = {
    yawMin: DEFAULT_CAM.yaw - 55,
    yawMax: DEFAULT_CAM.yaw + 55,
    pitchMin: 8,
    pitchMax: 48,
    panXMax: 85,
    panYMax: 55,
    zoomMin: 0.82,
    zoomMax: 1.45
  };

  // 開場三段式導覽運鏡關鍵影格：總體呈現（合體旋轉並展開）→ 特寫掃視 → 退回預設分解畫面
  const INTRO_DURATION = 3850;
  // 動畫完成後自動依序展開 01 → 02 → 03 說明卡之延遲與輪播間隔（ms）
  const AUTO_PART_SEQUENCE = ['plug', 'adapter', 'socket'];
  const AUTO_EXPAND_DELAY_MS = 300;
  const AUTO_CYCLE_INTERVAL_MS = 3000;
  // 右下角展開程度刻度盤參數（0% 聚攏 ～ 100% 完全分解，共 10 格 11 條刻度）
  const EXPAND_DIAL_STEPS = 10;
  const EXPAND_DIAL_STEP_PX = 14;
  const INTRO_CAM_FRAMES = [
    { ms: 0,    yaw: -46, pitch: 34, panX: -34, panY: -46, zoom: 1.06, pinOpacity: 0.24 },
    { ms: 1600, yaw: 10,  pitch: 19, panX: 4,   panY: 10,  zoom: 0.95, pinOpacity: 0.22 },
    { ms: 2350, yaw: 20,  pitch: 14, panX: 24,  panY: 38,  zoom: 1.36, pinOpacity: 0.20 },
    { ms: 3050, yaw: -34, pitch: 28, panX: -10, panY: -10, zoom: 1.36, pinOpacity: 0.20 },
    { ms: 3850, yaw: DEFAULT_CAM.yaw, pitch: DEFAULT_CAM.pitch, panX: DEFAULT_CAM.panX, panY: DEFAULT_CAM.panY, zoom: DEFAULT_CAM.zoom, pinOpacity: 1.0 }
  ];

  function evalIntroKeyframe(elapsedMs) {
    const ms = clamp(elapsedMs, 0, INTRO_DURATION);
    let idx = 0;
    while (idx < INTRO_CAM_FRAMES.length - 2 && ms > INTRO_CAM_FRAMES[idx + 1].ms) {
      idx += 1;
    }
    const a = INTRO_CAM_FRAMES[idx];
    const b = INTRO_CAM_FRAMES[idx + 1];
    const u = clamp((ms - a.ms) / Math.max(1, b.ms - a.ms), 0, 1);
    const ease = u * u * (3 - 2 * u);

    // 總體呈現階段先保留短暫合體全貌（0–420ms），再隨環繞運鏡平滑展開至分解狀態（420–1600ms）
    let tVal = 0;
    if (ms < 420) {
      const tu = ms / 420;
      tVal = lerp(0.96, 0.90, tu * tu);
    } else if (ms < 1600) {
      const eu = clamp((ms - 420) / (1600 - 420), 0, 1);
      tVal = lerp(0.90, 0.0, eu * eu * (3 - 2 * eu));
    }

    return {
      t: tVal,
      pinOpacity: lerp(a.pinOpacity, b.pinOpacity, ease),
      cam: {
        yaw: lerp(a.yaw, b.yaw, ease),
        pitch: lerp(a.pitch, b.pitch, ease),
        roll: DEFAULT_CAM.roll,
        panX: lerp(a.panX, b.panX, ease),
        panY: lerp(a.panY, b.panY, ease),
        zoom: lerp(a.zoom, b.zoom, ease)
      }
    };
  }

  // 各型號插腳定義（2D 正規化平面座標 px, py ∈ [-1, 1]）
  const PIN_SPECS = {
    A: {
      shell: 'circle',
      socketShell: 'rect',
      pins: [
        { x: -0.42, y: 0, kind: 'flat', angle: 90, w: 0.11, h: 0.38 },
        { x: 0.42, y: 0, kind: 'flat', angle: 90, w: 0.11, h: 0.38 }
      ]
    },
    B: {
      shell: 'circle',
      socketShell: 'rect',
      pins: [
        { x: -0.44, y: -0.16, kind: 'flat', angle: 0, w: 0.11, h: 0.36 },
        { x: 0.44, y: -0.16, kind: 'flat', angle: 0, w: 0.11, h: 0.36 },
        { x: 0, y: 0.44, kind: 'round', r: 0.12 }
      ]
    },
    C: {
      shell: 'hex',
      pins: [
        { x: -0.44, y: 0, kind: 'round', r: 0.105 },
        { x: 0.44, y: 0, kind: 'round', r: 0.105 }
      ]
    },
    D: {
      shell: 'circle',
      pins: [
        { x: -0.44, y: 0.24, kind: 'round', r: 0.12 },
        { x: 0.44, y: 0.24, kind: 'round', r: 0.12 },
        { x: 0, y: -0.42, kind: 'round', r: 0.155 }
      ]
    },
    E: {
      shell: 'circle',
      pins: [
        { x: -0.46, y: 0.14, kind: 'round', r: 0.12 },
        { x: 0.46, y: 0.14, kind: 'round', r: 0.12 },
        { x: 0, y: -0.44, kind: 'earth-socket', r: 0.11 }
      ]
    },
    F: {
      shell: 'circle',
      pins: [
        { x: -0.46, y: 0, kind: 'round', r: 0.12 },
        { x: 0.46, y: 0, kind: 'round', r: 0.12 },
        { x: 0, y: -0.62, kind: 'clip', w: 0.22, h: 0.08 },
        { x: 0, y: 0.62, kind: 'clip', w: 0.22, h: 0.08 }
      ]
    },
    G: {
      shell: 'rect',
      pins: [
        { x: 0, y: -0.46, kind: 'flat', angle: 90, w: 0.13, h: 0.34 },
        { x: -0.46, y: 0.32, kind: 'flat', angle: 0, w: 0.28, h: 0.12 },
        { x: 0.46, y: 0.32, kind: 'flat', angle: 0, w: 0.28, h: 0.12 }
      ]
    },
    H: {
      shell: 'circle',
      pins: [
        { x: -0.44, y: -0.22, kind: 'round', r: 0.11 },
        { x: 0.44, y: -0.22, kind: 'round', r: 0.11 },
        { x: 0, y: 0.42, kind: 'round', r: 0.11 }
      ]
    },
    I: {
      shell: 'circle',
      pins: [
        { x: -0.42, y: -0.22, kind: 'flat', angle: 60, w: 0.11, h: 0.36 },
        { x: 0.42, y: -0.22, kind: 'flat', angle: -60, w: 0.11, h: 0.36 },
        { x: 0, y: 0.42, kind: 'flat', angle: 90, w: 0.11, h: 0.32 }
      ]
    },
    J: {
      shell: 'hex',
      pins: [
        { x: -0.48, y: -0.06, kind: 'round', r: 0.105 },
        { x: 0.48, y: -0.06, kind: 'round', r: 0.105 },
        { x: 0, y: 0.34, kind: 'round', r: 0.105 }
      ]
    },
    K: {
      shell: 'circle',
      pins: [
        { x: -0.44, y: -0.16, kind: 'round', r: 0.115 },
        { x: 0.44, y: -0.16, kind: 'round', r: 0.115 },
        { x: 0, y: 0.42, kind: 'round', r: 0.13 }
      ]
    },
    L: {
      shell: 'hex',
      pins: [
        { x: -0.54, y: 0, kind: 'round', r: 0.10 },
        { x: 0, y: 0, kind: 'round', r: 0.10 },
        { x: 0.54, y: 0, kind: 'round', r: 0.10 }
      ]
    },
    M: {
      shell: 'circle',
      pins: [
        { x: -0.48, y: 0.28, kind: 'round', r: 0.145 },
        { x: 0.48, y: 0.28, kind: 'round', r: 0.145 },
        { x: 0, y: -0.44, kind: 'round', r: 0.175 }
      ]
    },
    N: {
      shell: 'hex',
      pins: [
        { x: -0.46, y: 0.08, kind: 'round', r: 0.105 },
        { x: 0.46, y: 0.08, kind: 'round', r: 0.105 },
        { x: 0, y: -0.26, kind: 'round', r: 0.105 }
      ]
    },
    O: {
      shell: 'circle',
      pins: [
        { x: -0.44, y: 0.24, kind: 'round', r: 0.115 },
        { x: 0.44, y: 0.24, kind: 'round', r: 0.115 },
        { x: 0, y: -0.38, kind: 'round', r: 0.115 }
      ]
    }
  };

  function getSpec(type) {
    return PIN_SPECS[type] || PIN_SPECS.A;
  }

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16)
    ];
  }

  function lerpRgb(rgbA, rgbB, t) {
    const f = clamp(t, 0, 1);
    const r = Math.round(lerp(rgbA[0], rgbB[0], f));
    const g = Math.round(lerp(rgbA[1], rgbB[1], f));
    const b = Math.round(lerp(rgbA[2], rgbB[2], f));
    return `rgb(${r},${g},${b})`;
  }

  function resolveSolidQuadFill(shadeRgb, nx, ny, baseSideFill) {
    if (!shadeRgb) return baseSideFill;
    const lit = -0.72 * nx - 0.69 * ny;
    if (lit >= 0) {
      return lerpRgb(shadeRgb[1], shadeRgb[0], lit);
    }
    return lerpRgb(shadeRgb[1], shadeRgb[2], -lit);
  }

  function createCameraProjector(cam) {
    const yawRad = (cam.yaw * Math.PI) / 180;
    const pitchRad = (cam.pitch * Math.PI) / 180;
    const rollRad = (cam.roll * Math.PI) / 180;

    const cy = Math.cos(yawRad);
    const sy = Math.sin(yawRad);
    const cp = Math.cos(pitchRad);
    const sp = Math.sin(pitchRad);
    const cr = Math.cos(rollRad);
    const sr = Math.sin(rollRad);

    const halfW = VIEW_W * 0.5 + cam.panX;
    const halfH = VIEW_H * 0.5 + cam.panY;

    function project3D(wx, wy, wz) {
      const pz = wz - Z_PIVOT;
      const x1 = wx * cy - wy * sy;
      const y1 = wx * sy + wy * cy;
      const upY = pz * cp - y1 * sp;
      const cz = y1 * cp + pz * sp;
      const lx = x1;
      const ly = -upY;
      const rx = lx * cr + ly * sr;
      const ry = -lx * sr + ly * cr;
      const ps = (CAM_DIST / Math.max(200, CAM_DIST - cz)) * cam.zoom;
      return {
        x: halfW + rx * ps,
        y: halfH + ry * ps,
        z: cz,
        ps,
        x1,
        upY
      };
    }

    function projectPlate(px, py, z, scale = SCALE) {
      const factor = scale * 1.22;
      return project3D(px * factor, py * factor, z);
    }

    // 計算「已旋轉 yaw 後」的 2D 外法線方向，用於正確判斷側壁四邊形是否朝前與從遠到近排序
    function getSideFacingDot(nx0, ny0, wx, wy, wz) {
      const nx1 = nx0 * cy - ny0 * sy;
      const ny1 = nx0 * sy + ny0 * cy;
      const pt = project3D(wx, wy, wz);
      const camNz = ny1 * cp;
      const camNy = -ny1 * sp;
      const camNx = nx1;
      const vx = -pt.x1;
      const vy = -pt.upY;
      const vz = CAM_DIST - pt.z;
      const dotView = vx * camNx + vy * camNy + vz * camNz;
      return { ny1, dotView };
    }

    return { project3D, projectPlate, getSideFacingDot };
  }

  function polyPath(pts) {
    return pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ') + ' Z';
  }

  function signedArea(pts) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      area += a.x * b.y - b.x * a.y;
    }
    return area * 0.5;
  }

  function avgDepth(pts) {
    let sum = 0;
    for (let i = 0; i < pts.length; i++) {
      sum += pts[i].z;
    }
    return sum / pts.length;
  }

  const SHELL_SQUARE_HALF = 0.94;

  function getShellLoop(kind) {
    if (kind === 'circle') {
      const pts = [];
      const steps = 28;
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        pts.push([Math.cos(a), Math.sin(a)]);
      }
      return pts;
    }
    if (kind === 'hex') {
      return [
        [-0.72, -0.58],
        [0.72, -0.58],
        [1.06, -0.14],
        [1.06, 0.14],
        [0.72, 0.58],
        [-0.72, 0.58],
        [-1.06, 0.14],
        [-1.06, -0.14]
      ];
    }
    if (kind === 'socket-rect') {
      return [
        [-0.74, -0.78],
        [0.74, -0.78],
        [0.98, -0.54],
        [0.98, 0.54],
        [0.74, 0.78],
        [-0.74, 0.78],
        [-0.98, 0.54],
        [-0.98, -0.54]
      ];
    }
    return [
      [-SHELL_SQUARE_HALF, -SHELL_SQUARE_HALF],
      [SHELL_SQUARE_HALF, -SHELL_SQUARE_HALF],
      [SHELL_SQUARE_HALF, SHELL_SQUARE_HALF],
      [-SHELL_SQUARE_HALF, SHELL_SQUARE_HALF]
    ];
  }

  function intersectRayWithLoop(raw, dx, dy) {
    let bestT = 999;
    for (let i = 0; i < raw.length; i++) {
      const pA = raw[i];
      const pB = raw[(i + 1) % raw.length];
      const sx = pB[0] - pA[0];
      const sy = pB[1] - pA[1];
      const denom = dx * sy - dy * sx;
      if (Math.abs(denom) > 1e-7) {
        const tRay = (pA[0] * sy - pA[1] * sx) / denom;
        const u = (pA[0] * dy - pA[1] * dx) / denom;
        if (tRay > 0 && u >= -1e-4 && u <= 1.0001 && tRay < bestT) {
          bestT = tRay;
        }
      }
    }
    return [bestT * dx, bestT * dy];
  }

  // 對齊正方四象限角位取樣（固定 32 點、索引 0/8/16/24 精準落於正方四角），讓「正圓 → 正方」零切角且無扭轉平滑放樣
  const RECT_CORNER_LIST = [0, 8, 16, 24];

  function getCornerAlignedLoop(kind) {
    const sh = SHELL_SQUARE_HALF;
    const angles = [
      Math.PI * 0.25,
      Math.PI * 0.75,
      Math.PI * 1.25,
      Math.PI * 1.75,
      Math.PI * 2.25
    ];
    const corners = [
      [sh, sh],
      [-sh, sh],
      [-sh, -sh],
      [sh, -sh],
      [sh, sh]
    ];
    const segSteps = 8;
    const raw = (kind === 'hex' || kind === 'socket-rect') ? getShellLoop(kind) : null;
    const pts = [];

    for (let m = 0; m < 4; m++) {
      for (let j = 0; j < segSteps; j++) {
        const u = j / segSteps;
        if (kind === 'rect') {
          pts.push([lerp(corners[m][0], corners[m + 1][0], u), lerp(corners[m][1], corners[m + 1][1], u)]);
        } else {
          const a = lerp(angles[m], angles[m + 1], u);
          if (kind === 'circle') {
            pts.push([Math.cos(a), Math.sin(a)]);
          } else {
            pts.push(intersectRayWithLoop(raw, Math.cos(a), Math.sin(a)));
          }
        }
      }
    }
    return pts;
  }

  function buildDiscLoop3D(cx, cy, r, z, steps, proj) {
    const pts = [];
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      pts.push(proj.projectPlate(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z, SCALE));
    }
    return pts;
  }

  // 繪製上下異形／曲線剖面放樣實體（例如轉接頭 圓／橢圓 → 直角長方體 或流線收腰插頭握柄），附帶深度排序實心光影與稜線
  function buildLoftedPrismSvg(proj, topKind, botKind, zTop, zBot, opts = {}) {
    const topScale = opts.topScale || SCALE;
    const botScale = opts.botScale || topScale;
    const stops = Array.isArray(opts.profile) && opts.profile.length >= 2
      ? opts.profile
      : [0, 0.25, 0.5, 0.75, 1].map((f) => ({
          f,
          scale: lerp(topScale, botScale, f) / SCALE,
          mix: f
        }));
    const rings = stops.length - 1;
    const topLoop = getCornerAlignedLoop(topKind);
    const botLoop = getCornerAlignedLoop(botKind);
    const steps = topLoop.length;

    const topShade = opts.topShade || ['#FAF8F6', '#EAE6E1', '#C4BFBA'];
    const botShade = opts.botShade || ['#ABA59F', '#8E8882', '#635E59'];
    const topStroke = opts.topStroke || '#FFFFFF';
    const botStroke = opts.botStroke || '#E5550D';
    const fill = opts.fill || '#141416';
    const botFill = opts.botFill || '#635E59';
    const sw = opts.strokeWidth || 1.25;
    const innerScale = opts.innerScale || 0.84;

    const ringPtsList = [];
    const ringNormLoops = [];
    for (let r = 0; r <= rings; r++) {
      const st = stops[r];
      const z = lerp(zTop, zBot, st.f);
      const mix = st.mix !== undefined ? st.mix : st.f;
      const sc = st.scale !== undefined ? st.scale : 1;
      const normLoop = topLoop.map((pA, idx) => [
        lerp(pA[0], botLoop[idx][0], mix) * sc,
        lerp(pA[1], botLoop[idx][1], mix) * sc
      ]);
      ringNormLoops.push(normLoop);
      ringPtsList.push(normLoop.map(([px, py]) => proj.projectPlate(px, py, z, SCALE)));
    }

    const parts = [];
    const topPts = ringPtsList[0];
    const botPts = ringPtsList[rings];
    const topArea = signedArea(topPts);
    const botRev = botPts.slice().reverse();
    const botArea = signedArea(botRev);

    // 收集所有朝向攝影機的可見曲面四邊形，依實際切線法線計算平坦／圓弧光影並繪製長方體轉角稜線
    const visibleSides = [];
    for (let r = rings - 1; r >= 0; r--) {
      const fMid = (stops[r].f + stops[r + 1].f) * 0.5;
      const ptsA = ringPtsList[r];
      const ptsB = ringPtsList[r + 1];
      const bandShade = [
        hexToRgb(lerpRgbHex(topShade[0], botShade[0], fMid)),
        hexToRgb(lerpRgbHex(topShade[1], botShade[1], fMid)),
        hexToRgb(lerpRgbHex(topShade[2], botShade[2], fMid))
      ];
      const bandVisible = new Set();

      for (let i = 0; i < steps; i++) {
        const next = (i + 1) % steps;
        const quad = [ptsA[next], ptsA[i], ptsB[i], ptsB[next]];
        if (signedArea(quad) <= 0.08) continue;

        bandVisible.add(i);
        const mxA = (ptsA[i].x + ptsB[i].x) * 0.5;
        const myA = (ptsA[i].y + ptsB[i].y) * 0.5;
        const mxB = (ptsA[next].x + ptsB[next].x) * 0.5;
        const myB = (ptsA[next].y + ptsB[next].y) * 0.5;
        const ex = mxB - mxA;
        const ey = myB - myA;
        const eLen = Math.hypot(ex, ey) || 1;
        const quadFill = resolveSolidQuadFill(bandShade, ey / eLen, -ex / eLen, '#EAE6E1');

        const topRim = r === 0
          ? `<line x1="${ptsA[i].x.toFixed(1)}" y1="${ptsA[i].y.toFixed(1)}" x2="${ptsA[next].x.toFixed(1)}" y2="${ptsA[next].y.toFixed(1)}" stroke="${topStroke}" stroke-width="${sw}" stroke-linecap="round"/>`
          : '';
        const botRim = r === rings - 1
          ? `<line x1="${ptsB[i].x.toFixed(1)}" y1="${ptsB[i].y.toFixed(1)}" x2="${ptsB[next].x.toFixed(1)}" y2="${ptsB[next].y.toFixed(1)}" stroke="${botStroke}" stroke-width="${opts.botStrokeWidth || 1.15}" stroke-linecap="round"/>`
          : '';

        visibleSides.push({
          depth: avgDepth(quad),
          svg: `<path d="${polyPath(quad)}" fill="${quadFill}" stroke="${quadFill}" stroke-width="0.9" stroke-linejoin="round"/>${topRim}${botRim}`
        });
      }

      const endMix = stops[r + 1].mix !== undefined ? stops[r + 1].mix : stops[r + 1].f;
      if (opts.showCornerRidges && endMix >= 0.36) {
        const ridgeAlpha = clamp((endMix - 0.32) / 0.58, 0.16, 0.88);
        const ridgeStroke = `rgba(229, 85, 13, ${ridgeAlpha.toFixed(2)})`;
        RECT_CORNER_LIST.forEach((cIdx) => {
          const prevIdx = (cIdx - 1 + steps) % steps;
          if (!bandVisible.has(cIdx) && !bandVisible.has(prevIdx)) return;
          const pTop = ptsA[cIdx];
          const pBot = ptsB[cIdx];
          const cDepth = (pTop.z + pBot.z) * 0.5 + 0.18;
          visibleSides.push({
            depth: cDepth,
            svg: `<line x1="${pTop.x.toFixed(1)}" y1="${pTop.y.toFixed(1)}" x2="${pBot.x.toFixed(1)}" y2="${pBot.y.toFixed(1)}" stroke="${ridgeStroke}" stroke-width="1.05" stroke-linecap="round"/>`
          });
        });
      }
    }
    visibleSides.sort((a, b) => a.depth - b.depth);
    visibleSides.forEach((s) => parts.push(s.svg));

    if (topArea > 0.35) {
      const innerPts = opts.noInnerRing
        ? null
        : ringNormLoops[0].map(([px, py]) => proj.projectPlate(px * innerScale, py * innerScale, zTop, SCALE));
      const capDecals = opts.onTopCapDraw ? opts.onTopCapDraw() : '';
      parts.push(`
        <path d="${polyPath(topPts)}" fill="${fill}" stroke="${topStroke}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${innerPts ? `<path d="${polyPath(innerPts)}" fill="none" stroke="${topStroke}" stroke-width="0.7" opacity="0.38"/>` : ''}
        ${capDecals}
      `);
    } else if (botArea > 0.35) {
      parts.push(`<path d="${polyPath(botRev)}" fill="${botFill}" stroke="${botStroke}" stroke-width="${sw}" stroke-linejoin="round"/>`);
    }

    return {
      svg: `<g class="bp-prism bp-prism-lofted">${parts.join('')}</g>`,
      isTopVisible: topArea > 0.35
    };
  }

  // 上「正圓」 → 下「正方」之轉接頭漸變輪廓曲線（上圓略收斂置中，下段四向均勻展開為銳利正方體）
  const ADAPTER_ROUND_TO_RECT_PROFILE = [
    { f: 0.00, scale: 0.86, mix: 0.00 },
    { f: 0.18, scale: 0.87, mix: 0.03 },
    { f: 0.36, scale: 0.90, mix: 0.22 },
    { f: 0.56, scale: 0.94, mix: 0.58 },
    { f: 0.76, scale: 0.97, mix: 0.90 },
    { f: 0.90, scale: 0.98, mix: 0.99 },
    { f: 1.00, scale: 0.98, mix: 1.00 }
  ];

  // 輸入插頭背面流線收腰＋膠囊封尾握柄（沿用放樣 3D 引擎，無紋理純霧面黑）
  const PLUG_HANDLE_PROFILE = [
    { f: 0.00, scale: 0.14, mix: 0.00 },
    { f: 0.10, scale: 0.28, mix: 0.00 },
    { f: 0.24, scale: 0.33, mix: 0.08 },
    { f: 0.48, scale: 0.29, mix: 0.25 },
    { f: 0.74, scale: 0.48, mix: 0.58 },
    { f: 1.00, scale: 0.72, mix: 1.00 }
  ];

  function buildPlugHandleSvg(proj, shellKind, zBase, height = 34) {
    return buildLoftedPrismSvg(proj, 'circle', shellKind, zBase + height, zBase, {
      profile: PLUG_HANDLE_PROFILE,
      topShade: ['#595450', '#383431', '#1E1B1A'],
      botShade: ['#46423F', '#292624', '#141211'],
      fill: '#46423F',
      botFill: '#141211',
      topStroke: 'rgba(255, 255, 255, 0.28)',
      botStroke: 'rgba(229, 85, 13, 0.85)',
      botStrokeWidth: 1.0,
      strokeWidth: 0.9,
      noInnerRing: true
    });
  }

  function lerpRgbHex(hexA, hexB, t) {
    const a = hexToRgb(hexA);
    const b = hexToRgb(hexB);
    const f = clamp(t, 0, 1);
    const toHex = (n) => Math.round(n).toString(16).padStart(2, '0');
    return `#${toHex(lerp(a[0], b[0], f))}${toHex(lerp(a[1], b[1], f))}${toHex(lerp(a[2], b[2], f))}`;
  }

  // 以單一完整凸多面體為單位繪製：先畫背面剔除後的實心側壁（由遠到近），再蓋上可見頂／底蓋，徹底杜絕破面與蝴蝶結切邊
  function buildSolidPrismSvg(proj, loop, zTop, zBot, opts = {}) {
    const scale = opts.scale || SCALE;
    const stroke = opts.stroke || '#E5550D';
    const topStroke = opts.topStroke || stroke;
    const fill = opts.fill || '#0B0B0D';
    const botFill = opts.botFill || opts.sideFill || fill;
    const sideFill = opts.sideFill || '#151312';
    const gripStroke = opts.gripStroke || stroke;
    const shadeRgb = Array.isArray(opts.shade) ? opts.shade.map(hexToRgb) : null;
    const sw = opts.strokeWidth || 1.2;
    const innerScale = opts.innerScale || 0.84;
    const isCircle = opts.kind === 'circle';

    const topPts = loop.map(([px, py]) => proj.projectPlate(px, py, zTop, scale));
    const botPts = loop.map(([px, py]) => proj.projectPlate(px, py, zBot, scale));
    const topCenter = {
      x: topPts.reduce((acc, p) => acc + p.x, 0) / topPts.length,
      y: topPts.reduce((acc, p) => acc + p.y, 0) / topPts.length
    };

    const parts = [];
    const topArea = signedArea(topPts);
    const botRev = botPts.slice().reverse();
    const botArea = signedArea(botRev);

    // 1. 收集真正面向攝影機的前側四邊形（雙重檢查：3D 法線朝前且螢幕面積為正）
    if (Math.abs(zTop - zBot) > 0.25) {
      const visibleSides = [];
      for (let i = 0; i < loop.length; i++) {
        const next = (i + 1) % loop.length;
        const pA = loop[i];
        const pB = loop[next];
        const ex = pB[0] - pA[0];
        const ey = pB[1] - pA[1];
        const eLen = Math.hypot(ex, ey) || 1;
        // 順時針繞向的外法線為 (+ey, -ex)
        const nx0 = ey / eLen;
        const ny0 = -ex / eLen;
        const factor = scale * 1.22;
        const mxW = ((pA[0] + pB[0]) * 0.5) * factor;
        const myW = ((pA[1] + pB[1]) * 0.5) * factor;
        const facing = proj.getSideFacingDot(nx0, ny0, mxW, myW, (zTop + zBot) * 0.5);
        if (facing.dotView <= 0) continue;

        // 頂邊由右至左，須以 next → i 繞行方能使正面朝向時螢幕有號面積為正
        const quad = [topPts[next], topPts[i], botPts[i], botPts[next]];
        if (signedArea(quad) <= 0.1) continue;

        const mx = (topPts[i].x + topPts[next].x) * 0.5 - topCenter.x;
        const my = (topPts[i].y + topPts[next].y) * 0.5 - topCenter.y;
        const mLen = Math.hypot(mx, my) || 1;
        const quadFill = resolveSolidQuadFill(shadeRgb, mx / mLen, my / mLen, sideFill);

        const seamStroke = shadeRgb ? quadFill : (isCircle ? sideFill : stroke);
        const seamW = shadeRgb ? '0.85' : (isCircle ? '0.65' : String(Math.min(0.85, sw * 0.7)));
        const facetRib = !isCircle
          ? `<line x1="${topPts[i].x.toFixed(1)}" y1="${topPts[i].y.toFixed(1)}" x2="${botPts[i].x.toFixed(1)}" y2="${botPts[i].y.toFixed(1)}" stroke="${shadeRgb ? gripStroke : stroke}" stroke-width="0.7" opacity="0.28"/>`
          : '';
        const topRim = `<line x1="${topPts[i].x.toFixed(1)}" y1="${topPts[i].y.toFixed(1)}" x2="${topPts[next].x.toFixed(1)}" y2="${topPts[next].y.toFixed(1)}" stroke="${topStroke}" stroke-width="${sw}" stroke-linecap="round"/>`;
        const botRim = `<line x1="${botPts[i].x.toFixed(1)}" y1="${botPts[i].y.toFixed(1)}" x2="${botPts[next].x.toFixed(1)}" y2="${botPts[next].y.toFixed(1)}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"/>`;

        visibleSides.push({
          ny1: facing.ny1,
          svg: `<path d="${polyPath(quad)}" fill="${quadFill}" stroke="${seamStroke}" stroke-width="${seamW}" stroke-linejoin="round"/>${facetRib}${topRim}${botRim}`
        });
      }
      // 嚴格依照法線朝向（側面 → 正面）繪製，確保多邊形角面平滑無穿插
      visibleSides.sort((a, b) => a.ny1 - b.ny1);
      visibleSides.forEach((s) => parts.push(s.svg));
    }

    // 2. 可見頂蓋或底蓋永遠於側壁之後繪製（凸體前端側壁不會被蓋面遮蓋）
    if (topArea > 0.35 || opts.doubleSided) {
      const innerPts = opts.noInner ? null : loop.map(([px, py]) => proj.projectPlate(px * innerScale, py * innerScale, zTop, scale));
      const capDecals = opts.onTopCapDraw ? opts.onTopCapDraw() : '';
      parts.push(`
        <path d="${polyPath(topPts)}" fill="${fill}" stroke="${topStroke}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${innerPts ? `<path d="${polyPath(innerPts)}" fill="none" stroke="${stroke}" stroke-width="0.7" opacity="0.42"/>` : ''}
        ${capDecals}
      `);
    } else if (Math.abs(zTop - zBot) > 0.25 && botArea > 0.35) {
      const botDecals = opts.onBotCapDraw ? opts.onBotCapDraw() : '';
      parts.push(`
        <path d="${polyPath(botRev)}" fill="${botFill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${botDecals}
      `);
    }

    return {
      svg: `<g class="bp-prism">${parts.join('')}</g>`,
      isTopVisible: topArea > 0.35
    };
  }

  function buildTopCapHoleSvg(pin, zTop, scale, proj, isWallSocket) {
    if (pin.kind === 'clip') {
      const ring = buildDiscLoop3D(pin.x * (scale / SCALE), pin.y * (scale / SCALE), 0.12 * (scale / SCALE), zTop, 10, proj);
      return `<path d="${polyPath(ring)}" fill="none" stroke="#E5550D" stroke-width="1"/>`;
    }
    if (pin.kind === 'earth-socket') {
      const holePts = buildDiscLoop3D(pin.x * (scale / SCALE), pin.y * (scale / SCALE), 0.095 * (scale / SCALE), zTop, 10, proj);
      return `<path d="${polyPath(holePts)}" fill="#040405" stroke="${isWallSocket ? '#E5550D' : '#FFFFFF'}" stroke-width="0.95"/>`;
    }
    if (pin.kind === 'round') {
      const rNorm = Math.max(0.085, pin.r * 0.88) * (scale / SCALE);
      const holePts = buildDiscLoop3D(pin.x * (scale / SCALE), pin.y * (scale / SCALE), rNorm, zTop, 12, proj);
      return `<path d="${polyPath(holePts)}" fill="#040405" stroke="${isWallSocket ? '#E5550D' : '#FFFFFF'}" stroke-width="1"/>`;
    }
    const rad = (pin.angle * Math.PI) / 180;
    const hw = (pin.w || 0.12) * 0.72;
    const hh = (pin.h || 0.34) * 0.62;
    const pts = [
      [-hw, -hh],
      [hw, -hh],
      [hw, hh],
      [-hw, hh]
    ].map(([dx, dy]) => {
      const rx = dx * Math.cos(rad) - dy * Math.sin(rad);
      const ry = dx * Math.sin(rad) + dy * Math.cos(rad);
      return proj.projectPlate(pin.x + rx, pin.y + ry, zTop, scale);
    });
    return `<path d="${polyPath(pts)}" fill="#040405" stroke="${isWallSocket ? '#E5550D' : '#FFFFFF'}" stroke-width="0.95" stroke-linejoin="round"/>`;
  }

  function buildSinglePinEntry(proj, pin, zTop, zBotRaw, clipHoleZ, scale, isInput) {
    const zBot = clipHoleZ !== null ? Math.max(zBotRaw, clipHoleZ) : zBotRaw;

    if (pin.kind === 'clip') {
      const pt = proj.projectPlate(pin.x, pin.y, zTop, scale);
      const loop = buildDiscLoop3D(pin.x * (scale / SCALE), pin.y * (scale / SCALE), 0.14 * (scale / SCALE), zTop, 10, proj);
      return { z: pt.z, svg: `<path d="${polyPath(loop)}" fill="none" stroke="#E5550D" stroke-width="1.2"/>` };
    }

    if (pin.kind === 'earth-socket') {
      const holePts = buildDiscLoop3D(pin.x * (scale / SCALE), pin.y * (scale / SCALE), 0.1 * (scale / SCALE), zTop, 10, proj);
      if (isInput) {
        return { z: avgDepth(holePts), svg: `<path d="${polyPath(holePts)}" fill="#050506" stroke="#FFFFFF" stroke-width="1.05"/>` };
      }
      if (zTop <= zBot + 0.4) return null;
      const p1 = proj.projectPlate(pin.x, pin.y, zTop, scale);
      const p2 = proj.projectPlate(pin.x, pin.y, zBot, scale);
      return {
        z: (p1.z + p2.z) * 0.5,
        svg: `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="#E5550D" stroke-width="${(3.8 * p2.ps).toFixed(1)}" stroke-linecap="round"/>`
      };
    }

    if (zTop <= zBot + 0.5) return null;

    if (pin.kind === 'round') {
      const p1 = proj.projectPlate(pin.x, pin.y, zTop, scale);
      const p2 = proj.projectPlate(pin.x, pin.y, zBot, scale);
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const len = Math.hypot(dx, dy);
      const rNorm = Math.max(0.08, pin.r * 0.78) * (scale / SCALE);
      const r1 = Math.max(1.8, pin.r * scale * 0.56 * p1.ps);
      const r2 = Math.max(1.8, pin.r * scale * 0.56 * p2.ps);

      let barrelSvg = '';
      if (len > 0.6) {
        const ux = -dy / len;
        const uy = dx / len;
        const barrelPts = [
          { x: p1.x - ux * r1, y: p1.y - uy * r1 },
          { x: p1.x + ux * r1, y: p1.y + uy * r1 },
          { x: p2.x + ux * r2, y: p2.y + uy * r2 },
          { x: p2.x - ux * r2, y: p2.y - uy * r2 }
        ];
        barrelSvg = `<path d="${polyPath(barrelPts)}" fill="#E5550D" stroke="#FFFFFF" stroke-width="0.65" stroke-linejoin="round"/>`;
      }
      const capTip = buildDiscLoop3D(pin.x * (scale / SCALE), pin.y * (scale / SCALE), rNorm, zBot, 10, proj);
      const capRoot = buildDiscLoop3D(pin.x * (scale / SCALE), pin.y * (scale / SCALE), rNorm, zTop, 10, proj);
      return {
        z: (p1.z + p2.z) * 0.5,
        svg: `
          <g class="bp-pin bp-pin-round">
            ${barrelSvg}
            <path d="${polyPath(capTip)}" fill="#FF8C4D" stroke="#FFFFFF" stroke-width="0.65"/>
            <path d="${polyPath(capRoot)}" fill="#141211" stroke="#E5550D" stroke-width="0.65"/>
          </g>
        `
      };
    }

    const rad = (pin.angle * Math.PI) / 180;
    const hw = (pin.w || 0.12) * 0.65;
    const hh = (pin.h || 0.34) * 0.55;
    const corners = [
      [-hw, -hh],
      [hw, -hh],
      [hw, hh],
      [-hw, hh]
    ].map(([dx, dy]) => {
      const rx = dx * Math.cos(rad) - dy * Math.sin(rad);
      const ry = dx * Math.sin(rad) + dy * Math.cos(rad);
      return [pin.x + rx, pin.y + ry];
    });
    const prism = buildSolidPrismSvg(proj, corners, zTop, zBot, {
      scale,
      stroke: '#FFFFFF',
      topStroke: '#E5550D',
      fill: '#141211',
      sideFill: '#E5550D',
      botFill: '#FF8C4D',
      strokeWidth: 0.72,
      noInner: true
    });
    const center = proj.projectPlate(pin.x, pin.y, (zTop + zBot) * 0.5, scale);
    return { z: center.z, svg: prism.svg };
  }

  function buildPinsGroupSvg(proj, spec, zTop, zBotRaw, clipHoleZ, scale, isInput) {
    return spec.pins
      .map((p) => buildSinglePinEntry(proj, p, zTop, zBotRaw, clipHoleZ, scale, isInput))
      .filter(Boolean)
      .sort((a, b) => a.z - b.z)
      .map((entry) => entry.svg)
      .join('');
  }

  function buildUpwardEarthPinsSvg(proj, spec, zBase, upperShellBotZ, scale) {
    return spec.pins
      .filter((p) => p.kind === 'earth-socket')
      .map((p) => {
        const zTipRaw = zBase + 10;
        const zTip = upperShellBotZ !== null ? Math.min(zTipRaw, upperShellBotZ) : zTipRaw;
        if (zTip <= zBase + 0.5) return '';
        const p1 = proj.projectPlate(p.x, p.y, zBase, scale);
        const p2 = proj.projectPlate(p.x, p.y, zTip, scale);
        return `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="#FFFFFF" stroke-width="${(3.4 * p1.ps).toFixed(1)}" stroke-linecap="round"/>`;
      })
      .join('');
  }

  function buildBusbarTracesSvg(fromSpec, toSpec, zSurface, proj, opacity = 1) {
    const busPaths = [];
    const len = Math.max(fromSpec.pins.length, toSpec.pins.length);
    for (let i = 0; i < len; i++) {
      const fp = fromSpec.pins[i % fromSpec.pins.length];
      const tp = toSpec.pins[i % toSpec.pins.length];
      const p1 = proj.projectPlate(fp.x, fp.y, zSurface, SCALE * 0.88);
      const p2 = proj.projectPlate(tp.x, tp.y, zSurface, SCALE * 0.88);
      const pm = proj.projectPlate((fp.x + tp.x) * 0.5, (fp.y + tp.y) * 0.5 + (i === 2 ? 0.14 : -0.06), zSurface, SCALE * 0.88);
      const d = `M${p1.x.toFixed(1)},${p1.y.toFixed(1)} L${pm.x.toFixed(1)},${pm.y.toFixed(1)} L${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
      busPaths.push(`
        <circle cx="${p1.x.toFixed(1)}" cy="${p1.y.toFixed(1)}" r="${(2.1 * p1.ps).toFixed(1)}" fill="#FFFFFF" opacity="${opacity}"/>
        <circle cx="${p2.x.toFixed(1)}" cy="${p2.y.toFixed(1)}" r="${(2.1 * p2.ps).toFixed(1)}" fill="#E5550D" opacity="${opacity}"/>
        <path class="bp-trace-line" d="${d}" fill="none" stroke="#E5550D" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"/>
        <path class="bp-trace-pulse" d="${d}" fill="none" stroke="#FFFFFF" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>
      `);
    }
    return `<g class="bp-busbar-traces">${busPaths.join('')}</g>`;
  }

  function buildRaysSvg(proj, spec, zTop, zBot, scale, progress) {
    const rayOpacity = clamp(1 - progress * 0.88, 0.08, 1);
    if (zTop <= zBot + 2 || rayOpacity <= 0.08) return '';
    return spec.pins
      .filter((p) => p.kind !== 'clip')
      .map((p) => {
        const a = proj.projectPlate(p.x, p.y, zTop, scale);
        const b = proj.projectPlate(p.x, p.y, zBot, scale);
        return `<line class="bp-guide-ray" x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" style="opacity:${rayOpacity.toFixed(2)}"/>`;
      })
      .join('');
  }

  const PLUG_PART_META = {
    A: { shape: '平行雙扁腳', ground: '無接地設計' },
    B: { shape: '雙扁腳＋圓柱接地腳', ground: '具接地保護' },
    C: { shape: '平行雙細圓腳', ground: '無接地設計' },
    D: { shape: '品字形三粗圓腳', ground: '具接地保護' },
    E: { shape: '雙圓腳＋圓柱接地孔', ground: '具接地保護' },
    F: { shape: '雙圓腳＋上下接地彈片', ground: '具接地保護' },
    G: { shape: '品字三矩形方腳', ground: '具接地＋內建保險絲' },
    H: { shape: '倒三角三扁／圓腳', ground: '具接地保護' },
    I: { shape: '八字斜扁腳＋接地腳', ground: '具接地保護' },
    J: { shape: '緊湊六角偏移三圓腳', ground: '具接地保護' },
    K: { shape: '雙圓腳＋半圓接地腳', ground: '具接地保護' },
    L: { shape: '一字直線三圓腳', ground: '具接地保護' },
    M: { shape: '大型三粗圓腳（15A）', ground: '具接地保護' },
    N: { shape: '扁三角形三圓腳', ground: '具接地保護' },
    O: { shape: '均勻三圓腳附絕緣套', ground: '具接地保護' }
  };

  function getPlugMeta(type) {
    return PLUG_PART_META[type] || PLUG_PART_META.A;
  }

  function buildPartDetails(card) {
    const fromMeta = getPlugMeta(card.fromPlug);
    const toMeta = getPlugMeta(card.toPlug);

    return {
      plug: {
        key: 'plug',
        num: '01',
        side: 'right',
        camBias: { panX: -54, panY: 14, yaw: -16, pitch: 25, zoom: 0.96 },
        kicker: `出發端 · ${card.fromName}`,
        title: `TYPE-${card.fromPlug} 輸入插頭`,
        chips: [fromMeta.shape, fromMeta.ground, `${card.fromVoltage} / ${card.fromFreq}`]
      },
      adapter: card.needsAdapter
        ? {
            key: 'adapter',
            num: '02',
            side: 'left',
            camBias: { panX: 64, panY: 8, yaw: -20, pitch: 24, zoom: 0.96 },
            kicker: `插頭轉接 · ${card.fromPlug} → ${card.toPlug}`,
            title: '萬用／專用轉接頭',
            chips: [`承接 TYPE-${card.fromPlug}`, `轉換為 TYPE-${card.toPlug}`, '無變壓功能']
          }
        : {
            key: 'adapter',
            num: '02',
            side: 'left',
            camBias: { panX: 64, panY: 8, yaw: -20, pitch: 24, zoom: 0.96 },
            kicker: `腳位比對 · ${card.fromPlug} ⇄ ${card.toPlug}`,
            title: '直接對插導通',
            chips: ['免轉接頭', '插腳幾何相容', card.voltageTag && card.voltageTag.isWarning ? '留意電器電壓' : '電力直接導通']
          },
      socket: {
        key: 'socket',
        num: '03',
        side: 'left',
        camBias: { panX: 44, panY: -10, yaw: -16, pitch: 26, zoom: 0.96 },
        kicker: `目的地 · ${card.toName}`,
        title: `TYPE-${card.toPlug} 當地插座`,
        chips: [toMeta.shape, toMeta.ground, `${card.toVoltage} / ${card.toFreq}`]
      }
    };
  }

  function projectOutwardPin(proj, ax, ay, z, scale, dist = 34) {
    const center = proj.projectPlate(0, 0, z, scale);
    const anchor = proj.projectPlate(ax, ay, z, scale);
    const dx = anchor.x - center.x;
    const dy = anchor.y - center.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    // 確保外推圓點連同脈衝外環（半徑 ~15）不超出畫布邊緣導致切邊
    const pad = 18;
    const px = clamp(anchor.x + ux * dist, pad, VIEW_W - pad);
    const py = clamp(anchor.y + uy * dist, pad, VIEW_H - pad);
    const sdx = px - anchor.x;
    const sdy = py - anchor.y;
    const slen = Math.hypot(sdx, sdy) || 1;
    return {
      x: px,
      y: py,
      anchor,
      ux: sdx / slen,
      uy: sdy / slen
    };
  }

  function buildCardShellPath(w, h) {
    const cx = 10;
    const cy = 10;
    const rn = 19; // 凹入弧線半徑（對應 26px 橘色圓點＋6px 等距凹槽）
    const rf = 8;  // 凹槽兩側進退圓角過渡半徑
    const rc = Math.min(20, w * 0.14, h * 0.18);
    const sum = rn + rf;
    const xfTop = cx + Math.sqrt(Math.max(1, sum * sum - (cy - rf) * (cy - rf)));
    const yfLeft = cy + Math.sqrt(Math.max(1, sum * sum - (cx - rf) * (cx - rf)));
    const x1 = cx + ((xfTop - cx) * rn) / sum;
    const y1 = cy + ((rf - cy) * rn) / sum;
    const x2 = cx + ((rf - cx) * rn) / sum;
    const y2 = cy + ((yfLeft - cy) * rn) / sum;

    return [
      `M ${xfTop.toFixed(2)},0`,
      `L ${(w - rc).toFixed(2)},0`,
      `A ${rc.toFixed(2)},${rc.toFixed(2)} 0 0 1 ${w.toFixed(2)},${rc.toFixed(2)}`,
      `L ${w.toFixed(2)},${(h - rc).toFixed(2)}`,
      `A ${rc.toFixed(2)},${rc.toFixed(2)} 0 0 1 ${(w - rc).toFixed(2)},${h.toFixed(2)}`,
      `L ${rc.toFixed(2)},${h.toFixed(2)}`,
      `A ${rc.toFixed(2)},${rc.toFixed(2)} 0 0 1 0,${(h - rc).toFixed(2)}`,
      `L 0,${yfLeft.toFixed(2)}`,
      `A ${rf},${rf} 0 0 1 ${x2.toFixed(2)},${y2.toFixed(2)}`,
      `A ${rn},${rn} 0 0 0 ${x1.toFixed(2)},${y1.toFixed(2)}`,
      `A ${rf},${rf} 0 0 1 ${xfTop.toFixed(2)},0`,
      'Z'
    ].join(' ');
  }

  function buildPinNodeSvg(pt, partKey, numText, ariaTitle, isSelected) {
    const activeCls = isSelected ? ' is-active' : '';
    const rOuter = isSelected ? 11.8 : 10.2;
    let stemSvg = '';
    if (pt.anchor) {
      const endX = pt.x - pt.ux * rOuter;
      const endY = pt.y - pt.uy * rOuter;
      stemSvg = `
        <line x1="${pt.anchor.x.toFixed(1)}" y1="${pt.anchor.y.toFixed(1)}" x2="${endX.toFixed(1)}" y2="${endY.toFixed(1)}" stroke="rgba(229, 85, 13, 0.68)" stroke-width="1" stroke-linecap="round"/>
        <circle cx="${pt.anchor.x.toFixed(1)}" cy="${pt.anchor.y.toFixed(1)}" r="2" fill="#E5550D"/>
      `;
    }
    return `
      <g
        class="bp-pin-node${activeCls}"
        data-bp-part="${partKey}"
        role="button"
        tabindex="0"
        aria-label="${numText} ${ariaTitle}"
        aria-pressed="${isSelected ? 'true' : 'false'}"
      >
        <title>${numText} ${ariaTitle}</title>
        ${stemSvg}
        <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="19" fill="transparent" class="bp-pin-hit"/>
        <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="14.2" fill="none" class="bp-pin-halo"/>
        <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${rOuter.toFixed(1)}" class="bp-pin-circle"/>
        <text x="${pt.x.toFixed(1)}" y="${(pt.y + 3.6).toFixed(1)}" text-anchor="middle" class="bp-pin-num">${numText}</text>
      </g>
    `;
  }

  function buildActiveLeaderSvg(pinPt, side, portPt) {
    if (!pinPt || !portPt) return '';
    const isRight = side === 'right';
    const dir = isRight ? 1 : -1;
    const startX = pinPt.x + dir * 11.5;
    const startY = pinPt.y;
    const midX = lerp(startX, portPt.x, 0.45);
    const d = `M${startX.toFixed(1)},${startY.toFixed(1)} L${midX.toFixed(1)},${portPt.y.toFixed(1)} L${portPt.x.toFixed(1)},${portPt.y.toFixed(1)}`;

    return `
      <g class="bp-active-leader" aria-hidden="true">
        <path d="${d}" fill="none" class="bp-active-leader-line"/>
        <circle cx="${startX.toFixed(1)}" cy="${startY.toFixed(1)}" r="2.6" class="bp-active-leader-dot"/>
        <circle cx="${portPt.x.toFixed(1)}" cy="${portPt.y.toFixed(1)}" r="2.8" class="bp-active-leader-dot"/>
      </g>
    `;
  }

  // 依攝影機偏航角求取該外殼左／右側輪廓錨點，確保 01/02/03 圓點於任意旋轉角度下皆垂直軸線外推而不跨層交錯
  function getSideWallAnchor(yawDeg, shellKind, dirSign) {
    const yawRad = (yawDeg * Math.PI) / 180;
    const ux = dirSign * Math.cos(yawRad);
    const uy = -dirSign * Math.sin(yawRad);
    if (shellKind === 'circle') {
      return [ux * 0.9, uy * 0.9];
    }
    if (shellKind === 'rect') {
      const inv = 1 / Math.max(Math.abs(ux), Math.abs(uy), 0.5);
      return [ux * SHELL_SQUARE_HALF * 0.92 * inv, uy * SHELL_SQUARE_HALF * 0.92 * inv];
    }
    const edgePt = intersectRayWithLoop(getShellLoop(shellKind), ux, uy);
    return [edgePt[0] * 0.9, edgePt[1] * 0.9];
  }

  function buildSocketGroupSvg(proj, toSpec, sockTop, sockBot, zCutoff, partCls) {
    const sockShell = 'rect';
    const socketSolid = buildSolidPrismSvg(proj, getShellLoop(sockShell), sockTop, sockBot, {
      kind: 'rect',
      scale: SCALE * 1.15,
      stroke: '#E5550D',
      topStroke: '#FF945C',
      fill: '#100F0F',
      sideFill: '#E5550D',
      botFill: '#AD3A04',
      shade: ['#F56922', '#E5550D', '#AD3A04'],
      gripStroke: 'rgba(20, 8, 2, 0.35)',
      strokeWidth: 1.15,
      noInner: true,
      onTopCapDraw: () => {
        const wellLoop = getShellLoop('rect').map(([px, py]) =>
          proj.projectPlate(px, py, sockTop, SCALE * 0.96)
        );
        const holes = toSpec.pins.map((p) => buildTopCapHoleSvg(p, sockTop, SCALE * 0.88, proj, true)).join('');
        return `<path d="${polyPath(wellLoop)}" fill="#070708" stroke="rgba(229, 85, 13, 0.55)" stroke-width="0.95" stroke-linejoin="round"/>${holes}`;
      }
    });
    const sockEarth = buildUpwardEarthPinsSvg(proj, toSpec, sockTop, zCutoff, SCALE * 0.88);
    return {
      sockShell,
      svg: `<g class="${partCls}" data-bp-part="socket">${socketSolid.svg}${sockEarth}</g>`
    };
  }

  // 依據層級軸線與真實視角方向（嚴格單調無破面遮擋）產生場景內容字串
  function buildSceneContent(card, cam, progress, uiState = {}) {
    const fromSpec = getSpec(card.fromPlug);
    const toSpec = getSpec(card.toPlug);
    const proj = createCameraProjector(cam);
    const t = clamp(progress, 0, 1);
    const lookingDown = cam.pitch >= 0;
    const activePart = uiState.activePart || null;
    const partClass = (key) => {
      if (!activePart) return 'bp-part-group';
      return activePart === key ? 'bp-part-group is-selected' : 'bp-part-group is-dimmed';
    };

    if (card.needsAdapter) {
      // 合併為三段式結構：當地插座（正方） → 單一漸變形狀轉接頭（上正圓 → 下正方）→ 輸入插頭（正圓＋背面流線收腰握柄）
      const sockTop = -12;
      const sockBot = -32;
      const adpBot = lerp(86, -12, t);
      const adpTop = adpBot + 38;
      const adpPinTip = adpBot - 22;
      const plugBot = lerp(216, 26, t);
      const plugTop = plugBot + 20;
      const plugPinTip = plugBot - 22;

      const socketBuilt = buildSocketGroupSvg(proj, toSpec, sockTop, sockBot, adpBot, partClass('socket'));
      const socketGroup = socketBuilt.svg;

      const botRaysGroup = buildRaysSvg(proj, toSpec, adpPinTip - 2, sockTop + 2, SCALE * 0.88, t);

      // 單一合併漸變轉接本體（全配對統一為：上正圓 → 下正方體並呈現清楚稜線）
      const adpPins = buildPinsGroupSvg(proj, toSpec, adpBot, adpPinTip, sockTop, SCALE * 0.88, false);
      const traceOpacity = clamp(0.45 + t * 0.4, 0.45, 0.85);
      const adpMergedSolid = buildLoftedPrismSvg(proj, 'circle', 'rect', adpTop, adpBot, {
        topScale: SCALE * 0.92,
        botScale: SCALE * 0.96,
        profile: ADAPTER_ROUND_TO_RECT_PROFILE,
        showCornerRidges: true,
        topShade: ['#D0CDCC', '#BEBBBA', '#9C9998'],
        botShade: ['#C4C1C0', '#B0ADAC', '#8F8C8B'],
        topStroke: '#EAE8E7',
        botStroke: '#E5550D',
        fill: '#141416',
        botFill: '#B0ADAC',
        strokeWidth: 1.25,
        onTopCapDraw: () => {
          const tracesHint = `<g style="opacity:${traceOpacity.toFixed(2)}">${buildBusbarTracesSvg(fromSpec, toSpec, adpTop, proj, traceOpacity)}</g>`;
          const holes = fromSpec.pins.map((p) => buildTopCapHoleSvg(p, adpTop, SCALE * 0.9, proj, false)).join('');
          return `${tracesHint}${holes}`;
        }
      });
      const adpEarth = buildUpwardEarthPinsSvg(proj, fromSpec, adpTop, plugBot, SCALE * 0.9);
      const adpMergedBody = adpMergedSolid.isTopVisible
        ? `${adpPins}${adpMergedSolid.svg}${adpEarth}`
        : `${adpMergedSolid.svg}${adpPins}${adpEarth}`;
      const adpMergedGroup = `<g class="${partClass('adapter')}" data-bp-part="adapter">${adpMergedBody}</g>`;

      const topRaysGroup = buildRaysSvg(proj, fromSpec, plugPinTip - 2, adpTop + 2, SCALE * 0.9, t);

      // 輸入插頭本體（全配對統一為純實心橘殼正圓＋背面流線收腰握柄與對應國家插腳）
      const plugScale = SCALE * 0.88;
      const plugPins = buildPinsGroupSvg(proj, fromSpec, plugBot, plugPinTip, adpTop, SCALE * 0.9, true);
      const plugSolid = buildSolidPrismSvg(proj, getShellLoop('circle'), plugTop, plugBot, {
        kind: 'circle',
        scale: plugScale,
        stroke: '#E5550D',
        topStroke: '#FF945C',
        fill: '#141211',
        sideFill: '#E5550D',
        botFill: '#AD3A04',
        shade: ['#F56922', '#E5550D', '#AD3A04'],
        gripStroke: 'rgba(20, 8, 2, 0.35)',
        strokeWidth: 1.3
      });
      const plugHandle = buildPlugHandleSvg(proj, 'circle', plugTop, 34);
      const plugBody = plugSolid.isTopVisible
        ? `${plugPins}${plugSolid.svg}${plugHandle.svg}`
        : `${plugHandle.svg}${plugSolid.svg}${plugPins}`;
      const plugGroup = `<g class="${partClass('plug')}" data-bp-part="plug">${plugBody}</g>`;

      const orderedLayers = lookingDown
        ? [botRaysGroup, topRaysGroup, socketGroup, adpMergedGroup, plugGroup]
        : [botRaysGroup, topRaysGroup, plugGroup, adpMergedGroup, socketGroup];

      const [pAx, pAy] = getSideWallAnchor(cam.yaw, 'circle', 1);
      const [aAx, aAy] = getSideWallAnchor(cam.yaw, 'rect', -1);
      const [sAx, sAy] = getSideWallAnchor(cam.yaw, 'rect', 1);
      const pinCoords = {
        plug: projectOutwardPin(proj, pAx, pAy, plugTop - 2, plugScale, 34),
        adapter: projectOutwardPin(proj, aAx, aAy, (adpTop + adpBot) * 0.5, SCALE * 0.96, 34),
        socket: projectOutwardPin(proj, sAx, sAy, (sockTop + sockBot) * 0.5, SCALE * 1.15, 34)
      };

      const pinGroupAttr = uiState.pinOpacity !== undefined && uiState.pinOpacity < 0.999
        ? ` style="opacity:${uiState.pinOpacity.toFixed(2)}"`
        : '';
      const pinNodes = `
        <g class="bp-pin-nodes"${pinGroupAttr}>
          ${buildPinNodeSvg(pinCoords.plug, 'plug', '01', `TYPE-${card.fromPlug} 輸入插頭`, activePart === 'plug')}
          ${buildPinNodeSvg(pinCoords.adapter, 'adapter', '02', '轉接頭', activePart === 'adapter')}
          ${buildPinNodeSvg(pinCoords.socket, 'socket', '03', `TYPE-${card.toPlug} 當地插座`, activePart === 'socket')}
        </g>
      `;

      const activeLeader = activePart
        ? buildActiveLeaderSvg(pinCoords[activePart], uiState.activeSide, uiState.portPt)
        : '';

      const ax1 = proj.project3D(0, 0, 294);
      const ax2 = proj.project3D(0, 0, -50);
      return { ax1, ax2, innerSvg: `${orderedLayers.join('')}${activeLeader}${pinNodes}` };
    }

    // B. 免轉接頭 (直接相容)：上方正圓插頭 → 下方正方插座
    const sockTop = 16;
    const sockBot = -8;
    const plugBot = lerp(200, 16, t);
    const plugTop = plugBot + 22;
    const plugPinTip = plugBot - 22;

    const socketBuilt = buildSocketGroupSvg(proj, toSpec, sockTop, sockBot, plugBot, partClass('socket'));
    const socketGroup = socketBuilt.svg;

    const rayMidPt = proj.projectPlate(-0.22, 0.2, (plugPinTip + sockTop) * 0.5, SCALE * 0.9);
    const directRaysBody = buildRaysSvg(proj, fromSpec, plugPinTip - 2, sockTop + 2, SCALE * 0.9, t);
    const directRaysGroup = `<g class="${partClass('adapter')}" data-bp-part="adapter">${directRaysBody}<circle cx="${rayMidPt.x.toFixed(1)}" cy="${rayMidPt.y.toFixed(1)}" r="22" fill="transparent"/></g>`;

    const plugScale = SCALE * 0.88;
    const plugPins = buildPinsGroupSvg(proj, fromSpec, plugBot, plugPinTip, sockTop, SCALE * 0.9, true);
    const plugSolid = buildSolidPrismSvg(proj, getShellLoop('circle'), plugTop, plugBot, {
      kind: 'circle',
      scale: plugScale,
      stroke: '#E5550D',
      topStroke: '#FF945C',
      fill: '#141211',
      sideFill: '#E5550D',
      botFill: '#AD3A04',
      shade: ['#F56922', '#E5550D', '#AD3A04'],
      gripStroke: 'rgba(20, 8, 2, 0.35)',
      strokeWidth: 1.3
    });
    const plugHandle = buildPlugHandleSvg(proj, 'circle', plugTop, 36);
    const plugBody = plugSolid.isTopVisible
      ? `${plugPins}${plugSolid.svg}${plugHandle.svg}`
      : `${plugHandle.svg}${plugSolid.svg}${plugPins}`;
    const plugGroup = `<g class="${partClass('plug')}" data-bp-part="plug">${plugBody}</g>`;

    const orderedLayers = lookingDown ? [directRaysGroup, socketGroup, plugGroup] : [directRaysGroup, plugGroup, socketGroup];

    const [pAx, pAy] = getSideWallAnchor(cam.yaw, 'circle', 1);
    const [aAx, aAy] = getSideWallAnchor(cam.yaw, 'circle', -1);
    const [sAx, sAy] = getSideWallAnchor(cam.yaw, 'rect', 1);
    const pinCoords = {
      plug: projectOutwardPin(proj, pAx, pAy, plugTop - 2, plugScale, 34),
      adapter: projectOutwardPin(proj, aAx * 0.42, aAy * 0.42, (plugPinTip + sockTop) * 0.5, SCALE * 0.9, 38),
      socket: projectOutwardPin(proj, sAx, sAy, (sockTop + sockBot) * 0.5, SCALE * 1.15, 34)
    };

    const pinGroupAttr = uiState.pinOpacity !== undefined && uiState.pinOpacity < 0.999
      ? ` style="opacity:${uiState.pinOpacity.toFixed(2)}"`
      : '';
    const pinNodes = `
      <g class="bp-pin-nodes"${pinGroupAttr}>
        ${buildPinNodeSvg(pinCoords.plug, 'plug', '01', `TYPE-${card.fromPlug} 輸入插頭`, activePart === 'plug')}
        ${buildPinNodeSvg(pinCoords.adapter, 'adapter', '02', '直接對插', activePart === 'adapter')}
        ${buildPinNodeSvg(pinCoords.socket, 'socket', '03', `TYPE-${card.toPlug} 當地插座`, activePart === 'socket')}
      </g>
    `;

    const activeLeader = activePart
      ? buildActiveLeaderSvg(pinCoords[activePart], uiState.activeSide, uiState.portPt)
      : '';

    const ax1 = proj.project3D(0, 0, 276);
    const ax2 = proj.project3D(0, 0, -36);
    return { ax1, ax2, innerSvg: `${orderedLayers.join('')}${activeLeader}${pinNodes}` };
  }

  function createBlueprintShellSvg(card, scene) {
    const patternId = `bp-dot-grid-${card.fromPlug}-${card.toPlug}`;
    const svgClass = card.needsAdapter ? 'bp-svg--adapter' : 'bp-svg--direct';
    const ariaLabel = card.needsAdapter
      ? `Type-${card.fromPlug} 至 Type-${card.toPlug} 轉接頭動態爆炸圖`
      : `Type-${card.fromPlug} 與 Type-${card.toPlug} 直接對插構造圖`;

    return `
      <svg class="bp-svg ${svgClass}" viewBox="0 0 ${VIEW_W} ${VIEW_H}" role="img" aria-label="${ariaLabel}">
        <defs>
          <pattern id="${patternId}" width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="6" cy="6" r="0.85" fill="rgba(190, 187, 186, 0.2)"/>
          </pattern>
          <radialGradient id="${patternId}-fade" cx="48%" cy="50%" r="54%">
            <stop offset="55%" stop-color="#fff" stop-opacity="1"/>
            <stop offset="100%" stop-color="#fff" stop-opacity="0"/>
          </radialGradient>
          <mask id="${patternId}-mask">
            <rect width="${VIEW_W}" height="${VIEW_H}" fill="url(#${patternId}-fade)"/>
          </mask>
        </defs>

        <!-- 固定背景點陣＋遮罩不隨每幀重繪，徹底避免拖曳或動畫時畫面閃爍／掉格 -->
        <rect width="${VIEW_W}" height="${VIEW_H}" fill="url(#${patternId})" mask="url(#${patternId}-mask)"/>
        <g class="bp-axes" aria-hidden="true">
          <line class="bp-axis-line" x1="${scene.ax1.x.toFixed(1)}" y1="${scene.ax1.y.toFixed(1)}" x2="${scene.ax2.x.toFixed(1)}" y2="${scene.ax2.y.toFixed(1)}" stroke="rgba(229, 85, 13, 0.2)" stroke-width="0.9" stroke-dasharray="2.5 4"/>
        </g>

        <g class="bp-scene-root">${scene.innerSvg}</g>
      </svg>
    `;
  }

  let autoCycleTimer = null;
  let initialFlipTimer = null;
  let animFrameId = null;
  let activeIntroCancel = null;
  let activeShowcaseDispose = null;

  function clearShowcaseTimers() {
    if (autoCycleTimer !== null) {
      clearInterval(autoCycleTimer);
      autoCycleTimer = null;
    }
    if (initialFlipTimer !== null) {
      clearTimeout(initialFlipTimer);
      initialFlipTimer = null;
    }
  }

  function stopBlueprintCycle() {
    clearShowcaseTimers();
    if (typeof activeShowcaseDispose === 'function') {
      const dispose = activeShowcaseDispose;
      activeShowcaseDispose = null;
      dispose();
    }
    if (animFrameId !== null) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
    if (typeof activeIntroCancel === 'function') {
      const cancel = activeIntroCancel;
      activeIntroCancel = null;
      cancel();
    }
  }

  function renderAdapterBlueprint(containerEl, card) {
    if (!containerEl || !card) return;
    stopBlueprintCycle();

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const figSpec = `TYPE-${card.fromPlug} → ${card.toPlug}`;
    const partDetails = buildPartDetails(card);

    const introStart = prefersReducedMotion ? null : evalIntroKeyframe(0);
    const cam = introStart ? { ...introStart.cam } : { ...DEFAULT_CAM };
    let targetCam = null;
    let camTween = null;
    let currentT = introStart ? introStart.t : 0;
    let tTween = null;
    let introTween = null;
    let introPinOpacity = introStart ? introStart.pinOpacity : 1;
    let activePart = null;
    let renderScheduled = false;
    let showcaseStoppedByUser = false;
    let showcaseDisposed = false;
    activeShowcaseDispose = () => {
      showcaseDisposed = true;
    };

    const initialScene = buildSceneContent(card, cam, currentT, {
      activePart: null,
      pinOpacity: introPinOpacity
    });

    containerEl.innerHTML = `
      <div class="bp-panel${prefersReducedMotion ? '' : ' is-intro'}" data-mode="auto" data-pose="${currentT >= 0.5 ? 'connected' : 'exploded'}">
        <!-- 工程圖型號與「構造動畫」標題列（齊左 20 級） -->
        <div class="bp-toolbar">
          <span class="bp-fig-tag">${figSpec}</span>
          <span class="bp-fig-title">構造動畫</span>
        </div>

        <!-- 3D 自由視角舞台（拖曳旋轉／右鍵平移＋滾輪縮放，點擊構造圓點展開介紹卡片） -->
        <div class="bp-stage">
          <div class="bp-stage-canvas" title="點擊部位圓點查看構造介紹，點擊空白處切換分解／聚攏">
            <div class="bp-svg-host">
              ${createBlueprintShellSvg(card, initialScene)}
            </div>
            <aside class="bp-part-card" hidden aria-live="polite" aria-hidden="true" title="點擊卡片或空白處關閉">
              <svg class="bp-card-shell" aria-hidden="true">
                <path class="bp-card-shell-path"/>
              </svg>
              <span class="bp-card-port" aria-hidden="true"></span>
              <span class="bp-part-num"></span>
              <div class="bp-part-head">
                <span class="bp-part-kicker"></span>
              </div>
              <h4 class="bp-part-title"></h4>
              <div class="bp-part-chips"></div>
            </aside>
          </div>

          <!-- 右下角同款展開程度刻度盤（0% 聚攏 ↔ 100% 完全分解，支援拖曳與點擊停在任意程度） -->
          <div
            class="bp-expand-dial"
            data-no-i18n
            role="slider"
            tabindex="0"
            aria-label="展開程度"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow="100"
            aria-valuetext="100%"
          >
            <div class="bp-expand-ruler-mask">
              <div class="bp-expand-track"></div>
            </div>
            <div class="bp-expand-needle">
              <svg class="bp-expand-needle-svg" viewBox="0 0 88 108" aria-hidden="true">
                <path class="bp-expand-needle-shape" d="M29 2 H59 A19 19 0 0 1 59 40 H54 C48 40, 46 44, 46 52 V104 A2 2 0 0 1 42 104 V52 C42 44, 40 40, 34 40 H29 A19 19 0 0 1 29 2 Z"/>
              </svg>
              <button type="button" class="bp-expand-badge-btn" title="點擊切換完全分解／聚攏" aria-label="點擊切換完全分解／聚攏">100%</button>
            </div>
          </div>
        </div>

        <!-- 底部展開程度控制列（兩端點可切換 100% 分解／0% 聚攏，拖曳可停留任意百分比） -->
        <div class="bp-control-bar">
          <button type="button" class="bp-end-label" data-bp-jump="0">分解</button>
          <div
            class="bp-slider-wrap"
            role="switch"
            tabindex="0"
            aria-label="切換分解與聚攏"
            aria-checked="false"
            title="點擊切換分解／聚攏"
          >
            <div class="bp-slider-track">
              <div class="bp-slider-fill"></div>
              <div class="bp-slider-thumb" aria-hidden="true">
                <span class="bp-slider-grip"></span>
              </div>
            </div>
          </div>
          <button type="button" class="bp-end-label" data-bp-jump="1">聚攏</button>
        </div>
      </div>
    `;

    const panel = containerEl.querySelector('.bp-panel');
    const stageCanvas = containerEl.querySelector('.bp-stage-canvas');
    const svgEl = containerEl.querySelector('.bp-svg');
    const sceneRoot = containerEl.querySelector('.bp-scene-root');
    const axisLine = containerEl.querySelector('.bp-axis-line');
    const partCard = containerEl.querySelector('.bp-part-card');
    const cardShellSvg = partCard ? partCard.querySelector('.bp-card-shell') : null;
    const cardShellPath = partCard ? partCard.querySelector('.bp-card-shell-path') : null;
    const cardPortEl = partCard ? partCard.querySelector('.bp-card-port') : null;
    const cardNumEl = partCard ? partCard.querySelector('.bp-part-num') : null;
    const cardKickerEl = partCard ? partCard.querySelector('.bp-part-kicker') : null;
    const cardTitleEl = partCard ? partCard.querySelector('.bp-part-title') : null;
    const cardChipsEl = partCard ? partCard.querySelector('.bp-part-chips') : null;

    function updateCardShellSvg() {
      if (!partCard || !cardShellSvg || !cardShellPath || partCard.hidden) return;
      const w = partCard.offsetWidth;
      const h = partCard.offsetHeight;
      if (w < 60 || h < 60) return;
      cardShellSvg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      cardShellPath.setAttribute('d', buildCardShellPath(w, h));
    }

    if (partCard && typeof ResizeObserver !== 'undefined') {
      const cardRo = new ResizeObserver(() => {
        if (!document.body.contains(panel)) {
          cardRo.disconnect();
          return;
        }
        updateCardShellSvg();
      });
      cardRo.observe(partCard);
    }
    const sliderWrap = containerEl.querySelector('.bp-slider-wrap');
    const sliderTrack = containerEl.querySelector('.bp-slider-track');
    const jumpExplodeBtn = containerEl.querySelector('[data-bp-jump="0"]');
    const jumpConnectBtn = containerEl.querySelector('[data-bp-jump="1"]');
    const expandDialEl = containerEl.querySelector('.bp-expand-dial');
    const expandTrackEl = containerEl.querySelector('.bp-expand-track');
    const expandValueEl = containerEl.querySelector('.bp-expand-badge-btn');

    let expandTicks = [];
    let expandTickBars = [];
    let lastDialSoundStep = Math.round((1 - currentT) * EXPAND_DIAL_STEPS);

    if (expandTrackEl) {
      expandTrackEl.innerHTML = Array.from({ length: EXPAND_DIAL_STEPS + 1 }, (_, i) => {
        const pctAtStep = Math.round((i / EXPAND_DIAL_STEPS) * 100);
        return `
          <button type="button" class="bp-expand-tick" data-expand-step="${i}" tabindex="-1" aria-label="展開程度 ${pctAtStep}%">
            <span class="bp-expand-tick-bar"></span>
          </button>
        `;
      }).join('');
      expandTicks = Array.from(expandTrackEl.querySelectorAll('.bp-expand-tick'));
      expandTickBars = expandTicks.map((t) => t.querySelector('.bp-expand-tick-bar'));
      expandTicks.forEach((tick, idx) => {
        tick.style.left = `${idx * EXPAND_DIAL_STEP_PX}px`;
      });
    }

    function getActivePortSvgPoint(spec) {
      if (!spec) return null;
      if (partCard && cardPortEl && svgEl && !partCard.hidden) {
        const svgRect = svgEl.getBoundingClientRect();
        const portRect = cardPortEl.getBoundingClientRect();
        if (svgRect.width > 10 && svgRect.height > 10 && portRect.width > 0) {
          const cx = portRect.left + portRect.width * 0.5;
          const cy = portRect.top + portRect.height * 0.5;
          return {
            x: ((cx - svgRect.left) / svgRect.width) * VIEW_W,
            y: ((cy - svgRect.top) / svgRect.height) * VIEW_H
          };
        }
      }
      return {
        x: spec.side === 'right' ? VIEW_W - 210 : 210,
        y: spec.key === 'plug' ? 78 : (spec.key === 'adapter' ? 184 : 284)
      };
    }

    function renderExpandDialAt(pos) {
      if (!expandTrackEl) return;
      expandTrackEl.style.transform = `translate3d(${(-pos * EXPAND_DIAL_STEP_PX).toFixed(2)}px, 0, 0)`;
      const activeStep = Math.round(pos);
      expandTickBars.forEach((bar, idx) => {
        const dist = Math.abs(idx - pos);
        const bell = Math.exp(-(dist * dist) / (2 * 2.0 * 2.0));
        const heightPx = 10 + 16 * bell;
        const centerFade = dist < 0.28 ? dist / 0.28 : 1;
        const opacity = (0.48 + 0.52 * bell) * centerFade;
        bar.style.height = `${heightPx.toFixed(2)}px`;
        bar.style.opacity = opacity.toFixed(3);
        expandTicks[idx].classList.toggle('is-filled', idx <= activeStep && activeStep > 0);
      });
    }

    function syncExpandDial(ratio) {
      const clampedRatio = clamp(ratio, 0, 1);
      const pos = clampedRatio * EXPAND_DIAL_STEPS;
      const pct = Math.round(clampedRatio * 100);
      const pctText = `${pct}%`;
      renderExpandDialAt(pos);
      panel.setAttribute('data-expand-zero', pct === 0 ? 'true' : 'false');
      if (expandValueEl && expandValueEl.textContent !== pctText) {
        expandValueEl.textContent = pctText;
      }
      if (expandDialEl) {
        expandDialEl.setAttribute('aria-valuenow', String(pct));
        expandDialEl.setAttribute('aria-valuetext', pctText);
      }
    }

    function getGoalIsConverged() {
      return (tTween ? tTween.to : currentT) >= 0.5;
    }

    function syncSliderAndState() {
      const goalConverged = getGoalIsConverged();
      panel.style.setProperty('--bp-t', currentT.toFixed(4));
      panel.setAttribute('data-pose', goalConverged ? 'connected' : 'exploded');
      panel.classList.toggle('is-conductive', currentT >= 0.88);
      panel.classList.toggle('has-part-card', Boolean(activePart));
      if (sliderWrap) {
        sliderWrap.setAttribute('aria-checked', String(goalConverged));
      }
      if (jumpExplodeBtn) jumpExplodeBtn.classList.toggle('is-active', currentT <= 0.05);
      if (jumpConnectBtn) jumpConnectBtn.classList.toggle('is-active', currentT >= 0.95);
      syncExpandDial(1 - currentT);
    }

    function redrawFrame() {
      if (!document.body.contains(panel)) {
        stopBlueprintCycle();
        return;
      }
      syncSliderAndState();
      const activeSpec = activePart ? partDetails[activePart] : null;
      const uiState = activeSpec
        ? {
            activePart,
            activeSide: activeSpec.side,
            portPt: getActivePortSvgPoint(activeSpec),
            pinOpacity: introPinOpacity
          }
        : { activePart: null, pinOpacity: introPinOpacity };
      const scene = buildSceneContent(card, cam, currentT, uiState);
      if (axisLine) {
        axisLine.setAttribute('x1', scene.ax1.x.toFixed(1));
        axisLine.setAttribute('y1', scene.ax1.y.toFixed(1));
        axisLine.setAttribute('x2', scene.ax2.x.toFixed(1));
        axisLine.setAttribute('y2', scene.ax2.y.toFixed(1));
      }
      if (sceneRoot) {
        sceneRoot.innerHTML = scene.innerSvg;
      }
    }

    function requestRender() {
      if (renderScheduled || animFrameId !== null) return;
      renderScheduled = true;
      requestAnimationFrame(() => {
        renderScheduled = false;
        if (!document.body.contains(panel)) return;
        redrawFrame();
      });
    }

    function ensureTickLoop() {
      if (animFrameId !== null) return;
      const tick = (now) => {
        if (!document.body.contains(panel)) {
          stopBlueprintCycle();
          return;
        }
        let running = false;

        if (introTween) {
          const elapsed = now - introTween.startTime;
          const state = evalIntroKeyframe(elapsed);
          currentT = state.t;
          Object.assign(cam, state.cam);
          introPinOpacity = state.pinOpacity;
          if (elapsed >= INTRO_DURATION) {
            introTween = null;
            introPinOpacity = 1;
            activeIntroCancel = null;
            panel.classList.remove('is-intro');
            scheduleAutoShowcase();
          } else {
            running = true;
          }
        }

        if (tTween) {
          const p = clamp((now - tTween.startTime) / tTween.duration, 0, 1);
          const ease = 1 - Math.pow(1 - p, 3);
          currentT = lerp(tTween.from, tTween.to, ease);
          if (p >= 1) {
            currentT = tTween.to;
            tTween = null;
          } else {
            running = true;
          }
        }

        if (camTween && targetCam) {
          const p = clamp((now - camTween.startTime) / camTween.duration, 0, 1);
          const ease = 1 - Math.pow(1 - p, 3);
          cam.yaw = lerp(camTween.from.yaw, targetCam.yaw, ease);
          cam.pitch = lerp(camTween.from.pitch, targetCam.pitch, ease);
          cam.panX = lerp(camTween.from.panX, targetCam.panX, ease);
          cam.panY = lerp(camTween.from.panY, targetCam.panY, ease);
          cam.zoom = lerp(camTween.from.zoom, targetCam.zoom, ease);
          if (p >= 1) {
            Object.assign(cam, targetCam);
            camTween = null;
            targetCam = null;
          } else {
            running = true;
          }
        }

        redrawFrame();

        if (running) {
          animFrameId = requestAnimationFrame(tick);
        } else {
          animFrameId = null;
        }
      };
      animFrameId = requestAnimationFrame(tick);
    }

    function stopAutoShowcase() {
      showcaseStoppedByUser = true;
      clearShowcaseTimers();
    }

    function scheduleAutoShowcase() {
      if (showcaseDisposed || showcaseStoppedByUser) return;
      clearShowcaseTimers();
      initialFlipTimer = setTimeout(() => {
        initialFlipTimer = null;
        if (showcaseDisposed || showcaseStoppedByUser || !document.body.contains(panel)) return;
        let seqIndex = 0;
        selectPart(AUTO_PART_SEQUENCE[seqIndex], { stopAuto: false });
        if (prefersReducedMotion) return;
        autoCycleTimer = setInterval(() => {
          if (showcaseDisposed || showcaseStoppedByUser || !document.body.contains(panel)) {
            clearShowcaseTimers();
            return;
          }
          seqIndex = (seqIndex + 1) % AUTO_PART_SEQUENCE.length;
          selectPart(AUTO_PART_SEQUENCE[seqIndex], { stopAuto: false });
        }, AUTO_CYCLE_INTERVAL_MS);
      }, AUTO_EXPAND_DELAY_MS);
    }

    function cancelIntroSequence(settleExploded = false) {
      if (!introTween) return;
      introTween = null;
      introPinOpacity = 1;
      activeIntroCancel = null;
      panel.classList.remove('is-intro');
      if (settleExploded && currentT > 0.005) {
        animateProgressTo(0, true);
      }
      requestRender();
    }

    function startIntroSequence() {
      introTween = { startTime: performance.now(), duration: INTRO_DURATION };
      introPinOpacity = introStart ? introStart.pinOpacity : 0.24;
      activeIntroCancel = () => cancelIntroSequence(false);
      panel.classList.add('is-intro');
      syncSliderAndState();
      ensureTickLoop();
    }

    function animateProgressTo(target, animate = true, duration = 580) {
      const goal = clamp(target, 0, 1);
      if (!animate || prefersReducedMotion) {
        tTween = null;
        currentT = goal;
        redrawFrame();
        return;
      }
      if (tTween && Math.abs(tTween.to - goal) < 0.001) return;
      if (!tTween && Math.abs(currentT - goal) < 0.001) return;
      tTween = {
        from: currentT,
        to: goal,
        startTime: performance.now(),
        duration
      };
      ensureTickLoop();
    }

    function tweenCameraTo(nextCam, duration = 420) {
      const merged = { ...DEFAULT_CAM, ...nextCam };
      if (expandValueEl) {
      expandValueEl.addEventListener('pointerdown', (e) => e.stopPropagation());
      expandValueEl.addEventListener('click', (e) => {
        e.stopPropagation();
        const isAlreadyFull = (1 - currentT) >= 0.95;
        setExpandRatio(isAlreadyFull ? 0 : 1, { animate: true, withTickSound: true, duration: 480 });
      });
    }

    if (expandDialEl) {
      let dialPtrId = null;
      let dialStartX = 0;
      let dialStartPos = (1 - currentT) * EXPAND_DIAL_STEPS;
      let dialMoved = false;
      let isDialDragging = false;

      expandDialEl.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        if (e.target.closest('.bp-expand-badge-btn')) return;
        stopAutoShowcase();
        cancelIntroSequence(false);
        dialPtrId = e.pointerId;
        dialStartX = e.clientX;
        dialStartPos = (1 - currentT) * EXPAND_DIAL_STEPS;
        dialMoved = false;
        isDialDragging = true;
        expandDialEl.classList.add('is-dragging');
        if (expandDialEl.setPointerCapture) {
          try { expandDialEl.setPointerCapture(e.pointerId); } catch (_) {}
        }
      });

      expandDialEl.addEventListener('pointermove', (e) => {
        if (!isDialDragging || e.pointerId !== dialPtrId) return;
        const dx = e.clientX - dialStartX;
        if (Math.abs(dx) > 4) dialMoved = true;
        const nextPos = clamp(dialStartPos - dx / EXPAND_DIAL_STEP_PX, 0, EXPAND_DIAL_STEPS);
        setExpandRatio(nextPos / EXPAND_DIAL_STEPS, { animate: false, withTickSound: true });
      });

      const finishDialDrag = (e) => {
        if (!isDialDragging || (e && e.pointerId !== dialPtrId)) return;
        isDialDragging = false;
        expandDialEl.classList.remove('is-dragging');
        if (dialPtrId !== null && expandDialEl.hasPointerCapture && expandDialEl.hasPointerCapture(dialPtrId)) {
          try { expandDialEl.releasePointerCapture(dialPtrId); } catch (_) {}
        }
        dialPtrId = null;

        if (!dialMoved && e) {
          const tickBtn = e.target && e.target.closest ? e.target.closest('.bp-expand-tick[data-expand-step]') : null;
          let clickedStep;
          if (tickBtn) {
            clickedStep = Number(tickBtn.getAttribute('data-expand-step'));
          } else {
            const rect = expandDialEl.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            clickedStep = Math.round((1 - currentT) * EXPAND_DIAL_STEPS + (e.clientX - centerX) / EXPAND_DIAL_STEP_PX);
          }
          const nextRatio = clamp(clickedStep, 0, EXPAND_DIAL_STEPS) / EXPAND_DIAL_STEPS;
          setExpandRatio(nextRatio, { animate: true, withTickSound: true, duration: 260 });
        }
      };

      expandDialEl.addEventListener('pointerup', finishDialDrag);
      expandDialEl.addEventListener('pointercancel', finishDialDrag);
      expandDialEl.addEventListener('click', (e) => e.stopPropagation());

      expandDialEl.addEventListener('wheel', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const dir = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : -e.deltaY) > 0 ? 1 : -1;
        const curPos = (1 - currentT) * EXPAND_DIAL_STEPS;
        const nextRatio = clamp(curPos + dir * 0.8, 0, EXPAND_DIAL_STEPS) / EXPAND_DIAL_STEPS;
        setExpandRatio(nextRatio, { animate: false, withTickSound: true });
      }, { passive: false });

      expandDialEl.addEventListener('keydown', (e) => {
        const curStep = Math.round((1 - currentT) * EXPAND_DIAL_STEPS);
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
          e.preventDefault();
          e.stopPropagation();
          setExpandRatio(clamp(curStep + 1, 0, EXPAND_DIAL_STEPS) / EXPAND_DIAL_STEPS, { animate: true, withTickSound: true, duration: 220 });
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
          e.preventDefault();
          e.stopPropagation();
          setExpandRatio(clamp(curStep - 1, 0, EXPAND_DIAL_STEPS) / EXPAND_DIAL_STEPS, { animate: true, withTickSound: true, duration: 220 });
        }
      });
    }

    if (prefersReducedMotion) {
        camTween = null;
        targetCam = null;
        Object.assign(cam, merged);
        redrawFrame();
        return;
      }
      targetCam = merged;
      camTween = {
        from: { ...cam },
        startTime: performance.now(),
        duration
      };
      ensureTickLoop();
    }

    function resetCamera() {
      tweenCameraTo(DEFAULT_CAM, 420);
    }

    function selectPart(partKey, options = {}) {
      const { stopAuto = true } = options;
      cancelIntroSequence(false);
      if (stopAuto) {
        stopAutoShowcase();
      }
      const spec = partKey && partDetails[partKey] ? partDetails[partKey] : null;
      if (!spec) {
        activePart = null;
        if (partCard) {
          partCard.classList.remove('is-open');
          partCard.setAttribute('aria-hidden', 'true');
          partCard.hidden = true;
          partCard.removeAttribute('data-side');
          partCard.removeAttribute('data-part');
        }
        tweenCameraTo(DEFAULT_CAM, 380);
        requestRender();
        return;
      }

      activePart = spec.key;
      if (partCard) {
        if (cardNumEl) cardNumEl.textContent = spec.num;
        if (cardKickerEl) cardKickerEl.textContent = spec.kicker;
        if (cardTitleEl) cardTitleEl.textContent = spec.title;
        if (cardChipsEl) {
          cardChipsEl.innerHTML = spec.chips
            .map((chip) => `<span class="bp-part-chip">${chip}</span>`)
            .join('');
        }

        partCard.setAttribute('data-side', spec.side);
        partCard.setAttribute('data-part', spec.key);
        partCard.hidden = false;
        partCard.setAttribute('aria-hidden', 'false');
        updateCardShellSvg();
        // 重新觸發彈出進場動態，使每次切換部位卡片都具備明快反饋
        partCard.classList.remove('is-open');
        void partCard.offsetWidth;
        partCard.classList.add('is-open');
      }

      if (getGoalIsConverged() || currentT > 0.02) {
        setMode('exploded', true, { stopAuto });
      }
      tweenCameraTo(spec.camBias, 420);
      requestRender();
      requestAnimationFrame(() => requestRender());
    }

    function setMode(mode, animate = true, options = {}) {
      const { stopAuto = true } = options;
      cancelIntroSequence(false);
      if (stopAuto) {
        stopAutoShowcase();
      }
      const targetStage = mode === 'connected' ? 1 : 0;
      panel.setAttribute('data-mode', targetStage === 1 ? 'connected' : 'exploded');
      animateProgressTo(targetStage, animate);
    }

    function setExpandRatio(nextRatio, options = {}) {
      const { animate = false, withTickSound = true, duration = 320 } = options;
      const clampedRatio = clamp(nextRatio, 0, 1);
      cancelIntroSequence(false);
      stopAutoShowcase();
      const nextStep = Math.round(clampedRatio * EXPAND_DIAL_STEPS);
      if (withTickSound && nextStep !== lastDialSoundStep) {
        lastDialSoundStep = nextStep;
        if (window.PlugSound) {
          window.PlugSound.play('counterTick', nextStep / EXPAND_DIAL_STEPS);
        }
      } else {
        lastDialSoundStep = nextStep;
      }
      const nextT = 1 - clampedRatio;
      panel.setAttribute('data-mode', nextT >= 0.5 ? 'connected' : 'exploded');
      animateProgressTo(nextT, animate, duration);
    }

    function applyScrubValue(value) {
      setExpandRatio(1 - clamp(value, 0, 1), { animate: false, withTickSound: true });
    }

    function updateScrubFromClientX(clientX) {
      if (!sliderTrack) return;
      const rect = sliderTrack.getBoundingClientRect();
      const pad = 18;
      const span = Math.max(1, rect.width - pad * 2);
      const val = (clientX - rect.left - pad) / span;
      applyScrubValue(val);
    }

    if (jumpExplodeBtn) jumpExplodeBtn.addEventListener('click', () => setMode('exploded'));
    if (jumpConnectBtn) jumpConnectBtn.addEventListener('click', () => setMode('connected'));
    if (partCard) {
      partCard.addEventListener('click', (e) => {
        e.stopPropagation();
        selectPart(null);
      });
    }

    if (stageCanvas) {
      let dragging = false;
      let startX = 0;
      let startY = 0;
      let lastX = 0;
      let lastY = 0;
      let moved = false;
      let activeAction = 'orbit';
      let downPart = null;

      stageCanvas.addEventListener('contextmenu', (e) => {
        e.preventDefault();
      });

      stageCanvas.addEventListener('pointerdown', (e) => {
        if (e.target.closest('.bp-part-card')) return;
        const partTarget = e.target.closest('[data-bp-part]');
        downPart = partTarget ? partTarget.dataset.bpPart : null;
        stopAutoShowcase();
        cancelIntroSequence(true);
        camTween = null;
        targetCam = null;
        dragging = true;
        moved = false;
        startX = e.clientX;
        startY = e.clientY;
        lastX = e.clientX;
        lastY = e.clientY;
        activeAction = (e.button === 2 || e.button === 1 || e.shiftKey) ? 'pan' : 'orbit';
        stageCanvas.classList.add('is-dragging');
        if (stageCanvas.setPointerCapture) {
          try {
            stageCanvas.setPointerCapture(e.pointerId);
          } catch (_) {
            // 略過部分環境不支援 pointer capture 的例外
          }
        }
      });

      stageCanvas.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        if (!moved && Math.hypot(e.clientX - startX, e.clientY - startY) > 4) {
          moved = true;
        }
        if (!moved) return;

        if (activeAction === 'pan') {
          cam.panX = clamp(cam.panX + dx, -CAM_LIMITS.panXMax, CAM_LIMITS.panXMax);
          cam.panY = clamp(cam.panY + dy, -CAM_LIMITS.panYMax, CAM_LIMITS.panYMax);
        } else {
          // 限縮旋轉角度在安全舒適的 3/4 立體視角區間內，防止翻轉背面或擠壓疊圖
          cam.yaw = clamp(cam.yaw - dx * 0.55, CAM_LIMITS.yawMin, CAM_LIMITS.yawMax);
          cam.pitch = clamp(cam.pitch + dy * 0.42, CAM_LIMITS.pitchMin, CAM_LIMITS.pitchMax);
        }
        requestRender();
      });

      const finishStageDrag = (e) => {
        if (!dragging) return;
        const wasMoved = moved;
        const clickedPart = downPart;
        const isPrimary = !e || e.button === 0 || e.pointerType === 'touch';
        dragging = false;
        downPart = null;
        stageCanvas.classList.remove('is-dragging');
        if (!wasMoved && isPrimary && e.type === 'pointerup') {
          if (clickedPart && partDetails[clickedPart]) {
            selectPart(activePart === clickedPart ? null : clickedPart);
          } else if (activePart) {
            selectPart(null);
          } else {
            setMode(getGoalIsConverged() ? 'exploded' : 'connected');
          }
        }
      };

      stageCanvas.addEventListener('pointerup', finishStageDrag);
      stageCanvas.addEventListener('pointercancel', finishStageDrag);

      stageCanvas.addEventListener('keydown', (e) => {
        const pinEl = e.target.closest('.bp-pin-node[data-bp-part]');
        if (!pinEl) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const key = pinEl.dataset.bpPart;
          selectPart(activePart === key ? null : key);
        }
      });

      stageCanvas.addEventListener('dblclick', (e) => {
        if (e.target.closest('.bp-part-card') || e.target.closest('.bp-pin-node')) return;
        stopAutoShowcase();
        cancelIntroSequence(true);
        activePart ? selectPart(null) : resetCamera();
      });

      stageCanvas.addEventListener('wheel', (e) => {
        if (e.target.closest('.bp-part-card')) return;
        e.preventDefault();
        stopAutoShowcase();
        cancelIntroSequence(true);
        camTween = null;
        targetCam = null;
        const delta = e.deltaY < 0 ? 1.08 : 0.93;
        cam.zoom = clamp(cam.zoom * delta, CAM_LIMITS.zoomMin, CAM_LIMITS.zoomMax);
        requestRender();
      }, { passive: false });
    }

    if (sliderWrap) {
      let sliderPointerDown = false;
      let sliderStartX = 0;
      let sliderDragged = false;

      sliderWrap.addEventListener('pointerdown', (e) => {
        sliderPointerDown = true;
        sliderStartX = e.clientX;
        sliderDragged = false;
        panel.classList.add('is-scrubbing');
        if (sliderWrap.setPointerCapture) {
          try {
            sliderWrap.setPointerCapture(e.pointerId);
          } catch (_) {
            // 略過部分環境不支援 pointer capture 的例外
          }
        }
      });

      sliderWrap.addEventListener('pointermove', (e) => {
        if (!sliderPointerDown) return;
        if (!sliderDragged && Math.abs(e.clientX - sliderStartX) > 6) {
          sliderDragged = true;
        }
        if (sliderDragged) {
          updateScrubFromClientX(e.clientX);
        }
      });

      const endSliderDrag = (e) => {
        if (!sliderPointerDown) return;
        const wasDragged = sliderDragged;
        sliderPointerDown = false;
        sliderDragged = false;
        panel.classList.remove('is-scrubbing');
        if (!wasDragged && e.type === 'pointerup') {
          setMode(getGoalIsConverged() ? 'exploded' : 'connected');
        }
      };

      sliderWrap.addEventListener('pointerup', endSliderDrag);
      sliderWrap.addEventListener('pointercancel', endSliderDrag);

      sliderWrap.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'End') {
          e.preventDefault();
          setMode('connected');
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown' || e.key === 'Home') {
          e.preventDefault();
          setMode('exploded');
        } else if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          setMode(getGoalIsConverged() ? 'exploded' : 'connected');
        }
      });
    }

    if (expandValueEl) {
      expandValueEl.addEventListener('pointerdown', (e) => e.stopPropagation());
      expandValueEl.addEventListener('click', (e) => {
        e.stopPropagation();
        const isAlreadyFull = (1 - currentT) >= 0.95;
        setExpandRatio(isAlreadyFull ? 0 : 1, { animate: true, withTickSound: true, duration: 480 });
      });
    }

    if (expandDialEl) {
      let dialPtrId = null;
      let dialStartX = 0;
      let dialStartPos = (1 - currentT) * EXPAND_DIAL_STEPS;
      let dialMoved = false;
      let isDialDragging = false;

      expandDialEl.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        if (e.target.closest('.bp-expand-badge-btn')) return;
        stopAutoShowcase();
        cancelIntroSequence(false);
        dialPtrId = e.pointerId;
        dialStartX = e.clientX;
        dialStartPos = (1 - currentT) * EXPAND_DIAL_STEPS;
        dialMoved = false;
        isDialDragging = true;
        expandDialEl.classList.add('is-dragging');
        if (expandDialEl.setPointerCapture) {
          try { expandDialEl.setPointerCapture(e.pointerId); } catch (_) {}
        }
      });

      expandDialEl.addEventListener('pointermove', (e) => {
        if (!isDialDragging || e.pointerId !== dialPtrId) return;
        const dx = e.clientX - dialStartX;
        if (Math.abs(dx) > 4) dialMoved = true;
        const nextPos = clamp(dialStartPos - dx / EXPAND_DIAL_STEP_PX, 0, EXPAND_DIAL_STEPS);
        setExpandRatio(nextPos / EXPAND_DIAL_STEPS, { animate: false, withTickSound: true });
      });

      const finishDialDrag = (e) => {
        if (!isDialDragging || (e && e.pointerId !== dialPtrId)) return;
        isDialDragging = false;
        expandDialEl.classList.remove('is-dragging');
        if (dialPtrId !== null && expandDialEl.hasPointerCapture && expandDialEl.hasPointerCapture(dialPtrId)) {
          try { expandDialEl.releasePointerCapture(dialPtrId); } catch (_) {}
        }
        dialPtrId = null;

        if (!dialMoved && e) {
          const tickBtn = e.target && e.target.closest ? e.target.closest('.bp-expand-tick[data-expand-step]') : null;
          let clickedStep;
          if (tickBtn) {
            clickedStep = Number(tickBtn.getAttribute('data-expand-step'));
          } else {
            const rect = expandDialEl.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            clickedStep = Math.round((1 - currentT) * EXPAND_DIAL_STEPS + (e.clientX - centerX) / EXPAND_DIAL_STEP_PX);
          }
          const nextRatio = clamp(clickedStep, 0, EXPAND_DIAL_STEPS) / EXPAND_DIAL_STEPS;
          setExpandRatio(nextRatio, { animate: true, withTickSound: true, duration: 260 });
        }
      };

      expandDialEl.addEventListener('pointerup', finishDialDrag);
      expandDialEl.addEventListener('pointercancel', finishDialDrag);
      expandDialEl.addEventListener('click', (e) => e.stopPropagation());

      expandDialEl.addEventListener('wheel', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const dir = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : -e.deltaY) > 0 ? 1 : -1;
        const curPos = (1 - currentT) * EXPAND_DIAL_STEPS;
        const nextRatio = clamp(curPos + dir * 0.8, 0, EXPAND_DIAL_STEPS) / EXPAND_DIAL_STEPS;
        setExpandRatio(nextRatio, { animate: false, withTickSound: true });
      }, { passive: false });

      expandDialEl.addEventListener('keydown', (e) => {
        const curStep = Math.round((1 - currentT) * EXPAND_DIAL_STEPS);
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
          e.preventDefault();
          e.stopPropagation();
          setExpandRatio(clamp(curStep + 1, 0, EXPAND_DIAL_STEPS) / EXPAND_DIAL_STEPS, { animate: true, withTickSound: true, duration: 220 });
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
          e.preventDefault();
          e.stopPropagation();
          setExpandRatio(clamp(curStep - 1, 0, EXPAND_DIAL_STEPS) / EXPAND_DIAL_STEPS, { animate: true, withTickSound: true, duration: 220 });
        }
      });
    }

    if (prefersReducedMotion) {
      syncSliderAndState();
      setMode('exploded', false, { stopAuto: false });
      scheduleAutoShowcase();
    } else {
      startIntroSequence();
    }
  }

  window.PlugAdapterBlueprint = {
    render: renderAdapterBlueprint,
    stop: stopBlueprintCycle
  };
})();
