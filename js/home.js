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
  // 首頁 5 秒無人點擊閒置導引：下方四顆導覽鈕依序顯示上下雙線提示吸引注意（不重觸進場動畫）
  // =========================================
  const heroNavLinks = Array.from(document.querySelectorAll('.hero-nav .hero-nav-link'));
  if (heroNavLinks.length) {
    const IDLE_ATTRACT_DELAY_MS = 5000;
    const HIGHLIGHT_HOLD_MS = 750;
    const STEP_INTERVAL_MS = 1150;
    const TRIGGER_EVENTS = ['click', 'pointerdown', 'touchstart', 'keydown'];

    let idleTimerId = null;
    let fadeOutTimerId = null;
    let cycleTimerId = null;
    let activeIdx = 0;

    // 首次進場結束後固定動畫為 none，確保切換雙線高亮時文字不會重複滑入重刷
    heroNavLinks.forEach((link) => {
      link.addEventListener('animationend', (e) => {
        if (e.animationName === 'heroNavSlideIn') {
          link.classList.add('has-entered');
        }
      });
    });

    function clearAttractHighlight() {
      heroNavLinks.forEach((link) => link.classList.remove('is-idle-clicked'));
    }

    function stopAttractSequence() {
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
    }

    function playNextAttractStep() {
      if (document.hidden || menuDrawer?.classList.contains('open')) {
        stopAttractSequence();
        scheduleIdleAttract();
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

    function scheduleIdleAttract() {
      stopAttractSequence();
      activeIdx = 0;
      idleTimerId = window.setTimeout(() => {
        idleTimerId = null;
        playNextAttractStep();
      }, IDLE_ATTRACT_DELAY_MS);
    }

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

    window.addEventListener('pageshow', scheduleIdleAttract);
    scheduleIdleAttract();
  }
});
