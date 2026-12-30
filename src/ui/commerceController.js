import { BRAND, FORMATS, BLEND_ORDER, BLENDS } from '../data/blends.js';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatMoney(amount) {
  return `${BRAND.currency}${amount}`;
}

export function initCommerceController({ stage, scroll, thumbnails } = {}) {
  let thumbMap = thumbnails || (stage?.renderAllThumbnails ? stage.renderAllThumbnails() : {}) || {};

  const state = {
    activeBlend: 'clarity',
    ch5Format: 'loose',
    ch5Qty: 1,
    drFormat: 'loose',
    drQty: 1,
    activeNoteIdx: null,
    activeHotspot: null,
    cart: [],
    openOverlay: null
  };

  let switchToken = 0;
  let addAnimTimer = 0;
  let toastTimer = 0;

  // DOM Elements
  const swcEl = document.getElementById('swc');
  const modeListEl = document.getElementById('modeList');
  const modeListBodyEl = document.getElementById('modeListBody');
  const swCoverEl = document.getElementById('swCover');

  const buyPillEl = document.getElementById('buyPill');
  const buyPillNameEl = document.getElementById('buyPillName');
  const buyPillPriceEl = document.getElementById('buyPillPrice');
  const cartBtnEl = document.getElementById('cartBtn');
  const badgeEl = document.getElementById('badge');

  const mswEl = document.getElementById('msw');
  const mswKnobEl = document.getElementById('mswKnob');
  const mswBtnsEl = document.getElementById('mswBtns');
  const mswLabelsEl = document.getElementById('mswLabels');

  const heroTitleEl = document.getElementById('heroTitle');
  const heroLedeEl = document.getElementById('heroLede');
  const heroCtaEl = document.getElementById('heroCta');
  const heroCtaTextEl = document.getElementById('heroCtaText');
  const heroPriceEl = document.getElementById('heroPrice');
  const heroWeightEl = document.getElementById('heroWeight');

  const ch2TitleEl = document.getElementById('ch2Title');
  const ch2LineEl = document.getElementById('ch2Line');
  const specs2El = document.getElementById('specs2');

  const brk0El = document.getElementById('brk0');
  const brk0ImgEl = document.getElementById('brk0Img');
  const brk0SmallEl = document.getElementById('brk0Small');
  const brk0TitleEl = document.getElementById('brk0Title');

  const ch3TitleEl = document.getElementById('ch3Title');
  const ch3LineEl = document.getElementById('ch3Line');
  const ch3NotesEl = document.getElementById('ch3Notes');

  const turnLEl = document.getElementById('turnL');
  const turnREl = document.getElementById('turnR');
  const hotspotsEl = document.getElementById('hotspots');
  const detailEl = document.getElementById('detail');
  const detailKEl = document.getElementById('detailK');
  const detailTEl = document.getElementById('detailT');
  const detailPEl = document.getElementById('detailP');
  const detailBackEl = document.getElementById('detailBack');

  const brk1El = document.getElementById('brk1');
  const brk1ImgEl = document.getElementById('brk1Img');
  const brk1SmallEl = document.getElementById('brk1Small');
  const brk1TitleEl = document.getElementById('brk1Title');

  const ch5PickEl = document.getElementById('ch5Pick');
  const ch5TitleEl = document.getElementById('ch5Title');
  const ch5FactsEl = document.getElementById('ch5Facts');
  const ch5PriceEl = document.getElementById('ch5Price');
  const ch5WeightEl = document.getElementById('ch5Weight');
  const ch5FormatEl = document.getElementById('ch5Format');
  const ch5MinusEl = document.getElementById('ch5Minus');
  const ch5QtyEl = document.getElementById('ch5Qty');
  const ch5PlusEl = document.getElementById('ch5Plus');
  const addswEl = document.getElementById('addsw');
  const addswPriceEl = document.getElementById('addswPrice');

  const rangeGridEl = document.getElementById('rangeGrid');
  const footModesEl = document.getElementById('footModes');
  const footCartBtnEl = document.getElementById('footCartBtn');

  const backdropEl = document.getElementById('backdrop');

  const productEl = document.getElementById('product');
  const drKickerEl = document.getElementById('drKicker');
  const drCloseEl = document.getElementById('drClose');
  const drPickEl = document.getElementById('drPick');
  const drTitleEl = document.getElementById('drTitle');
  const drTagEl = document.getElementById('drTag');
  const drPriceEl = document.getElementById('drPrice');
  const drWeightEl = document.getElementById('drWeight');
  const drDescEl = document.getElementById('drDesc');
  const drSpecsEl = document.getElementById('drSpecs');
  const drFormatEl = document.getElementById('drFormat');
  const drMinusEl = document.getElementById('drMinus');
  const drQtyEl = document.getElementById('drQty');
  const drPlusEl = document.getElementById('drPlus');
  const drAddEl = document.getElementById('drAdd');
  const drAddPriceEl = document.getElementById('drAddPrice');
  const drBrewEl = document.getElementById('drBrew');

  const cartEl = document.getElementById('cart');
  const cartCloseEl = document.getElementById('cartClose');
  const cartItemsEl = document.getElementById('cartItems');
  const cartEmptyEl = document.getElementById('cartEmpty');
  const cartBrowseEl = document.getElementById('cartBrowse');
  const cartFootEl = document.getElementById('cartFoot');
  const cartShipHintEl = document.getElementById('cartShipHint');
  const cartSubEl = document.getElementById('cartSub');
  const cartDelEl = document.getElementById('cartDel');
  const cartTotEl = document.getElementById('cartTot');
  const checkoutBtnEl = document.getElementById('checkoutBtn');

  const toastEl = document.getElementById('toast');
  const toastTextEl = document.getElementById('toastText');
  const toastBtnEl = document.getElementById('toastBtn');

  const ckEl = document.getElementById('ck');
  const ckBannerEl = document.querySelector('.ck-banner');
  const ckBackEl = document.getElementById('ckBack');
  const ckAutofillEl = document.getElementById('ckAutofill');
  const ckGridEl = document.getElementById('ckGrid');
  const ckFormEl = document.getElementById('ckForm');
  const ckEmailEl = document.getElementById('ckEmail');
  const ckNameEl = document.getElementById('ckName');
  const ckAddrEl = document.getElementById('ckAddr');
  const ckCityEl = document.getElementById('ckCity');
  const ckZipEl = document.getElementById('ckZip');
  const ckCardEl = document.getElementById('ckCard');
  const ckExpEl = document.getElementById('ckExp');
  const ckCvcEl = document.getElementById('ckCvc');
  const ckItemsEl = document.getElementById('ckItems');
  const ckSubEl = document.getElementById('ckSub');
  const ckDelEl = document.getElementById('ckDel');
  const ckTotEl = document.getElementById('ckTot');
  const ckDoneEl = document.getElementById('ckDone');
  const ckDoneMsgEl = document.getElementById('ckDoneMsg');
  const ckResetEl = document.getElementById('ckReset');

  function getThumb(blendId) {
    return thumbMap[blendId] || '';
  }

  function applyTheme(blend) {
    document.documentElement.dataset.mode = blend.id;
    Object.entries(blend.theme).forEach(([prop, value]) => {
      document.documentElement.style.setProperty(prop, value);
    });
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta && blend.theme['--st1']) {
      themeMeta.setAttribute('content', blend.theme['--st1']);
    }
    document.title = `SHIFT. ${blend.name} | A concept by Kinetik Lab`;
  }

  function buildHeroSwitcher() {
    if (mswBtnsEl) {
      mswBtnsEl.innerHTML = BLEND_ORDER.map((id) => {
        const b = BLENDS[id];
        return `<button type="button" class="msw-btn" role="radio" data-blend="${b.id}" aria-label="${escapeHtml(b.short)}" aria-checked="${b.id === state.activeBlend}">
          <i style="background:${b.dotColor}"></i>
        </button>`;
      }).join('');

      mswBtnsEl.querySelectorAll('button[data-blend]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectBlend(btn.dataset.blend, { animated: true });
        });
      });
    }

    if (mswLabelsEl) {
      mswLabelsEl.innerHTML = BLEND_ORDER.map((id) => {
        const b = BLENDS[id];
        return `<button type="button" class="msw-lbl" data-blend="${b.id}">${escapeHtml(b.short)}</button>`;
      }).join('');

      mswLabelsEl.querySelectorAll('[data-blend]').forEach((lbl) => {
        lbl.addEventListener('click', () => {
          selectBlend(lbl.dataset.blend, { animated: true });
        });
      });
    }
  }

  function syncHeroSwitcher() {
    const idx = Math.max(0, BLEND_ORDER.indexOf(state.activeBlend));
    if (mswBtnsEl) {
      const btns = Array.from(mswBtnsEl.querySelectorAll('button[data-blend]'));
      btns.forEach((btn) => {
        const active = btn.dataset.blend === state.activeBlend;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-checked', String(active));
      });

      if (mswKnobEl) {
        mswKnobEl.style.setProperty('--idx', String(idx));
        mswKnobEl.style.transform = '';
      }
    }

    if (mswLabelsEl) {
      mswLabelsEl.querySelectorAll('[data-blend]').forEach((lbl) => {
        lbl.classList.toggle('active', lbl.dataset.blend === state.activeBlend);
      });
    }

    if (mswEl) {
      mswEl.dataset.active = state.activeBlend;
    }
  }

  function renderPickers() {
    const markup = BLEND_ORDER.map((id) => {
      const b = BLENDS[id];
      const active = b.id === state.activeBlend;
      return `<button type="button" class="pick-btn${active ? ' active' : ''}" data-blend="${b.id}" aria-label="${escapeHtml(b.name)}" aria-pressed="${active}">
        <img data-thumb-blend="${b.id}" src="${escapeHtml(getThumb(b.id))}" alt="${escapeHtml(b.name)}" />
        <div>
          <span class="pn">${escapeHtml(b.short)}</span>
          <span class="pp">${formatMoney(b.price)}</span>
        </div>
      </button>`;
    }).join('');

    [ch5PickEl, drPickEl].forEach((container) => {
      if (!container) return;
      container.innerHTML = markup;
      container.querySelectorAll('button[data-blend]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectBlend(btn.dataset.blend, { animated: true });
        });
      });
    });
  }

  function renderFormatButtons(container, selectedId, onSelect, showDrawerSub = false) {
    if (!container) return;
    container.innerHTML = FORMATS.map((fmt) => {
      const active = fmt.id === selectedId;
      const sub = showDrawerSub ? fmt.drawerSub : fmt.sub;
      return `<button type="button" class="seg-btn${active ? ' active' : ''}" data-format="${fmt.id}" aria-pressed="${active}">
        <strong>${escapeHtml(fmt.label)}</strong>
        <span>${escapeHtml(sub)}</span>
      </button>`;
    }).join('');

    container.querySelectorAll('button[data-format]').forEach((btn) => {
      btn.addEventListener('click', () => {
        onSelect(btn.dataset.format);
      });
    });
  }

  function renderNotes(blend) {
    if (!ch3NotesEl) return;
    ch3NotesEl.innerHTML = blend.notes
      .map((note, idx) => {
        const active = state.activeNoteIdx === idx;
        return `<button type="button" class="note-btn${active ? ' active' : ''}" data-note-idx="${idx}" aria-pressed="${active}">
          <i class="swatch" style="background:linear-gradient(135deg, ${note.grad[0]}, ${note.grad[1]})"></i>
          <span>${escapeHtml(note.label)}</span>
        </button>`;
      })
      .join('');

    ch3NotesEl.querySelectorAll('button[data-note-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.noteIdx);
        state.activeNoteIdx = state.activeNoteIdx === idx ? null : idx;
        ch3NotesEl.querySelectorAll('button[data-note-idx]').forEach((b) => {
          const isAct = Number(b.dataset.noteIdx) === state.activeNoteIdx;
          b.classList.toggle('active', isAct);
          b.setAttribute('aria-pressed', String(isAct));
        });
        stage?.focusNote?.(state.activeNoteIdx);
      });
    });
  }

  function closeDetail() {
    state.activeHotspot = null;
    if (detailEl) detailEl.hidden = true;
    if (hotspotsEl) {
      hotspotsEl.querySelectorAll('.hs').forEach((btn) => btn.classList.remove('active'));
    }
    stage?.focusHotspot?.(null);
  }

  function renderHotspots(blend) {
    if (!hotspotsEl) return;
    hotspotsEl.innerHTML = blend.hotspots
      .map(
        (hs) => `<button type="button" class="hs" data-hs="${hs.id}" aria-label="${escapeHtml(hs.label)}">
          <i aria-hidden="true"></i>
          <span>${escapeHtml(hs.label)}</span>
        </button>`
      )
      .join('');

    hotspotsEl.querySelectorAll('.hs').forEach((btn) => {
      btn.addEventListener('click', () => {
        const hsId = btn.dataset.hs;
        const hs = blend.hotspots.find((item) => item.id === hsId);
        if (!hs) return;

        state.activeHotspot = hs.id;
        hotspotsEl.querySelectorAll('.hs').forEach((b) => {
          b.classList.toggle('active', b.dataset.hs === hs.id);
        });

        if (detailKEl) detailKEl.textContent = hs.kicker;
        if (detailTEl) detailTEl.textContent = hs.title;
        if (detailPEl) detailPEl.textContent = hs.body;
        if (detailEl) detailEl.hidden = false;

        stage?.focusHotspot?.(hs.id);
      });
    });
  }

  function renderModeList() {
    if (!modeListBodyEl) return;
    modeListBodyEl.innerHTML = BLEND_ORDER.map((id) => {
      const b = BLENDS[id];
      const active = b.id === state.activeBlend;
      return `<button type="button" class="ml-item${active ? ' active' : ''}" data-blend="${b.id}">
        <img data-thumb-blend="${b.id}" src="${escapeHtml(getThumb(b.id))}" alt="${escapeHtml(b.name)}" />
        <div class="ml-info">
          <strong>${escapeHtml(b.name)}</strong>
          <span>${escapeHtml(b.cardSpecs.notes)}</span>
        </div>
        <strong class="ml-price">${formatMoney(b.price)}</strong>
        <span class="ml-sw" aria-hidden="true"></span>
      </button>`;
    }).join('');

    modeListBodyEl.querySelectorAll('button[data-blend]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.blend;
        closeOverlay();
        selectBlend(id, { animated: true });
      });
    });
  }

  function renderRangeGrid() {
    if (!rangeGridEl) return;
    rangeGridEl.innerHTML = BLEND_ORDER.map((id) => {
      const b = BLENDS[id];
      const active = b.id === state.activeBlend;
      const cVal = b.theme['--brand'];
      const ctVal = b.theme['--brand-text'] || cVal;
      return `<article class="rc${active ? ' active' : ''}" data-blend="${b.id}" style="--c:${cVal};--ct:${ctVal}">
        <div class="rf" role="button" tabindex="0" data-open-blend="${b.id}" aria-label="Explore ${escapeHtml(b.name)}">
          ${active ? `<span class="rc-now"><span class="tg sm" aria-hidden="true"><i class="k"></i></span><span>Now showing</span></span>` : ''}
          <img data-thumb-blend="${b.id}" src="${escapeHtml(getThumb(b.id))}" alt="${escapeHtml(b.name)} pouch" />
        </div>
        <div class="rc-head">
          <h3>${escapeHtml(b.titleCaps)}</h3>
          <b>${formatMoney(b.price)}</b>
        </div>
        <p class="rl">${escapeHtml(b.tagline)}</p>
        <p class="rfor">${escapeHtml(b.forLine)}</p>
        <dl>
          <div><dt>SOURCE</dt><dd>${escapeHtml(b.cardSpecs.source)}</dd></div>
          <div><dt>BLEND</dt><dd>${escapeHtml(b.cardSpecs.blend)}</dd></div>
          <div><dt>NOTES</dt><dd>${escapeHtml(b.cardSpecs.notes)}</dd></div>
        </dl>
        <div class="rc-acts">
          <button type="button" class="rx" data-open-blend="${b.id}">
            <span>Explore</span>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" /></svg>
          </button>
          <button type="button" class="ra" data-quick-add="${b.id}">Add to cart</button>
        </div>
      </article>`;
    }).join('');

    rangeGridEl.querySelectorAll('[data-open-blend]').forEach((trigger) => {
      const handler = () => {
        const id = trigger.dataset.openBlend;
        if (id !== state.activeBlend) {
          selectBlend(id, { animated: false });
        }
        openProductDrawer();
      };
      trigger.addEventListener('click', handler);
      if (trigger.tagName !== 'BUTTON') {
        trigger.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handler();
          }
        });
      }
    });

    rangeGridEl.querySelectorAll('[data-quick-add]').forEach((btn) => {
      btn.addEventListener('click', () => {
        addToCart(btn.dataset.quickAdd, 'loose', 1);
      });
    });
  }

  function renderFooterModes() {
    if (!footModesEl) return;
    footModesEl.innerHTML = BLEND_ORDER.map((id) => {
      const b = BLENDS[id];
      return `<button type="button" class="ft-mode" data-blend="${b.id}"><i style="background:${b.dotColor}" aria-hidden="true"></i><span>${escapeHtml(b.name)}</span></button>`;
    }).join('');

    footModesEl.querySelectorAll('button[data-blend]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectBlend(btn.dataset.blend, { animated: true, scrollTop: true });
      });
    });
  }

  function syncPricesAndQtys() {
    const blend = BLENDS[state.activeBlend];
    const ch5Total = blend.price * state.ch5Qty;
    const drTotal = blend.price * state.drQty;

    if (ch5QtyEl) ch5QtyEl.textContent = String(state.ch5Qty);
    if (addswPriceEl) addswPriceEl.textContent = formatMoney(ch5Total);
    if (drQtyEl) drQtyEl.textContent = String(state.drQty);
    if (drAddPriceEl) drAddPriceEl.textContent = formatMoney(drTotal);
  }

  function syncBlendUI() {
    const blend = BLENDS[state.activeBlend];
    applyTheme(blend);
    syncHeroSwitcher();

    // Hero
    if (heroTitleEl) {
      heroTitleEl.innerHTML = `${blend.heroLines.map(escapeHtml).join('<br />')}<span class="dot">.</span>`;
    }
    if (heroLedeEl) heroLedeEl.textContent = blend.heroLede;
    if (heroCtaTextEl) heroCtaTextEl.textContent = blend.cta;
    if (heroPriceEl) heroPriceEl.textContent = formatMoney(blend.price);
    if (heroWeightEl) heroWeightEl.textContent = blend.weight;

    // Header Buy Pill
    if (buyPillNameEl) buyPillNameEl.textContent = blend.name;
    if (buyPillPriceEl) buyPillPriceEl.textContent = formatMoney(blend.price);

    // Ch 02
    if (ch2TitleEl) {
      ch2TitleEl.innerHTML = `${blend.ch2Title.map(escapeHtml).join('<br />')}<span class="dot">.</span>`;
    }
    if (ch2LineEl) ch2LineEl.textContent = blend.ch2Line;
    if (specs2El) {
      specs2El.innerHTML = blend.specs
        .map((s) => `<div class="spec-row"><dt>${escapeHtml(s.k)}</dt><dd>${escapeHtml(s.v)}</dd></div>`)
        .join('');
    }

    // Break 1
    if (brk0El) {
      brk0El.dataset.place = blend.brk0.place;
      brk0El.dataset.theme = blend.brk0.theme;
    }
    if (brk0ImgEl) brk0ImgEl.src = blend.brk0.img;
    if (brk0SmallEl) brk0SmallEl.textContent = blend.brk0.small;
    if (brk0TitleEl) {
      brk0TitleEl.innerHTML = blend.brk0.title.split('\n').map(escapeHtml).join('<br />');
    }

    // Ch 03
    if (ch3TitleEl) {
      ch3TitleEl.innerHTML = `<span class="c1">${escapeHtml(blend.ch3Parts[0])}</span> <span class="c2">${escapeHtml(blend.ch3Parts[1])}.</span>`;
    }
    if (ch3LineEl) ch3LineEl.textContent = blend.ch3Line;
    renderNotes(blend);

    // Ch 04
    closeDetail();
    renderHotspots(blend);

    // Break 2
    if (brk1El) {
      brk1El.dataset.place = blend.brk1.place;
      brk1El.dataset.theme = blend.brk1.theme;
    }
    if (brk1ImgEl) brk1ImgEl.src = blend.brk1.img;
    if (brk1SmallEl) brk1SmallEl.textContent = blend.brk1.small;
    if (brk1TitleEl) {
      brk1TitleEl.innerHTML = `${blend.brk1.title.split('\n').map(escapeHtml).join('<br />')}<span class="dot">.</span>`;
    }

    // Ch 05
    if (ch5TitleEl) ch5TitleEl.innerHTML = `${escapeHtml(blend.titleCaps)}<span class="dot">.</span>`;
    if (ch5FactsEl) ch5FactsEl.textContent = blend.ch5Facts;
    if (ch5PriceEl) ch5PriceEl.textContent = formatMoney(blend.price);
    if (ch5WeightEl) ch5WeightEl.textContent = blend.weight;
    renderFormatButtons(
      ch5FormatEl,
      state.ch5Format,
      (fmtId) => {
        state.ch5Format = fmtId;
        syncBlendUI();
      },
      false
    );

    // Product Drawer
    if (drKickerEl) drKickerEl.textContent = blend.titleCaps;
    if (drTitleEl) drTitleEl.textContent = blend.titleCaps;
    if (drTagEl) drTagEl.textContent = blend.tagline;
    if (drPriceEl) drPriceEl.textContent = formatMoney(blend.price);
    if (drWeightEl) drWeightEl.textContent = blend.weight;
    if (drDescEl) drDescEl.textContent = blend.drawerDesc;
    if (drSpecsEl) {
      drSpecsEl.innerHTML = `
        <div><dt>SOURCE</dt><dd>${escapeHtml(blend.cardSpecs.source)}</dd></div>
        <div><dt>BLEND</dt><dd>${escapeHtml(blend.cardSpecs.blend)}</dd></div>
        <div><dt>NOTES</dt><dd>${escapeHtml(blend.cardSpecs.notes)}</dd></div>
      `;
    }
    renderFormatButtons(
      drFormatEl,
      state.drFormat,
      (fmtId) => {
        state.drFormat = fmtId;
        syncBlendUI();
      },
      true
    );
    if (drBrewEl) drBrewEl.textContent = blend.howToMix;

    renderPickers();
    renderModeList();
    renderRangeGrid();
    syncPricesAndQtys();
  }

  async function selectBlend(id, { animated = true, scrollTop = false } = {}) {
    if (!BLENDS[id]) return;
    const token = ++switchToken;

    const applyUpdate = () => {
      state.activeBlend = id;
      state.activeNoteIdx = null;
      stage?.focusNote?.(null);
      syncBlendUI();
      stage?.setBlend?.(id);
      if (scrollTop) {
        scroll?.scrollToTop?.();
      }
    };

    if (!animated || !swCoverEl) {
      applyUpdate();
      return;
    }

    const wash = BLENDS[id].theme['--wash'] || BLENDS[id].pouchColor;
    swCoverEl.style.background = wash;
    swCoverEl.style.display = 'block';
    swCoverEl.style.opacity = '1';

    try {
      const enterAnim = swCoverEl.animate(
        [{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)' }],
        { duration: 260, easing: 'cubic-bezier(0.76, 0, 0.24, 1)', fill: 'forwards' }
      );
      await enterAnim.finished;
      if (token !== switchToken) return;

      applyUpdate();

      const exitAnim = swCoverEl.animate(
        [{ clipPath: 'inset(0% 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }],
        { duration: 320, easing: 'cubic-bezier(0.76, 0, 0.24, 1)', fill: 'forwards' }
      );
      await exitAnim.finished;
      if (token !== switchToken) return;

      enterAnim.cancel();
      exitAnim.cancel();
      swCoverEl.style.display = '';
      swCoverEl.style.opacity = '';
      swCoverEl.style.clipPath = '';
    } catch {
      if (token === switchToken) {
        applyUpdate();
        swCoverEl.style.display = '';
        swCoverEl.style.opacity = '';
        swCoverEl.style.clipPath = '';
      }
    }
  }

  function computeCartTotals() {
    const subtotal = state.cart.reduce((sum, item) => {
      const blend = BLENDS[item.blendId];
      return sum + (blend ? blend.price * item.qty : 0);
    }, 0);
    const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
    const delivery =
      subtotal === 0 || subtotal >= BRAND.freeShippingThreshold ? 0 : BRAND.shippingFee;
    const total = subtotal + delivery;
    return { subtotal, totalQty, delivery, total };
  }

  function renderCart() {
    const { subtotal, totalQty, delivery, total } = computeCartTotals();

    if (badgeEl) {
      badgeEl.textContent = String(totalQty);
      badgeEl.hidden = totalQty === 0;
    }

    const empty = state.cart.length === 0;
    if (cartEmptyEl) cartEmptyEl.hidden = !empty;
    if (cartFootEl) cartFootEl.hidden = empty;

    if (cartItemsEl) {
      if (empty) {
        cartItemsEl.innerHTML = '';
      } else {
        cartItemsEl.innerHTML = state.cart
          .map((item) => {
            const blend = BLENDS[item.blendId];
            const fmt = FORMATS.find((f) => f.id === item.formatId) || FORMATS[0];
            const lineTotal = blend.price * item.qty;
            return `<div class="ci" data-blend="${blend.id}" data-format="${fmt.id}">
              <img data-thumb-blend="${blend.id}" src="${escapeHtml(getThumb(blend.id))}" alt="${escapeHtml(blend.name)}" />
              <div class="ci-main">
                <div class="ci-title">${escapeHtml(blend.name)}</div>
                <div class="ci-fmt">${escapeHtml(fmt.label)} · ${escapeHtml(blend.weight)}</div>
                <div class="ci-ctrl">
                  <div class="qty">
                    <button type="button" class="ci-minus" aria-label="Decrease quantity">−</button>
                    <span>${item.qty}</span>
                    <button type="button" class="ci-plus" aria-label="Increase quantity">+</button>
                  </div>
                  <button type="button" class="ci-rm">Remove</button>
                </div>
              </div>
              <div class="ci-price">${formatMoney(lineTotal)}</div>
            </div>`;
          })
          .join('');

        cartItemsEl.querySelectorAll('.ci').forEach((row) => {
          const bId = row.dataset.blend;
          const fId = row.dataset.format;
          row.querySelector('.ci-minus')?.addEventListener('click', () => updateCartQty(bId, fId, -1));
          row.querySelector('.ci-plus')?.addEventListener('click', () => updateCartQty(bId, fId, 1));
          row.querySelector('.ci-rm')?.addEventListener('click', () => removeFromCart(bId, fId));
        });
      }
    }

    if (cartShipHintEl) {
      if (subtotal >= BRAND.freeShippingThreshold) {
        cartShipHintEl.textContent = "You've unlocked free standard delivery.";
      } else {
        const remaining = BRAND.freeShippingThreshold - subtotal;
        cartShipHintEl.textContent = `Add ${formatMoney(remaining)} more for free standard delivery.`;
      }
    }

    if (cartSubEl) cartSubEl.textContent = formatMoney(subtotal);
    if (cartDelEl) cartDelEl.textContent = delivery === 0 ? 'Free' : formatMoney(delivery);
    if (cartTotEl) cartTotEl.textContent = formatMoney(total);
  }

  function updateCartQty(blendId, formatId, delta) {
    const idx = state.cart.findIndex((i) => i.blendId === blendId && i.formatId === formatId);
    if (idx === -1) return;
    state.cart[idx].qty += delta;
    if (state.cart[idx].qty <= 0) {
      state.cart.splice(idx, 1);
    }
    renderCart();
  }

  function removeFromCart(blendId, formatId) {
    state.cart = state.cart.filter((i) => !(i.blendId === blendId && i.formatId === formatId));
    renderCart();
  }

  function showToast(message) {
    if (!toastEl || !toastTextEl) return;
    toastTextEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 4200);
  }

  function addToCart(blendId, formatId, qty) {
    const blend = BLENDS[blendId];
    const fmt = FORMATS.find((f) => f.id === formatId) || FORMATS[0];
    if (!blend) return;

    const cleanQty = Math.max(1, Number(qty) || 1);
    const existing = state.cart.find((i) => i.blendId === blendId && i.formatId === fmt.id);
    if (existing) {
      existing.qty += cleanQty;
    } else {
      state.cart.push({ blendId, formatId: fmt.id, qty: cleanQty });
    }

    renderCart();
    showToast(`${blend.name}, ${fmt.label} × ${cleanQty} added`);
  }

  function renderCheckoutSummary() {
    const { subtotal, delivery, total } = computeCartTotals();
    if (ckItemsEl) {
      ckItemsEl.innerHTML = state.cart
        .map((item) => {
          const blend = BLENDS[item.blendId];
          const fmt = FORMATS.find((f) => f.id === item.formatId) || FORMATS[0];
          return `<div class="ci">
            <img data-thumb-blend="${blend.id}" src="${escapeHtml(getThumb(blend.id))}" alt="${escapeHtml(blend.name)}" />
            <div class="ci-main">
              <div class="ci-title">${escapeHtml(blend.name)}</div>
              <div class="ci-fmt">${escapeHtml(fmt.label)} × ${item.qty}</div>
            </div>
            <div class="ci-price">${formatMoney(blend.price * item.qty)}</div>
          </div>`;
        })
        .join('');
    }
    if (ckSubEl) ckSubEl.textContent = formatMoney(subtotal);
    if (ckDelEl) ckDelEl.textContent = delivery === 0 ? 'Free' : formatMoney(delivery);
    if (ckTotEl) ckTotEl.textContent = formatMoney(total);
  }

  function positionModeList() {
    if (!swcEl || !modeListEl) return;
    const rect = swcEl.getBoundingClientRect();
    const listWidth = modeListEl.offsetWidth || 320;
    const left = Math.max(16, Math.min(rect.left, window.innerWidth - listWidth - 16));
    modeListEl.style.top = `${Math.round(rect.bottom + 10)}px`;
    modeListEl.style.left = `${Math.round(left)}px`;
  }

  function closeOverlay() {
    if (modeListEl) modeListEl.hidden = true;
    if (swcEl) swcEl.setAttribute('aria-expanded', 'false');
    if (productEl) {
      productEl.classList.remove('open');
      productEl.hidden = true;
    }
    if (cartEl) {
      cartEl.classList.remove('open');
      cartEl.hidden = true;
    }
    if (ckEl) ckEl.hidden = true;
    if (backdropEl) backdropEl.hidden = true;

    const wasModalLocked =
      state.openOverlay === 'product' || state.openOverlay === 'cart' || state.openOverlay === 'ck';
    state.openOverlay = null;
    if (wasModalLocked) {
      scroll?.setLocked?.(false);
    }
  }

  function openModeList() {
    if (state.openOverlay === 'modeList') {
      closeOverlay();
      return;
    }
    closeOverlay();
    if (!modeListEl) return;
    modeListEl.hidden = false;
    positionModeList();
    if (swcEl) swcEl.setAttribute('aria-expanded', 'true');
    state.openOverlay = 'modeList';
  }

  function openProductDrawer() {
    closeOverlay();
    if (!productEl) return;
    syncBlendUI();
    productEl.hidden = false;
    if (backdropEl) backdropEl.hidden = false;
    requestAnimationFrame(() => productEl.classList.add('open'));
    state.openOverlay = 'product';
    scroll?.setLocked?.(true);
  }

  function openCartDrawer() {
    closeOverlay();
    if (!cartEl) return;
    renderCart();
    cartEl.hidden = false;
    if (backdropEl) backdropEl.hidden = false;
    requestAnimationFrame(() => cartEl.classList.add('open'));
    state.openOverlay = 'cart';
    scroll?.setLocked?.(true);
  }

  function openCheckout() {
    if (state.cart.length === 0) return;
    closeOverlay();
    if (!ckEl) return;
    if (ckBannerEl) ckBannerEl.hidden = false;
    if (ckGridEl) ckGridEl.hidden = false;
    if (ckDoneEl) ckDoneEl.hidden = true;
    renderCheckoutSummary();
    ckEl.hidden = false;
    state.openOverlay = 'ck';
    scroll?.setLocked?.(true);
  }

  // Event Wiring
  swcEl?.addEventListener('click', (e) => {
    e.stopPropagation();
    openModeList();
  });

  heroCtaEl?.addEventListener('click', openProductDrawer);
  buyPillEl?.addEventListener('click', openProductDrawer);
  cartBtnEl?.addEventListener('click', openCartDrawer);
  footCartBtnEl?.addEventListener('click', openCartDrawer);

  drCloseEl?.addEventListener('click', closeOverlay);
  cartCloseEl?.addEventListener('click', closeOverlay);
  backdropEl?.addEventListener('click', closeOverlay);

  turnLEl?.addEventListener('click', () => stage?.turnBy?.(-Math.PI / 2.5));
  turnREl?.addEventListener('click', () => stage?.turnBy?.(Math.PI / 2.5));
  detailBackEl?.addEventListener('click', closeDetail);

  // Ch 05 stepper & add
  ch5MinusEl?.addEventListener('click', () => {
    state.ch5Qty = Math.max(1, state.ch5Qty - 1);
    syncPricesAndQtys();
  });
  ch5PlusEl?.addEventListener('click', () => {
    state.ch5Qty += 1;
    syncPricesAndQtys();
  });
  addswEl?.addEventListener('click', () => {
    addToCart(state.activeBlend, state.ch5Format, state.ch5Qty);
    addswEl.classList.remove('added');
    void addswEl.offsetWidth;
    addswEl.classList.add('added');
    clearTimeout(addAnimTimer);
    addAnimTimer = window.setTimeout(() => {
      addswEl.classList.remove('added');
    }, 950);
  });

  // Product drawer stepper & add
  drMinusEl?.addEventListener('click', () => {
    state.drQty = Math.max(1, state.drQty - 1);
    syncPricesAndQtys();
  });
  drPlusEl?.addEventListener('click', () => {
    state.drQty += 1;
    syncPricesAndQtys();
  });
  drAddEl?.addEventListener('click', () => {
    addToCart(state.activeBlend, state.drFormat, state.drQty);
    closeOverlay();
  });

  // Cart & Toast actions
  toastBtnEl?.addEventListener('click', () => {
    if (toastEl) toastEl.hidden = true;
    openCartDrawer();
  });

  cartBrowseEl?.addEventListener('click', () => {
    closeOverlay();
    scroll?.scrollToElement?.('#blends');
  });

  checkoutBtnEl?.addEventListener('click', openCheckout);

  // Checkout actions
  ckBackEl?.addEventListener('click', closeOverlay);

  ckAutofillEl?.addEventListener('click', () => {
    if (ckEmailEl) ckEmailEl.value = 'alex.rivera@kinetik.demo';
    if (ckNameEl) ckNameEl.value = 'Alex Rivera';
    if (ckAddrEl) ckAddrEl.value = '420 Botanical Way, Apt 4B';
    if (ckCityEl) ckCityEl.value = 'San Francisco';
    if (ckZipEl) ckZipEl.value = '94107';
    if (ckCardEl) ckCardEl.value = '4242 •••• •••• 4242';
    if (ckExpEl) ckExpEl.value = '09 / 29';
    if (ckCvcEl) ckCvcEl.value = '424';
  });

  ckFormEl?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fields = [ckEmailEl, ckNameEl, ckAddrEl, ckCityEl, ckZipEl, ckCardEl, ckExpEl, ckCvcEl];
    for (const input of fields) {
      if (!input) continue;
      if (!input.value.trim()) {
        input.focus();
        input.reportValidity?.();
        return;
      }
    }

    const orderNum = `SH-${100000 + Math.floor(Math.random() * 900000)}`;
    if (ckBannerEl) ckBannerEl.hidden = true;
    if (ckGridEl) ckGridEl.hidden = true;
    if (ckDoneEl) ckDoneEl.hidden = false;
    if (ckDoneMsgEl) {
      ckDoneMsgEl.textContent = `Order #${orderNum} is queued for ${ckNameEl?.value.trim() || 'you'}. No payment was taken.`;
    }
  });

  ckResetEl?.addEventListener('click', () => {
    state.cart = [];
    renderCart();
    ckFormEl?.reset();
    closeOverlay();
    scroll?.scrollToTop?.();
  });

  // Live hotspot projection from 3D stage
  stage?.onHotspotsUpdate?.((items) => {
    if (!hotspotsEl || !Array.isArray(items)) return;
    items.forEach((item) => {
      const btn = hotspotsEl.querySelector(`.hs[data-hs="${item.id}"]`);
      if (!btn) return;
      btn.style.left = `${item.x}px`;
      btn.style.top = `${item.y}px`;
      btn.style.opacity = item.visible ? '1' : '0';
      btn.style.pointerEvents = item.visible ? 'auto' : 'none';
      btn.setAttribute('aria-hidden', item.visible ? 'false' : 'true');
    });
  });

  // Global outside click & Escape handling
  document.addEventListener('click', (e) => {
    if (
      state.openOverlay === 'modeList' &&
      modeListEl &&
      !modeListEl.contains(e.target) &&
      !swcEl?.contains(e.target)
    ) {
      closeOverlay();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (state.openOverlay) {
      closeOverlay();
    } else if (state.activeHotspot) {
      closeDetail();
    }
  });

  window.addEventListener('resize', () => {
    syncHeroSwitcher();
    if (state.openOverlay === 'modeList') {
      positionModeList();
    }
  });

  // Refresh thumbnails once Inter Tight webfonts finish loading
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      if (typeof stage?.renderAllThumbnails === 'function') {
        const fresh = stage.renderAllThumbnails();
        if (fresh) {
          thumbMap = fresh;
          document.querySelectorAll('img[data-thumb-blend]').forEach((img) => {
            const bId = img.getAttribute('data-thumb-blend');
            if (bId && thumbMap[bId]) {
              img.src = thumbMap[bId];
            }
          });
        }
      }
    });
  }

  // Initial render
  buildHeroSwitcher();
  renderFooterModes();
  syncBlendUI();
  renderCart();

  return {
    selectBlend,
    addToCart,
    openProductDrawer,
    openCartDrawer,
    closeOverlay
  };
}
