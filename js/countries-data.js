/**
 * PLUG IN — 全站旅遊國家與插座規格共享資料庫
 * 供 travel.html 與 search.html 共用：
 * - 熱門國家（5 國，保留原選單國家）：TW, JP, US, CN, UK
 * - 歐洲（14 國）、亞洲（14 國）、非洲（7 國）、美洲（11 國），共 46 個獨立國家（原 30 國＋四洲各擴編 4 國）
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
      mapDots: [[58, 19]],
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
      mapDots: [[61, 15], [62, 15], [60, 16], [61, 16], [60, 17]],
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
      mapDots: [
        [2, 5], [3, 5], [4, 5], [5, 5], [6, 5], [7, 5],
        [0, 6], [1, 6], [2, 6], [3, 6], [4, 6], [5, 6], [6, 6], [7, 6],
        [2, 7], [3, 7], [4, 7], [5, 7], [6, 7], [7, 7],
        [1, 8], [2, 8], [3, 8], [4, 8], [5, 8], [6, 8], [7, 8],
        [2, 9], [3, 9], [4, 9], [7, 9],
        [2, 10], [7, 10],
        [1, 11], [8, 11], [9, 11], [10, 11], [11, 11], [12, 11], [13, 11], [14, 11], [15, 11], [16, 11], [17, 11], [18, 11], [19, 11],
        [9, 12], [10, 12], [11, 12], [12, 12], [13, 12], [14, 12], [15, 12], [16, 12], [17, 12], [18, 12], [19, 12], [20, 12], [21, 12], [22, 12],
        [9, 13], [10, 13], [11, 13], [12, 13], [13, 13], [14, 13], [15, 13], [16, 13], [17, 13], [18, 13], [19, 13], [20, 13], [21, 13],
        [9, 14], [10, 14], [11, 14], [12, 14], [13, 14], [14, 14], [15, 14], [16, 14], [17, 14], [18, 14], [19, 14],
        [10, 15], [11, 15], [12, 15], [13, 15], [14, 15], [15, 15], [16, 15], [17, 15], [18, 15], [19, 15],
        [19, 16], [19, 17]
      ],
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
      mapDots: [
        [53, 13], [54, 13], [55, 13], [56, 13], [57, 13],
        [53, 14], [54, 14], [55, 14], [56, 14], [57, 14], [58, 14], [59, 14],
        [52, 15], [53, 15], [54, 15], [55, 15], [56, 15], [57, 15], [59, 15],
        [53, 16], [54, 16], [55, 16], [56, 16], [57, 16],
        [54, 17], [55, 17], [56, 17], [57, 17],
        [55, 18], [56, 18]
      ],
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
      mapDots: [[32, 9], [32, 10], [32, 11]],
      tip: '英國插座多附獨立開關，插上後要打開才會通電。'
    },

    /* ==================== 歐洲擴充（13 國＋英國 = 14 國） ==================== */
    FR: {
      code: 'FR',
      name: '法國',
      enName: 'France',
      voltage: '230V',
      voltageNum: 230,
      freq: '50Hz',
      plugs: { threePin: 'E', twoPin: 'C' },
      socketTypes: ['C', 'E'],
      mapDots: [[33, 12], [32, 13], [33, 13]],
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
      mapDots: [[35, 11], [36, 11], [35, 12]],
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
      mapDots: [[35, 13], [35, 14]],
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
      mapDots: [[34, 12], [34, 13]],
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
      mapDots: [[32, 14], [33, 14], [32, 15], [33, 15]],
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
      mapDots: [[34, 11]],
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
      mapDots: [[36, 13], [37, 13]],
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
      mapDots: [
        [22, 0], [23, 0], [24, 0], [25, 0], [26, 0], [27, 0], [28, 0], [29, 0], [30, 0],
        [21, 1], [22, 1], [23, 1], [24, 1], [25, 1], [26, 1], [27, 1], [28, 1], [29, 1],
        [20, 2], [21, 2], [22, 2], [23, 2], [24, 2], [25, 2], [26, 2], [27, 2], [28, 2], [29, 2],
        [20, 3], [21, 3], [22, 3], [23, 3], [24, 3], [25, 3], [26, 3], [27, 3], [28, 3], [29, 3],
        [22, 4], [23, 4], [24, 4], [25, 4], [26, 4], [27, 4], [28, 4], [29, 4],
        [22, 5], [23, 5], [24, 5], [25, 5], [26, 5], [27, 5], [28, 5],
        [23, 6], [24, 6], [25, 6], [26, 6], [27, 6],
        [23, 7], [24, 7], [25, 7],
        [23, 8], [24, 8],
        [24, 9],
        [35, 9], [35, 10]
      ],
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
      mapDots: [[36, 6], [37, 6], [36, 7], [37, 7], [37, 8], [37, 9], [36, 10], [37, 10]],
      tip: '瑞典標準為歐規 Type-C／F 圓腳插座（230V / 50Hz），出發前備妥歐規轉接頭即可。'
    },
    IE: {
      code: 'IE',
      name: '愛爾蘭',
      enName: 'Ireland',
      voltage: '230V',
      voltageNum: 230,
      freq: '50Hz',
      plugs: { threePin: 'G', twoPin: 'G' },
      socketTypes: ['G'],
      mapDots: [[31, 10], [31, 11]],
      tip: '愛爾蘭與英國同樣採用三方腳 Type-G 插座（230V / 50Hz），出發前須準備英規轉接頭。'
    },
    PT: {
      code: 'PT',
      name: '葡萄牙',
      enName: 'Portugal',
      voltage: '230V',
      voltageNum: 230,
      freq: '50Hz',
      plugs: { threePin: 'F', twoPin: 'C' },
      socketTypes: ['C', 'F'],
      mapDots: [[31, 14], [31, 15]],
      tip: '葡萄牙通行歐規雙圓孔 Type-C／F（230V / 50Hz），一般歐規轉接頭即可適用。'
    },
    GR: {
      code: 'GR',
      name: '希臘',
      enName: 'Greece',
      voltage: '230V',
      voltageNum: 230,
      freq: '50Hz',
      plugs: { threePin: 'F', twoPin: 'C' },
      socketTypes: ['C', 'F'],
      mapDots: [[38, 14], [39, 15]],
      tip: '希臘使用歐規 Type-C／F 雙圓腳插座（230V / 50Hz），海島民宿與飯店多可直接用歐規轉接頭。'
    },
    CZ: {
      code: 'CZ',
      name: '捷克',
      enName: 'Czechia',
      voltage: '230V',
      voltageNum: 230,
      freq: '50Hz',
      plugs: { threePin: 'E', twoPin: 'C' },
      socketTypes: ['C', 'E'],
      mapDots: [[36, 12], [37, 12]],
      tip: '捷克採用附接地柱的法規 Type-E 及細圓腳 Type-C（230V / 50Hz），使用歐規轉接頭即可。'
    },

    /* ==================== 亞洲擴充（11 國＋臺日中 = 14 國） ==================== */
    KR: {
      code: 'KR',
      name: '韓國',
      enName: 'South Korea',
      voltage: '220V',
      voltageNum: 220,
      freq: '60Hz',
      plugs: { threePin: 'F', twoPin: 'C' },
      socketTypes: ['C', 'F'],
      mapDots: [[58, 16]],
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
      mapDots: [[57, 18]],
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
      mapDots: [[55, 24]],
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
      mapDots: [[55, 20], [55, 21]],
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
      mapDots: [[56, 19], [56, 20], [56, 21]],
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
      mapDots: [[55, 22], [55, 23], [56, 23], [57, 23]],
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
      mapDots: [
        [47, 15], [48, 15],
        [46, 16], [47, 16], [48, 16], [49, 16], [50, 16],
        [45, 17], [46, 17], [47, 17], [48, 17], [49, 17], [50, 17], [51, 17],
        [46, 18], [47, 18], [48, 18], [49, 18],
        [46, 19], [47, 19], [48, 19], [49, 19],
        [47, 20], [48, 20],
        [47, 21]
      ],
      tip: '印度以品字形三圓腳 Type-D（及大電流 Type-M）為主，一般歐規轉接頭未必穩固，建議備妥 Type-D 轉接頭。'
    },
    PH: {
      code: 'PH',
      name: '菲律賓',
      enName: 'Philippines',
      voltage: '220V',
      voltageNum: 220,
      freq: '60Hz',
      plugs: { threePin: 'B', twoPin: 'A' },
      socketTypes: ['A', 'B', 'C'],
      mapDots: [[60, 21], [60, 22], [61, 22], [60, 23]],
      tip: '菲律賓插座形狀與美臺同為 Type-A／B（部分相容 C），但電壓高達 220V，務必確認電器是否支援寬電壓。'
    },
    ID: {
      code: 'ID',
      name: '印尼',
      enName: 'Indonesia',
      voltage: '230V',
      voltageNum: 230,
      freq: '50Hz',
      plugs: { threePin: 'F', twoPin: 'C' },
      socketTypes: ['C', 'F'],
      mapDots: [[51, 22], [51, 23], [52, 23], [53, 23], [52, 24], [53, 24], [54, 24], [54, 25]],
      tip: '印尼（含峇里島）主要採用歐規雙圓腳 Type-C／F（230V / 50Hz），需準備歐規圓腳轉接頭。'
    },
    AE: {
      code: 'AE',
      name: '阿聯酋',
      enName: 'UAE',
      voltage: '230V',
      voltageNum: 230,
      freq: '50Hz',
      plugs: { threePin: 'G', twoPin: 'G' },
      socketTypes: ['G'],
      mapDots: [[43, 19], [43, 20]],
      tip: '阿聯酋（含杜拜、阿布達比）全面採用英規三方腳 Type-G（230V），出發前須備妥英規轉接頭。'
    },
    IL: {
      code: 'IL',
      name: '以色列',
      enName: 'Israel',
      voltage: '230V',
      voltageNum: 230,
      freq: '50Hz',
      plugs: { threePin: 'H', twoPin: 'C' },
      socketTypes: ['C', 'H'],
      mapDots: [[39, 16], [39, 17]],
      tip: '以色列使用倒三角三孔 Type-H 插座（230V / 50Hz），現代插座亦可直接插入細雙圓腳 Type-C。'
    },

    /* ==================== 非洲（7 國） ==================== */
    EG: {
      code: 'EG',
      name: '埃及',
      enName: 'Egypt',
      voltage: '220V',
      voltageNum: 220,
      freq: '50Hz',
      plugs: { threePin: 'F', twoPin: 'C' },
      socketTypes: ['C', 'F'],
      mapDots: [[37, 17], [38, 17], [37, 18], [38, 18]],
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
      mapDots: [[37, 28], [38, 28], [36, 29], [37, 29], [38, 29], [36, 30], [37, 30]],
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
      mapDots: [[31, 17], [32, 17], [31, 18], [32, 18]],
      tip: '摩洛哥沿用法規 Type-C／E 圓腳插座（220V / 50Hz），使用歐規轉接頭即可。'
    },
    KE: {
      code: 'KE',
      name: '肯亞',
      enName: 'Kenya',
      voltage: '240V',
      voltageNum: 240,
      freq: '50Hz',
      plugs: { threePin: 'G', twoPin: 'G' },
      socketTypes: ['G'],
      mapDots: [[39, 22], [40, 22], [40, 23]],
      tip: '肯亞採用英規三方腳 Type-G 插座且電壓達 240V，需準備英規轉接頭並確認電器電壓。'
    },
    TZ: {
      code: 'TZ',
      name: '坦尚尼亞',
      enName: 'Tanzania',
      voltage: '230V',
      voltageNum: 230,
      freq: '50Hz',
      plugs: { threePin: 'G', twoPin: 'G' },
      socketTypes: ['D', 'G'],
      mapDots: [[38, 24], [39, 24], [38, 25], [39, 25]],
      tip: '坦尚尼亞主要使用英規 Type-G（230V），部分舊型建築仍保留舊英式 Type-D 三圓孔插座。'
    },
    TN: {
      code: 'TN',
      name: '突尼西亞',
      enName: 'Tunisia',
      voltage: '230V',
      voltageNum: 230,
      freq: '50Hz',
      plugs: { threePin: 'E', twoPin: 'C' },
      socketTypes: ['C', 'E'],
      mapDots: [[35, 16], [35, 17]],
      tip: '突尼西亞通行法規 Type-C／E 圓腳插座（230V / 50Hz），帶歐規圓腳轉接頭即可。'
    },
    NA: {
      code: 'NA',
      name: '納米比亞',
      enName: 'Namibia',
      voltage: '220V',
      voltageNum: 220,
      freq: '50Hz',
      plugs: { threePin: 'M', twoPin: 'D' },
      socketTypes: ['D', 'M'],
      mapDots: [[35, 27], [36, 27], [35, 28]],
      tip: '納米比亞使用舊英式大型三圓腳 Type-M／D（220V / 50Hz），一般萬用轉接頭多不相容，須自備專用轉接頭。'
    },

    /* ==================== 美洲擴充（10 國＋美國 = 11 國） ==================== */
    CA: {
      code: 'CA',
      name: '加拿大',
      enName: 'Canada',
      voltage: '120V',
      voltageNum: 120,
      freq: '60Hz',
      plugs: { threePin: 'B', twoPin: 'A' },
      socketTypes: ['A', 'B'],
      mapDots: [
        [17, 0], [18, 0], [19, 0], [20, 0],
        [15, 1], [16, 1], [17, 1], [18, 1], [19, 1],
        [11, 2], [12, 2], [13, 2], [16, 2], [17, 2],
        [10, 3], [11, 3], [12, 3], [13, 3], [14, 3], [15, 3], [16, 3], [17, 3],
        [9, 4], [10, 4], [11, 4], [12, 4], [13, 4], [14, 4], [15, 4], [16, 4], [17, 4], [18, 4],
        [8, 5], [9, 5], [10, 5], [11, 5], [12, 5], [13, 5], [14, 5], [15, 5], [16, 5], [17, 5], [18, 5], [19, 5],
        [8, 6], [9, 6], [10, 6], [11, 6], [12, 6], [13, 6], [14, 6], [15, 6], [16, 6], [17, 6], [19, 6], [20, 6],
        [8, 7], [9, 7], [10, 7], [11, 7], [12, 7], [13, 7], [14, 7], [15, 7], [16, 7], [17, 7], [18, 7], [19, 7], [20, 7],
        [8, 8], [9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8], [15, 8], [16, 8], [17, 8], [18, 8], [19, 8], [20, 8],
        [8, 9], [9, 9], [10, 9], [11, 9], [12, 9], [13, 9], [14, 9], [15, 9], [16, 9], [17, 9], [18, 9], [19, 9], [20, 9],
        [8, 10], [9, 10], [10, 10], [11, 10], [12, 10], [13, 10], [14, 10], [15, 10], [16, 10], [17, 10], [18, 10], [19, 10], [20, 10], [21, 10]
      ],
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
      mapDots: [
        [11, 16], [12, 16], [13, 16], [14, 16], [15, 16], [16, 16],
        [11, 17], [12, 17], [13, 17], [14, 17], [15, 17], [16, 17],
        [13, 18], [14, 18], [15, 18], [16, 18]
      ],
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
      mapDots: [
        [20, 22], [21, 22], [22, 22], [23, 22],
        [20, 23], [21, 23], [22, 23], [23, 23], [24, 23],
        [20, 24], [21, 24], [22, 24], [23, 24], [24, 24], [25, 24], [26, 24],
        [20, 25], [21, 25], [22, 25], [23, 25], [24, 25], [25, 25], [26, 25],
        [20, 26], [21, 26], [22, 26], [23, 26], [24, 26], [25, 26],
        [21, 27], [22, 27], [23, 27], [24, 27], [25, 27]
      ],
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
      mapDots: [[20, 29], [21, 29], [20, 30], [21, 30], [20, 31], [21, 31], [20, 32], [20, 33], [20, 34], [20, 35], [21, 35]],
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
      mapDots: [[19, 27], [19, 28], [19, 29], [19, 30], [19, 31], [19, 32], [19, 33], [19, 34], [19, 35], [20, 36]],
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
      mapDots: [[17, 24], [18, 24], [19, 24], [17, 25], [18, 25], [19, 25], [18, 26], [19, 26]],
      tip: '秘魯常見美規扁腳與歐規圓腳共用插座，但電壓為 220V，插孔相容仍須注意電器電壓！'
    },
    CO: {
      code: 'CO',
      name: '哥倫比亞',
      enName: 'Colombia',
      voltage: '110V',
      voltageNum: 110,
      freq: '60Hz',
      plugs: { threePin: 'B', twoPin: 'A' },
      socketTypes: ['A', 'B'],
      mapDots: [[17, 21], [18, 21], [19, 21], [18, 22], [19, 22]],
      tip: '哥倫比亞與臺灣同為美規 Type-A／B（110V / 60Hz），多數臺灣電器可直接插入使用。'
    },
    EC: {
      code: 'EC',
      name: '厄瓜多',
      enName: 'Ecuador',
      voltage: '120V',
      voltageNum: 120,
      freq: '60Hz',
      plugs: { threePin: 'B', twoPin: 'A' },
      socketTypes: ['A', 'B'],
      mapDots: [[17, 22], [17, 23]],
      tip: '厄瓜多全境採用美規 Type-A／B（120V / 60Hz），與臺灣插頭及電壓規格接近可直接通用。'
    },
    CR: {
      code: 'CR',
      name: '哥斯大黎加',
      enName: 'Costa Rica',
      voltage: '120V',
      voltageNum: 120,
      freq: '60Hz',
      plugs: { threePin: 'B', twoPin: 'A' },
      socketTypes: ['A', 'B'],
      mapDots: [[16, 19], [16, 20], [17, 20]],
      tip: '哥斯大黎加使用美規 Type-A／B（120V / 60Hz），但部分郊區民宿可能僅保留兩孔插座。'
    },
    UY: {
      code: 'UY',
      name: '烏拉圭',
      enName: 'Uruguay',
      voltage: '230V',
      voltageNum: 230,
      freq: '50Hz',
      plugs: { threePin: 'L', twoPin: 'C' },
      socketTypes: ['C', 'F', 'I', 'L'],
      mapDots: [[22, 28], [23, 28], [22, 29], [23, 29], [22, 30]],
      tip: '烏拉圭主要採用三圓孔 Type-L 及歐規 Type-C／F（230V / 50Hz），部分建物亦相容澳規八字 Type-I。'
    }
  };

  /* 分區配置（熱門 5 國＋四洲各擴編 4 國：歐洲 14、亞洲 14、非洲 7、美洲 11，共 46 國） */
  const COUNTRY_GROUPS = [
    {
      id: 'popular',
      title: '熱門國家',
      codes: ['TW', 'JP', 'US', 'CN', 'UK']
    },
    {
      id: 'europe',
      title: '歐洲',
      codes: ['UK', 'FR', 'DE', 'IT', 'CH', 'ES', 'NL', 'AT', 'DK', 'SE', 'IE', 'PT', 'GR', 'CZ']
    },
    {
      id: 'asia',
      title: '亞洲',
      codes: ['TW', 'JP', 'CN', 'KR', 'HK', 'SG', 'TH', 'VN', 'MY', 'IN', 'PH', 'ID', 'AE', 'IL']
    },
    {
      id: 'africa',
      title: '非洲',
      codes: ['EG', 'ZA', 'MA', 'KE', 'TZ', 'TN', 'NA']
    },
    {
      id: 'americas',
      title: '美洲',
      codes: ['US', 'CA', 'MX', 'BR', 'AR', 'CL', 'PE', 'CO', 'EC', 'CR', 'UY']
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
