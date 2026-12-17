document.addEventListener('DOMContentLoaded', () => {
  const menuBtn = document.getElementById('menu-btn');
  const menuDrawer = document.getElementById('menu-drawer');
  const menuBackdrop = document.getElementById('menu-backdrop');
  const menuCloseBtn = document.getElementById('menu-close-btn');

  function setDrawerOpen(open) {
    if (!menuDrawer || !menuBtn) return;
    menuDrawer.classList.toggle('open', open);
    menuDrawer.setAttribute('aria-hidden', String(!open));
    menuBtn.setAttribute('aria-expanded', String(open));
  }

  menuBtn?.addEventListener('click', () => setDrawerOpen(true));
  menuBackdrop?.addEventListener('click', () => setDrawerOpen(false));
  menuCloseBtn?.addEventListener('click', () => setDrawerOpen(false));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setDrawerOpen(false);
    }
  });

  // =========================================
  // 首頁 5 秒無人點擊閒置導引（B-2：游標移到任一導覽按鈕後即永久停止本次停留的提示）
  // =========================================
  const heroNavLinks = Array.from(document.querySelectorAll('.hero-nav .hero-nav-link'));
  const easterEggWipe = document.getElementById('easter-egg-wipe');
  const easterEggScreen = document.getElementById('easter-egg-screen');

  let stopAttractSequence = () => {};
  let scheduleIdleAttract = () => {};

  if (heroNavLinks.length) {
    const IDLE_ATTRACT_DELAY_MS = 5000;
    const HIGHLIGHT_HOLD_MS = 750;
    const STEP_INTERVAL_MS = 1150;
    const TRIGGER_EVENTS = ['click', 'pointerdown', 'touchstart', 'keydown'];

    let idleTimerId = null;
    let fadeOutTimerId = null;
    let cycleTimerId = null;
    let activeIdx = 0;
    let attractDismissedByHover = false;

    // 首次進場結束後固定動畫為 none，確保切換雙線高亮時文字不會重複滑入重刷
    heroNavLinks.forEach((link) => {
      link.addEventListener('animationend', (e) => {
        if (e.animationName === 'heroNavSlideIn') {
          link.classList.add('has-entered');
        }
      });

      // B-2：只要滑鼠移到任一導覽按鈕，就立即清除雙線提示且本次停留該頁不再恢復
      link.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'touch') return;
        attractDismissedByHover = true;
        stopAttractSequence();
      });
    });

    function clearAttractHighlight() {
      heroNavLinks.forEach((link) => link.classList.remove('is-idle-clicked'));
    }

    stopAttractSequence = function () {
      if (idleTimerId !== null) {
        window.clearTimeout(idleTimerId);
        idleTimerId = null;
      }
      if (fadeOutTimerId !== null) {
        window.clearTimeout(fadeOutTimerId);
        fadeOutTimerId = null;
      }
      if (cycleTimerId !== null) {
        window.clearTimeout(cycleTimerId);
        cycleTimerId = null;
      }
      clearAttractHighlight();
    };

    function playNextAttractStep() {
      if (
        attractDismissedByHover ||
        document.hidden ||
        menuDrawer?.classList.contains('open') ||
        easterEggScreen?.classList.contains('is-revealed')
      ) {
        stopAttractSequence();
        if (!attractDismissedByHover) {
          scheduleIdleAttract();
        }
        return;
      }
      heroNavLinks.forEach((link) => link.classList.add('has-entered'));
      clearAttractHighlight();
      if (fadeOutTimerId !== null) {
        window.clearTimeout(fadeOutTimerId);
        fadeOutTimerId = null;
      }
      const targetLink = heroNavLinks[activeIdx];
      if (targetLink) {
        targetLink.classList.add('is-idle-clicked');
        fadeOutTimerId = window.setTimeout(() => {
          targetLink.classList.remove('is-idle-clicked');
          fadeOutTimerId = null;
        }, HIGHLIGHT_HOLD_MS);
      }
      activeIdx = (activeIdx + 1) % heroNavLinks.length;
      cycleTimerId = window.setTimeout(playNextAttractStep, STEP_INTERVAL_MS);
    }

    scheduleIdleAttract = function () {
      stopAttractSequence();
      if (attractDismissedByHover) return;
      activeIdx = 0;
      idleTimerId = window.setTimeout(() => {
        idleTimerId = null;
        playNextAttractStep();
      }, IDLE_ATTRACT_DELAY_MS);
    };

    TRIGGER_EVENTS.forEach((evt) => {
      document.addEventListener(evt, scheduleIdleAttract, { passive: true, capture: true });
    });

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        scheduleIdleAttract();
      } else {
        stopAttractSequence();
      }
    });

    window.addEventListener('pageshow', (e) => {
      // 從其他頁面返回時重新啟用導引；同頁停留期間則依 B-2 保持關閉
      if (e.persisted) {
        attractDismissedByHover = false;
      }
      scheduleIdleAttract();
    });
    scheduleIdleAttract();
  }

  // =========================================
  // 右下角四圓標誌彩蛋：點第一下顯示「● 關於我們」預備提示，點第二下才白波刷屏進入彩蛋頁
  // =========================================
  const heroLogo = document.querySelector('.hero-logo');
  const heroAboutCue = document.getElementById('hero-about-cue');
  const heroAboutBtn = document.getElementById('hero-about-btn');
  const eggLogoBack = document.getElementById('easter-egg-logo-back');

  if (heroLogo && easterEggScreen) {
    const CONNECT_ANIM_MS = 480;
    const ABOUT_CUE_AUTO_HIDE_MS = 6000; // 第一下浮出「關於我們」小點提示後 6 秒無操作自動收合
    const WIPE_DELAY_MS = 240; // 白波先擴散 240ms，黑底全螢幕畫面緊隨其後刷屏
    const WIPE_COLLAPSE_DELAY_MS = 220; // 返回時黑底先收束 220ms 露出白波，再縮回標誌原點
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scaleProp = 'scale' in heroLogo.style ? 'scale' : 'transform';
    const scaleVal = (v) => (scaleProp === 'scale' ? String(v) : `scale(${v})`);
    let isTransitioning = false;
    let isEggOpen = false;
    let isLogoArmed = false;
    let activeWipeOriginEl = heroLogo;
    let wipeTimerId = null;
    let cueHideTimerId = null;

    function clearCueTimer() {
      if (cueHideTimerId !== null) {
        window.clearTimeout(cueHideTimerId);
        cueHideTimerId = null;
      }
    }

    function disarmLogoCue() {
      clearCueTimer();
      isLogoArmed = false;
      heroLogo.setAttribute('aria-expanded', 'false');
      if (heroAboutCue) {
        heroAboutCue.classList.remove('is-visible');
        heroAboutCue.setAttribute('aria-hidden', 'true');
        heroAboutCue.setAttribute('tabindex', '-1');
      }
    }

    function armLogoCue() {
      clearCueTimer();
      isLogoArmed = true;
      pulseLogoConnect(false);
      if (window.PlugSound) {
        window.PlugSound.play('elecTiny');
      }
      heroLogo.setAttribute('aria-expanded', 'true');
      if (heroAboutCue) {
        heroAboutCue.classList.add('is-visible');
        heroAboutCue.setAttribute('aria-hidden', 'false');
        heroAboutCue.removeAttribute('tabindex');
      }
      cueHideTimerId = window.setTimeout(() => {
        cueHideTimerId = null;
        disarmLogoCue();
      }, ABOUT_CUE_AUTO_HIDE_MS);
    }

    // 右欄互動展開卡片（編輯部卡與製作團隊卡採手風琴互斥展開，抽屜內各區按鈕皆原地互斥點擊亮燈）
    const accordionCards = Array.from(easterEggScreen.querySelectorAll('[data-egg-accordion]'));
    const interactiveChipSelector = '.egg-feature-chip, .egg-staff-chip';

    function resetCardChips(card) {
      if (!card) return;
      card.querySelectorAll(interactiveChipSelector).forEach((chip) => {
        chip.classList.remove('is-active', 'is-sparking');
        chip.setAttribute('aria-pressed', 'false');
      });
    }

    function bindExclusiveChipGroup(chips) {
      if (!chips.length) return;
      chips.forEach((chip) => {
        chip.addEventListener('pointerenter', (e) => {
          if (e.pointerType === 'mouse' && window.PlugSound) {
            window.PlugSound.play('elecHover');
          }
        });

        chip.addEventListener('click', (e) => {
          // 僅在按鈕原地產生波紋擴散、互斥點亮與微電流聲響，絕不導離或切換全站狀態
          const rect = chip.getBoundingClientRect();
          const hasCoord = e.clientX > 0 || e.clientY > 0;
          const rx = hasCoord ? `${e.clientX - rect.left}px` : '50%';
          const ry = hasCoord ? `${e.clientY - rect.top}px` : '50%';
          chip.style.setProperty('--ripple-x', rx);
          chip.style.setProperty('--ripple-y', ry);

          chip.classList.remove('is-sparking');
          void chip.offsetWidth;
          chip.classList.add('is-sparking');

          const nextActive = !chip.classList.contains('is-active');
          // 同組按鈕全部互斥：同一時間僅亮一個，再點同一個則關閉
          chips.forEach((other) => {
            if (other !== chip) {
              other.classList.remove('is-active');
              other.setAttribute('aria-pressed', 'false');
            }
          });
          chip.classList.toggle('is-active', nextActive);
          chip.setAttribute('aria-pressed', String(nextActive));

          if (window.PlugSound) {
            window.PlugSound.play(nextActive ? 'elecTiny' : 'switchOff');
          }
        });

        chip.addEventListener('animationend', () => {
          chip.classList.remove('is-sparking');
        });
      });
    }

    function setAccordionOpen(card, open, withSound = false) {
      if (!card) return;
      const trigger = card.querySelector('.egg-team-trigger');
      const drawer = card.querySelector('.egg-team-drawer');
      if (!trigger || !drawer) return;
      const wasOpen = card.classList.contains('is-open');
      if (wasOpen === open) return;

      if (open) {
        accordionCards.forEach((other) => {
          if (other !== card) setAccordionOpen(other, false, false);
        });
      }

      card.classList.toggle('is-open', open);
      trigger.setAttribute('aria-expanded', String(open));
      drawer.setAttribute('aria-hidden', String(!open));
      if (!open) {
        resetCardChips(card);
      }
      if (withSound && window.PlugSound) {
        window.PlugSound.play(open ? 'switchOn' : 'switchOff');
      }
    }

    function closeAllAccordions() {
      accordionCards.forEach((card) => {
        setAccordionOpen(card, false, false);
        resetCardChips(card);
      });
    }

    accordionCards.forEach((card) => {
      const trigger = card.querySelector('.egg-team-trigger');
      if (trigger) {
        trigger.addEventListener('pointerenter', (e) => {
          if (e.pointerType === 'mouse' && window.PlugSound) {
            window.PlugSound.play('elecHover');
          }
        });

        trigger.addEventListener('click', () => {
          setAccordionOpen(card, !card.classList.contains('is-open'), true);
        });
      }

      bindExclusiveChipGroup(Array.from(card.querySelectorAll('.egg-feature-chip')));
      bindExclusiveChipGroup(Array.from(card.querySelectorAll('.egg-staff-chip')));
    });

    // 創作理念打字機：保留原文字節點供 i18n 翻譯，開啟彩蛋時依序逐字輸入兩段文案
    const conceptTexts = Array.from(
      easterEggScreen.querySelectorAll('.easter-egg-col--concept .egg-body-text')
    );
    const conceptStates = conceptTexts.map((el) => {
      const ghostEl = document.createElement('span');
      ghostEl.className = 'egg-type-ghost';
      while (el.firstChild) {
        ghostEl.appendChild(el.firstChild);
      }

      const liveEl = document.createElement('span');
      liveEl.className = 'egg-type-live';
      liveEl.setAttribute('aria-hidden', 'true');
      liveEl.setAttribute('data-no-i18n', 'true');

      const textSpan = document.createElement('span');
      textSpan.className = 'egg-type-text';

      const caretEl = document.createElement('span');
      caretEl.className = 'egg-type-caret';

      liveEl.appendChild(textSpan);
      liveEl.appendChild(caretEl);
      el.appendChild(ghostEl);
      el.appendChild(liveEl);

      return { ghostEl, textSpan, caretEl };
    });

    let typeTimerId = null;
    let typeRunId = 0;
    let typePhase = 'idle'; // 'idle' | 'typing' | 'done'

    function clearTypeTimer() {
      if (typeTimerId !== null) {
        window.clearTimeout(typeTimerId);
        typeTimerId = null;
      }
    }

    function pauseConceptTypewriter() {
      typeRunId += 1;
      clearTypeTimer();
      conceptStates.forEach((st) => st.caretEl.classList.remove('is-typing'));
    }

    function getGhostTokens(ghostEl) {
      const tokens = [];
      ghostEl.childNodes.forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          tokens.push(...Array.from(node.nodeValue || ''));
        } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'BR') {
          tokens.push('\n');
        } else {
          tokens.push(...Array.from(node.textContent || ''));
        }
      });
      return tokens;
    }

    function renderTypedTokens(container, tokens) {
      container.textContent = '';
      let buffer = '';
      tokens.forEach((tk) => {
        if (tk === '\n') {
          if (buffer) {
            container.appendChild(document.createTextNode(buffer));
            buffer = '';
          }
          container.appendChild(document.createElement('br'));
        } else {
          buffer += tk;
        }
      });
      if (buffer) {
        container.appendChild(document.createTextNode(buffer));
      }
    }

    function resetConceptTypewriter() {
      pauseConceptTypewriter();
      typePhase = 'idle';
      conceptStates.forEach((st) => {
        st.textSpan.textContent = '';
      });
    }

    function showConceptInstant() {
      pauseConceptTypewriter();
      typePhase = 'done';
      conceptStates.forEach((st) => {
        renderTypedTokens(st.textSpan, getGhostTokens(st.ghostEl));
      });
    }

    function startConceptTypewriter(initialDelayMs = 0) {
      if (!conceptStates.length) return;
      if (reduceMotion) {
        showConceptInstant();
        return;
      }

      resetConceptTypewriter();
      const myRunId = typeRunId;
      typePhase = 'typing';

      const isEnglish = document.documentElement.classList.contains('lang-en');
      const baseDelayMs = isEnglish ? 21 : 36;
      const CARET_HOLD_MS = 3000; // 兩段跑完後，橘色游標短線停留 3 秒再淡出
      const PARAGRAPH_PAUSE_MS = 220;

      const typeParagraph = (idx) => {
        if (myRunId !== typeRunId || !isEggOpen) return;
        const st = conceptStates[idx];
        if (!st) {
          typePhase = 'done';
          return;
        }

        const tokens = getGhostTokens(st.ghostEl);
        if (!tokens.length) {
          typeParagraph(idx + 1);
          return;
        }

        let cursor = 0;
        st.caretEl.classList.add('is-typing');

        const step = () => {
          if (myRunId !== typeRunId || !isEggOpen) return;
          cursor += 1;
          renderTypedTokens(st.textSpan, tokens.slice(0, cursor));

          if (cursor >= tokens.length) {
            if (idx + 1 < conceptStates.length) {
              // 第一段完成後短暫停頓，再由第二段接續打字與游標閃爍
              typeTimerId = window.setTimeout(() => {
                if (myRunId !== typeRunId || !isEggOpen) return;
                st.caretEl.classList.remove('is-typing');
                typeParagraph(idx + 1);
              }, PARAGRAPH_PAUSE_MS);
            } else {
              typePhase = 'done';
              typeTimerId = window.setTimeout(() => {
                if (myRunId !== typeRunId) return;
                st.caretEl.classList.remove('is-typing');
                typeTimerId = null;
              }, CARET_HOLD_MS);
            }
            return;
          }

          const ch = tokens[cursor - 1];
          let stepMs = baseDelayMs;
          if (ch === '\n') {
            stepMs += 150;
          } else if (ch === '。' || ch === '.' || ch === '！' || ch === '？' || ch === '!' || ch === '?') {
            stepMs += 195;
          } else if (ch === '，' || ch === '、' || ch === ',' || ch === '」' || ch === '》') {
            stepMs += 90;
          }
          typeTimerId = window.setTimeout(step, stepMs);
        };

        step();
      };

      if (initialDelayMs > 0) {
        typeTimerId = window.setTimeout(() => typeParagraph(0), initialDelayMs);
      } else {
        typeParagraph(0);
      }
    }

    function syncWipeOrigin(originEl = activeWipeOriginEl) {
      const targetEl = originEl && typeof originEl.getBoundingClientRect === 'function' ? originEl : heroLogo;
      const rect = targetEl.getBoundingClientRect();
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      const cx = rect.width ? rect.left + rect.width / 2 : vw * 0.81;
      const cy = rect.height ? rect.top + rect.height / 2 : vh * 0.74;
      const maxRadius = Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy)) + 48;

      [easterEggWipe, easterEggScreen].forEach((el) => {
        if (!el) return;
        el.style.setProperty('--egg-origin-x', `${cx.toFixed(1)}px`);
        el.style.setProperty('--egg-origin-y', `${cy.toFixed(1)}px`);
        el.style.setProperty('--egg-radius', `${Math.ceil(maxRadius)}px`);
      });
    }

    function clearWipeTimer() {
      if (wipeTimerId !== null) {
        window.clearTimeout(wipeTimerId);
        wipeTimerId = null;
      }
    }

    function pulseLogoConnect(withSound = true) {
      if (withSound && window.PlugSound) {
        window.PlugSound.play('logoConnect');
      }
      if (!reduceMotion && heroLogo.animate) {
        heroLogo.animate(
          [
            { [scaleProp]: scaleVal(1) },
            { [scaleProp]: scaleVal(0.78), offset: 0.35 },
            { [scaleProp]: scaleVal(1.06), offset: 0.7 },
            { [scaleProp]: scaleVal(1) }
          ],
          { duration: CONNECT_ANIM_MS, easing: 'ease-out' }
        );
      }
    }

    function openEasterEgg(originEl = heroLogo) {
      if (isTransitioning || isEggOpen) return;
      disarmLogoCue();
      activeWipeOriginEl = originEl || heroLogo;
      isTransitioning = true;
      isEggOpen = true;
      clearWipeTimer();
      stopAttractSequence();
      syncWipeOrigin(activeWipeOriginEl);
      heroAboutBtn?.setAttribute('aria-expanded', 'true');
      pulseLogoConnect(true);

      if (reduceMotion) {
        easterEggWipe?.classList.add('is-wiping');
        easterEggScreen.classList.add('is-revealed');
        easterEggScreen.setAttribute('aria-hidden', 'false');
        showConceptInstant();
        eggLogoBack?.focus();
        isTransitioning = false;
        return;
      }

      // 階段 1：白波先從觸發來源（四圓標誌或左下人頭按鈕）中心擴散刷屏
      resetConceptTypewriter();
      easterEggWipe?.classList.add('is-wiping');
      // 階段 2：240ms 後全螢幕黑底彩蛋畫面緊接圓形刷入，待雙欄淡入時啟動打字機
      wipeTimerId = window.setTimeout(() => {
        wipeTimerId = null;
        if (!isEggOpen) return;
        easterEggScreen.classList.add('is-revealed');
        easterEggScreen.setAttribute('aria-hidden', 'false');
        easterEggScreen.scrollTop = 0;
        startConceptTypewriter(440);
        eggLogoBack?.focus();
        window.setTimeout(() => {
          isTransitioning = false;
        }, 560);
      }, WIPE_DELAY_MS);
    }

    function closeEasterEgg() {
      if (isTransitioning || !isEggOpen) return;
      isTransitioning = true;
      isEggOpen = false;
      clearWipeTimer();
      pauseConceptTypewriter();
      closeAllAccordions();
      syncWipeOrigin(activeWipeOriginEl);
      heroAboutBtn?.setAttribute('aria-expanded', 'false');

      const returnFocusEl = activeWipeOriginEl && typeof activeWipeOriginEl.focus === 'function'
        ? activeWipeOriginEl
        : heroLogo;

      if (reduceMotion) {
        easterEggScreen.classList.remove('is-revealed');
        easterEggScreen.setAttribute('aria-hidden', 'true');
        easterEggWipe?.classList.remove('is-wiping');
        resetConceptTypewriter();
        returnFocusEl?.focus();
        scheduleIdleAttract();
        isTransitioning = false;
        return;
      }

      // 反向刷屏：先將黑底收束回觸發來源露出白波，220ms 後白波再同步縮回原點
      easterEggScreen.classList.remove('is-revealed');
      easterEggScreen.setAttribute('aria-hidden', 'true');

      wipeTimerId = window.setTimeout(() => {
        wipeTimerId = null;
        easterEggWipe?.classList.remove('is-wiping');
        window.setTimeout(() => {
          resetConceptTypewriter();
          returnFocusEl?.focus();
          scheduleIdleAttract();
          isTransitioning = false;
        }, 540);
      }, WIPE_COLLAPSE_DELAY_MS);
    }

    function handleHeroLogoActivate() {
      if (isTransitioning || isEggOpen) return;
      // 點第一下僅喚出「● 關於我們」預備提示；點第二下才正式觸發刷屏進入
      if (!isLogoArmed) {
        armLogoCue();
        return;
      }
      openEasterEgg();
    }

    heroLogo.addEventListener('click', handleHeroLogoActivate);
    heroLogo.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleHeroLogoActivate();
      }
    });

    // 點擊「● 關於我們」提示膠囊本身等同於第二下點擊，直接進入彩蛋頁
    heroAboutCue?.addEventListener('click', () => {
      if (isTransitioning || isEggOpen) return;
      openEasterEgg(heroLogo);
    });

    // 點擊左下角 EN 旁「人頭」關於我們按鈕：直接開啟關於我們頁（並由按鈕原點刷屏展開）
    heroAboutBtn?.addEventListener('click', () => {
      if (isTransitioning || isEggOpen) return;
      openEasterEgg(heroAboutBtn);
    });

    // 點擊頁面其他非標誌／提示區域時自動收合預備提示
    document.addEventListener('click', (e) => {
      if (!isLogoArmed || isEggOpen) return;
      if (e.target.closest('.hero-logo, #hero-about-cue')) return;
      disarmLogoCue();
    });

    eggLogoBack?.addEventListener('click', closeEasterEgg);

    // 點擊彩蛋頁面內非互動區域（空白區、左欄純文字區等）即可返回首頁
    easterEggScreen.addEventListener('click', (e) => {
      if (!isEggOpen || isTransitioning) return;
      if (window.getSelection && window.getSelection().toString()) return;
      if (e.target.closest('#easter-egg-logo-back')) return;
      if (e.target.closest('.egg-team-card, a, button')) return;
      closeEasterEgg();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (isEggOpen) {
          closeEasterEgg();
        } else if (isLogoArmed) {
          disarmLogoCue();
        }
      }
    });

    window.addEventListener('resize', () => {
      if (isEggOpen) syncWipeOrigin();
    });

    window.addEventListener('plugin:langchange', () => {
      if (!isEggOpen) {
        if (typePhase !== 'idle') resetConceptTypewriter();
        return;
      }
      if (reduceMotion || typePhase === 'done') {
        showConceptInstant();
      } else if (typePhase === 'typing') {
        startConceptTypewriter(0);
      }
    });
  }
});
