/* =========================================
   PLUG IN — Full-Site Bilingual Engine (zh-Hant <-> en)
   - Synchronizes language across all 8 pages via localStorage + ?lang= URL propagation (http:// & file://)
   - Losslessly preserves original Traditional Chinese text in WeakMaps
   - Automatically translates dynamically injected DOM & SVG text via MutationObserver
   ========================================= */
(function () {
  'use strict';

  const STORAGE_KEY = 'plugin_lang';

  function normalizeKey(str) {
    return String(str || '')
      .replace(/\u3000/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Exact Traditional Chinese -> English dictionary covering all 8 pages & dynamic JS copy
  const RAW_DICT = {
    // === Page Titles ===
    'PLUG IN - 首頁': 'PLUG IN - Home',
    'PLUG IN - 插座世界地圖與插頭圖鑑': 'PLUG IN - Socket World Map & Plug Guide',
    'PLUG IN - 旅行查詢器': 'PLUG IN - Travel Checker',
    'PLUG IN - 查詢結果': 'PLUG IN - Travel Results',
    'PLUG IN - 資訊與文章': 'PLUG IN - Info & Articles',
    'PLUG IN - 用電安全隨堂考': 'PLUG IN - Electrical Safety Quiz',
    'PLUG IN - 404 休眠模式': 'PLUG IN - 404 Sleep Mode',
    'PLUG IN - 章節 1': 'PLUG IN - Chapter 1',
    'PLUG IN - 章節 2': 'PLUG IN - Chapter 2',
    'PLUG IN - 章節 3': 'PLUG IN - Chapter 3',
    'PLUG IN - 章節 4': 'PLUG IN - Chapter 4',

    // === Shared Navigation & Drawer ===
    '首頁': 'Home',
    '插頭世界地圖': 'Socket World Map',
    '插頭圖鑑': 'Plug Guide',
    '旅行查詢器': 'Travel Checker',
    '資訊與文章': 'Info & Articles',
    '用電安全隨堂考': 'Safety Quiz',
    '音量大小': 'Volume',
    '01 關於插頭的為什麼': '01  Why About Plugs',
    '02 插頭的基本知識': '02  Plug Fundamentals',
    '03 15種插頭你認識幾種？': '03  15 Global Plug Types',
    '04 拆解萬用插頭': '04  Universal Adapter',

    // === Home (index.html) ===
    '關於插頭的大小事': 'Everything About Power Plugs',
    '資訊&文章': 'Info & Articles',
    '隨堂考': 'Quiz',
    'PLUG IN 標誌：點擊查看製作人與創作理念彩蛋': 'PLUG IN Logo: Click to open creator & concept Easter egg',
    'HIDDEN EASTER EGG // 通電彩蛋已解鎖': 'HIDDEN EASTER EGG // POWER CONNECTED',
    '關閉彩蛋介紹視窗': 'Close Easter egg dialog',
    '把日常被忽略的插頭，變成認識世界的入口。': 'Turning overlooked everyday plugs into a gateway to the world.',
    'PLUG IN ｜ 世界很大，什麼都值得聊聊。':
      'PLUG IN | A big world worth talking about.',
    '臺藝無理編輯部 × PLUG IN ｜ 世界很大，什麼都值得聊聊。':
      'NTUA Wuli Editorial × PLUG IN | A big world worth talking about.',
    'PLUG IN // 創作理念': 'PLUG IN // CREATIVE CONCEPT',
    '創作理念': 'CREATIVE CONCEPT',
    '「出國要帶轉接頭嗎？插得進去就能用嗎？」': '“Do I need an adapter abroad? If it fits, is it safe?”',
    '各國插頭與電壓差異總讓旅客難以準備，': 'Differing plugs and voltages often confuse travelers—',
    '也缺乏易懂的整合平台。': 'and an accessible all-in-one guide was missing.',
    '各國插頭與電壓差異總讓旅客難以準備，也缺乏易懂的整合平台。':
      'Differing plugs and voltages often confuse travelers—and an accessible all-in-one guide was missing.',
    '「出國要帶轉接頭嗎？插得進去就能用嗎？」各國插頭與電壓差異總讓旅客難以準備，也缺乏易懂的整合平台。':
      '“Do I need an adapter abroad? If it fits, is it safe?” Differing plugs and voltages often confuse travelers—and an accessible all-in-one guide was missing.',
    '因此我們打造《PLUG IN》，以圖鑑、互動地圖與旅行查詢，':
      'So we built PLUG IN—using a visual guide, interactive map, and travel checker',
    '讓你在滑鼠互動間輕鬆掌握各國插頭與用電須知。':
      'to help you master global plugs and electrical safety with every cursor move.',
    '因此我們打造《PLUG IN》，以圖鑑、互動地圖與旅行查詢，讓你在滑鼠互動間輕鬆掌握各國插頭與用電須知。':
      'So we built PLUG IN—using a visual guide, interactive map, and travel checker to help you master global plugs with every cursor move.',
    '15 種全球規格解析': '15 Global Plug Types',
    '46 國點陣世界地圖': '46-Country Dot Matrix Map',
    '互動旅途查詢與測驗': 'Travel Checker & Quiz',
    '02 // 臺藝無理編輯部概念與製作': '02 // EDITORIAL CONCEPT & CREDITS',
    '這是一個收集各種觀點與故事的編輯部，從時事新聞、社會議題到生活大小事，只要有值得分享的內容，都可能成為我們的刊物。無論是認真的分析，還是天馬行空的想法，都能在這裡找到自己的位置。':
      'An editorial collective gathering perspectives and stories—from current affairs and social issues to everyday curiosities. Serious analysis or playful ideas, everything worth sharing finds a home here.',
    '專題企劃與內容整理': 'Project Planning & Content',
    'PLUG IN 專題製作團隊': 'PLUG IN Project Team',
    '全球 46 國插座規格資料、安全知識文章與測驗題庫編撰':
      'Curating 46-country socket specs, electrical safety articles, and quiz questions.',
    '編輯企劃與刊物精神': 'Editorial Concept & Spirit',
    '點擊展開編輯部簡介與刊物理念': 'Click to read editorial story & spirit',
    '點擊空白處返回首頁': 'Click anywhere blank to return home',
    '視覺識別、互動開發與音效製作': 'Visual, Interactive Dev & Sound',
    '黑橘點陣世界地圖、3D 插頭檢視、雙語系統與電流音效設計':
      'Black-and-orange dot-matrix world map, 3D plug viewer, bilingual system, and electric sound design.',
    '點擊展開專題製作模組明細': 'Click to explore project build modules',
    '點擊展開作品模組與互動體驗連結': 'Click to explore project modules & interactive links',
    '點陣世界地圖': 'Dot-Matrix World Map',
    '涵蓋 46 國插座規格與縮放特寫': 'Includes 46-country plug vectors & close-ups',
    '探索 46 國插座規格與縮放特寫': 'Explore 46-country plug vectors & close-ups',
    '3D 模型': '3D Models',
    '3D 插頭檢視': '3D Plug Viewer',
    '支援 Type-A 至 O 十五種立體構造': 'Supports Type-A to O 3D plug geometry',
    '檢視 Type-A 至 O 十五種立體構造': 'Inspect Type-A to O 3D plug geometry',
    '語系支援': 'Languages',
    '語系切換': 'Language',
    '雙語系統': 'Bilingual System',
    '提供繁體中文與英文介面切換': 'Supports Traditional Chinese & English switching',
    '即時切換繁體中文與英文介面': 'Switch between Chinese & English live',
    '音效設計': 'Sound Design',
    '音效試聽': 'Audio Demo',
    '電流音效設計': 'Electric Sound Design',
    '結合插頭接電與電流互動聲響': 'Built with plug connection & electric SFX',
    '點擊試聽插頭接電與電流互動聲響': 'Preview plug connection & electric SFX',
    '介面設計': 'UI Design',
    'UIUX 介面設計': 'UI/UX Design',
    '整合視覺識別與多裝置互動體驗': 'Unifies visual identity & multi-device UX',
    '系統架構': 'Architecture',
    '查詢器架構搭建': 'Checker Architecture',
    '建置各國規格篩選與旅途檢索邏輯': 'Powers country filter & travel lookup logic',
    '返回首頁': 'Back to Home',
    '關於我們': 'About Us',
    '音效開關': 'Sound Toggle',
    '中英文切換': 'Language Switch',
    '臺藝無理': 'NTUA Wuli',
    '網站核心設計原則': 'Core Design Principles',
    '編輯人員名單': 'Editorial Staff',
    '編輯人員': 'STAFF',
    '成員': 'Member',
    '再接一次電源': 'Reconnect Power',
    '回到首頁探索': 'Back to Explore',

    // === 404 Sleep Page (404.html) ===
    '欸！是不是忘記插電了？': 'Hey! Did you forget to plug in?',
    '偵測到長時間沒有互動，頁面已進入休眠模式，重新啟動一下，繼續探索用電安全吧！':
      'No activity detected for a while—this page has entered sleep mode. Click anywhere to wake it up and keep exploring electrical safety!',

    // === Info Hub (info.html) ===
    '你所不知道關於插頭的...': "What You Didn't Know About Plugs...",
    '小知識': 'Trivia',
    '資訊': 'Info',
    '更多': 'More',
    '插頭每天都圍繞在我們的': 'Power plugs surround us every day,',
    '生活當中，但我們除了': 'yet beyond simply plugging them',
    '日常的插拔之外對其': 'in and pulling them out,',
    '並沒有更深入了解': 'we rarely stop to understand them.',
    '章節 01': 'Chapter 01',
    '關於插頭的為什麼': 'Why About Plugs',
    '住宅火災數據與用電疑問': 'Home fire data & electrical safety FAQs',
    '章節 02': 'Chapter 02',
    '插頭的基本知識': 'Plug Fundamentals',
    '電壓、頻率與二三腳結構解析': 'Voltage, frequency & 2-pin vs. 3-pin anatomy',
    '章節 03': 'Chapter 03',
    '15種插頭你認識幾種？': '15 Global Plug Types',
    '全球 Type-A 至 O 規格帶你認識': 'Explore worldwide Type-A to O standards',
    '章節 04': 'Chapter 04',
    '拆解萬用插頭': 'Universal Adapter',
    '立體構造解析、規格與使用限制': '3D breakdown, specs & real-world limits',

    // === Guide & World Map (guide.html / guide.js) ===
    '插座': 'Socket',
    '世界地圖': 'World Map',
    '美式': 'US',
    '規格': 'Standard',
    '大陸': 'Mainland',
    '英式': 'UK',
    '舊英': 'Old UK',
    '美式規格': 'US Standard',
    '大陸規格': 'Mainland Standard',
    '英式規格': 'UK Standard',
    '舊英規格': 'Old UK Standard',
    '雙平行扁腳（含美加臺日與部分亞太複合孔）': 'Flat 2-pin blades (US, Canada, Taiwan, Japan & hybrid outlets)',
    '歐規圓腳與八字斜角扁腳（歐陸、中韓、非洲與南美）': 'Euro round pins & angled blades (Europe, CN/KR, Africa, LatAm)',
    '英式三方腳附獨立防護門與保險絲': 'British 3-pin with safety shutters & built-in fuse',
    '早期英式三粗圓腳系統（D／M 型）': 'Legacy British thick round 3-pin (Type-D / M)',
    '當地主要規格': 'Primary Plug',
    '三孔規格': '3-Pin Plug',
    '二孔規格': '2-Pin Plug',
    '查看插頭詳情': 'Plug Details',
    '前往旅行查詢': 'Travel Checker',
    '返回圖鑑': 'Back to Guide',
    '技術規格': 'Technical Specs',
    '適用國家': 'Regions',
    '額定電壓': 'Rated Voltage',
    '額定電流': 'Rated Current',
    '腳位資訊': 'Pin Specs',
    '安全指引與補充': 'Safety & Notes',
    '適用插座': 'Compatible Sockets',
    '外觀特徵': 'Appearance',
    '安全提示': 'Safety Note',
    '無': 'None',
    '約 5–6 A': '~5–6 A',
    '127 V 或 220 V；230 V': '127 V or 220 V; 230 V',
    '10 A／16 A': '10 A / 16 A',
    '10 A／20 A': '10 A / 20 A',
    'Type-C、E、F': 'Type-C, E, F',
    'TYPE-A、B': 'TYPE-A, B',
    'TYPE-A、C': 'TYPE-A, C',
    'TYPE-B、F': 'TYPE-B, F',
    '3D 檢視': '3D View',
    '正面插腳': 'Front Pins',
    '按住拖曳 360° 旋轉 · 滾輪縮放 · 點擊任一處返回': 'Drag to rotate 360° · Scroll to zoom · Click anywhere to return',
    '向左旋轉 3D 插頭': 'Rotate 3D plug left',
    '向右旋轉 3D 插頭': 'Rotate 3D plug right',
    '縮放比例尺': 'Zoom scale',
    '縮小': 'Zoom out',
    '放大': 'Zoom in',
    '重設為 1.0 倍預設縮放': 'Reset to 1.0× default zoom',
    '往下滑動探索小知識與資訊文章': 'Scroll down to explore facts & articles',
    '上一頁': 'Previous Page',
    '返回插座世界地圖': 'Back to Socket World Map',
    '引腳數-2': 'Pins: 2',
    '引腳中心距- 12.7毫米': 'Pin spacing: 12.7 mm',
    '引腳寬度- 1.5毫米': 'Pin thickness: 1.5 mm',
    '引腳高度- 6.3-7.9 毫米': 'Pin width: 6.3–7.9 mm',
    '引腳長度- 15.875-18.23毫米': 'Pin length: 15.875–18.23 mm',
    '引腳數-3／兩片扁腳尺寸同 A 型': 'Pins: 3 / Flat blades identical to Type-A',
    '臺灣主要插頭，適配美墨及臺日等多國': 'Main plug in Taiwan, US, Mexico & Japan',
    '美國、墨西哥、加拿大、臺灣、日本等': 'USA, Mexico, Canada, Taiwan, Japan, etc.',
    '兩根平行的扁平金屬腳': 'Two parallel flat metal blades',
    '無接地設計。美規插頭通常有「極性」之分（一寬一窄，寬為零線）。使用時需注意電壓（110-120V），避免將電器誤插。':
      'Ungrounded. US plugs are often polarized (wider neutral blade). Check voltage (110–120V) before plugging in appliances.',
    '兩根平行扁腳，加上柱狀的接地腳': 'Two parallel flat blades plus a cylindrical ground pin',
    '具備標準接地保護。其插頭可以插入 Type-B 的插座中。若電器本身帶有 Type-B 插頭，請勿硬塞進 Type A 插座，需使用轉接頭。':
      'Provides standard grounding. Never force a Type-B plug into a 2-slot Type-A socket; use a proper adapter.',
    '最通用插頭，適用全歐洲（除英倫三島）多國': 'Most universal plug across Europe (excl. UK/Ireland)',
    '歐洲、韓國、中國、印度、巴西、泰國': 'Europe, South Korea, China, India, Brazil, Thailand',
    '兩根圓柱腳，本體多為扁平菱形': 'Two round pins on a flat diamond-shaped body',
    '全球最通用的規格。最大安全電流僅 2.5A，僅限手機充電器、雙層絕緣小家電使用，絕對不可用於吹風機或微波爐等高功率設備。':
      'Globally widespread, but rated only up to 2.5A. Suitable for phone chargers and double-insulated small electronics—never use with hair dryers or microwaves.',
    '印度次大陸等多國通用插頭': 'Common across the Indian subcontinent',
    '印度': 'India',
    '三根圓柱腳呈三角形排列，上方接地腳較粗': 'Three round pins in a triangle with a thicker top ground pin',
    '屬於舊英式標準，與 Type-M 外觀雷同但互不相容，購買轉接頭時極易混淆，需特別核對實體大小。':
      'Legacy British standard; resembles Type-M closely but is NOT interchangeable—verify physical size carefully.',
    '法國標準插頭，適用許多前法屬殖民地': 'French standard used in France and former colonies',
    '法國、波蘭、捷克等前法國殖民地': 'France, Poland, Czechia & former French territories',
    'Type-E（E/F 混合插頭可兩用）': 'Type-E (hybrid E/F plugs fit both)',
    '兩圓柱腳，上有一孔，用來接凸出的接地柱': 'Two round pins with a top hole for the socket grounding pin',
    '需依賴插座上的接地柱才能完成接地。現代電器多配備「CEE 7/7」混合插頭，可同時相容 Type E 與 Type F。':
      'Relies on the socket grounding pin. Modern devices typically use hybrid CEE 7/7 plugs compatible with both Type-E and Type-F.',
    '北歐主要插頭規格，無極性設計': 'Major European Schuko standard, unpolarized',
    '德國、西班牙、瑞典、韓國': 'Germany, Spain, Sweden, South Korea',
    'Type-F（E/F 混合插頭可兩用）': 'Type-F (hybrid E/F plugs fit both)',
    '兩圓柱腳，上下兩側帶有金屬接地片': 'Two round pins with top and bottom side grounding clips',
    '依靠側邊彈片接地。若將 Type E/F 插頭硬插進無對應接地設計的相容插座（如丹麥 Type K），電器雖能運作但將失去接地保護。':
      'Grounds via side clips. Plugging Type-E/F into incompatible sockets like Danish Type-K powers the device but loses ground protection.',
    '世界上最安全的插頭，英國國協區域部分使用': 'Widely regarded as the safest plug, used across UK/Commonwealth',
    '英國、新加坡、馬來西亞等多國': 'UK, Singapore, Malaysia, Hong Kong, etc.',
    '三根粗的矩形扁腳呈「品」字排列': 'Three thick rectangular blades in a triangular layout',
    '全球安全標準最高的設計。插頭內部強制內建保險絲（通常為 3A 或 13A），且插座配有安全防護門，需由較長的接地腳推開機關，火/零線孔才會開啟。':
      'One of the safest global standards: mandatory built-in fuse (3A or 13A) and shuttered sockets opened only by the longer earth pin.',
    '單一國家插頭規格，極具地域性': 'Region-specific single-country standard',
    '以色列、巴勒斯坦地區': 'Israel, Palestine',
    '三根腳呈倒三角排列': 'Three pins arranged in an inverted triangle',
    '特有規格。但其現代插座孔洞經過特殊設計（呈中心圓外擴扁槽狀），可直接完美相容無接地的 Type C 插頭。':
      'Unique standard, though modern outlets are shaped to accept ungrounded Type-C plugs safely.',
    '被美國放棄的選項': 'Angled-blade standard used in Australia, NZ & China',
    '澳洲、紐西蘭、中國': 'Australia, New Zealand, China',
    '兩八字型扁腳，多數有一垂直接地腳': 'Two angled V-shaped flat blades, usually with a vertical ground pin',
    '中澳插座安裝方向相反（中國接地朝上，紐澳朝下）。在阿根廷使用時需注意，其火線與零線的接線極性與中澳完全相反，舊式精密設備需謹慎。':
      'China mounts ground up while AU/NZ mount ground down. In Argentina, live/neutral polarity is reversed—take care with sensitive gear.',
    '瑞士限定：緊湊的六角形三圓腳': 'Swiss standard: compact hexagonal 3-round-pin design',
    '瑞士': 'Switzerland',
    '三根圓腳，中間的接地腳稍微偏移': 'Three round pins with a slightly offset center ground pin',
    '外觀與 Type-N 極度相似，但接地腳的偏移距離不同，互不相容。Type-C 插頭可安全插入 Type J 插座，但粗圓腳的歐規 Type-E/F 無法插入。':
      'Looks like Type-N but has a different ground offset and is incompatible. Type-C fits Type-J sockets, whereas thicker Type-E/F does not.',
    '丹麥、格陵蘭、法羅群島': 'Denmark, Greenland, Faroe Islands',
    '兩根圓腳，加上一半圓形接地腳': 'Two round pins plus a half-round ground pin',
    '若將帶有接地的歐規 Type E/F 插頭插入這個笑臉插座，可以通電，但半圓形接地孔會空接，導致高功率電器失去接地保護。':
      'Type-E/F plugs fit this "happy face" outlet and power up, but lose earth grounding—avoid with high-power metal appliances.',
    '義大利主要插頭規格，一字型無極性設計': 'Italian inline 3-pin standard, unpolarized',
    '義大利': 'Italy',
    '三根圓腳呈「一」字型直線排列': 'Three round pins aligned in a straight horizontal row',
    '分為 10A 與 16A 兩種版本，兩者的腳互不相容。Type-C 可插入 10A 版本的插座。現代義大利已大量普及能同時相容 Type-L 與 Type-F 的「Bipasso」萬用插座。':
      'Comes in incompatible 10A and 16A versions (Type-C fits 10A). Modern Italy widely uses dual "Bipasso" sockets accepting both Type-L and Type-F.',
    '南非主要插頭規格': 'Heavy-duty South African standard',
    '印度、南非': 'India, South Africa',
    '與 D 型一樣的佈局，但更粗大也更寬': 'Same triangular layout as Type-D, but significantly thicker and wider',
    '專為大功率設計（最高 15A）。絕對無法與看起來相似的 Type-D 混用，強行硬塞會損壞牆面插座。':
      'Designed for high-power loads up to 15A. Never interchangeable with Type-D—forcing it will damage the outlet.',
    '巴西南非的新規格': 'Modern standard adopted by Brazil & South Africa',
    '巴西、南非': 'Brazil, South Africa',
    '三圓腳呈扁平三角形，接地腳近中心': 'Three round pins in a shallow triangle with a near-center ground pin',
    '分為 10A 與 20A 兩版（20A 腳位較粗）。Type-C 可相容 10A 插座。巴西是少數全國同時存在 127V 與 220V 電網的國家，插入 Type-N 插座前必須先確認當地牆壁電壓。':
      'Available in 10A and thicker 20A versions (Type-C fits 10A). Brazil runs both 127V and 220V grids—always check local wall voltage first.',
    '泰國專屬三圓腳': 'Thailand-exclusive 3-round-pin standard',
    '泰國': 'Thailand',
    '三根同等圓腳，下半部帶有絕緣套': 'Three equal round pins with insulated lower sleeves',
    '泰國特有規格。其插座設計可以完美且安全地插入 Type-C 插頭。泰國牆面多為能同時插入 Type A、B、C、O 的多孔複合插座。':
      'Unique to Thailand. Its outlets safely accept Type-C plugs, and most Thai wall sockets are hybrid outlets accepting Types A, B, C, and O.',

    // === Travel & Search (travel.html / search.html / script.js / search.js) ===
    '出發地': 'Origin',
    '目的地': 'Destination',
    '你想從哪裡出發': 'Where are you departing from?',
    '你想從哪裡出發？': 'Where are you departing from?',
    '你想去哪裡': 'Where are you traveling to?',
    '你想去哪裡？': 'Where are you traveling to?',
    '臺灣 (TW)': 'Taiwan (TW)',
    '台灣 (TW)': 'Taiwan (TW)',
    '日本 (JP)': 'Japan (JP)',
    '美國 (US)': 'United States (US)',
    '中國 (CN)': 'China (CN)',
    '英國 (UK)': 'United Kingdom (UK)',
    '臺灣': 'Taiwan',
    '日本': 'Japan',
    '美國': 'United States',
    '中國': 'China',
    '英國': 'United Kingdom',
    '熱門國家': 'Popular',
    '歐洲': 'Europe',
    '亞洲': 'Asia',
    '非洲': 'Africa',
    '美洲': 'Americas',
    '法國': 'France',
    '德國': 'Germany',
    '義大利': 'Italy',
    '瑞士': 'Switzerland',
    '西班牙': 'Spain',
    '荷蘭': 'Netherlands',
    '奧地利': 'Austria',
    '丹麥': 'Denmark',
    '瑞典': 'Sweden',
    '韓國': 'South Korea',
    '香港': 'Hong Kong',
    '新加坡': 'Singapore',
    '泰國': 'Thailand',
    '越南': 'Vietnam',
    '馬來西亞': 'Malaysia',
    '印度': 'India',
    '埃及': 'Egypt',
    '南非': 'South Africa',
    '摩洛哥': 'Morocco',
    '加拿大': 'Canada',
    '墨西哥': 'Mexico',
    '巴西': 'Brazil',
    '阿根廷': 'Argentina',
    '智利': 'Chile',
    '秘魯': 'Peru',
    '愛爾蘭': 'Ireland',
    '葡萄牙': 'Portugal',
    '希臘': 'Greece',
    '捷克': 'Czechia',
    '菲律賓': 'Philippines',
    '印尼': 'Indonesia',
    '阿聯酋': 'UAE',
    '以色列': 'Israel',
    '肯亞': 'Kenya',
    '坦尚尼亞': 'Tanzania',
    '突尼西亞': 'Tunisia',
    '納米比亞': 'Namibia',
    '哥倫比亞': 'Colombia',
    '厄瓜多': 'Ecuador',
    '哥斯大黎加': 'Costa Rica',
    '烏拉圭': 'Uruguay',
    '查詢': 'Check',
    '使用說明': 'How to Use',
    '01 選擇出發與目的地': '01  Select origin & destination',
    '02 點擊查詢': '02  Click Check',
    '03 了解是否需要轉接頭': '03  Check adapter need',
    '04 檢視轉接器與用電指引': '04  View adapter & voltage guide',
    '還差一步': 'Almost There',
    '選好出發地和目的地，就能查到需要的轉接頭。': 'Select both origin and destination to check which adapter you need.',
    '需要轉接頭': 'Adapter Needed',
    '不需要轉接頭': 'No Adapter Needed',
    '可直接使用': 'Direct Fit',
    '需要': 'Needed',
    '不需要': 'Not Needed',
    '請自備或購買轉接頭': 'Bring or buy a travel adapter',
    '無需轉接頭，留意電器電壓': 'No adapter needed—check voltage',
    '插頭與電壓皆相容': 'Plug & voltage compatible',
    '高電壓注意': 'Higher Voltage',
    '低電壓注意': 'Lower Voltage',
    '電壓相近': 'Similar Voltage',
    '較高': 'Higher',
    '較低': 'Lower',
    '相近': 'Similar',
    '三孔': '3-Pin',
    '二孔': '2-Pin',
    '用電指引': 'Power Guide',
    '了解更多': 'Details',
    '插頭': 'Plug',
    '電壓': 'Voltage',
    '頻率': 'Frequency',
    '檢視模式切換': 'Toggle view mode',
    '動態': 'Auto',
    '分解': 'Explode',
    '組合': 'Lock',
    '點選切換分解／組合': 'Click to toggle Explode / Fit',
    '直接插入當地插座': 'Direct fit into local socket',
    '輸入插頭': 'Input Plug',
    '轉接模組': 'Adapter Core',
    '免轉接頭': 'Direct Fit',
    '當地插座': 'Wall Socket',
    '轉接頭動態分解圖': 'Interactive exploded adapter blueprint',
    '構造動畫': 'Structure Animation',
    '點擊切換分解／組合視角': 'Click to switch between exploded and assembled views',
    '分解／組合控制桿': 'Explode / lock control slider',
    '分解／聚攏控制桿': 'Explode / converge slider',
    '切換分解與聚攏': 'Switch explode and converge',
    '點擊切換分解／聚攏': 'Click to toggle Explode / Converge',
    '拖曳控制分解／組合': 'Drag to scrub explode / lock',
    '拖曳控制分解／聚攏': 'Drag to scrub explode / converge',
    '聚攏': 'Converge',
    '轉接頭': 'ADAPTER',
    '直接對插': 'DIRECT',
    '萬用／專用轉接頭': 'Universal / Travel Adapter',
    '直接對插導通': 'Direct Fit Connection',
    '無變壓功能': 'No Voltage Conversion',
    '插腳幾何相容': 'Pin Geometry Compatible',
    '留意電器電壓': 'Check Device Voltage',
    '電力直接導通': 'Direct Current Pass-Through',
    '關閉構造介紹': 'Close part description',
    '點擊卡片或空白處關閉': 'Click card or empty space to close',
    '拖曳旋轉視角 · 點擊圓點查看構造介紹': 'Drag to orbit 3D · Click pin to inspect part',
    '點擊部位圓點查看構造介紹，點擊空白處切換分解／聚攏': 'Click pin markers to inspect parts, or click empty space to toggle explode/converge',
    '平行雙扁腳': '2 Flat Parallel Blades',
    '雙扁腳＋圓柱接地腳': '2 Flat Blades + Ground Pin',
    '平行雙細圓腳': '2 Slim Round Pins',
    '品字形三粗圓腳': '3 Thick Round Triangle Pins',
    '雙圓腳＋圓柱接地孔': '2 Round Pins + Earth Hole',
    '雙圓腳＋上下接地彈片': '2 Round Pins + Side Earth Clips',
    '品字三矩形方腳': '3 Rectangular Tri-Angle Pins',
    '倒三角三扁／圓腳': '3 Inverted-Triangle Pins',
    '八字斜扁腳＋接地腳': '2 Angled Blades + Ground',
    '緊湊六角偏移三圓腳': 'Hex 3 Offset Round Pins',
    '雙圓腳＋半圓接地腳': '2 Round + Half-Round Earth Pin',
    '一字直線三圓腳': '3 Inline Round Pins',
    '大型三粗圓腳（15A）': '3 Large Round Pins (15A)',
    '扁三角形三圓腳': '3 Flat-Triangle Round Pins',
    '均勻三圓腳附絕緣套': '3 Insulated-Sleeve Round Pins',
    '具接地保護': 'Grounded',
    '具接地＋內建保險絲': 'Grounded + Built-in Fuse',
    '臺灣、日本與北美常見雙扁腳規格，部分美規採一寬一窄極性防呆設計。': 'Common flat 2-pin plug across Taiwan, Japan, and North America; US plugs often use one wider neutral blade for polarity.',
    '在雙扁腳上方增設獨立圓柱接地導腳，可於漏電時先行導通地線。': 'Adds a dedicated cylindrical ground pin above the two flat blades for safer earthing.',
    '歐陸多國通用的扁菱雙圓腳（以 2.5A 雙層絕緣小家電為主）。': 'Slim 2.5A Europlug with two parallel round pins for double-insulated small appliances across Europe.',
    '舊英式標準（BS 546 小安培），上方接地圓腳較粗，常見於印度等地。': 'Legacy British BS 546 style with three round pins (thicker top ground pin), common in India.',
    '法規設計將圓柱接地銷設於牆面插座，插入時與插頭接地孔穩固咬合。': 'French design where the socket wall pin mates cleanly with the plug top earthing hole.',
    '德規深凹槽（Schuko）無極性設計，由上下金屬彈片完成安全接地。': 'Deeply recessed unpolarized Schuko design grounded via top and bottom spring contacts.',
    '英規高安全規格，較長接地腳負責頂開插座保護門，並內建保險絲。': 'UK safety-shutter plug whose longer top earth pin opens outlet shutters, with an internal fuse.',
    '以色列專用倒三角三腳結構，現代插座多同步兼容雙細圓腳 Type-C。': 'Israel-specific inverted-triangle pins; modern sockets also accommodate slim 2-pin Type-C.',
    '中國大陸與紐澳常見斜角八字扁腳，中澳牆面插座安裝方向互為倒置。': 'Angled V-shaped flat blades used in China and Australia/NZ (installed inverted between CN and AU).',
    '瑞士專用緊湊六角外框，中間接地腳微幅偏移以防誤插其他歐規插頭。': 'Compact hexagonal Swiss plug with a slightly offset middle ground pin preventing non-Swiss plug insertion.',
    '丹麥特有的笑臉造型三孔設計，下方半圓腳位專司設備接地保護。': 'Denmark’s signature 3-pin layout featuring a half-round bottom earthing contact.',
    '義大利直線排列三圓腳，依額定電流分為 10A 與較粗 16A 兩版。': 'Inline 3-pin Italian plug available in 10A and thicker-pin 16A variants.',
    '南非大功率規格，腳徑與腳距皆顯著大於外觀相似的舊英式 Type-D。': 'Heavy-duty 15A South African plug with thicker, wider-spaced pins than Type-D.',
    '巴西與南非採用的國際標準，三圓腳呈扁平三角形且接地腳略近中心。': 'Compact IEC standard used in Brazil and South Africa with three round pins in a shallow triangle.',
    '泰國專屬三圓腳結構，下半段包覆黑色絕緣護套降低插拔誤觸風險。': 'Thailand-specific 3-pin plug with insulated black pin sleeves reducing accidental shock.',
    '拖曳自由轉動視角 · 點擊切換': 'Drag to orbit 3D · Click to toggle',
    '3D 視角控制列': '3D view controls',
    '旋轉': 'Orbit',
    '平移': 'Pan',
    '重設': 'Reset',
    '切換旋轉視角模式': 'Switch to orbit mode',
    '切換平移位置模式': 'Switch to pan mode',
    '重設預設視角': 'Reset default view',
    '出發地與目的地不能相同！': 'Origin and destination cannot be the same!',
    '臺灣主要使用 110V / 60Hz，常見雙扁腳 Type-A 與三孔接地 Type-B 插座。':
      'Taiwan uses 110V / 60Hz with flat 2-pin Type-A and grounded 3-pin Type-B sockets.',
    '臺灣常見雙扁腳 Type-A 與三孔接地 Type-B 插座。':
      'Taiwan commonly uses 2-pin Type-A and grounded 3-pin Type-B sockets.',
    '日本電壓為 100V（東日本 50Hz、西日本 60Hz），牆面插座多為無接地的兩孔 Type-A，三孔插頭通常需 3 轉 2 轉接頭。':
      'Japan uses 100V (East 50Hz, West 60Hz). Most wall outlets are ungrounded 2-pin Type-A—3-pin plugs usually need a 3-to-2 adapter.',
    '日本東部 50Hz、西部 60Hz；牆面多為兩孔插座，三孔插頭要準備 3 轉 2 轉接頭。':
      'Japan uses 50Hz in the East and 60Hz in the West; most outlets are 2-pin, so bring a 3-to-2 adapter for 3-pin plugs.',
    '美國電壓為 120V / 60Hz，與臺灣同為美規 Type-A / Type-B 插座，一般電器皆可直接插入使用。':
      'The US uses 120V / 60Hz with the same Type-A/B sockets as Taiwan—most devices plug in directly.',
    '美國與臺灣同為 Type-A／B 插座，一般電器可以直接插。':
      'The US shares Type-A/B sockets with Taiwan—most devices fit directly.',
    '中國為 220V / 50Hz，牆面常見「兩孔扁腳 Type-A」與「八字三孔 Type-I」複合插座；美規三孔 Type-B 無法插入 Type-I 插座。':
      'China uses 220V / 50Hz with hybrid Type-A (2-pin) and Type-I (3-pin angled) outlets; US 3-pin Type-B plugs do not fit Type-I.',
    '中國常見兩孔 Type-A 與八字三孔 Type-I 複合插座，美規三孔插頭插不進去。':
      'China commonly uses hybrid Type-A and angled Type-I sockets; US 3-pin Type-B plugs will not fit.',
    '英國全面使用品字形三方腳 Type-G（230V / 50Hz），且插座通常附有獨立實體開關；所有其他規格插頭皆須轉接頭。':
      'The UK uses rectangular 3-pin Type-G (230V / 50Hz) with individual wall switches; all other plugs require an adapter.',
    '英國插座多附獨立開關，插上後要打開才會通電。':
      'Most UK outlets have individual switches—flip the switch on after plugging in.',
    '法國插座為附突出接地柱的 Type-E，也相容雙圓腳 Type-C 插頭。':
      'France uses grounded Type-E outlets with a protruding earth pin and also accepts 2-pin Type-C plugs.',
    '德國為深凹型德規 Type-F（Schuko）插座，須選腳位較長的歐規轉接頭。':
      'Germany uses deep recessed Type-F (Schuko) outlets—choose an EU adapter with long enough pins.',
    '義大利常見一字三圓孔 Type-L 與複合插座，雙圓腳 Type-C 多數可直接插入。':
      'Italy uses inline 3-pin Type-L and hybrid outlets; most 2-pin Type-C plugs fit directly.',
    '瑞士採用六角凹槽 Type-J 插座，粗腳德規 Type-F 插不進去，建議準備細腳 Type-C 或瑞士專用轉接頭。':
      'Switzerland uses recessed hexagonal Type-J sockets—thick Type-F plugs will not fit, so bring a slim Type-C or Swiss adapter.',
    '西班牙通行歐規 Type-C／F 插座，電壓為 230V，高功率電器須確認是否支援寬電壓。':
      'Spain uses European Type-C/F outlets at 230V—verify dual-voltage support on high-wattage appliances.',
    '荷蘭全境使用歐規 Type-C／F 圓腳插座，帶德規或歐規雙圓腳轉接頭即可通用。':
      'The Netherlands uses European Type-C/F outlets nationwide—a standard EU round-pin adapter works everywhere.',
    '奧地利採用與德國相同的 Type-F 深凹插座，兩腳歐規 Type-C 亦可相容。':
      'Austria uses the same deep recessed Type-F outlets as Germany and is also compatible with 2-pin Type-C.',
    '丹麥特有的笑臉造型 Type-K 插座相容歐規 Type-C／F，多數飯店亦有獨立開關。':
      'Denmark’s smiley-shaped Type-K outlets accept European Type-C/F plugs, and many hotel outlets have switches.',
    '瑞典標準為歐規 Type-C／F 圓腳插座（230V / 50Hz），出發前備妥歐規轉接頭即可。':
      'Sweden uses standard European Type-C/F outlets (230V / 50Hz)—pack a standard EU adapter.',
    '韓國使用深凹雙圓孔 Type-C／F（俗稱豬鼻子），建議選用 4.8mm 粗圓腳轉接頭較不易鬆脫。':
      'South Korea uses deep recessed Type-C/F outlets—a thicker 4.8mm round-pin adapter fits much more securely.',
    '香港全面採用英規三方腳 Type-G 插座，多附獨立開關，須使用英規轉接頭。':
      'Hong Kong uses UK-style 3-pin Type-G outlets, usually with individual switches—a UK adapter is required.',
    '新加坡採用英規三方腳 Type-G（230V），飯店插座通常附開關，插上後記得開啟。':
      'Singapore uses UK-style Type-G outlets (230V); remember to switch the outlet on after plugging in.',
    '泰國多為扁圓共用複合插座，支援 Type-A／B／C／O，但電壓高達 230V，須留意非寬電壓電器。':
      'Thailand uses hybrid flat/round outlets supporting Type-A/B/C/O, but voltage is 230V—watch out for single-voltage devices.',
    '越南常見可同時插入扁腳 Type-A 與圓腳 Type-C 的萬用牆壁插座，但三孔插頭通常需轉接頭。':
      'Vietnam commonly features combo outlets accepting both flat Type-A and round Type-C plugs, though 3-pin plugs usually need an adapter.',
    '馬來西亞使用英規三方腳 Type-G 且電壓達 240V，需準備英規轉接頭並確認電器電壓。':
      'Malaysia uses UK-style Type-G outlets at 240V—bring a UK adapter and verify device voltage ratings.',
    '印度以品字形三圓腳 Type-D（及大電流 Type-M）為主，一般歐規轉接頭未必穩固，建議備妥 Type-D 轉接頭。':
      'India primarily uses 3-round-pin Type-D (and heavy-duty Type-M) outlets—bring a dedicated Type-D adapter for a secure fit.',
    '埃及通行歐規雙圓孔 Type-C／F 插座（220V / 50Hz），帶歐規轉接頭即可。':
      'Egypt uses European Type-C/F round-pin outlets (220V / 50Hz)—a standard EU adapter works fine.',
    '南非特規大型三圓腳 Type-M 與一般萬用轉接頭多不相容，建議出發前專程備妥南非專用轉接頭。':
      'South Africa’s oversized 3-pin Type-M outlet rarely fits universal adapters—pack a dedicated South Africa Type-M adapter.',
    '摩洛哥沿用法規 Type-C／E 圓腳插座（220V / 50Hz），使用歐規轉接頭即可。':
      'Morocco uses French-style Type-C/E outlets (220V / 50Hz)—a standard European adapter works.',
    '加拿大與美國、臺灣規格相同（Type-A／B、120V / 60Hz），大多數電器免轉接頭可直插。':
      'Canada uses the same Type-A/B sockets and 120V/60Hz standard as the US and Taiwan—most devices plug straight in.',
    '墨西哥使用美規 Type-A／B 插座，但部分舊建築僅有兩孔 Type-A，三孔插頭可備 3 轉 2 轉接頭。':
      'Mexico uses US-style Type-A/B outlets; some older buildings only have 2-pin Type-A, so a 3-to-2 adapter is handy.',
    '巴西各地電壓不統一（聖保羅、里約多為 127V，巴西利亞等地為 220V），插座為 Type-N／C，插電前務必確認當地電壓。':
      'Voltage in Brazil varies by region (127V in São Paulo/Rio, 220V in Brasília) with Type-N/C outlets—always verify local voltage first.',
    '阿根廷採用八字三孔 Type-I（與澳規同型）及舊式雙圓孔 Type-C，電壓為 220V。':
      'Argentina uses angled 3-pin Type-I (Australian style) and older 2-pin Type-C outlets at 220V.',
    '智利使用與義大利相同的一字三圓孔 Type-L 及雙圓孔 Type-C，攜帶歐規細圓腳轉接頭最方便。':
      'Chile uses inline 3-pin Type-L and 2-pin Type-C outlets—a slim European round-pin adapter is the easiest choice.',
    '秘魯常見美規扁腳與歐規圓腳共用插座，但電壓為 220V，插孔相容仍須注意電器電壓！':
      'Peru often uses combo US/EU outlets, but supply voltage is 220V—even if your plug fits, check device voltage!',
    '愛爾蘭與英國同樣採用三方腳 Type-G 插座（230V / 50Hz），出發前須準備英規轉接頭。':
      'Ireland uses UK-style 3-pin Type-G outlets (230V / 50Hz)—pack a UK adapter before traveling.',
    '葡萄牙通行歐規雙圓孔 Type-C／F（230V / 50Hz），一般歐規轉接頭即可適用。':
      'Portugal uses European Type-C/F round-pin outlets (230V / 50Hz)—a standard EU adapter works.',
    '希臘使用歐規 Type-C／F 雙圓腳插座（230V / 50Hz），海島民宿與飯店多可直接用歐規轉接頭。':
      'Greece uses European Type-C/F outlets (230V / 50Hz)—a standard EU adapter fits most hotels and islands.',
    '捷克採用附接地柱的法規 Type-E 及細圓腳 Type-C（230V / 50Hz），使用歐規轉接頭即可。':
      'Czechia uses French-style Type-E and slim Type-C outlets (230V / 50Hz)—a standard European adapter fits.',
    '菲律賓插座形狀與美臺同為 Type-A／B（部分相容 C），但電壓高達 220V，務必確認電器是否支援寬電壓。':
      'The Philippines shares flat Type-A/B sockets with Taiwan/US (plus some Type-C), but runs at 220V—check device voltage support first.',
    '印尼（含峇里島）主要採用歐規雙圓腳 Type-C／F（230V / 50Hz），需準備歐規圓腳轉接頭。':
      'Indonesia (including Bali) primarily uses European Type-C/F outlets (230V / 50Hz)—bring a European round-pin adapter.',
    '阿聯酋（含杜拜、阿布達比）全面採用英規三方腳 Type-G（230V），出發前須備妥英規轉接頭。':
      'The UAE (including Dubai and Abu Dhabi) uses UK-style 3-pin Type-G outlets (230V)—bring a UK adapter.',
    '以色列使用倒三角三孔 Type-H 插座（230V / 50Hz），現代插座亦可直接插入細雙圓腳 Type-C。':
      'Israel uses inverted-triangle Type-H sockets (230V / 50Hz); modern outlets also accept slim 2-pin Type-C.',
    '肯亞採用英規三方腳 Type-G 插座且電壓達 240V，需準備英規轉接頭並確認電器電壓。':
      'Kenya uses UK-style Type-G outlets at 240V—bring a UK adapter and confirm voltage compatibility.',
    '坦尚尼亞主要使用英規 Type-G（230V），部分舊型建築仍保留舊英式 Type-D 三圓孔插座。':
      'Tanzania primarily uses Type-G outlets (230V), while some older buildings still use legacy 3-round-pin Type-D.',
    '突尼西亞通行法規 Type-C／E 圓腳插座（230V / 50Hz），帶歐規圓腳轉接頭即可。':
      'Tunisia uses European Type-C/E outlets (230V / 50Hz)—a standard European round-pin adapter works.',
    '納米比亞使用舊英式大型三圓腳 Type-M／D（220V / 50Hz），一般萬用轉接頭多不相容，須自備專用轉接頭。':
      'Namibia uses heavy legacy 3-round-pin Type-M/D outlets (220V / 50Hz) rarely accepted by universal adapters—pack a dedicated adapter.',
    '哥倫比亞與臺灣同為美規 Type-A／B（110V / 60Hz），多數臺灣電器可直接插入使用。':
      'Colombia shares US/Taiwan Type-A/B sockets and 110V / 60Hz power—most devices fit directly.',
    '厄瓜多全境採用美規 Type-A／B（120V / 60Hz），與臺灣插頭及電壓規格接近可直接通用。':
      'Ecuador uses Type-A/B outlets (120V / 60Hz) nationwide—plug shape and voltage match Taiwan and US devices.',
    '哥斯大黎加使用美規 Type-A／B（120V / 60Hz），但部分郊區民宿可能僅保留兩孔插座。':
      'Costa Rica uses Type-A/B outlets (120V / 60Hz); rural lodges may only have 2-pin sockets.',
    '烏拉圭主要採用三圓孔 Type-L 及歐規 Type-C／F（230V / 50Hz），部分建物亦相容澳規八字 Type-I。':
      'Uruguay primarily uses 3-pin Type-L and European Type-C/F (230V / 50Hz), with Type-I in some buildings.',
    '目的地電壓較低：標示 100–240V 的裝置可正常使用；只支援高電壓的電器可能無法啟動或功率變弱。':
      'Lower destination voltage: dual-voltage (100–240V) devices work normally; high-voltage-only appliances may not start or run weakly.',
    '兩地電壓接近，大多數電器可以直接使用。':
      'Voltages are close—most appliances can be used directly.',
    '頻率不同：充電器和多數家電不受影響，少數馬達或計時類電器可能轉速不同。':
      'Different frequency: chargers and most electronics are unaffected, though some motors or clocks may run at different speeds.',

    // === Quiz (quiz.html / quiz.js) ===
    '遊戲介紹': 'About the Quiz',
    '透過 7 道用電安全相關題目，測試玩家對日常用電知識的了解程度。':
      'Test your everyday electrical safety knowledge with 7 quick questions.',
    '題目涵蓋插座使用、延長線安全、電器使用及用電意外處理等，讓玩家在遊戲中學習正確的用電觀念。':
      'Covering socket types, power strips, voltage safety, and real travel scenarios—learn safe habits as you play.',
    '遊戲規則': 'Rules',
    '1. 遊戲總共 7 題，每題答對得 1 分': '1. 7 questions total, 1 point per correct answer',
    '2. 玩家依序回答所有題目': '2. Answer each question in sequence',
    '3. 完成 7 題後，系統依答對題數判定結果': '3. Your final rating is graded after all 7 questions',
    '6-7分': '6–7 pts',
    '3-5分': '3–5 pts',
    '3分以下': 'Under 3 pts',
    '第': 'Q',
    '題': '',
    '答對': 'Correct',
    '✕ 答錯': '✕ Incorrect',
    '答錯': 'Incorrect',
    '你選': 'Yours',
    '正確': 'Answer',
    '未作答': 'Skipped',
    '先選一個答案': 'Pick an answer first',
    '正在為你計算用電安全測驗結果…': 'Calculating your electrical safety quiz score…',
    '正在為你比對各國插座與電壓規格…': 'Matching plug & voltage specs for your trip…',
    '再玩一次': 'Play Again',
    '回到圖鑑': 'Back to Guide',
    '韓國': 'South Korea',
    '如果要去英國旅行，請問當地是哪一型轉接頭？':
      'Which plug type is used when traveling to the United Kingdom?',
    '英國標準為品字形三方腳 Type-G（BS 1363），內建保險絲且具高安全防護設計。':
      'The UK standard is the 3-rectangular-pin Type-G (BS 1363) with a built-in fuse and shuttered safety design.',
    '請問義大利的插座是哪一型的？': 'Which socket type is primarily used in Italy?',
    '義大利主要使用三根圓腳呈「一」字型直線排列的 Type-L（CEI 23-16/VII）。':
      'Italy primarily uses Type-L (CEI 23-16/VII) with three inline round pins.',
    '請問澳洲用的是哪一類型的插頭？': 'Which plug type is used in Australia?',
    '澳洲與紐西蘭使用八字型扁腳搭配垂直接地腳的 Type-I（NZS 3112）。':
      'Australia and New Zealand use Type-I (NZS 3112) with angled V-shaped blades and a vertical ground pin.',
    'Type-F 又稱 Schuko，下面哪個國家也使用這一類型的插座？':
      'Type-F (also known as Schuko) is also widely used in which of these countries?',
    'Type-F（Schuko / CEE 7/4）除德國、西班牙、瑞典等歐洲國家外，韓國亦廣泛使用。':
      'Beyond Germany, Spain, and Sweden, Type-F (Schuko / CEE 7/4) is also standard in South Korea.',
    '把插腳較細的 Type-C 插進長得很像的 Type-E/F 插座使用，最容易發生什麼危險？':
      'What is the biggest hazard of plugging thinner Type-C pins into a similar-looking Type-E/F socket under load?',
    '接觸不良、鬆動發熱甚至起火': 'Loose contact, overheating, or fire risk',
    '電壓自動升高兩倍': 'Voltage automatically doubles',
    '插座卡死完全無法拔出': 'The plug locks permanently inside',
    'Type-C 插腳直徑（4.0mm）較 Type-E/F（4.8mm）細，且僅限低電流（2.5A），高功率或鬆動使用極易過熱危險。':
      'Type-C pins (4.0mm) are thinner than Type-E/F (4.8mm) and rated only to 2.5A—loose fit or heavy loads can easily overheat.',
    '印度的插座有 Type-D 或 Type-M，兩者外觀相同但無法互相使用，請問差別在哪裡？':
      'India uses both Type-D and Type-M sockets, which look alike yet are incompatible. What is the difference?',
    '插腳粗細與尺寸大小不同': 'Different pin thickness and overall size',
    '分別為圓腳與扁平腳設計': 'One has round pins and the other has flat blades',
    '適用電壓不同（110V 與 220V）': 'Different rated voltages (110V vs. 220V)',
    'Type-D（5–6A）與 Type-M（15A）雖同為舊英式三角圓柱佈局，但 Type-M 明顯更粗大更寬，完全互不相容。':
      'Both share the legacy British 3-round-pin layout, but Type-M (15A) is much thicker and wider than Type-D (5–6A), making them incompatible.',
    '請問臺灣常見的插座是哪二型？': 'Which two socket types are standard in Taiwan?',
    '臺灣主要使用無接地雙扁腳 Type-A 與附圓形接地腳的三孔 Type-B 插座。':
      'Taiwan primarily uses ungrounded 2-blade Type-A and grounded 3-pin Type-B sockets.',
    '請問瑞士的插座是哪一型？': 'Which socket type is standard in Switzerland?',
    '瑞士使用三根圓腳的 Type-J，中間的接地腳稍微偏離中線；雙圓腳的 Type-C 插頭也能插進瑞士插座。':
      'Switzerland uses 3-round-pin Type-J with an offset center ground pin; 2-pin Type-C plugs also fit safely.',
    '吹風機上只標示「110V」，要帶去英國使用，只帶轉接頭可以嗎？':
      'A hair dryer is labeled "110V" only. Can you use it in the UK with just a travel plug adapter?',
    '可以，轉接頭會自動轉換電壓': 'Yes, the adapter converts voltage automatically',
    '可以，只要把吹風機開到最小檔': 'Yes, as long as you use the lowest heat setting',
    '不行，還需要搭配變壓器': 'No, a voltage converter/transformer is required',
    '轉接頭只改變插頭形狀，不會改變電壓。英國是 230V，只支援 110V 的電器直接插上可能燒壞，要搭配變壓器，或改帶標示 100–240V 的電器。':
      'Adapters only change pin shape, not voltage. Plugging a 110V-only device into a 230V UK outlet can burn it out—use a transformer or dual-voltage (100–240V) gear.',
    '手機充電器上標示「INPUT：100–240V ～ 50/60Hz」，代表什麼？':
      'What does "INPUT: 100–240V ~ 50/60Hz" on a phone charger mean?',
    '全世界大部分國家的電壓都能用，只要注意插頭形狀':
      'Works with most worldwide voltages—just match the plug shape',
    '只能在 100V 的日本使用': 'Can only be used on Japan’s 100V grid',
    '一定要搭配變壓器才能出國使用': 'Must always be used with a voltage transformer abroad',
    '這是國際通用電壓的標示，100V 到 240V 都能正常運作，出國只要準備對應的轉接頭，不需要變壓器。':
      'This marks universal dual-voltage support (100–240V). You only need a plug adapter abroad—no voltage transformer required.',
    '巴西的 Type-N 插座跟大多數國家不一樣，插上電器前要先確認什麼？':
      'Brazil uses Type-N sockets, but what must you verify before plugging in an appliance there?',
    '插座是不是附有獨立開關': 'Whether the socket has an individual switch',
    '當地牆壁是 127V 還是 220V': 'Whether the local wall outlet supplies 127V or 220V',
    '插座的接地腳是朝上還是朝下': 'Whether the ground pin faces up or down',
    '巴西是少數全國同時有 127V 和 220V 電網的國家，插進 Type-N 插座前，要先確認當地牆壁的電壓。':
      'Brazil is one of the few countries operating both 127V and 220V grids nationwide—always check the local wall voltage first.',
    '還差一點點！建議先逛逛插頭圖鑑熟悉各國規格，再回來挑戰一次。':
      'Almost there! Browse the Plug Guide to review global standards and try again.',
    '太厲害了！你對各國插座規格與用電安全瞭若指掌，放心展開國際旅程吧！':
      'Awesome job! You know global plug standards and electrical safety inside out—travel with confidence!',
    '表現不錯！你已掌握基本用電安全觀念，出國前再複習幾題易混淆規格會更萬無一失。':
      'Nice work! You have solid electrical safety basics—review a few tricky plug pairs before your next trip.',

    // === Article Chapter 1 (article.html / article.js) ===
    '章節 1': 'Chapter 1',
    '關於插頭的': 'The Whys,',
    '為什麼、為什麼': 'Whys, and More',
    '以及為什麼？': 'Whys of Plugs',
    '每天插拔的插頭背後，藏著許多習以為常卻少有人深究的小疑問——從插片上的圓孔、浴室裡的防潮設計，到出國帶了萬用轉接頭為何仍需要變壓器。往下滑動，一起揭開關於插頭的六個關鍵「為什麼」。':
      'Behind the plugs we use every day lie surprising details rarely questioned—from the holes in flat prongs and moisture-proof bathroom outlets to why a universal adapter still needs a voltage converter. Scroll down to uncover the essential "whys" of power plugs.',
    '住宅火災數據': 'Home Fire Data',
    '用電安全問答': 'Safety Q&A',
    '插頭資訊': 'Plug Facts',
    '你每天使用的插頭，真的安全嗎？': 'Are the plugs you use every day really safe?',
    '住宅起火因素統計': 'Residential Fire Causes',
    '一個平凡的插頭，都可能牽扯到家庭安全': 'Even an ordinary plug can decide your home’s safety',
    '累積案例（111–113）': 'Cumulative Cases (2022–2024)',
    '電氣佔比 40.1%': 'Electrical 40.1%',
    '111 年度住宅火災': '2022 Residential Fires',
    '111–113 年均住宅火災': '2022–2024 Annual Avg. Fires',
    '111–113 累積住宅火災': '2022–2024 Cumulative Fires',
    '111 年度': '2022',
    '112 年累計': '2023 Cumul.',
    '113 年累計': '2024 Cumul.',
    '電氣因素居首': 'Electrical #1 Cause',
    '資料來源：內政部消防署《111–113 年全國住宅及電氣火災統計分析》':
      'Source: National Fire Agency, MOI — 2022–2024 Taiwan Residential & Electrical Fire Statistics',
    '起火因素比例分析': 'Breakdown by Ignition Cause',
    '統計母數 11,014 件': 'Sample Size: 11,014 Cases',
    '電氣因素': 'Electrical',
    '爐火烹調': 'Cooking',
    '遺留火種': 'Unattended Flame',
    '施工及機械過熱': 'Construction & Machinery',
    '敬神祭祀與微火源': 'Incense & Minor Heat',
    '其他因素（含自燃等）': 'Other (incl. Spontaneous)',
    '+ 更多因素（其餘 11.6%）': '+ More Causes (Remaining 11.6%)',
    '− 收合更多因素': '− Hide Additional Causes',
    '每格圓點代表 1% 佔比': 'Each dot represents 1%',
    '每天平均電氣火災': 'Daily Electrical Fires',
    '111–113 年全國電氣火災 8,430 次，平均每日近 8 起發生在日常周遭。':
      '8,430 electrical fires occurred nationwide in 2022–2024—nearly 8 incidents every single day.',
    '平均每月起火次數': 'Avg. Monthly Home Fires',
    '三年全台累計 11,014 件住宅火災，平均每月發生約 306 起住宅火警。':
      '11,014 residential fires over three years—averaging roughly 306 home fires per month.',
    '7.8億+': 'NT$780M+',
    '平均年經濟損失': 'Avg. Annual Property Loss',
    '111–113 年全國火災平均每年造成逾新台幣 7.8 億元房屋與財物損失。':
      'Nationwide fires caused over NT$780 million in average annual property damage (2022–2024).',
    '起火設備與部位（哪裡燒起來？）': 'Ignition Equipment & Location (Where Does It Start?)',
    '電氣火災詳細分布解析': 'Electrical Fire Breakdown',
    '電器產品本體': 'Appliances',
    '佔比最高，常見於長時間運轉或待機的老舊家電（如冷氣機、電風扇馬達過熱、除濕機、電冰箱及鋰電池充電設備）。':
      'Largest share, commonly caused by aging appliances running continuously or on standby (AC units, fan motors, dehumidifiers, fridges, and lithium-ion chargers).',
    '電路配線': 'Building Wiring',
    '隱藏在牆壁或天花板內的線路，其中又以「室內配線」佔了該類別的 75.0%（1,661 次）為最大宗，多因屋齡老舊、線徑不足以應付現代高耗電家電所致。':
      'Wiring concealed inside walls or ceilings—indoor wiring accounts for 75.0% (1,661 cases), often due to aging insulation or undersized cables.',
    '配線組件': 'Wiring Accessories',
    '連接牆壁與電器的中間媒介，其中「延長線」佔了該類別的 74.6%（924 次），其次為「插座」佔 15.8%（195 次）。':
      'Intermediaries between wall outlets and devices: extension cords account for 74.6% (924 cases), followed by wall sockets at 15.8% (195 cases).',
    '點選上方類別可切換左側圓餅圖佔比': 'Click any category above to inspect its chart share',
    '合計 100.0% · 8,430 次': 'Total 100.0% · 8,430 cases',
    '為什麼、為什麼、為什麼？': 'Why, Why, and Why?',
    '為什麼不可以拉扯插頭？': 'Why shouldn’t you pull a plug by its cord?',
    '為什麼要常常清潔插頭？': 'Why should you clean plugs regularly?',
    '為什麼插頭在浴室有特別版？': 'Why do bathrooms have special outlets?',
    '為什麼插頭末端會有孔？': 'Why do flat plug prongs have holes?',
    '為什麼臺灣會有兩種插頭？': 'Why does Taiwan have two plug types?',
    '為什麼用萬用插頭還是需要變壓器？': 'Why do you still need a transformer with a universal adapter?',
    '為什麼插頭的兩片金屬會一寬一窄？': 'Why is one flat blade wider than the other?',
    '為什麼有些插頭拔下來時會有火花？': 'Why do plugs sometimes spark when unplugged?',
    '為什麼延長線不能接延長線？': 'Why shouldn’t you daisy-chain extension cords?',
    '為什麼插頭用久了會發燙？': 'Why do plugs get hot over time?',
    '為什麼日本插頭跟臺灣一樣卻要注意電壓？': 'Why check voltage in Japan if the plug matches Taiwan?',
    '為什麼英國插頭體積特別大？': 'Why are UK plugs so bulky?',
    '為什麼電線不能捆綁成一捲使用？': 'Why shouldn’t you use a tightly coiled power cord?',
    '#用電安全': '#ElectricalSafety',
    '#日常保養': '#DailyCare',
    '#出國必備': '#TravelEssentials',
    '許多人習慣直接拉著電線把插頭拔離插座，但長期拉扯容易讓電線內部的銅線斷裂、外層絕緣皮破損，甚至造成接觸不良與電線走火。拔插頭時務必確實握住插頭本體垂直施力，才能避免潛在的觸電與短路風險唷！':
      'Pulling directly on the cable strains internal copper wires and tears insulation, leading to loose connections or electrical fires. Always grip the plug body firmly and pull straight out.',
    '長期插在插座上的插頭容易在兩根插片之間累積灰塵與毛髮，遇到臺灣潮濕的氣候時，灰塵吸收水氣就可能導電並引發「積污導電」起火現象。建議定期拔下插頭，用乾燥的布輕輕擦拭金屬片與插座表面，簡單動作就能大幅提升居家安全！':
      'Dust and hair accumulate between blades left plugged in. In humid climates, damp dust conducts electricity and triggers tracking fires. Periodically unplug and wipe blades and outlets with a dry cloth.',
    '浴室與廚房屬於高濕度且容易濺水的環境，一般插座一旦進水極易導致漏電觸電。因此浴室專用插座常搭配防濺水蓋板，並強制連接漏電斷路器（GFCI），只要偵測到極微小的異常漏電流就能在千分之一秒內自動切斷電源，保護使用者安全！':
      'Bathrooms and kitchens face high moisture and splashes. Dedicated outlets pair splash covers with a Ground Fault Circuit Interrupter (GFCI) that cuts power in milliseconds upon detecting tiny current leaks.',
    '不知道大家有沒有發現...有些插頭的兩隻腳上有洞？這兩個洞是要做什麼呢？阿編來告訴大家這個小秘密～原來這與插座孔內的構造有關，裡頭相對的位置會有個小凸起，當插頭插入時這個凸起地方就可以卡進插頭的兩個洞裡，讓插頭的兩個腳就可以被固定不易鬆開唷！':
      'Ever noticed the small holes near the tips of flat blades? Inside matching sockets are tiny spring bumps that detent into those holes, helping keep the plug snugly seated so it won’t slip out easily.',
    '臺灣常見的兩種插頭分別是沒有接地腳的兩腳扁型（Type-A）與多了一根圓柱接地腳的三腳型（Type-B）。一般小功率家電使用雙層絕緣的兩腳插頭即可，而電腦、冰箱或微波爐等高功率與金屬外殼電器則需透過第三根接地腳導走漏電，確保用電安全！':
      'Taiwan uses ungrounded 2-blade Type-A and grounded 3-pin Type-B plugs. Small double-insulated gadgets use Type-A, while high-power or metal-chassis appliances like PCs, fridges, and microwaves rely on the third ground pin for leak protection.',
    '萬用轉接頭的作用只是改變插腳的「物理形狀」，讓你的插頭能順利插進當地插座，但並不會改變電壓！如果你的電器不支援 100–240V 國際電壓（例如只吃 110V 的吹風機或電棒捲），帶去 220V 國家時仍須搭配變壓器，否則電器可能會瞬間燒毀唷！':
      'A universal adapter only converts the physical pin shape—it does NOT convert voltage! If an appliance lacks 100–240V support (like a 110V-only hair dryer or curling iron), plugging it into 220V without a transformer can destroy it instantly.',
    '美規與臺規常見的「極性插頭」刻意將中性線插片做得較寬、火線較窄，確保插頭只能以單一方向插入插座，避免開關關閉後電器內部仍殘留高電壓，能大幅降低觸電與短路風險！':
      'Polarized US/Taiwan plugs make the neutral blade wider and the live blade narrower so the plug inserts only one way, preventing internal circuits from staying live when switched off.',
    '當電器仍在運轉狀態（特別是吹風機、電暖器或吸塵器等高功率設備）就直接拔插頭，電流瞬間被切斷會擊穿空氣產生微小的「電弧火花」。養成先關掉電器開關再拔插頭的習慣，就能避免火花損壞插座接點！':
      'Unplugging an active high-power appliance (hair dryer, heater, vacuum) abruptly interrupts live current, creating a brief arc spark. Always switch the device off first before unplugging.',
    '將延長線層層串接（俗稱「章魚接法」）會讓所有電器的總電流全部集中在第一條延長線與牆面插座上，極容易超過額定負載（通常為 15A／1650W），導致電線過熱融化甚至起火，務必避免串接使用！':
      'Daisy-chaining extension cords concentrates every device’s current onto the first strip and wall outlet, easily exceeding the 15A / 1650W rating and causing overheating or fire.',
    '插頭在使用高功率電器時微溫屬正常現象，但若摸起來明顯燙手，通常是插座內部銅片老化鬆動導致接觸電阻升高，或是電線內部銅絲受損。遇到插頭異常發燙或插座鬆脫，應立即停用並更換插座或電器，避免走火！':
      'Mild warmth under heavy load is normal, but a hot plug usually signals worn loose socket contacts (higher resistance) or damaged internal wiring. Stop using it immediately and replace the outlet or cord.',
    '日本與臺灣同樣採用 Type-A 兩腳扁平插頭，外表幾乎一模一樣，但日本標準電壓為 100V、臺灣為 110V，且日本東西部交流電頻率也不同（關東 50Hz、關西 60Hz）。將日本高功率加熱家電帶回臺灣長期使用時，仍須留意電壓差對機體壽命的影響！':
      'Japan and Taiwan both use Type-A blades, yet Japan runs 100V (East 50Hz / West 60Hz) while Taiwan runs 110V / 60Hz. High-wattage Japanese heating appliances brought to Taiwan can experience extra heat stress over time.',
    '英式 Type-G 插頭被公認為世界上最安全的插頭之一！它的三根粗壯矩形扁腳呈品字排列，較長的接地腳會先頂開插座內的安全防護門，且插頭本體內部強制配備獨立保險絲，發生異常電流時會立刻熔斷保護，因此體積比一般插頭更厚實。':
      'UK Type-G is among the world’s safest plugs: its longer earth pin unlocks internal socket shutters first, and every plug houses a mandatory built-in fuse that blows instantly on overcurrent—making the body larger.',
    '電流通過電線時會產生熱量，若將過長的電線緊緊纏繞或打結使用，熱能會集中無法散出，加上線圈效應會讓溫度持續攀升，久了容易使絕緣外皮軟化甚至短路起火。使用延長線或高功率電器時，記得將電線攤開保持通風散熱唷！':
      'Current generates heat in cables. Tightly coiling or tying an active cord traps heat and amplifies warming, softening insulation until a short occurs. Always uncoil extension cords during use.',

    // === Editorial Footer ===
    '編輯資訊': 'Editorial Credits',
    '作者': 'Author',
    '臺藝無理編輯部': 'NTUA Wuli Editorial',
    '刊登資訊': 'Published',
    '臺藝無理編輯部 ｜ 世界很大，什麼都值得聊聊': 'NTUA Wuli Editorial | A big world worth talking about',
    '這是一個收集各種觀點與故事的作家，從時事新聞、社會議題到生活大小事，只要有值得分享的內容，都可能成為我們的刊物。無論是認真的分析，還是天馬行空的想法，都能在這裡找到自己的位置。':
      'An editorial collective gathering perspectives and stories—from current affairs and social issues to everyday curiosities. Serious analysis or playful ideas, everything worth sharing finds a home here.',
    '這是一個收集各種觀點與故事的編輯部，從時事、社會議題到生活大小事，只要值得分享，都能找到位置。':
      'An editorial collective gathering stories and perspectives—from daily details to global topics, everything worth sharing has a place here.',

    // === Article Chapter 2 (article.html / article.js) ===
    '章節 2': 'Chapter 2',
    '你知道關於插頭的': 'Do You Know the',
    '基本知識嗎？': 'Basics of Plugs?',
    '插頭是日常生活中不可或缺的電力連接工具，負責將電器與電源連接，讓電力順利傳輸。然而，不同國家因電力系統與安全規範不同，發展出各式各樣的插頭形狀與規格，從電壓、頻率到引腳數量，都藏著值得了解的小知識。':
      'Power plugs are essential everyday connectors linking appliances to electrical grids. Because nations developed distinct power systems and safety standards, plug shapes, voltages, frequencies, and pin counts all hide fascinating details.',
    '電力規格解析': 'Power Standards',
    '全球插頭種類': 'Global Plug Types',
    '電壓與頻率': 'Voltage & Frequency',
    '種類': 'Types',
    '全世界的插頭種類數量': 'Major plug types worldwide',
    '常見的交流電頻率': 'Common AC frequencies (Hz)',
    '常見的電壓區間': 'Common voltage range (V)',
    '引腳': 'Pins',
    '每一插頭常見的引腳的數量': 'Typical pins per plug',
    '引腳數量的差別': 'Difference in Pin Counts',
    '火線、中性線': 'Live & Neutral',
    '前往插頭圖鑑': 'Open Plug Guide',
    '火線、地線、中性線': 'Live, Ground & Neutral',
    'L.火線': 'L. Live Wire',
    '火線(代號:L)是負責輸送電力的電線，將電流從電源帶入電器，使電器能夠正常運作。火線具有電壓，因此直接接觸可能造成觸電危險。':
      'The Live wire (L) delivers electrical power from the source into the appliance. Because it carries active voltage, direct contact poses a shock hazard.',
    'N.中性線': 'N. Neutral Wire',
    '中性線(代號:N)主要負責形成電流的回流路徑，讓電流通過電器後回到電源，形成完整的電路。正常情況下，中性線的電壓接近零，但仍不能隨意觸碰。':
      'The Neutral wire (N) completes the circuit by carrying current back to the source. Its voltage is normally near zero, yet it should still never be touched.',
    'G.地線': 'G. Ground Wire',
    '地線(代號:G)是一種安全保護裝置，平時不負責供應電器運作所需的電流。當電器內部發生漏電或故障時，地線能提供電流通往大地的路徑，並協助保護裝置切斷電源，降低人體觸電的風險。':
      'The Ground wire (G) is a safety path that carries no normal operating current. If internal insulation fails, it diverts fault current safely to earth and helps breakers trip immediately.',

    // === Article Chapter 3 (article.html / article.js) ===
    '章節 3': 'Chapter 3',
    '15種插頭': 'How Many of These',
    '你認識幾種？': '15 Plugs Do You Know?',
    '世界各國因為歷史背景、工業發展與用電安全標準不同，目前全球共演化出從 Type-A 到 Type-O 共十五種主要插頭規格。除了常見的兩腳扁平與圓柱外型，還包含專為高功率電器設計的三腳接地與內建保險絲結構。無論你是經常跨國旅行的旅人，或是對日常工業設計充滿好奇，認識這十五種插頭的差異，都能讓你更安心地連結世界各地的電力。':
      'Shaped by history, industry, and safety regulations, the world has evolved 15 main plug standards from Type-A through Type-O—ranging from simple two-blade and round-pin designs to grounded, fused heavy-duty plugs. Knowing their differences lets you connect safely anywhere.',
    '全球十五種規格': '15 Global Standards',
    '四大系統解析': '4 Major Systems',
    '插頭結構圖鑑': 'Plug Anatomy Guide',
    '世界上的插頭規格種類': 'Plug Standards Around the World',
    '主要對應 Type-A 與 Type-B，採兩片平行扁腳（B 型附圓柱接地腳），常見電壓為 100–127V，廣泛通行於臺灣、美國、日本、加拿大與墨西哥等地區。':
      'Covers Type-A and Type-B with two parallel flat blades (Type-B adds a round ground pin), typically 100–127V across Taiwan, the US, Japan, Canada, and Mexico.',
    '涵蓋歐規 Type-C、E、F 以及澳規八字扁腳 Type-I 等多種規格，電壓普遍為 220–240V，通行於中國大陸、歐洲多數國家與紐澳地區。':
      'Spans European Type-C/E/F and angled-blade Type-I, typically 220–240V across Mainland China, continental Europe, Australia, and New Zealand.',
    '以安全性著稱的 Type-G 為主，採三根粗矩形扁腳呈品字排列並內建保險絲，電壓為 220–250V，主要用於英國、香港、新加坡與馬來西亞等地。':
      'Centered on the ultra-safe Type-G with three rectangular pins and a built-in fuse, operating at 220–250V in the UK, Hong Kong, Singapore, and Malaysia.',
    '對應早期英式標準 Type-D 與 Type-M，特徵為三根粗圓柱腳呈三角形排列（上方接地腳較粗），電壓為 220–240V，常見於印度、南非與部分國協地區。':
      'Legacy British Type-D and Type-M standards featuring three thick round pins in a triangle (larger top earth pin), 220–240V across India, South Africa, and parts of the Commonwealth.',
    '點擊前往': 'Explore',

    // === Article Chapter 4 (article.html / article4.js) ===
    '章節 4': 'Chapter 4',
    '拆解萬用插頭：': 'Dissecting the',
    '一顆插頭，': 'Universal Adapter:',
    '走遍世界？': 'One Plug for All?',
    '出國旅行時，你是否曾經遇過插頭無法插入當地插座的問題？由於世界各國使用的插頭規格不盡相同，萬用插頭便成為許多旅人的必備用品。 萬用插頭透過可切換或伸縮的插腳設計，讓同一個轉接器能夠對應多種國家的插座規格，省去攜帶多種轉接頭的麻煩。不過，它真的能夠解決所有用電問題嗎？':
      'Ever arrived abroad only to find your plug doesn’t fit the wall? Because standards vary worldwide, universal travel adapters pack retractable regional pins into one compact block—saving you from carrying a pouch of separate converters. Yet can one adapter truly solve every power challenge?',
    '萬用插頭構造': 'Adapter Structure',
    '多國插座對應': 'Global Compatibility',
    '安全與限制': 'Safety & Limits',
    '萬用轉接設計': 'Universal Adapter Design',
    '一顆萬用插頭，通電全球。': 'One Universal Plug. Power Worldwide.',
    '將 EU 歐規、AUS 大陸規格與 UK 英規三組獨立伸縮插腳，濃縮進掌心大小的精巧機身。推開推桿，即可單手切換逾 150 個國家與地區的插座介面，無須再為不同目的地塞滿整袋轉接頭。頂部同步整合 20W GaN 雙 Type-C 與 USB-A 三埠快充，並內建 10A 安全保險絲與五重電路防護。一切電力所需，盡收這顆俐落方塊之中。這是萬用插頭，你最輕裝的跨國電力解答。':
      'Three independent retractable pin systems—EU, AUS/CN, and UK—engineered into one palm-sized block. Slide a switch with one hand to adapt across 150+ countries and regions without packing separate converters. Top-mounted 20W GaN dual Type-C and USB-A ports pair with a 10A safety fuse and five-fold circuit protection. Everything you need to stay powered abroad, distilled into one minimal cube.',
    '一顆': 'One Plug',
    '充電器': 'Charger',
    '轉接頭': 'Adapter',
    '外出旅遊 一顆就 GO！': 'Travel Light — One Cube Is All You Need!',
    '三組獨立推桿，單手切換各國插腳': 'Three Independent Sliders, One-Hand Switching',
    '側邊 EU / AUS / UK 獨立滑軌設計，推到底自動鎖定不回縮，':
      'Dedicated EU / AUS / UK side rails auto-lock firmly when extended,',
    '一顆涵蓋全球 150+ 國家與地區。': 'covering 150+ countries and regions in one unit.',
    'MULTI-DEVICE CHARGING · 一顆多充': 'MULTI-DEVICE CHARGING · 4-IN-1 POWER',
    '一次為四台設備供電，': 'Power Four Devices at Once,',
    '行李少帶三顆充電頭': 'Leave Three Chargers Behind',
    '正面泛用 AC 插孔結合頂部 20W GaN 三組直流埠，筆電、手機、相機與耳機同步補電不搶孔。':
      'Front universal AC socket plus three top 20W GaN USB ports keep your laptop, phone, camera, and headphones charged simultaneously.',
    'SAFETY NOTICE · 小提醒': 'SAFETY NOTICE · IMPORTANT',
    '本產品「非變壓器」，無變壓功能': 'Not a Voltage Converter',
    '萬用插頭僅轉換插腳形狀，若您的電器僅支援臺灣 110V 電壓，前往 220V–240V 國家時請務必另配變壓器。':
      'This adapter only changes plug shape. If your device supports 110V only, always pair it with a voltage transformer in 220V–240V regions.',
    '泛用插頭插入孔': 'Universal Input Socket',
    '規格切換控制器': 'Slider Switch Controller',
    '多國伸縮插腳': 'Retractable Multi-Pins',
    '快充接口與副插孔': 'Fast-Charge USB & Aux Socket',
    '構造解析': 'Structure Breakdown',
    '萬用插頭3D互動': '3D INTERACTIVE ADAPTER',
    '立體斜角': 'Isometric',
    '插孔面': 'Socket Face',
    '自動旋轉': 'Auto Spin',
    '目前為離線模式，請連線以載入 WebGL 真 3D 模型': 'Offline mode: connect to load the interactive WebGL 3D model',
    '按住拖曳 360° 旋轉檢視六面實物構造 · 點擊推桿即時伸縮插腳':
      'Drag to rotate 360° and inspect all six faces · Click a slider to extend prongs',
    '插頭切換': 'Prong Selector',
    '歐規雙圓腳（Type-C）': 'EU Dual Round Pins (Type-C)',
    '大陸規格（Type-I）': 'CN / AUS Angled Blades (Type-I)',
    '英規三腳（Type-G）': 'UK 3-Pin Blades (Type-G)',
    '英規三腳半絕緣構造': 'UK Type-G Half-Insulated 3-Pin Design',
    '推下 UK 推桿即可同步伸出三支矩形插腳：上方較長的黑色接地腳會先行推開英式插座安全門，下方兩支金屬腳具半絕緣護套，有效避免插拔時誤觸導電面。':
      'Push the UK slider to extend three rectangular pins: the longer top earth pin opens socket shutters first, while half-insulated sleeves on the lower power pins guard fingers against shock.',
    '推下 UK 推桿即可同步伸出三支矩形插腳：上方較長的黑色接地腳會先行推開英式插座安全門，下方兩支金屬腳具半絕緣護套與導角金屬尖端，有效避免插拔時誤觸導電面。':
      'Push the UK slider to extend three rectangular pins: the longer top earth pin unlocks socket shutters first, while half-insulated sleeves and beveled tips protect fingers during plugging.',
    '大陸規格八字扁腳構造': 'CN / AUS Type-I Angled Blade Design',
    '推動 AUS 推桿即可伸出雙金屬八字斜角扁腳，對應中國大陸、澳洲與紐西蘭等地常見的 Type-I 斜角插座，結構緊湊牢固。':
      'Slide AUS to extend twin angled V-shaped flat blades matching Type-I outlets across Mainland China, Australia, and New Zealand.',
    '歐規雙圓柱插腳構造': 'EU Type-C Dual Round Pin Design',
    '推動 EU 推桿即可從頂緣凹槽伸出兩支 4.0mm 圓柱插腳，適用於歐洲大陸多數國家與韓國等地區，底部具絕緣基座確保插入凹槽插座時的安全性。':
      'Slide EU to deploy dual 4.0mm round pins fitting continental Europe and South Korea, reinforced with an insulated base for recessed wall sockets.',
    '主要適用地區': 'Primary Regions',
    '英國、香港、澳門、新加坡、馬來西亞、愛爾蘭': 'UK, Hong Kong, Macau, Singapore, Malaysia, Ireland',
    '中國大陸、澳洲、紐西蘭、阿根廷': 'Mainland China, Australia, New Zealand, Argentina',
    '法國、德國、義大利、西班牙、荷蘭、瑞士、韓國': 'France, Germany, Italy, Spain, Netherlands, Switzerland, South Korea',
    '當地常見電壓': 'Typical Local Voltage',
    '220V–240V / 50Hz（最大負載 10A · 2500W）': '220V–240V / 50Hz (Max Load 10A · 2500W)',
    '220V–240V / 50Hz（韓國為 220V / 60Hz）': '220V–240V / 50Hz (South Korea: 220V / 60Hz)',
    '使用提醒': 'Usage Reminder',
    '轉接頭不具變壓功能，僅適用標示 100–240V 寬電壓電器。':
      'Does not convert voltage—use only with dual-voltage (100–240V) devices.',
    '前往 220V–240V 地區前，請先確認電器本體標示 INPUT 100–240V 寬電壓。':
      'Before traveling to 220V–240V regions, confirm your device reads INPUT 100–240V.',
    '部分歐洲深凹型插座若需接地保護，高功率設備建議改用專用 Type-F 轉接頭。':
      'For deep recessed European outlets needing earth grounding, use a dedicated Type-F adapter on high-power gear.',
    '滑動插腳': 'Sliding Prongs',
    '單手推拉切換，推到底自動鎖定。': 'One-hand slide & auto-lock.',
    '內建 EU、AUS、UK 三組獨立滑軌，一次僅能推出一組插腳，防止多組同時伸出造成短路或誤觸。':
      'Built-in EU, AUS, and UK independent tracks allow only one pin set to deploy at a time, preventing accidental contact or shorts.',
    '內建 EU、AUS/US、UK 三組獨立滑軌，一次僅能推出一組插腳，防止多組同時伸出造成短路或誤觸。':
      'Built-in EU, AUS/US, and UK independent tracks allow only one pin set to deploy at a time, preventing accidental contact or shorts.',
    '多國插孔': 'Universal Socket',
    '正面複合孔位＋側邊 USA/JP 副插座。': 'Front universal face + side USA/JP socket.',
    '內部採高彈性磷青銅夾片設計，無論扁腳、圓腳或八字腳都能穩固咬合，減少鬆動發熱。':
      'High-elasticity phosphor-bronze contacts grip flat, round, and angled blades firmly to minimize looseness and heat.',
    '安全保險絲': 'Safety Fuse',
    '內建 10A 過載保護，並附備用保險絲。': 'Built-in 10A fuse + spare included.',
    '當總電流超過 10A 安全上限時保險絲會優先熔斷切電，旅途中可免工具直接替換備用管。':
      'Cuts power automatically if total load exceeds 10A; swap in the included spare tube on the road with no tools required.',
    '20W GaN 快充': '20W GaN Fast Charge',
    '雙 Type-C 與 USB-A 三埠直流快充。': 'Dual Type-C + USB-A 3-port DC fast charging.',
    '以氮化鎵（GaN）技術縮小體積並降低發熱，不必額外攜帶多顆豆腐頭即可替手機、相機與平板同步補電。':
      'Gallium Nitride (GaN) keeps the cube compact and cool—power phones, cameras, and tablets together without extra bricks.',
    '多重保障': 'Multi-Protection',
    '五重主動電路防護，跨國用電更安心。': 'Five-fold active circuit protection.',
    '內建過電壓、過電流、過載、過熱與短路保護，偵測到異常電壓電流或高溫時即時切斷供電，全面守護隨身裝置安全。':
      'Guards against over-voltage, over-current, overload, overheating, and short circuits—instantly cutting power when anomalies strike.',
    '非變壓提醒': 'Not a Transformer',
    '切記：萬用插頭只改形狀，不改電壓。': 'Remember: adapts pin shape, never voltage.',
    '吹風機、電棒捲、快煮壺等高功率單電壓（110V）家電若直接接入 220V 插座將瞬間過熱燒毀。':
      'Single-voltage (110V) high-wattage appliances like hair dryers, curling irons, or kettles will burn out instantly if plugged into 220V.',
    '三軌互斥滑動插腳機構': '3-Rail Interlocking Slide Mechanism',
    '正面泛用插孔 × 背面多國插腳': 'Front Universal Socket × Rear Multi-Pins',
    '10A 過載熔斷保險絲保護': '10A Overload Blow-Fuse Protection',
    '雙 USB-C × USB-A 20W 氮化鎵快充': 'Dual USB-C × USB-A 20W GaN Charging',
    '五重主動安全防護，用電層層把關': 'Five-Fold Active Safety Protection',
    '重要提醒：僅轉接形狀，不具變壓功能': 'Notice: Pin Shape Only — No Voltage Conversion',
    'EU / AUS / UK 三軌獨立': 'EU / AUS / UK 3-Rail',
    '單手操作快速收納': 'One-Hand Retract',
    '支援 150+ 國家插頭': '150+ Countries',
    '側邊雙孔擴充供電': 'Side 2-Pin Aux Port',
    '額定 10A / 2500W': 'Rated 10A / 2500W',
    '過載自動熔斷切電': 'Auto Overload Cutoff',
    '雙 Type-C + USB-A 三埠': '2× USB-C + USB-A',
    '手機平板相機同時補電': 'Multi-Device Charge',
    '過電壓 / 過電流保護': 'OVP / OCP Guard',
    '過載 / 過熱斷電': 'Overload / Thermal Cut',
    '異常短路防護': 'Short-Circuit Guard',
    '適用 100–240V 寬電壓電器': '100–240V Devices Only',
    '高功率家電需另配變壓器': 'Transformer Needed for 110V Gear',
    '過電壓保護': 'Over-Voltage',
    '過電流保護': 'Over-Current',
    '過載保護': 'Overload',
    '過熱保護': 'Over-Temp',
    '短路保護': 'Short-Circuit',
    '單電壓家電': '110V-Only Gear',
    '不可直接轉換': 'No Direct Voltage Conversion',
    '基本資訊': 'Specifications',
    '適配電壓': 'Rated Voltage',
    '萬用旅行轉接頭': 'Universal Travel Adapter',
    '基本資訊 / 規格': 'Overview / Specs',
    '額定電壓 / 頻率': 'Voltage / Frequency',
    '總功率': 'Max Power',
    'USB 輸出規格': 'USB Output',
    '保險絲規格': 'Fuse Rating',
    '10A（備用 10A）': '10A (+ 10A Spare)',
    '材質': 'Materials',
    'PC 塑膠、純銅': 'Flame-Retardant PC, Pure Copper',
    '產品重量': 'Weight',
    '產品尺寸': 'Dimensions',
    '正面泛用插孔': 'Universal AC Socket',
    '雙 Type-C': 'Dual Type-C',
    '快充': 'Fast Charge',
    '同步供電': 'All-in-One Power',
    '最高支援 Max 10A / 2500W 交流負載，結合側邊 20W GaN 雙 USB-C 與 USB-A，筆電手機同時補電。':
      'Supports up to Max 10A / 2500W AC load plus 20W GaN dual USB-C & USB-A—charging laptops and phones together.',
    'GaN 快充': 'GaN Fast Charge',
    '最大負載': 'Max Load',
    '適用地區': 'Regions',
    '前往插頭圖鑑查看 15 種各國規格': 'Explore All 15 Global Plug Types in the Guide',
    '使用限制與痛點': 'Limitations & Pain Points',
    '萬用插頭大幅減少了出國攜帶多顆轉接頭的麻煩，但它並非萬能；為了在單一機身中整合各國插腳與充電孔，':
      'A universal adapter saves packing space, but it isn’t magic. Combining multiple plug standards and USB ports into one cube',
    '結構、功率與安全性都必須有所取捨——點擊下方卡片，快速掌握旅途中最常忽略的八大使用限制與避雷重點。':
      'requires trade-offs in structure, wattage, and safety—click any card below to learn the 8 most overlooked travel pitfalls.',
    '不具變壓功能': 'No Voltage Conversion',
    '萬用插頭僅改變金屬插腳形狀，完全不會轉換電壓。若將台灣 110V 單電壓吹風機、電棒捲或咖啡機直接插入歐洲 220V 插座，通電瞬間即可能過熱燒毀甚至引發跳電。':
      'Universal adapters only reshape the pins and never convert voltage. Plugging a 110V-only hair dryer, curling iron, or coffee maker into a 220V European socket can burn it out or trip breakers instantly.',
    '避雷建議': 'Pro Tip',
    '使用前務必檢查充電器銘牌是否標示 INPUT 100–240V。':
      'Always check the power label for INPUT 100–240V before plugging in.',
    '缺乏完整安規認證': 'Limited Safety Certification',
    '由於複合式多國插孔難以同時符合單一國家的嚴格插座法規（如防誤觸保護門與獨立接地規範），市面上許多低價萬用頭並未取得當地完整安規認證，並不適合作為日常居家長期插座使用。':
      'Multi-standard faceplates rarely satisfy strict national shutter and grounding codes. Many cheap adapters lack full local safety certification and should not be used as permanent home outlets.',
    '僅作短期出國旅途轉接使用，並優先選擇標示防火阻燃與過載保護之品牌款式。':
      'Use only for temporary travel and choose reputable flame-retardant models with overload protection.',
    '牆面插座容易鬆脫': 'Loose Fit on Wall Outlets',
    '方塊式機身連同插在正面的變壓器往往超過 200 克，重心大幅外移；插在歐規細圓孔或老舊鬆弛的牆面插座時極易下垂、斷電，嚴重時甚至產生接觸電弧。':
      'A cube plus a front-plugged charger often exceeds 200g with an outward center of gravity—causing sagging, power drops, or arcing in worn or shallow wall sockets.',
    '優先搭配附短線的延長線使用，或只插輕量充電線減少力矩。':
      'Pair with a short corded travel strip or connect lightweight USB cables directly to reduce leverage.',
    '體積偏大遮擋鄰孔': 'Bulky Body Blocks Adjacent Outlets',
    '萬用轉接頭寬度普遍介於 5.5 至 6.5 公分，插上空間緊湊的飯店床頭雙孔面板、高鐵座位插座或桌面排插時，經常直接壓住相鄰插孔導致旁邊無法使用。':
      'At 5.5–6.5 cm wide, universal cubes frequently cover neighboring sockets on tight hotel nightstands, train seats, or power strips.',
    '善用機身內建的 USB 埠分擔充電需求，或插在排插最外側孔位。':
      'Use the built-in USB ports for smaller devices, or plug the adapter into the end slot of a strip.',
    '功率與電流上限限制': 'Strict Wattage & Current Cap',
    '機身內部受限於 10A 保險絲與活動滑片截面積，在 110V 地區上限約 1100W、250V 地區最高 2500W。若同時接上電熱水壺、掛燙機或電暖器，極易觸發熔斷跳電。':
      'Internal 10A fuses and sliding contacts cap power at ~1100W (110V) or 2500W (250V). Kettles, steamers, or space heaters can easily blow the fuse.',
    '高耗電加熱型電器應直接向飯店借用，勿透過萬用頭供電。':
      'Borrow high-wattage heating appliances from your hotel instead of running them through a universal adapter.',
    '多孔同時快充會降速': 'Slower Multi-Port USB Speeds',
    '雖提供雙 Type-C 與 USB-A 三組直流接口，但直流總功率為 20W 共享配電。單插一埠可跑滿 PD 快充，一旦多台裝置同時接入便會自動分流降至一般 5V 充電速度。':
      'All three USB ports share a 20W total DC budget. One port delivers full PD fast charging, while plugging in multiple devices splits output down to standard 5V charging.',
    '急需補電時單接 Type-C1；筆電則建議直接插在正面 AC 交流插孔。':
      'Use Type-C1 solo for fast top-ups, and plug laptops into the front AC socket with their own charger.',
    '非涵蓋全球所有規格': 'Doesn’t Cover Every Country',
    '標榜涵蓋 150+ 國家並非代表 100% 通吃。像南非粗三圓腳（Type-M）、印度粗圓腳（Type-D）或部分深凹槽式歐洲插座，萬用頭方塊外殼仍可能卡住插不進去。':
      '150+ countries does not mean 100% coverage. Thick South African Type-M, Indian Type-D, or deep recessed European sockets can still block a square adapter.',
    '出發前先到「旅遊必備」或「插頭圖鑑」確認目的地是否屬少數特規。':
      'Check the Travel Checker or Plug Guide before departure to spot rare regional standards.',
    '滑軌與夾片磨耗風險': 'Mechanical Wear & Heat Risk',
    '為相容不同寬度與厚度的各國插腳，正面泛用插孔與側邊推桿皆屬活動式彈片結構。長期頻繁插拔後若夾力鬆弛，接觸電阻會隨之升高並造成插頭異常發熱。':
      'Universal front clips and sliding rails rely on moving spring contacts. After heavy wear, loosened grip increases electrical resistance and causes abnormal heating.',
    '挑選具過載保險絲、PC 阻燃外殼與安規認證款式，鬆動即應汰換。':
      'Choose flame-retardant PC housings with overload fuses, and replace any adapter once the grip loosens.',
    '資料來源：燦坤 KINYO 多合一氮化鎵萬國轉接頭':
      'Reference Source: Tsann Kuen · KINYO All-in-One GaN Universal Travel Adapter',
    '返回架構頁': 'Back to Overview',
    '返回章節 1': 'Back to Chapter 1',
    '返回章節 2': 'Back to Chapter 2',
    '返回章節 3': 'Back to Chapter 3',
    '返回章節 4': 'Back to Chapter 4',
    '返回測驗說明頁': 'Back to Quiz Intro',
    '回到上一題': 'Previous Question',
    '完成測驗並查看結果': 'Finish Quiz & View Results',
    '前往下一題': 'Next Question',
    '對應至': 'to',
    '正在前往章節 4：拆解萬用插頭…': 'Opening Chapter 4: Universal Adapter…'
  };

  // Build normalized lookup table
  const DICT = Object.create(null);
  Object.keys(RAW_DICT).forEach((k) => {
    DICT[normalizeKey(k)] = RAW_DICT[k];
  });

  const COUNTRY_EN = {
    '臺灣': 'Taiwan',
    '台灣': 'Taiwan',
    '日本': 'Japan',
    '美國': 'United States',
    '中國': 'China',
    '英國': 'United Kingdom',
    '法國': 'France',
    '德國': 'Germany',
    '義大利': 'Italy',
    '瑞士': 'Switzerland',
    '西班牙': 'Spain',
    '荷蘭': 'Netherlands',
    '奧地利': 'Austria',
    '丹麥': 'Denmark',
    '瑞典': 'Sweden',
    '韓國': 'South Korea',
    '香港': 'Hong Kong',
    '新加坡': 'Singapore',
    '泰國': 'Thailand',
    '越南': 'Vietnam',
    '馬來西亞': 'Malaysia',
    '印度': 'India',
    '埃及': 'Egypt',
    '南非': 'South Africa',
    '摩洛哥': 'Morocco',
    '加拿大': 'Canada',
    '墨西哥': 'Mexico',
    '巴西': 'Brazil',
    '阿根廷': 'Argentina',
    '智利': 'Chile',
    '秘魯': 'Peru',
    '愛爾蘭': 'Ireland',
    '葡萄牙': 'Portugal',
    '希臘': 'Greece',
    '捷克': 'Czechia',
    '菲律賓': 'Philippines',
    '印尼': 'Indonesia',
    '阿聯酋': 'UAE',
    '以色列': 'Israel',
    '肯亞': 'Kenya',
    '坦尚尼亞': 'Tanzania',
    '突尼西亞': 'Tunisia',
    '納米比亞': 'Namibia',
    '哥倫比亞': 'Colombia',
    '厄瓜多': 'Ecuador',
    '哥斯大黎加': 'Costa Rica',
    '烏拉圭': 'Uruguay'
  };

  function translateText(raw) {
    if (!raw || !/[\u4e00-\u9fff、／]/.test(raw)) return raw;
    const norm = normalizeKey(raw);
    if (Object.prototype.hasOwnProperty.call(DICT, norm)) {
      return DICT[norm];
    }

    // Dynamic template patterns
    let m;

    // "共 9 國"
    if ((m = norm.match(/^共\s*(\d+)\s*國$/))) {
      return `${m[1]} Countries`;
    }
    // "開啟 TYPE-A 3D 檢視"
    if ((m = norm.match(/^開啟\s*TYPE-([A-O])\s*3D\s*檢視$/))) {
      return `Open TYPE-${m[1]} 3D View`;
    }
    // "臺灣 · 110V · Type-A/B"
    if ((m = norm.match(/^([\u4e00-\u9fff]+)\s*[·・]\s*(.+)$/))) {
      const cEn = COUNTRY_EN[m[1]];
      if (cEn) return `${cEn} · ${m[2]}`;
    }
    // "約 4,978 次" / "約 4,416 件"
    if ((m = norm.match(/^約\s*([\d,]+)\s*(?:件|次)$/))) {
      return `~${m[1]} cases`;
    }
    // "4,017 件" / "2,214 次"
    if ((m = norm.match(/^([\d,]+)\s*(?:件|次)$/))) {
      return `${m[1]} cases`;
    }
    // "答對 7 / 7 題"
    if ((m = norm.match(/^答對\s*(\d+)\s*\/\s*(\d+)\s*題$/))) {
      return `Score: ${m[1]} / ${m[2]}`;
    }
    // "第 1 題"
    if ((m = norm.match(/^第\s*(\d+)\s*題$/))) {
      return `Q ${m[1]}`;
    }
    // "正確答案 A · Type-G" or "正確答案 A · 全世界大部分國家的電壓都能用，只要注意插頭形狀"
    if ((m = norm.match(/^正確答案\s*([A-Z])\s*[·・]\s*(.+)$/))) {
      const optTranslated = translateText(m[2].trim());
      return `Correct Answer: ${m[1]} · ${optTranslated}`;
    }
    // 結算頁 Yours / Answer 小卡："B · 只能在 100V 的日本使用"、"A · 全世界大部分國家的電壓都能用，只要注意插頭形狀"
    if ((m = norm.match(/^([A-Z])\s*[·・]\s*(.+)$/))) {
      const optTranslated = translateText(m[2].trim());
      if (optTranslated !== m[2].trim()) {
        return `${m[1]} · ${optTranslated}`;
      }
    }
    if ((m = norm.match(/^正確答案\s*(.+)$/))) {
      const restRaw = m[1].trim();
      const exact = translateText(restRaw);
      if (exact !== restRaw) return `Correct Answer: ${exact}`;
      let rest = restRaw;
      Object.keys(DICT)
        .sort((a, b) => b.length - a.length)
        .forEach((k) => {
          if (rest.includes(k)) rest = rest.replace(k, DICT[k]);
        });
      return `Correct Answer: ${rest}`;
    }
    // "臺灣 → 中國（三孔）" / "日本 → 英國（二孔）"
    if ((m = norm.match(/^([\u4e00-\u9fff]+)\s*→\s*([\u4e00-\u9fff]+)（(二孔|三孔)）$/))) {
      const fromEn = COUNTRY_EN[m[1]] || m[1];
      const toEn = COUNTRY_EN[m[2]] || m[2];
      const pinEn = m[3] === '三孔' ? '3-Pin' : '2-Pin';
      return `${fromEn} → ${toEn} (${pinEn})`;
    }
    // "Type-F 至 Type-I 轉接頭動態爆炸圖" / "Type-A 與 Type-B 直接對插構造圖"
    if ((m = norm.match(/^Type-([A-O])\s*至\s*Type-([A-O])\s*轉接頭動態爆炸圖$/))) {
      return `Exploded isometric blueprint of Type-${m[1]} to Type-${m[2]} adapter`;
    }
    if ((m = norm.match(/^Type-([A-O])\s*與\s*Type-([A-O])\s*直接對插構造圖$/))) {
      return `Direct fit isometric diagram for Type-${m[1]} and Type-${m[2]}`;
    }
    // "Type-B 插頭插不進 Type-I 插座，記得帶轉接頭。"
    if ((m = norm.match(/^Type-([A-O])\s*插頭插不進\s*Type-([A-O])\s*插座，記得帶轉接頭。$/))) {
      return `Type-${m[1]} plugs do not fit Type-${m[2]} sockets—remember to bring an adapter.`;
    }
    // "Type-A 插頭可以直接插進 Type-A 插座。"
    if ((m = norm.match(/^Type-([A-O])\s*插頭可以直接插進\s*Type-([A-O])\s*插座。$/))) {
      return `Type-${m[1]} plugs fit directly into Type-${m[2]} sockets.`;
    }
    // 3D 構造部位圓點與介紹卡片動態字串
    if ((m = norm.match(/^(\d{2})\s+(轉接頭|直接對插)$/))) {
      return `${m[1]} ${m[2] === '轉接頭' ? 'Adapter' : 'Direct Fit'}`;
    }
    if ((m = norm.match(/^(\d{2})\s+TYPE-([A-O])\s*(輸入插頭|當地插座)$/))) {
      return `${m[1]} TYPE-${m[2]} ${m[3] === '輸入插頭' ? 'Input Plug' : 'Wall Socket'}`;
    }
    if ((m = norm.match(/^TYPE-([A-O])\s*(輸入插頭|當地插座)$/))) {
      return `TYPE-${m[1]} ${m[2] === '輸入插頭' ? 'Input Plug' : 'Wall Socket'}`;
    }
    if ((m = norm.match(/^(出發端|目的地)\s*[·・]\s*([\u4e00-\u9fff]+)$/))) {
      const cEn = COUNTRY_EN[m[2]] || m[2];
      return `${m[1] === '出發端' ? 'Origin' : 'Dest'} · ${cEn}`;
    }
    if ((m = norm.match(/^(形狀轉接|插頭轉接|腳位比對)\s*[·・]\s*(.+)$/))) {
      return `${m[1] === '腳位比對' ? 'Pin Match' : 'Plug Adapter'} · ${m[2]}`;
    }
    if ((m = norm.match(/^(承接|轉換為)\s*TYPE-([A-O])$/))) {
      return `${m[1] === '承接' ? 'Accepts' : 'Outputs'} TYPE-${m[2]}`;
    }
    if ((m = norm.match(/^由後方流線收腰握柄導入電源線並連接前端金屬插腳。(.+)$/))) {
      const restEn = translateText(m[1].trim());
      return `Streamlined contoured boot feeds internal wiring to front metal prongs. ${restEn}`;
    }
    if ((m = norm.match(/^頂面以內部銅片夾持\s*Type-([A-O])\s*插腳，經匯流導線轉換為底端\s*Type-([A-O])\s*接腳插入當地插座；僅改變接腳形狀，不會轉換電壓（(.+)）。$/))) {
      return `Internal copper contacts grip Type-${m[1]} prongs and reroute to Type-${m[2]} output pins for the socket. Changes pin shape only—does not convert voltage (${m[3]}).`;
    }
    if ((m = norm.match(/^出發端\s*Type-([A-O])\s*插腳間距與截面可直接與目的地\s*Type-([A-O])\s*插座孔位吻合咬合，不需額外轉接頭即可穩固導電。$/))) {
      return `Type-${m[1]} pin geometry aligns directly with Type-${m[2]} socket openings for a secure pass-through connection without an adapter.`;
    }
    if ((m = norm.match(/^牆面供電標準為\s*(.+?)。(.+)$/))) {
      const restEn = translateText(m[2].trim());
      return `Local wall supply: ${m[1]}. ${restEn}`;
    }
    // "目的地電壓較高：... 只支援 110V 的吹風機..."
    if ((m = norm.match(/^目的地電壓較高：標示\s*100–240V\s*的手機、筆電充電器可直接用；只支援\s*([^\s]+)\s*的吹風機、電棒捲、快煮壺不能直接插，要搭配變壓器。$/))) {
      return `Higher destination voltage: dual-voltage (100–240V) phone & laptop chargers work directly; ${m[1]}-only hair dryers, curling irons, or kettles require a voltage transformer.`;
    }
    // "再選一個出發地，就能查到需要的轉接頭。"
    if ((m = norm.match(/^再選一個(出發地|目的地)，就能查到需要的轉接頭。$/))) {
      const field = m[1] === '出發地' ? 'origin' : 'destination';
      return `Pick a ${field} too to see which adapter you need.`;
    }
    // "Hz・相同" / "Hz・不同"
    if ((m = norm.match(/^Hz[・·]\s*(相同|不同)$/))) {
      return `Hz · ${m[1] === '相同' ? 'Same' : 'Diff'}`;
    }
    // "返回章節 X頂部"
    if ((m = norm.match(/^返回章節\s*(\d+)\s*頂部$/))) {
      return `Back to Chapter ${m[1]} Top`;
    }
    // Multi-paragraph / multi-line text (e.g., Chapter 4 hero body or guide.js 5-line Pin Specs)
    if (raw.includes('\n')) {
      const joined = normalizeKey(raw);
      if (Object.prototype.hasOwnProperty.call(DICT, joined)) {
        return DICT[joined];
      }
      const lines = raw.split('\n');
      let anyChanged = false;
      const mapped = lines.map((line) => {
        if (!line.trim()) return line;
        const translatedLine = translateText(line);
        if (translatedLine !== line) anyChanged = true;
        return translatedLine;
      });
      if (anyChanged) return mapped.join('\n');
    }
    // "查看 TYPE-A 插頭詳細介紹" / aria-labels
    if ((m = norm.match(/^查看\s*TYPE-([A-O])\s*插頭詳細介紹$/))) {
      return `View TYPE-${m[1]} plug details`;
    }
    if ((m = norm.match(/^前往\s*TYPE-([A-O])\s*插頭圖鑑詳情$/))) {
      return `Open TYPE-${m[1]} plug guide details`;
    }
    if ((m = norm.match(/^滑動切換至\s*TYPE-([A-O])$/))) {
      return `Switch to TYPE-${m[1]}`;
    }
    if ((m = norm.match(/^(展開|收回)(技術規格|安全指引與補充)$/))) {
      const act = m[1] === '展開' ? 'Expand' : 'Collapse';
      const lbl = m[2] === '技術規格' ? 'Technical Specs' : 'Safety & Notes';
      return `${act} ${lbl}`;
    }
    if ((m = norm.match(/^第\s*(\d+)\s*題，(答對|答錯)$/))) {
      return `Question ${m[1]}, ${m[2] === '答對' ? 'Correct' : 'Incorrect'}`;
    }

    return raw;
  }

  // Detect active language: URL ?lang= takes precedence (supports file://), else localStorage
  function detectInitialLang() {
    try {
      const urlLang = new URLSearchParams(window.location.search).get('lang');
      if (urlLang === 'en' || urlLang === 'zh') {
        try { localStorage.setItem(STORAGE_KEY, urlLang); } catch (_) {}
        return urlLang;
      }
    } catch (_) {}
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'zh') return saved;
    } catch (_) {}
    return 'zh';
  }

  let currentLang = detectInitialLang();
  let isApplying = false;
  const origTextMap = new WeakMap();
  const origAttrMap = new WeakMap();
  let origDocTitle = document.title;

  function syncInternalLinks(lang) {
    const anchors = document.querySelectorAll('a[href]');
    anchors.forEach((a) => {
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#') || /^(?:https?:|mailto:|tel:|javascript:)/i.test(href)) return;
      if (!/\.html(?:[?#]|$)/i.test(href)) return;
      try {
        const hashIdx = href.indexOf('#');
        const hash = hashIdx >= 0 ? href.slice(hashIdx) : '';
        const baseAndQuery = hashIdx >= 0 ? href.slice(0, hashIdx) : href;
        const qIdx = baseAndQuery.indexOf('?');
        const base = qIdx >= 0 ? baseAndQuery.slice(0, qIdx) : baseAndQuery;
        const qs = qIdx >= 0 ? baseAndQuery.slice(qIdx + 1) : '';
        const sp = new URLSearchParams(qs);
        if (lang === 'en') {
          sp.set('lang', 'en');
        } else {
          sp.delete('lang');
        }
        const nextQs = sp.toString();
        a.setAttribute('href', base + (nextQs ? '?' + nextQs : '') + hash);
      } catch (_) {}
    });
  }

  function translateTextNode(node, lang) {
    const parent = node.parentElement;
    if (!parent) return;
    const tag = parent.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') return;
    if (parent.closest && parent.closest('[data-no-i18n]')) return;

    const current = node.nodeValue || '';
    if (!origTextMap.has(node)) {
      if (!/[\u4e00-\u9fff、／]/.test(current)) return;
      origTextMap.set(node, current);
    } else if (/[\u4e00-\u9fff、／]/.test(current)) {
      // Dynamic JS updated this node with fresh Chinese text -> refresh original Chinese snapshot
      origTextMap.set(node, current);
    }

    const zhText = origTextMap.get(node);
    if (zhText === undefined) return;

    if (lang === 'en') {
      const translated = translateText(zhText);
      if (translated !== zhText) {
        // Preserve leading/trailing whitespace around inline nodes
        const lead = (zhText.match(/^\s*/) || [''])[0];
        const trail = (zhText.match(/\s*$/) || [''])[0];
        const nextVal = translated === '' ? '' : (lead + translated + trail);
        if (node.nodeValue !== nextVal) node.nodeValue = nextVal;
      }
    } else {
      if (node.nodeValue !== zhText) node.nodeValue = zhText;
    }
  }

  function translateElementAttrs(el, lang) {
    if (!el || el.nodeType !== 1) return;
    if (el.hasAttribute('data-no-i18n')) return;
    const attrs = ['placeholder', 'title', 'aria-label'];
    let map = origAttrMap.get(el);
    attrs.forEach((attr) => {
      if (!el.hasAttribute(attr)) return;
      const val = el.getAttribute(attr) || '';
      if (!map || !Object.prototype.hasOwnProperty.call(map, attr)) {
        if (!/[\u4e00-\u9fff]/.test(val)) return;
        if (!map) {
          map = Object.create(null);
          origAttrMap.set(el, map);
        }
        map[attr] = val;
      } else if (/[\u4e00-\u9fff]/.test(val)) {
        map[attr] = val;
      }
      const zhVal = map[attr];
      if (zhVal === undefined) return;
      const nextVal = lang === 'en' ? translateText(zhVal) : zhVal;
      if (el.getAttribute(attr) !== nextVal) {
        el.setAttribute(attr, nextVal);
      }
    });
  }

  function walkAndTranslate(root, lang) {
    if (!root) return;
    if (root.nodeType === 3) {
      translateTextNode(root, lang);
      return;
    }
    if (root.nodeType === 1) {
      translateElementAttrs(root, lang);
    }
    const walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
      null
    );
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeType === 3) {
        translateTextNode(node, lang);
      } else if (node.nodeType === 1) {
        translateElementAttrs(node, lang);
      }
    }
  }

  function updateToggleButtons(lang) {
    document.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
      const label = lang === 'en' ? '中文' : 'EN';
      if (btn.textContent !== label) btn.textContent = label;
      btn.setAttribute('aria-pressed', String(lang === 'en'));
      btn.setAttribute('aria-label', lang === 'en' ? 'Switch to Traditional Chinese' : '切換為英文 (Switch to English)');
      btn.removeAttribute('title');
    });
  }

  function syncDocumentTitle(lang) {
    if (/[\u4e00-\u9fff]/.test(document.title)) {
      origDocTitle = document.title;
    }
    if (lang === 'en') {
      const translated = translateText(origDocTitle);
      if (document.title !== translated) document.title = translated;
    } else if (document.title !== origDocTitle) {
      document.title = origDocTitle;
    }
  }

  function applyLanguage(lang, persist) {
    currentLang = lang === 'en' ? 'en' : 'zh';
    if (persist) {
      try { localStorage.setItem(STORAGE_KEY, currentLang); } catch (_) {}
      // Keep URL ?lang= in sync cleanly without reload
      try {
        const url = new URL(window.location.href);
        if (currentLang === 'en') {
          url.searchParams.set('lang', 'en');
        } else {
          url.searchParams.delete('lang');
        }
        window.history.replaceState(null, '', url.toString());
      } catch (_) {}
    }

    isApplying = true;
    try {
      document.documentElement.lang = currentLang === 'en' ? 'en' : 'zh-Hant';
      document.documentElement.classList.toggle('lang-en', currentLang === 'en');
      syncDocumentTitle(currentLang);
      if (document.body) {
        walkAndTranslate(document.body, currentLang);
        syncInternalLinks(currentLang);
        updateToggleButtons(currentLang);
      }
    } finally {
      isApplying = false;
    }

    try {
      window.dispatchEvent(new CustomEvent('plugin:langchange', { detail: { lang: currentLang } }));
    } catch (_) {}
  }

  // Patch window.alert so dynamic alert messages also translate in EN mode
  const nativeAlert = window.alert;
  if (typeof nativeAlert === 'function') {
    window.alert = function (msg) {
      const out = currentLang === 'en' ? translateText(String(msg || '')) : msg;
      return nativeAlert.call(window, out);
    };
  }

  // Observe dynamic DOM updates (tabs, sliders, quiz rounds, modals, counters)
  let pendingRoots = new Set();
  let flushScheduled = false;

  function scheduleFlush() {
    if (flushScheduled) return;
    flushScheduled = true;
    Promise.resolve().then(() => {
      flushScheduled = false;
      if (currentLang !== 'en' || isApplying) {
        pendingRoots.clear();
        return;
      }
      isApplying = true;
      try {
        syncDocumentTitle('en');
        pendingRoots.forEach((r) => {
          if (r && (r.isConnected || r === document.body)) {
            walkAndTranslate(r, 'en');
          }
        });
        syncInternalLinks('en');
      } finally {
        pendingRoots.clear();
        isApplying = false;
      }
    });
  }

  function startObserver() {
    if (typeof MutationObserver === 'undefined' || !document.body) return;
    const observer = new MutationObserver((mutations) => {
      if (isApplying || currentLang !== 'en') return;
      mutations.forEach((m) => {
        if (m.type === 'characterData' && m.target) {
          pendingRoots.add(m.target);
        } else if (m.type === 'childList') {
          m.addedNodes.forEach((n) => {
            if (n.nodeType === 1 || n.nodeType === 3) pendingRoots.add(n);
          });
        } else if (m.type === 'attributes' && m.target) {
          pendingRoots.add(m.target);
        }
      });
      if (pendingRoots.size) scheduleFlush();
    });
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['placeholder', 'title', 'aria-label']
    });

    // Watch <title> changes (e.g., article.js scrolling between chapters)
    const titleEl = document.querySelector('title');
    if (titleEl) {
      new MutationObserver(() => {
        if (isApplying) return;
        isApplying = true;
        try { syncDocumentTitle(currentLang); } finally { isApplying = false; }
      }).observe(titleEl, { childList: true, characterData: true, subtree: true });
    }
  }

  function bindToggleButtons() {
    document.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
      if (btn.dataset.i18nBound) return;
      btn.dataset.i18nBound = '1';
      btn.addEventListener('click', () => {
        applyLanguage(currentLang === 'en' ? 'zh' : 'en', true);
      });
    });
  }

  // Expose public API
  window.PluginI18n = {
    getLang: () => currentLang,
    setLang: (lang) => applyLanguage(lang, true),
    toggle: () => applyLanguage(currentLang === 'en' ? 'zh' : 'en', true),
    t: (text) => (currentLang === 'en' ? translateText(text) : text)
  };

  // Run synchronously if DOM body already exists (runs BEFORE page DOMContentLoaded scripts like info.js!)
  if (document.body) {
    applyLanguage(currentLang, false);
    bindToggleButtons();
    startObserver();
  }

  document.addEventListener('DOMContentLoaded', () => {
    applyLanguage(currentLang, false);
    bindToggleButtons();
    startObserver();
  });
})();
