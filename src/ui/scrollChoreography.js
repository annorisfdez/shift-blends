import Lenis from 'lenis';

const CHAPTER_PROGRESS = [0, 0.22, 0.48, 0.64, 0.91];

function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function envelope(p, inStart, inEnd, outStart, outEnd) {
  const enter = smoothstep(inStart, inEnd, p);
  const exit = smoothstep(outStart, outEnd, p);
  return {
    enter,
    exit,
    opacity: enter * (1 - exit)
  };
}

function applyFadeMove(el, opacity, yPx) {
  if (!el) return;
  const visible = opacity > 0.005;
  el.style.opacity = opacity.toFixed(4);
  el.style.setProperty('--fy', `${yPx.toFixed(2)}px`);
  el.style.visibility = visible ? 'visible' : 'hidden';
  el.style.pointerEvents = opacity > 0.05 ? 'auto' : 'none';
}

function applyBreakWipe(figEl, imgEl, p, inStart, inEnd, outStart, outEnd) {
  if (!figEl) return;
  const inT = smoothstep(inStart, inEnd, p);
  const outT = smoothstep(outStart, outEnd, p);
  const active = p >= inStart && p <= outEnd && inT > 0.002 && outT < 0.998;
  const topClip = outT * 100;
  const bottomClip = (1 - inT) * 100;

  figEl.style.opacity = active ? '1' : '0';
  figEl.style.visibility = active ? 'visible' : 'hidden';
  figEl.style.pointerEvents = active ? '' : 'none';
  figEl.style.clipPath = `inset(${topClip.toFixed(2)}% 0 ${bottomClip.toFixed(2)}% 0)`;

  if (imgEl) {
    const span = clamp((p - inStart) / Math.max(0.0001, outEnd - inStart), 0, 1);
    const shift = (0.5 - span) * 6;
    imgEl.style.transform = `translate3d(0, ${shift.toFixed(3)}%, 0) scale(1.08)`;
  }
}

export function initScrollChoreography({ stage } = {}) {
  const spaceEl = document.getElementById('space');
  const stageEl = document.getElementById('stage');
  const uiEl = document.getElementById('ui');
  const hdrEl = document.getElementById('hdr');
  const homeEl = document.getElementById('home');
  const buyPillEl = document.getElementById('buyPill');

  const heroEl = document.getElementById('hero');
  const scrollBtnEl = document.getElementById('scrollBtn');
  const ch2El = document.getElementById('ch2');
  const specs2El = document.getElementById('specs2');
  const brk0El = document.getElementById('brk0');
  const brk0ImgEl = document.getElementById('brk0Img');
  const ch3El = document.getElementById('ch3');
  const ch4El = document.getElementById('ch4');
  const hotspotsEl = document.getElementById('hotspots');
  const brk1El = document.getElementById('brk1');
  const brk1ImgEl = document.getElementById('brk1Img');
  const ch5El = document.getElementById('ch5');

  const moreEl = document.getElementById('more');
  const blendsEl = document.getElementById('blends');
  const aboutEl = document.getElementById('about');
  const footEl = document.getElementById('foot');

  const railEl = document.getElementById('rail');
  const railDots = Array.from(document.querySelectorAll('#rail .rdot'));
  const navLinks = Array.from(document.querySelectorAll('#hdr .nav-link[data-nav]'));

  const lenis = new Lenis({
    duration: 1.15,
    smoothWheel: true
  });

  let currentProgress = 0;
  let activeChapter = 0;
  let rafId = 0;

  function getMaxTrack() {
    if (!spaceEl) return 1;
    return Math.max(1, spaceEl.offsetHeight - window.innerHeight);
  }

  function resolveChapterIndex(p) {
    if (p < 0.145) return 0;
    if (p < 0.34) return 1;
    if (p < 0.555) return 2;
    if (p < 0.77) return 3;
    return 4;
  }

  function updateChoreography() {
    const scrollY = typeof lenis.scroll === 'number' ? lenis.scroll : window.scrollY;
    const maxTrack = getMaxTrack();
    const p = clamp(scrollY / maxTrack, 0, 1);
    currentProgress = p;

    if (stage && typeof stage.setProgress === 'function') {
      stage.setProgress(p);
    }

    // Ch 01 Hero: visible 0..0.11, fades & lifts out 0.09..0.14
    const heroOut = smoothstep(0.09, 0.14, p);
    const heroOp = 1 - heroOut;
    applyFadeMove(heroEl, heroOp, -heroOut * 28);
    applyFadeMove(scrollBtnEl, heroOp, heroOut * 14);

    // Ch 02 The Product: in 0.15..0.19, hold 0.19..0.26, out 0.26..0.29
    const ch2 = envelope(p, 0.15, 0.19, 0.26, 0.29);
    const ch2Y = (1 - ch2.enter) * 24 - ch2.exit * 20;
    applyFadeMove(ch2El, ch2.opacity, ch2Y);
    applyFadeMove(specs2El, ch2.opacity, (1 - ch2.enter) * 18 - ch2.exit * 16);
    if (specs2El) specs2El.style.pointerEvents = 'none';

    // Break 1: 0.29..0.39 (in 0.29..0.32, hold 0.32..0.365, out 0.365..0.395)
    applyBreakWipe(brk0El, brk0ImgEl, p, 0.29, 0.32, 0.365, 0.395);

    // Ch 03 Flavour Notes: in 0.40..0.44, hold 0.44..0.52, out 0.52..0.55
    const ch3 = envelope(p, 0.4, 0.44, 0.52, 0.55);
    applyFadeMove(ch3El, ch3.opacity, (1 - ch3.enter) * 24 - ch3.exit * 20);
    if (stageEl) {
      stageEl.classList.toggle('warm', p >= 0.39 && p <= 0.55);
    }

    // Ch 04 Details 360: in 0.56..0.60, hold 0.60..0.69, out 0.69..0.72
    const ch4 = envelope(p, 0.56, 0.6, 0.69, 0.72);
    applyFadeMove(ch4El, ch4.opacity, (1 - ch4.enter) * 24 - ch4.exit * 20);
    if (hotspotsEl) {
      const hsVisible = ch4.opacity > 0.05;
      hotspotsEl.style.opacity = ch4.opacity.toFixed(4);
      hotspotsEl.style.visibility = ch4.opacity > 0.005 ? 'visible' : 'hidden';
      hotspotsEl.style.pointerEvents = hsVisible ? '' : 'none';
    }
    if (stageEl) {
      stageEl.classList.toggle('inspect', p >= 0.56 && p <= 0.71);
    }

    // Break 2: 0.72..0.82
    applyBreakWipe(brk1El, brk1ImgEl, p, 0.72, 0.75, 0.79, 0.82);

    // Ch 05 Make It Yours: in 0.83..0.87, hold 0.87..0.97, out 0.96..1.0
    const ch5 = envelope(p, 0.83, 0.87, 0.96, 1.0);
    applyFadeMove(ch5El, ch5.opacity, (1 - ch5.enter) * 24 - ch5.exit * 28);

    // Fade #stage & #ui cleanly when scrolling past #space into #more
    const vh = window.innerHeight || 1;
    const moreRect = moreEl ? moreEl.getBoundingClientRect() : null;
    const footRect = footEl ? footEl.getBoundingClientRect() : null;
    const blendsRect = blendsEl ? blendsEl.getBoundingClientRect() : null;
    const aboutRect = aboutEl ? aboutEl.getBoundingClientRect() : null;

    if (moreRect) {
      const hideStageT = clamp((vh * 0.92 - moreRect.top) / (vh * 0.35), 0, 1);
      const stageOpacity = 1 - hideStageT;
      const stageActive = stageOpacity > 0.02;

      if (stageEl) {
        stageEl.style.opacity = stageOpacity.toFixed(4);
        stageEl.style.pointerEvents = stageActive ? '' : 'none';
      }
      if (uiEl) {
        uiEl.style.opacity = stageOpacity.toFixed(4);
        uiEl.style.pointerEvents = stageActive ? '' : 'none';
      }
    }

    // Header bar & section tracking
    const inBreak = (p > 0.295 && p < 0.39) || (p > 0.725 && p < 0.815);
    if (hdrEl) {
      hdrEl.classList.toggle('over-break', inBreak);
      hdrEl.classList.toggle('bar', Boolean(moreRect && moreRect.top <= 84));

      let over = '';
      if (footRect && footRect.top <= 84) {
        over = 'foot';
      } else if (aboutRect && aboutRect.top <= 84) {
        over = 'about';
      } else if (blendsRect && blendsRect.top <= 84) {
        over = 'blends';
      }

      if (over) {
        hdrEl.dataset.over = over;
      } else {
        delete hdrEl.dataset.over;
      }

      navLinks.forEach((link) => {
        link.classList.toggle('active', Boolean(over && link.dataset.nav === over));
      });
    }

    // Buy pill visibility: p > 0.08 and before #foot
    if (buyPillEl) {
      const beforeFoot = !footRect || footRect.top > vh * 0.85;
      buyPillEl.classList.toggle('show', p > 0.08 && beforeFoot);
    }

    // Chapter rail visibility & active dot (hide during full-bleed breaks & Ch5 card)
    if (railEl) {
      const hideRail = inBreak || ch5.opacity > 0.12;
      railEl.style.opacity = hideRail ? '0' : '1';
      railEl.style.pointerEvents = hideRail ? 'none' : 'auto';
    }
    activeChapter = resolveChapterIndex(p);
    railDots.forEach((dot, idx) => {
      const ch = Number(dot.dataset.ch ?? idx);
      const isActive = ch === activeChapter;
      dot.classList.toggle('active', isActive);
      dot.setAttribute('aria-current', isActive ? 'step' : 'false');
    });
  }

  function raf(time) {
    lenis.raf(time);
    updateChoreography();
    rafId = requestAnimationFrame(raf);
  }

  function scrollToTop() {
    lenis.scrollTo(0, { duration: 1.15 });
  }

  function scrollToChapter(index) {
    const idx = clamp(Math.round(index), 0, CHAPTER_PROGRESS.length - 1);
    const targetY = CHAPTER_PROGRESS[idx] * getMaxTrack();
    lenis.scrollTo(targetY, { duration: 1.15 });
  }

  function scrollToElement(target, offset = 0) {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return;
    lenis.scrollTo(el, { offset, duration: 1.15 });
  }

  function setLocked(locked) {
    if (locked) {
      lenis.stop();
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      lenis.start();
    }
  }

  function getChapterProgress() {
    return {
      progress: currentProgress,
      chapter: activeChapter
    };
  }

  // Wire chapter rail clicks
  railDots.forEach((dot, idx) => {
    dot.addEventListener('click', () => {
      const ch = Number(dot.dataset.ch ?? idx);
      scrollToChapter(ch);
    });
  });

  // Wire bottom hero scroll cue
  if (scrollBtnEl) {
    scrollBtnEl.addEventListener('click', () => {
      scrollToChapter(1);
    });
  }

  // Wire logo home link
  if (homeEl) {
    homeEl.addEventListener('click', (e) => {
      e.preventDefault();
      scrollToTop();
    });
  }

  // Wire anchor links to Lenis
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    if (anchor === homeEl) return;
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') {
        e.preventDefault();
        scrollToTop();
        return;
      }
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        scrollToElement(target);
      }
    });
  });

  updateChoreography();
  rafId = requestAnimationFrame(raf);

  return {
    scrollToTop,
    scrollToChapter,
    scrollToElement,
    setLocked,
    getChapterProgress,
    destroy() {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    }
  };
}
