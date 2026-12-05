document.addEventListener('DOMContentLoaded', () => {
  // =========================================
  // 1. 7 題小測驗題庫 (完全對應 Figma 4-2 關卡 1 ～ 關卡 7)
  // =========================================
  // 題庫：共 11 題，每次遊戲隨機抽 7 題
  const QUESTION_BANK = [
    {
      id: 1,
      question: '如果要去英國旅行，請問當地是哪一型轉接頭？',
      kind: 'image',
      correct: 'B',
      options: [
        { key: 'A', label: 'TYPE-I', img: './img/plug-type-I.png' },
        { key: 'B', label: 'TYPE-G', img: './img/plug-type-G.png' },
        { key: 'C', label: 'TYPE-F', img: './img/plug-type-F.png' }
      ],
      explanation: '英國標準為品字形三方腳 Type-G（BS 1363），內建保險絲且具高安全防護設計。'
    },
    {
      id: 2,
      question: '請問義大利的插座是哪一型的？',
      kind: 'image',
      correct: 'A',
      options: [
        { key: 'A', label: 'TYPE-L', img: './img/plug-type-L.png' },
        { key: 'B', label: 'TYPE-J', img: './img/plug-type-J.png' },
        { key: 'C', label: 'TYPE-G', img: './img/plug-type-G.png' }
      ],
      explanation: '義大利主要使用三根圓腳呈「一」字型直線排列的 Type-L（CEI 23-16/VII）。'
    },
    {
      id: 3,
      question: '請問澳洲用的是哪一類型的插頭？',
      kind: 'image',
      correct: 'A',
      options: [
        { key: 'A', label: 'TYPE-I', img: './img/plug-type-I.png' },
        { key: 'B', label: 'TYPE-L', img: './img/plug-type-L.png' },
        { key: 'C', label: 'TYPE-G', img: './img/plug-type-G.png' }
      ],
      explanation: '澳洲與紐西蘭使用八字型扁腳搭配垂直接地腳的 Type-I（NZS 3112）。'
    },
    {
      id: 4,
      question: 'Type-F 又稱 Schuko，下面哪個國家也使用這一類型的插座？',
      kind: 'text',
      questionImg: './img/plug-type-F.png',
      correct: 'A',
      options: [
        { key: 'A', label: '韓國' },
        { key: 'B', label: '英國' },
        { key: 'C', label: '日本' }
      ],
      explanation: 'Type-F（Schuko / CEE 7/4）除德國、西班牙、瑞典等歐洲國家外，韓國亦廣泛使用。'
    },
    {
      id: 5,
      question: '把插腳較細的 Type-C 插進長得很像的 Type-E/F 插座使用，最容易發生什麼危險？',
      kind: 'text',
      correct: 'A',
      options: [
        { key: 'A', label: '接觸不良、鬆動發熱甚至起火' },
        { key: 'B', label: '電壓自動升高兩倍' },
        { key: 'C', label: '插座卡死完全無法拔出' }
      ],
      explanation: 'Type-C 插腳直徑（4.0mm）較 Type-E/F（4.8mm）細，且僅限低電流（2.5A），高功率或鬆動使用極易過熱危險。'
    },
    {
      id: 6,
      question: '印度的插座有 Type-D 或 Type-M，兩者外觀相同但無法互相使用，請問差別在哪裡？',
      kind: 'text',
      correct: 'A',
      options: [
        { key: 'A', label: '插腳粗細與尺寸大小不同' },
        { key: 'B', label: '分別為圓腳與扁平腳設計' },
        { key: 'C', label: '適用電壓不同（110V 與 220V）' }
      ],
      explanation: 'Type-D（5–6A）與 Type-M（15A）雖同為舊英式三角圓柱佈局，但 Type-M 明顯更粗大更寬，完全互不相容。'
    },
    {
      id: 7,
      question: '請問臺灣常見的插座是哪二型？',
      kind: 'text',
      correct: 'A',
      options: [
        { key: 'A', label: 'TYPE-A、B' },
        { key: 'B', label: 'TYPE-A、C' },
        { key: 'C', label: 'TYPE-B、F' }
      ],
      explanation: '臺灣主要使用無接地雙扁腳 Type-A 與附圓形接地腳的三孔 Type-B 插座。'
    },
    {
      id: 8,
      question: '請問瑞士的插座是哪一型？',
      kind: 'image',
      correct: 'B',
      options: [
        { key: 'A', label: 'TYPE-L', img: './img/plug-type-L.png' },
        { key: 'B', label: 'TYPE-J', img: './img/plug-type-J.png' },
        { key: 'C', label: 'TYPE-F', img: './img/plug-type-F.png' }
      ],
      explanation: '瑞士使用三根圓腳的 Type-J，中間的接地腳稍微偏離中線；雙圓腳的 Type-C 插頭也能插進瑞士插座。'
    },
    {
      id: 9,
      question: '吹風機上只標示「110V」，要帶去英國使用，只帶轉接頭可以嗎？',
      kind: 'text',
      correct: 'C',
      options: [
        { key: 'A', label: '可以，轉接頭會自動轉換電壓' },
        { key: 'B', label: '可以，只要把吹風機開到最小檔' },
        { key: 'C', label: '不行，還需要搭配變壓器' }
      ],
      explanation: '轉接頭只改變插頭形狀，不會改變電壓。英國是 230V，只支援 110V 的電器直接插上可能燒壞，要搭配變壓器，或改帶標示 100–240V 的電器。'
    },
    {
      id: 10,
      question: '手機充電器上標示「INPUT：100–240V ～ 50/60Hz」，代表什麼？',
      kind: 'text',
      correct: 'A',
      options: [
        { key: 'A', label: '全世界大部分國家的電壓都能用，只要注意插頭形狀' },
        { key: 'B', label: '只能在 100V 的日本使用' },
        { key: 'C', label: '一定要搭配變壓器才能出國使用' }
      ],
      explanation: '這是國際通用電壓的標示，100V 到 240V 都能正常運作，出國只要準備對應的轉接頭，不需要變壓器。'
    },
    {
      id: 11,
      question: '巴西的 Type-N 插座跟大多數國家不一樣，插上電器前要先確認什麼？',
      kind: 'text',
      questionImg: './img/plug-type-N.png',
      correct: 'B',
      options: [
        { key: 'A', label: '插座是不是附有獨立開關' },
        { key: 'B', label: '當地牆壁是 127V 還是 220V' },
        { key: 'C', label: '插座的接地腳是朝上還是朝下' }
      ],
      explanation: '巴西是少數全國同時有 127V 和 220V 電網的國家，插進 Type-N 插座前，要先確認當地牆壁的電壓。'
    }
  ];

  // 每一局的題數，以及這一局抽到的題目
  const QUIZ_LENGTH = 7;
  let QUESTIONS = [];

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // 開新的一局：從題庫隨機抽 7 題（firstId 有給的話，那題固定排第一，預覽用）
  function startNewRound(firstId) {
    const first = QUESTION_BANK.find((q) => q.id === firstId);
    const rest = shuffle(QUESTION_BANK.filter((q) => q !== first));
    QUESTIONS = (first ? [first, ...rest] : rest).slice(0, QUIZ_LENGTH);
    state.currentIndex = 0;
    state.answers = new Array(QUESTIONS.length).fill(null);
  }

  // =========================================
  // 2. DOM 元素參照
  // =========================================
  const stages = {
    intro: document.getElementById('stage-intro'),
    question: document.getElementById('stage-question'),
    loading: document.getElementById('stage-loading'),
    result: document.getElementById('stage-result')
  };

  // 側邊選單
  const menuBtn = document.getElementById('menu-btn');
  const menuDrawer = document.getElementById('menu-drawer');
  const menuBackdrop = document.getElementById('menu-backdrop');
  const menuCloseBtn = document.getElementById('menu-close-btn');

  // 4-1 說明頁
  const btnStartQuiz = document.getElementById('btn-start-quiz');

  // 4-2 關卡頁
  const questionIndexNum = document.getElementById('question-index-num');
  const questionProgress = document.getElementById('question-progress');
  const questionText = document.getElementById('question-text');
  const questionVisual = document.getElementById('question-visual');
  const questionVisualImg = document.getElementById('question-visual-img');
  const optionsRow = document.getElementById('options-row');
  const quizHint = document.getElementById('quiz-hint');
  const btnPrev = document.getElementById('btn-prev');
  const btnPrevLabel = document.getElementById('btn-prev-label');
  const btnNext = document.getElementById('btn-next');
  const btnNextLabel = document.getElementById('btn-next-label');
  const quizFeedback = document.getElementById('quiz-feedback');
  const feedbackVerdict = document.getElementById('feedback-verdict');
  const feedbackAnswer = document.getElementById('feedback-answer');
  const feedbackExplain = document.getElementById('feedback-explain');

  // 4-3 加載中
  const loadingBarFill = document.getElementById('loading-bar-fill');
  const loadingPercent = document.getElementById('loading-percent');

  // 結算頁
  const resultScorePill = document.getElementById('result-score-pill');
  const resultGradeLetters = document.getElementById('result-grade-letters');
  const resultSubhead = document.getElementById('result-subhead');
  const resultDetail = document.getElementById('result-detail');
  let detailCards = [];
  const resultDots = document.getElementById('result-dots');
  const btnPlayAgain = document.getElementById('btn-playagain');

  // =========================================
  // 3. 測驗狀態
  // =========================================
  const state = {
    currentIndex: 0,
    answers: new Array(QUIZ_LENGTH).fill(null),
    loadingTimer: null,
    loadingFinishTimer: null
  };

  // =========================================
  // 4. 階段切換控制 (4-1 / 4-2 / 4-3 / 結算)
  // =========================================
  function showStage(stageName) {
    document.body.dataset.stage = stageName;
    Object.entries(stages).forEach(([key, el]) => {
      el.classList.toggle('is-active', key === stageName);
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  let hintTimer = null;
  let nudgeTimer = null;

  function showHint(message) {
    quizHint.textContent = message;
    quizHint.classList.add('is-visible');
    clearTimeout(hintTimer);
    hintTimer = setTimeout(clearHint, 2500);
  }

  function clearHint() {
    clearTimeout(hintTimer);
    quizHint.textContent = '';
    quizHint.classList.remove('is-visible');
  }

  // 還沒選答案時 NEXT 變淡
  function updateNextLock() {
    const locked = !state.answers[state.currentIndex];
    btnNext.classList.toggle('is-locked', locked);
    btnNext.setAttribute('aria-disabled', String(locked));
  }

  // 沒選就按 NEXT：選項晃一下
  function nudgeOptions() {
    optionsRow.classList.remove('needs-answer');
    void optionsRow.offsetWidth; // 重新觸發動畫
    optionsRow.classList.add('needs-answer');
    clearTimeout(nudgeTimer);
    nudgeTimer = setTimeout(() => optionsRow.classList.remove('needs-answer'), 700);
  }

  // 選完答案：鎖住選項、標出正確答案，並在右下顯示解析
  function optionLabel(q, key) {
    const opt = q.options.find((o) => o.key === key);
    return opt ? `${key}・${opt.label}` : key;
  }

  let revealTimer = null; // 保留給 renderQuestion / hideAnswerResult 清除用

  // 顯示作答結果（選項卡不再標記右上角圈圈／叉叉，僅透過卡面高亮與下方回饋列顯示對錯）
  function showAnswerResult(index) {
    const q = QUESTIONS[index];
    const chosenKey = state.answers[index];
    const isCorrect = chosenKey === q.correct;

    clearTimeout(revealTimer);
    optionsRow.classList.add('is-answered');
    optionsRow.querySelectorAll('.option-card').forEach((btn) => {
      const key = btn.dataset.optionKey;
      const isAnswer = key === q.correct;
      btn.classList.toggle('is-selected', isAnswer);
      btn.classList.toggle('is-wrong', key === chosenKey && !isCorrect);
      btn.setAttribute('aria-checked', String(key === chosenKey));
      btn.setAttribute('aria-disabled', 'true');
    });

    // 答對顯示粗圓環「○ 答對」（CSS 幾何圓圈以對齊粗體字重）、答錯顯示「✕ 答錯」
    feedbackVerdict.innerHTML = isCorrect
      ? '<span class="verdict-circle" aria-hidden="true"></span>答對'
      : '✕ 答錯';
    feedbackVerdict.classList.toggle('is-wrong', !isCorrect);
    feedbackAnswer.textContent = `正確答案　${optionLabel(q, q.correct)}`;
    feedbackExplain.textContent = q.explanation;
    quizFeedback.classList.add('is-visible');
  }

  function hideAnswerResult() {
    clearTimeout(revealTimer);
    optionsRow.classList.remove('is-answered');
    quizFeedback.classList.remove('is-visible');
  }

  // =========================================
  // 5. 4-2 關卡渲染
  // =========================================
  function renderQuestion(index) {
    const q = QUESTIONS[index];
    const selectedKey = state.answers[index];

    clearHint();
    // 題號用「這一局的第幾題」，不是題庫編號
    questionIndexNum.textContent = String(index + 1);
    questionProgress.textContent = `${index + 1} / ${QUESTIONS.length}`;
    questionText.textContent = q.question;

    if (q.questionImg) {
      questionVisualImg.src = q.questionImg;
      questionVisual.hidden = false;
    } else {
      questionVisual.hidden = true;
    }

    optionsRow.innerHTML = q.options
      .map((opt) => {
        const isSelected = selectedKey === opt.key;
        const isImage = q.kind === 'image';
        return `
          <button
            type="button"
            class="option-card ${isImage ? 'is-image-option' : ''} ${isSelected ? 'is-selected' : ''}"
            data-option-key="${opt.key}"
            role="radio"
            aria-checked="${isSelected}"
          >
            <div class="option-head">
              <span class="option-letter">${opt.key}</span>
              <span class="option-underline" aria-hidden="true"></span>
              ${isImage ? `<span class="option-sublabel">${opt.label}</span>` : ''}
            </div>
            ${
              isImage
                ? `<div class="option-plug-wrap"><img src="${opt.img}" alt="選項 ${opt.key} ${opt.label}" class="option-plug-img"></div>`
                : `<span class="option-text">${opt.label}</span>`
            }
          </button>
        `;
      })
      .join('');

    // 第一題顯示 BACK（回 4-1），其餘顯示 PREV；最後一題顯示 END（進 4-3）
    btnPrevLabel.textContent = index === 0 ? 'BACK' : 'PREV';
    btnPrev.setAttribute('aria-label', index === 0 ? '返回測驗說明頁' : '回到上一題');

    const isLast = index === QUESTIONS.length - 1;
    btnNextLabel.textContent = isLast ? 'END' : 'NEXT';
    btnNext.setAttribute('aria-label', isLast ? '完成測驗並查看結果' : '前往下一題');
    updateNextLock();

    // 回到已作答的題目時，直接顯示當時的對錯與解析（不再閃框）
    clearTimeout(revealTimer);
    if (selectedKey) {
      showAnswerResult(index);
    } else {
      hideAnswerResult();
    }
  }

  // =========================================
  // 6. 4-3 加載動畫與 4-4 等級結算
  // =========================================
  const LOADING_SEG_COUNT = 20;
  const MIN_LOADING_MS = 800;                     // 全站 Loading 最短不得小於 0.8s
  const QUIZ_LOADING_MS = Math.max(MIN_LOADING_MS, 3000); // 隨堂考結算 Loading 延長至 3s

  function ensureLoadingSegments() {
    if (!loadingBarFill) return [];
    if (loadingBarFill.children.length !== LOADING_SEG_COUNT) {
      loadingBarFill.innerHTML = Array.from(
        { length: LOADING_SEG_COUNT },
        () => '<span class="loading-seg"></span>'
      ).join('');
    }
    return Array.from(loadingBarFill.children);
  }

  function clearLoadingTimers() {
    if (state.loadingTimer) {
      cancelAnimationFrame(state.loadingTimer);
      state.loadingTimer = null;
    }
    if (state.loadingFinishTimer) {
      clearTimeout(state.loadingFinishTimer);
      state.loadingFinishTimer = null;
    }
  }

  function startLoadingAndFinish(loopPreview = false, durationMs = QUIZ_LOADING_MS) {
    clearLoadingTimers();

    const safeDuration = Math.max(MIN_LOADING_MS, durationMs);
    showStage('loading');
    const segments = ensureLoadingSegments();
    segments.forEach((seg) => seg.classList.remove('is-lit'));
    loadingPercent.textContent = '0%';

    const startAt = performance.now();
    let lastLit = -1;
    let lastPct = -1;

    function tick(now) {
      const ratio = Math.min(1, (now - startAt) / safeDuration);
      const progress = Math.round(ratio * 100);
      const litCount = Math.floor(ratio * LOADING_SEG_COUNT);

      if (litCount !== lastLit) {
        lastLit = litCount;
        segments.forEach((seg, idx) => {
          seg.classList.toggle('is-lit', idx < litCount);
        });
      }
      if (progress !== lastPct) {
        lastPct = progress;
        loadingPercent.textContent = `${progress}%`;
      }

      if (ratio < 1) {
        state.loadingTimer = requestAnimationFrame(tick);
      } else {
        state.loadingTimer = null;
        segments.forEach((seg) => seg.classList.add('is-lit'));
        loadingPercent.textContent = '100%';
        state.loadingFinishTimer = setTimeout(() => {
          state.loadingFinishTimer = null;
          if (loopPreview) {
            startLoadingAndFinish(true, safeDuration);
          } else {
            renderResult();
          }
        }, loopPreview ? 700 : 240);
      }
    }

    state.loadingTimer = requestAnimationFrame(tick);
  }

  function buildGradeVisual(grade) {
    // 優先使用專案現有的幾何字母圖檔（G/O/D、F/A/I/L）；PASS 以相容幾何字體呈現
    if (grade === 'GOOD') {
      return ['G', 'O', 'O', 'D']
        .map((ch) => `<img src="./img/letter-${ch}.png" alt="${ch}">`)
        .join('');
    }
    if (grade === 'FAIL') {
      return ['F', 'A', 'I', 'L']
        .map((ch) => `<img src="./img/letter-${ch}.png" alt="${ch}">`)
        .join('');
    }
    return '<span>PASS</span>';
  }

  function renderResult() {
    let score = 0;
    QUESTIONS.forEach((q, idx) => {
      if (state.answers[idx] === q.correct) {
        score += 1;
      }
    });

    let grade = 'FAIL';
    let subhead = '還差一點點！建議先逛逛插頭圖鑑熟悉各國規格，再回來挑戰一次。';
    if (score >= 6) {
      grade = 'GOOD';
      subhead = '太厲害了！你對各國插座規格與用電安全瞭若指掌，放心展開國際旅程吧！';
    } else if (score >= 3) {
      grade = 'PASS';
      subhead = '表現不錯！你已掌握基本用電安全觀念，出國前再複習幾題易混淆規格會更萬無一失。';
    }

    resultScorePill.textContent = `答對 ${score} / ${QUESTIONS.length} 題`;
    resultGradeLetters.innerHTML = buildGradeVisual(grade);
    resultSubhead.textContent = subhead;

    // 每一題做成一張解析卡片，圈圈只負責切換
    detailCards = QUESTIONS.map((q, idx) => {
      const userKey = state.answers[idx];
      const isCorrect = userKey === q.correct;
      const answerTile = (key, role) => {
        const opt = q.options.find((o) => o.key === key);
        const label = role === 'mine' ? '你選' : '正確';
        if (!opt) return `<div class="tip-tile is-${role}"><span class="tip-tile-label">${label}</span><span class="tip-tile-name">未作答</span></div>`;
        const visual = opt.img ? `<img src="${opt.img}" alt="" class="tip-tile-img">` : '';
        return `
          <div class="tip-tile is-${role}">
            <span class="tip-tile-label">${label}</span>
            ${visual}
            <span class="tip-tile-name">${key}・${opt.label}</span>
          </div>`;
      };
      const tiles = isCorrect
        ? answerTile(userKey, 'right')
        : answerTile(userKey, 'mine') + '<span class="tip-arrow" aria-hidden="true">→</span>' + answerTile(q.correct, 'right');
      const questionImg = q.questionImg ? `<img src="${q.questionImg}" alt="" class="tip-q-img">` : '';
      return `
        <div class="detail-card ${isCorrect ? 'is-correct' : 'is-wrong'}">
          <div class="detail-text">
            <div class="dot-tip-title">第 ${idx + 1} 題　<b>${isCorrect ? '<span class="verdict-circle" aria-hidden="true"></span>答對' : '✕ 答錯'}</b></div>
            <div class="dot-tip-q">${questionImg}<span>${q.question}</span></div>
            <p class="dot-tip-explain">${q.explanation}</p>
          </div>
          <div class="tip-tiles">${tiles}</div>
        </div>`;
    });

    // 7 個圈圈：答對實心、答錯空心
    resultDots.innerHTML = QUESTIONS.map((q, idx) => {
      const isCorrect = state.answers[idx] === q.correct;
      return `
        <button type="button" class="result-dot ${isCorrect ? 'is-correct' : 'is-wrong'}"
          data-index="${idx}" aria-label="第 ${idx + 1} 題，${isCorrect ? '答對' : '答錯'}" aria-controls="result-detail">
          <span class="dot-num">${idx + 1}</span>
        </button>
      `;
    }).join('');

    // 預設先顯示第一題答錯的；全對就顯示第 1 題
    const firstWrong = QUESTIONS.findIndex((q, idx) => state.answers[idx] !== q.correct);
    showDetail(firstWrong === -1 ? 0 : firstWrong);

    showStage('result');
  }

  function resetQuiz() {
    clearLoadingTimers();
    startNewRound();
    showStage('intro');
  }

  // =========================================
  // 7. 互動事件綁定
  // =========================================
  btnStartQuiz.addEventListener('click', () => {
    startNewRound();
    renderQuestion(0);
    showStage('question');
  });

  optionsRow.addEventListener('click', (e) => {
    const card = e.target.closest('.option-card');
    if (!card) return;
    // 每題只能作答一次，選了就鎖住
    if (state.answers[state.currentIndex]) return;
    const chosenKey = card.dataset.optionKey;
    state.answers[state.currentIndex] = chosenKey;
    clearHint();

    optionsRow.classList.remove('needs-answer');
    showAnswerResult(state.currentIndex, true);
    updateNextLock();
  });

  btnPrev.addEventListener('click', () => {
    if (state.currentIndex === 0) {
      showStage('intro');
    } else {
      state.currentIndex -= 1;
      renderQuestion(state.currentIndex);
    }
  });

  btnNext.addEventListener('click', () => {
    if (!state.answers[state.currentIndex]) {
      showHint('先選一個答案');
      nudgeOptions();
      return;
    }

    if (state.currentIndex < QUESTIONS.length - 1) {
      state.currentIndex += 1;
      renderQuestion(state.currentIndex);
    } else {
      startLoadingAndFinish();
    }
  });

  btnPlayAgain.addEventListener('click', resetQuiz);

  // 滑過、鍵盤移到、或點一下圈圈（手機），下方解析卡片就換成那一題
  function showDetail(idx) {
    if (!detailCards[idx]) return;
    resultDetail.innerHTML = detailCards[idx];
    resultDots.querySelectorAll('.result-dot').forEach((d) => {
      const active = Number(d.dataset.index) === idx;
      d.classList.toggle('is-active', active);
      d.setAttribute('aria-pressed', String(active));
    });
  }

  ['mouseover', 'focusin', 'click'].forEach((type) => {
    resultDots.addEventListener(type, (e) => {
      const dot = e.target.closest('.result-dot');
      if (dot && !dot.classList.contains('is-active')) showDetail(Number(dot.dataset.index));
    });
  });

  // 側邊選單開關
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

  // 支援網址參數直接預覽特定階段（例如 ?stage=loading 或 ?q=4）
  startNewRound();

  const params = new URLSearchParams(window.location.search);
  const stageParam = params.get('stage');
  const qParam = Number(params.get('q'));
  if (stageParam === 'loading') {
    startLoadingAndFinish(params.get('loop') === '1');
  } else if (Number.isInteger(qParam) && qParam >= 1 && qParam <= QUESTION_BANK.length) {
    // ?q=8 → 預覽題庫第 8 題（排在這一局的第 1 題）
    startNewRound(qParam);
    renderQuestion(0);
    showStage('question');
  } else {
    showStage('intro');
  }
});
