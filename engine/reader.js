// engine/reader.js — 数据驱动的 2.5D 立体翻页阅读引擎（6+ 幕跨页、统一滑动手势、逐字文案与存档同步）
import { applyBookTheme, resolveBookAsset } from './theme-loader.js';
import { createPomuSvg } from './pomu-icon.js';

export function createBookReader({
  sfx,
  music,
  particles,
  storage,
  onProgressChange,
  onBackToShelf,
}) {
  const stageEl = document.getElementById('stage');
  const bookCarrier = document.getElementById('book-carrier');
  const bookShell = document.getElementById('book-shell');
  const bookPages = document.getElementById('book-pages');
  const spreadsMount = document.getElementById('spreads-mount');
  const coverLeaf = document.getElementById('cover-leaf');
  const coverBackImg = document.getElementById('cover-back-img');
  const hardcoverBook = document.getElementById('hardcover-book');
  const coverSeriesEl = document.getElementById('cover-series');
  const coverTitleEl = document.getElementById('cover-title');
  const coverSubtitleEl = document.getElementById('cover-subtitle');
  const coverArtImg = document.getElementById('cover-art-img');
  const btnOpenBook = document.getElementById('btn-open-book');
  const backCoverLeaf = document.getElementById('back-cover-leaf');
  const backCoverFrontImg = document.getElementById('back-cover-front-img');
  const backCoverBook = document.getElementById('backcover-book');
  const backFinSeriesEl = document.getElementById('back-fin-series');
  const backFinTitleEl = document.getElementById('back-fin-title');
  const backEmblemImg = document.getElementById('back-emblem-img');
  const backEpilogueEl = document.getElementById('back-epilogue');
  const backEggSummary = document.getElementById('back-egg-summary');
  const btnReopenLast = document.getElementById('btn-reopen-last');
  const btnBackToFront = document.getElementById('btn-back-to-front');
  const deskCaption = document.getElementById('desk-caption');
  const btnCloseEgg = document.getElementById('btn-close-egg');
  const captionTitle = document.getElementById('caption-title');
  const captionText = document.getElementById('caption-text');
  const hintLeft = document.getElementById('hint-left');
  const hintRight = document.getElementById('hint-right');
  const gestureHint = document.getElementById('gesture-hint');
  const flipLeaf = document.getElementById('flip-leaf');
  const flipFrontImg = document.getElementById('flip-front-img');
  const flipBackImg = document.getElementById('flip-back-img');
  const btnFold = document.getElementById('btn-fold');
  const btnMusic = document.getElementById('btn-music');
  const btnBackShelf = document.getElementById('btn-back-shelf');
  const eggProgress = document.getElementById('egg-progress');
  const chapterDotsNav = document.getElementById('chapter-dots');

  let mounted = false;
  let manifest = null;
  let basePath = '';
  let spreads = [];
  let eggs = {};
  let lastSpreadIdx = 0;
  let backCoverPageIdx = 1;
  let totalEggs = 0;
  let eggUnit = '枚彩蛋';

  let spreadEls = [];
  let dotBtns = [];

  let currentPage = -1;
  let isFlipping = false;
  let isFolded = false;
  let targetPose = 'front';
  let eggRestoreTimer = null;
  let quillFinishTimer = null;
  let coverAnimTimers = [];
  const discoveredEggs = new Set();

  // 柔和 2.5D 鼠标视差倾斜
  let targetRx = 7;
  let targetRy = -5;
  let curRx = 7;
  let curRy = -5;

  // 统一滑动状态
  let swipeStartX = 0;
  let swipeStartY = 0;
  let swipeActive = false;
  let swipePointerId = null;
  let suppressClickUntil = 0;
  let wheelAccumX = 0;
  let wheelResetTimer = null;
  let wheelCooldownUntil = 0;

  function scheduleTimer(fn, ms) {
    const id = setTimeout(fn, ms);
    coverAnimTimers.push(id);
    return id;
  }

  function clearAnimTimers() {
    coverAnimTimers.forEach((id) => clearTimeout(id));
    coverAnimTimers = [];
  }

  function clearStoryTimers() {
    if (eggRestoreTimer) {
      clearTimeout(eggRestoreTimer);
      eggRestoreTimer = null;
    }
    if (quillFinishTimer) {
      clearTimeout(quillFinishTimer);
      quillFinishTimer = null;
    }
  }

  function persistProgress() {
    if (!manifest?.meta?.id || !storage) return;
    const rec = storage.saveBookProgress(manifest.meta.id, {
      discoveredEggs: [...discoveredEggs],
      lastPage: currentPage,
      totalEggs,
      completedOnce: currentPage === backCoverPageIdx,
    });
    onProgressChange?.(manifest.meta.id, rec);
  }

  function unlockAudio() {
    sfx.unlock();
    music.ensureStart().catch(() => {});
  }

  function hidePageHints() {
    hintLeft.classList.remove('is-shown');
    hintRight.classList.remove('is-shown');
  }

  function hideGestureHint() {
    gestureHint?.classList.add('is-hidden');
  }

  function showGestureHint() {
    gestureHint?.classList.remove('is-hidden');
  }

  function renderStoryText(title, text, { isEgg = false, charDelay = 20 } = {}) {
    clearStoryTimers();
    deskCaption.classList.toggle('is-egg-mode', isEgg);
    deskCaption.classList.remove('is-blooming');
    void deskCaption.offsetWidth;
    deskCaption.classList.add('is-blooming');

    captionTitle.textContent = isEgg ? `✦ ${title} ✦` : title;
    captionText.classList.remove('is-revealing');
    captionText.textContent = '';

    const chars = [...text];
    const frag = document.createDocumentFragment();
    chars.forEach((ch, idx) => {
      const span = document.createElement('span');
      span.className = ch === ' ' ? 'story-char is-space' : 'story-char';
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      span.style.animationDelay = `${idx * charDelay}ms`;
      frag.appendChild(span);
    });

    const cursorHolder = document.createElement('span');
    cursorHolder.className = 'caption-pomu-cursor';
    cursorHolder.setAttribute('aria-hidden', 'true');
    cursorHolder.appendChild(createPomuSvg({
      size: 18,
      variant: isEgg ? 'excited' : 'happy',
      className: 'caption-pomu-svg',
    }));
    frag.appendChild(cursorHolder);

    captionText.appendChild(frag);
    captionText.setAttribute('aria-label', text);
    void captionText.offsetWidth;
    captionText.classList.add('is-revealing');

    const totalRevealMs = chars.length * charDelay + 420;
    quillFinishTimer = setTimeout(() => {
      captionText.classList.remove('is-revealing');
    }, totalRevealMs);
  }

  function closeEggCaption() {
    if (!mounted || !deskCaption.classList.contains('is-egg-mode')) return;
    if (currentPage >= 0 && currentPage <= lastSpreadIdx) {
      const sp = spreads[currentPage];
      renderStoryText(sp.title, sp.text, { isEgg: false });
    }
  }

  function hideCaptionBar() {
    clearStoryTimers();
    deskCaption.classList.remove('is-egg-mode', 'is-blooming');
    captionText.classList.remove('is-revealing');
    deskCaption.classList.add('is-hidden');
  }

  function updateUI() {
    if (!mounted) return;
    dotBtns.forEach((btn) => {
      const p = Number(btn.dataset.page);
      btn.classList.toggle('active', p === currentPage);
    });

    const isSpread = currentPage >= 0 && currentPage <= lastSpreadIdx;
    document.body.dataset.scene = currentPage === -1 ? 'front' : (isSpread ? spreads[currentPage].id : 'back');

    btnFold.style.display = isSpread ? 'inline-flex' : 'none';
    btnFold.classList.toggle('is-folded-active', isSpread && isFolded);
    btnFold.setAttribute('aria-pressed', String(isSpread && isFolded));
    btnFold.title = isFolded ? '展开立体层 (Space)' : '折平书页 (Space)';

    eggProgress.textContent = `✦ ${discoveredEggs.size}/${totalEggs}`;
    backEggSummary.textContent = `✦ 已收集 ${discoveredEggs.size} / ${totalEggs} ${eggUnit}`;

    btnMusic.classList.toggle('muted', music.muted);
    btnMusic.setAttribute('aria-pressed', String(!music.muted));

    if (currentPage >= 0) hideGestureHint();
    if (!isSpread) hidePageHints();
  }

  function setSpreadActive(idx, folded = false) {
    spreadEls.forEach((el, i) => {
      el.classList.toggle('is-active', i === idx);
      el.classList.toggle('is-folded', i === idx ? folded : false);
    });
  }

  function resetClosedFrontState(instantFold = true) {
    currentPage = -1;
    isFolded = false;
    isFlipping = false;
    targetPose = 'front';
    targetRx = 7;
    targetRy = -5;
    particles.stop();
    hideCaptionBar();

    bookCarrier.classList.remove('is-closed-back', 'is-turning-over');
    bookCarrier.classList.add('is-closed');
    bookShell.classList.remove('is-closed-back', 'is-cover-anim', 'is-back-cover-anim');
    bookShell.classList.add('is-closed');
    bookPages.classList.remove('is-right-clipped', 'is-dragging');
    bookPages.classList.add('is-half-clipped');
    flipLeaf.classList.remove('is-visible');
    backCoverLeaf.classList.remove('is-visible');
    if (spreads[0]) setSpreadActive(0, instantFold);

    coverLeaf.style.transition = 'none';
    coverLeaf.style.transform = 'translateZ(6px) rotateY(0deg)';
    coverLeaf.classList.add('is-visible');
    updateUI();
  }

  function resetClosedBackState() {
    currentPage = backCoverPageIdx;
    isFolded = false;
    isFlipping = false;
    targetPose = 'back';
    targetRx = 7;
    targetRy = 5;
    particles.stop();
    hideCaptionBar();

    bookCarrier.classList.remove('is-closed', 'is-turning-over');
    bookCarrier.classList.add('is-closed-back');
    bookShell.classList.remove('is-closed', 'is-cover-anim', 'is-back-cover-anim');
    bookShell.classList.add('is-closed-back');
    bookPages.classList.remove('is-half-clipped', 'is-dragging');
    bookPages.classList.add('is-right-clipped');
    flipLeaf.classList.remove('is-visible');
    coverLeaf.classList.remove('is-visible');
    setSpreadActive(lastSpreadIdx, true);

    if (spreads[lastSpreadIdx]) backCoverFrontImg.src = spreads[lastSpreadIdx]._resolvedBg;
    backCoverLeaf.style.transition = 'none';
    backCoverLeaf.style.transform = 'translateZ(6px) rotateY(-180deg)';
    backCoverLeaf.classList.add('is-visible');
    updateUI();
  }

  function openBook(targetPage = 0, { instant = false } = {}) {
    if (!mounted || (isFlipping && !instant)) return;
    unlockAudio();
    hideGestureHint();
    isFolded = false;
    targetPose = 'open';
    targetRx = 15;
    targetRy = 0;

    const next = Math.max(0, Math.min(lastSpreadIdx, targetPage));

    if (instant) {
      currentPage = next;
      bookCarrier.classList.remove('is-closed', 'is-closed-back');
      bookShell.classList.remove('is-closed', 'is-closed-back', 'is-cover-anim', 'is-back-cover-anim');
      bookPages.classList.remove('is-half-clipped', 'is-right-clipped');
      coverLeaf.classList.remove('is-visible');
      backCoverLeaf.classList.remove('is-visible');
      deskCaption.classList.remove('is-hidden');
      setSpreadActive(currentPage, false);
      renderStoryText(spreads[currentPage].title, spreads[currentPage].text);
      particles.setMode(spreads[currentPage].particleMode || spreads[currentPage].id);
      particles.start();
      updateUI();
      persistProgress();
      return;
    }

    isFlipping = true;
    coverBackImg.src = spreads[next]._resolvedBg;
    setSpreadActive(next, true);
    bookPages.classList.remove('is-right-clipped');
    bookPages.classList.add('is-half-clipped');
    bookShell.classList.add('is-cover-anim');
    backCoverLeaf.classList.remove('is-visible');

    coverLeaf.style.transition = 'none';
    coverLeaf.style.transform = 'translateZ(6px) rotateY(0deg)';
    coverLeaf.classList.add('is-visible');
    void coverLeaf.offsetWidth;

    sfx.playCoverOpen({ fromBack: false });

    bookCarrier.classList.remove('is-closed');
    bookShell.classList.remove('is-closed');
    coverLeaf.style.transition = 'transform 0.95s cubic-bezier(0.44, 0.05, 0.25, 1)';
    coverLeaf.style.transform = 'translateZ(0px) rotateY(-180deg)';

    scheduleTimer(() => {
      if (!mounted) return;
      coverLeaf.classList.remove('is-visible');
      bookPages.classList.remove('is-half-clipped');
      bookShell.classList.remove('is-cover-anim');
      deskCaption.classList.remove('is-hidden');
      currentPage = next;
      setSpreadActive(currentPage, false);
      renderStoryText(spreads[currentPage].title, spreads[currentPage].text);
      sfx.playPopupFold(true);
      particles.setMode(spreads[currentPage].particleMode || spreads[currentPage].id);
      particles.start();
      updateUI();
      persistProgress();
      scheduleTimer(() => { isFlipping = false; }, 320);
    }, 960);
  }

  function closeToCover({ instant = false } = {}) {
    if (!mounted || currentPage === -1) return;
    if (isFlipping && !instant) return;
    if (currentPage === backCoverPageIdx) { returnFromBackToFront({ instant }); return; }

    targetPose = 'front';
    targetRx = 7;
    targetRy = -5;

    if (instant) {
      resetClosedFrontState();
      persistProgress();
      return;
    }

    const prev = currentPage;
    isFlipping = true;
    hidePageHints();
    spreadEls[prev].classList.add('is-folded');
    hideCaptionBar();
    particles.stop();
    sfx.playPopupFold(false);

    scheduleTimer(() => {
      if (!mounted) return;
      coverBackImg.src = spreads[prev]._resolvedBg;
      bookPages.classList.add('is-half-clipped');
      bookShell.classList.add('is-cover-anim');

      coverLeaf.style.transition = 'none';
      coverLeaf.style.transform = 'translateZ(0px) rotateY(-180deg)';
      coverLeaf.classList.add('is-visible');
      void coverLeaf.offsetWidth;

      bookCarrier.classList.add('is-closed');
      bookShell.classList.add('is-closed');
      coverLeaf.style.transition = 'transform 0.92s cubic-bezier(0.44, 0.05, 0.25, 1)';
      coverLeaf.style.transform = 'translateZ(6px) rotateY(0deg)';
      sfx.playBookClose({ delaySec: 0.46, panTo: 0.08 });

      scheduleTimer(() => {
        if (!mounted) return;
        bookShell.classList.remove('is-cover-anim');
        currentPage = -1;
        isFolded = false;
        isFlipping = false;
        updateUI();
        persistProgress();
      }, 930);
    }, 300);
  }

  function closeToBackCover({ instant = false } = {}) {
    if (!mounted || currentPage === backCoverPageIdx) return;
    if (isFlipping && !instant) return;
    if (currentPage === -1) { turnFromFrontToBack({ instant }); return; }

    targetPose = 'back';
    targetRx = 7;
    targetRy = 5;
    backEggSummary.textContent = `✦ 已收集 ${discoveredEggs.size} / ${totalEggs} ${eggUnit}`;

    if (instant) {
      resetClosedBackState();
      persistProgress();
      return;
    }

    const prev = currentPage;
    isFlipping = true;
    hidePageHints();
    spreadEls[prev].classList.add('is-folded');
    hideCaptionBar();
    particles.stop();
    sfx.playPopupFold(false);

    scheduleTimer(() => {
      if (!mounted) return;
      backCoverFrontImg.src = spreads[prev]._resolvedBg;
      bookPages.classList.remove('is-half-clipped');
      bookPages.classList.add('is-right-clipped');
      bookShell.classList.add('is-back-cover-anim');

      backCoverLeaf.style.transition = 'none';
      backCoverLeaf.style.transform = 'translateZ(0px) rotateY(0deg)';
      backCoverLeaf.classList.add('is-visible');
      void backCoverLeaf.offsetWidth;

      bookCarrier.classList.add('is-closed-back');
      bookShell.classList.add('is-closed-back');
      backCoverLeaf.style.transition = 'transform 0.94s cubic-bezier(0.44, 0.05, 0.25, 1)';
      backCoverLeaf.style.transform = 'translateZ(6px) rotateY(-180deg)';
      sfx.playBookClose({ delaySec: 0.48, panTo: -0.08 });

      scheduleTimer(() => {
        if (!mounted) return;
        bookShell.classList.remove('is-back-cover-anim');
        currentPage = backCoverPageIdx;
        isFolded = false;
        isFlipping = false;
        updateUI();
        persistProgress();
      }, 950);
    }, 300);
  }

  function openFromBackCover(targetPage = lastSpreadIdx, { instant = false } = {}) {
    if (!mounted || (isFlipping && !instant)) return;
    unlockAudio();
    isFolded = false;
    targetPose = 'open';
    targetRx = 15;
    targetRy = 0;

    const next = Math.max(0, Math.min(lastSpreadIdx, targetPage));
    if (instant) {
      openBook(next, { instant: true });
      return;
    }

    isFlipping = true;
    backCoverFrontImg.src = spreads[next]._resolvedBg;
    setSpreadActive(next, true);
    bookPages.classList.remove('is-half-clipped');
    bookPages.classList.add('is-right-clipped');
    bookShell.classList.add('is-back-cover-anim');

    backCoverLeaf.style.transition = 'none';
    backCoverLeaf.style.transform = 'translateZ(6px) rotateY(-180deg)';
    backCoverLeaf.classList.add('is-visible');
    void backCoverLeaf.offsetWidth;

    sfx.playCoverOpen({ fromBack: true });

    bookCarrier.classList.remove('is-closed-back');
    bookShell.classList.remove('is-closed-back');
    backCoverLeaf.style.transition = 'transform 0.95s cubic-bezier(0.44, 0.05, 0.25, 1)';
    backCoverLeaf.style.transform = 'translateZ(0px) rotateY(0deg)';

    scheduleTimer(() => {
      if (!mounted) return;
      backCoverLeaf.classList.remove('is-visible');
      bookPages.classList.remove('is-right-clipped');
      bookShell.classList.remove('is-back-cover-anim');
      deskCaption.classList.remove('is-hidden');
      currentPage = next;
      setSpreadActive(currentPage, false);
      renderStoryText(spreads[currentPage].title, spreads[currentPage].text);
      sfx.playPopupFold(true);
      particles.setMode(spreads[currentPage].particleMode || spreads[currentPage].id);
      particles.start();
      updateUI();
      persistProgress();
      scheduleTimer(() => { isFlipping = false; }, 320);
    }, 960);
  }

  function returnFromBackToFront({ instant = false } = {}) {
    if (!mounted || (isFlipping && !instant)) return;
    unlockAudio();
    if (instant) { resetClosedFrontState(); persistProgress(); return; }

    isFlipping = true;
    sfx.playBookFlipOver();
    bookCarrier.classList.add('is-turning-over');

    scheduleTimer(() => {
      if (!mounted) return;
      resetClosedFrontState();
      curRx = 7;
      curRy = -5;
      void bookCarrier.offsetWidth;
      bookCarrier.classList.remove('is-turning-over');
      isFlipping = true;
      persistProgress();
      scheduleTimer(() => { isFlipping = false; }, 300);
    }, 270);
  }

  function turnFromFrontToBack({ instant = false } = {}) {
    if (!mounted || (isFlipping && !instant)) return;
    unlockAudio();
    hideGestureHint();
    if (instant) { resetClosedBackState(); persistProgress(); return; }

    isFlipping = true;
    sfx.playBookFlipOver();
    bookCarrier.classList.add('is-turning-over');

    scheduleTimer(() => {
      if (!mounted) return;
      resetClosedBackState();
      curRx = 7;
      curRy = 5;
      void bookCarrier.offsetWidth;
      bookCarrier.classList.remove('is-turning-over');
      isFlipping = true;
      persistProgress();
      scheduleTimer(() => { isFlipping = false; }, 300);
    }, 270);
  }

  function goToPage(targetPage, { instant = false } = {}) {
    if (!mounted) return;
    if (targetPage === -1) { closeToCover({ instant }); return; }
    if (targetPage === backCoverPageIdx) { closeToBackCover({ instant }); return; }

    const next = Math.max(0, Math.min(lastSpreadIdx, targetPage));
    if (currentPage === -1) { openBook(next, { instant }); return; }
    if (currentPage === backCoverPageIdx) { openFromBackCover(next, { instant }); return; }
    if (next === currentPage) return;
    if (isFlipping && !instant) return;

    unlockAudio();
    if (instant) {
      currentPage = next;
      isFolded = false;
      deskCaption.classList.remove('is-hidden');
      setSpreadActive(currentPage, false);
      renderStoryText(spreads[currentPage].title, spreads[currentPage].text);
      particles.setMode(spreads[currentPage].particleMode || spreads[currentPage].id);
      particles.start();
      updateUI();
      persistProgress();
      return;
    }

    const prev = currentPage;
    const forward = next > prev;
    isFlipping = true;
    isFolded = false;
    hidePageHints();

    spreadEls[prev].classList.add('is-folded');
    sfx.playPopupFold(false);

    scheduleTimer(() => {
      if (!mounted) return;
      flipFrontImg.src = spreads[forward ? prev : next]._resolvedBg;
      flipBackImg.src = spreads[forward ? next : prev]._resolvedBg;
      flipLeaf.style.transition = 'none';
      flipLeaf.style.transform = `translateZ(3px) rotateY(${forward ? 0 : -180}deg)`;
      flipLeaf.classList.add('is-visible');

      if (!forward) setSpreadActive(next, true);
      else scheduleTimer(() => { if (mounted) setSpreadActive(next, true); }, 270);

      void flipLeaf.offsetWidth;
      sfx.playPageTurn({ forward });

      flipLeaf.style.transition = 'transform 0.56s cubic-bezier(0.45, 0.05, 0.25, 1)';
      flipLeaf.style.transform = `translateZ(3px) rotateY(${forward ? -180 : 0}deg)`;

      scheduleTimer(() => {
        if (!mounted) return;
        flipLeaf.classList.remove('is-visible');
        currentPage = next;
        setSpreadActive(currentPage, false);
        renderStoryText(spreads[currentPage].title, spreads[currentPage].text);
        sfx.playPopupFold(true);
        particles.setMode(spreads[currentPage].particleMode || spreads[currentPage].id);
        updateUI();
        persistProgress();
        scheduleTimer(() => { isFlipping = false; }, 320);
      }, 570);
    }, 300);
  }

  function toggleFold() {
    if (!mounted || currentPage < 0 || currentPage > lastSpreadIdx || isFlipping) return;
    isFolded = !isFolded;
    spreadEls[currentPage].classList.toggle('is-folded', isFolded);
    sfx.playPopupFold(!isFolded);
    updateUI();
  }

  function resolveEggInfo(entry, spreadIdx) {
    if (!entry) return null;
    if (Array.isArray(entry)) {
      const item = entry[spreadIdx] || entry[0];
      return { ...item };
    }
    if (Array.isArray(entry.entries)) {
      const item = entry.entries[spreadIdx] || entry.entries[0];
      return { ...item, effect: entry.effect };
    }
    return { ...entry };
  }

  function triggerEgg(eggKey, sourceEl = null) {
    if (!mounted) return;
    unlockAudio();
    const isNew = !discoveredEggs.has(eggKey);
    if (isNew) discoveredEggs.add(eggKey);

    const spreadIdx = Math.max(0, Math.min(lastSpreadIdx, currentPage));
    const info = resolveEggInfo(eggs[eggKey], spreadIdx);
    if (!info) return;

    const getSourceNorm = (fx = 0.5, fy = 0.4) => {
      if (!sourceEl) return { nx: fx, ny: fy };
      const r = sourceEl.getBoundingClientRect();
      const pr = bookPages.getBoundingClientRect();
      return pr.width > 0
        ? { nx: (r.left + r.width / 2 - pr.left) / pr.width, ny: (r.top + r.height * fy - pr.top) / pr.height }
        : { nx: fx, ny: fy };
    };

    const eff = info.effect;
    if (eff === 'fireworks') {
      particles.spawnFireworkBurst(0.32, 0.28);
      particles.spawnFireworkBurst(0.22, 0.22);
    } else if (eff === 'waterLanterns') {
      particles.spawnWaterLanternBurst(0.46, 0.72);
    } else if (eff === 'auroraWave') {
      particles.spawnAuroraBurst(0.46, 0.24);
    } else if (eff === 'hearthEmber') {
      particles.spawnBurst(0.76, 0.56, ['#FFD27D', '#FF9F5A', '#FFF2C2', '#E86A42']);
    } else if (eff === 'citrusSpark') {
      const { nx, ny } = getSourceNorm(0.52, 0.38);
      particles.spawnCitrusBurst(nx, ny);
    } else if (eff === 'osmanthusRain') {
      const { nx, ny } = getSourceNorm(0.5, 0.36);
      particles.spawnOsmanthusBurst(nx, ny);
    } else if (eff === 'solsticeGlow') {
      const { nx, ny } = getSourceNorm(0.5, 0.3);
      particles.spawnSolsticeBurst(nx, ny);
    } else if (sourceEl) {
      sourceEl.classList.remove('react-pop');
      void sourceEl.offsetWidth;
      sourceEl.classList.add('react-pop');
      const { nx, ny } = getSourceNorm(0.5, 0.4);
      particles.spawnBurst(nx, ny);
    } else {
      particles.spawnBurst(0.5, 0.55);
    }

    if (eff === 'steam') particles.spawnSteamBurst();
    if (eff === 'unlockMiniBuddies') {
      spreadsMount.querySelectorAll('.mini-buddy').forEach((el) => el.classList.add('is-unlocked'));
    }

    sfx.playEggTap();
    if (discoveredEggs.size === totalEggs && isNew) music.playChime('complete');
    updateUI();
    persistProgress();
    renderStoryText(info.title, info.line, { isEgg: true, charDelay: 20 });
  }

  function stepBackward() {
    if (!mounted) return;
    if (currentPage === 0) closeToCover();
    else if (currentPage > 0 && currentPage <= lastSpreadIdx) goToPage(currentPage - 1);
    else if (currentPage === backCoverPageIdx) openFromBackCover(lastSpreadIdx);
  }

  function stepForward() {
    if (!mounted) return;
    if (currentPage === -1) openBook(0);
    else if (currentPage >= 0 && currentPage < lastSpreadIdx) goToPage(currentPage + 1);
    else if (currentPage === lastSpreadIdx) closeToBackCover();
  }

  // ==================== 全局一次性事件绑定（按 mounted 状态防护，避免切书泄漏） ====================
  stageEl.addEventListener('dragstart', (e) => e.preventDefault());

  stageEl.addEventListener('click', (e) => {
    if (!mounted) return;
    if (performance.now() < suppressClickUntil) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  stageEl.addEventListener('pointerdown', (e) => {
    if (!mounted || !e.isPrimary) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.target.closest('.chapter-dots, .hud-corner, .hud-left-corner, .desk-caption, button:not(.hotspot)')) {
      swipeActive = false;
      swipePointerId = null;
      return;
    }
    swipeStartX = e.clientX;
    swipeStartY = e.clientY;
    swipeActive = true;
    swipePointerId = e.pointerId;
  });

  addEventListener('pointermove', (e) => {
    if (!mounted || !swipeActive || e.pointerId !== swipePointerId) return;
    const dx = e.clientX - swipeStartX;
    const dy = e.clientY - swipeStartY;
    if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy)) {
      bookPages.classList.add('is-dragging');
      if (currentPage >= 0 && currentPage <= lastSpreadIdx && !isFlipping) {
        if (dx < -18) {
          hintRight.textContent = currentPage === lastSpreadIdx ? '合上封底 ›' : '下一页 ›';
          hintRight.classList.add('is-shown');
          hintLeft.classList.remove('is-shown');
        } else if (dx > 18) {
          hintLeft.textContent = currentPage === 0 ? '‹ 合上封面' : '‹ 上一页';
          hintLeft.classList.add('is-shown');
          hintRight.classList.remove('is-shown');
        }
      }
    }
  });

  function finishPointerSwipe(e, shouldFlip) {
    if (!mounted || !swipeActive || e.pointerId !== swipePointerId) return;
    swipeActive = false;
    swipePointerId = null;
    bookPages.classList.remove('is-dragging');
    hidePageHints();
    if (!shouldFlip) return;

    const dx = e.clientX - swipeStartX;
    const dy = e.clientY - swipeStartY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.15) {
      suppressClickUntil = performance.now() + 350;
      hideGestureHint();
      if (dx < 0) stepForward();
      else stepBackward();
    }
  }

  addEventListener('pointerup', (e) => finishPointerSwipe(e, true));
  addEventListener('pointercancel', (e) => finishPointerSwipe(e, false));

  stageEl.addEventListener('wheel', (e) => {
    if (!mounted) return;
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.2 || Math.abs(e.deltaX) <= 4) return;
    e.preventDefault();
    if (isFlipping || performance.now() < wheelCooldownUntil) return;

    wheelAccumX += e.deltaX;
    if (wheelResetTimer) clearTimeout(wheelResetTimer);
    wheelResetTimer = setTimeout(() => { wheelAccumX = 0; }, 180);

    if (Math.abs(wheelAccumX) >= 65) {
      const dir = wheelAccumX > 0 ? 1 : -1;
      wheelAccumX = 0;
      wheelCooldownUntil = performance.now() + 950;
      hideGestureHint();
      if (dir > 0) stepForward();
      else stepBackward();
    }
  }, { passive: false });

  hardcoverBook.addEventListener('click', () => {
    if (mounted && currentPage === -1) openBook(0);
  });
  btnOpenBook.addEventListener('click', (e) => {
    e.stopPropagation();
    if (mounted && currentPage === -1) openBook(0);
  });
  backCoverBook.addEventListener('click', (e) => {
    if (!mounted || e.target.closest('button') || currentPage !== backCoverPageIdx) return;
    openFromBackCover(lastSpreadIdx);
  });
  btnReopenLast.addEventListener('click', (e) => {
    e.stopPropagation();
    if (mounted && currentPage === backCoverPageIdx) openFromBackCover(lastSpreadIdx);
  });
  btnBackToFront.addEventListener('click', (e) => {
    e.stopPropagation();
    if (mounted && currentPage === backCoverPageIdx) returnFromBackToFront();
  });

  btnFold.addEventListener('click', toggleFold);

  btnBackShelf.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!mounted) return;
    sfx.playPopupFold(false);
    onBackToShelf?.();
  });

  btnCloseEgg?.addEventListener('click', (e) => {
    e.stopPropagation();
    closeEggCaption();
  });

  deskCaption.addEventListener('click', () => {
    closeEggCaption();
  });

  btnMusic.addEventListener('click', async () => {
    if (!mounted) return;
    sfx.unlock();
    const muted = await music.toggleMute();
    btnMusic.classList.toggle('muted', muted);
    btnMusic.setAttribute('aria-pressed', String(!muted));
  });

  addEventListener('keydown', (e) => {
    if (!mounted) return;
    if (e.code === 'ArrowRight') stepForward();
    else if (e.code === 'ArrowLeft') stepBackward();
    else if (e.code === 'Space' && currentPage >= 0 && currentPage <= lastSpreadIdx) {
      e.preventDefault();
      toggleFold();
    } else if (e.code === 'Escape') {
      if (deskCaption.classList.contains('is-egg-mode')) closeEggCaption();
      else onBackToShelf?.();
    }
  });

  addEventListener('pointermove', (e) => {
    if (!mounted || e.pointerType === 'touch') return;
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    if (targetPose === 'front') {
      targetRy = -5 + nx * 3.5;
      targetRx = 7 - ny * 2.5;
    } else if (targetPose === 'back') {
      targetRy = 5 + nx * 3.5;
      targetRx = 7 - ny * 2.5;
    } else {
      targetRy = nx * 4.5;
      targetRx = 15 - ny * 3.5;
    }
  });

  function parallaxLoop() {
    if (mounted) {
      curRx += (targetRx - curRx) * 0.08;
      curRy += (targetRy - curRy) * 0.08;
      bookShell.style.setProperty('--rx', `${curRx.toFixed(2)}deg`);
      bookShell.style.setProperty('--ry', `${curRy.toFixed(2)}deg`);
    }
    requestAnimationFrame(parallaxLoop);
  }
  requestAnimationFrame(parallaxLoop);

  // ==================== 依据 book.json 构建章节、封面与进度圆点 ====================
  function buildDomFromManifest() {
    coverSeriesEl.textContent = manifest.meta.seriesLabel || '';
    coverTitleEl.textContent = manifest.meta.title || '';
    coverSubtitleEl.textContent = manifest.meta.subtitle || '';
    coverArtImg.src = resolveBookAsset(basePath, manifest.cover.art);
    coverArtImg.alt = manifest.cover.artAlt || manifest.meta.title;
    btnOpenBook.textContent = manifest.cover.openLabel || '翻开故事书 →';

    const back = manifest.backCover || {};
    backFinSeriesEl.textContent = manifest.meta.finSeries || '';
    backFinTitleEl.textContent = back.finTitle || '✦ 故事尾声 · 完 ✦';
    backEmblemImg.src = resolveBookAsset(basePath, back.emblem);
    backEmblemImg.alt = back.emblemAlt || '';
    backEpilogueEl.innerHTML = (back.epilogueLines || []).map((l) => l).join('<br>');
    btnReopenLast.textContent = back.reopenLabel || '← 翻回上一幕';
    btnBackToFront.textContent = back.backToFrontLabel || '回到封面 ↻';

    // 清空并重绘每幕跨页 DOM
    spreadsMount.innerHTML = '';
    const spreadsFrag = document.createDocumentFragment();

    spreads.forEach((sp, idx) => {
      sp._resolvedBg = resolveBookAsset(basePath, sp.bg);
      const art = document.createElement('article');
      art.className = idx === 0 ? 'spread is-active is-folded' : 'spread';
      art.id = `spread-${idx}`;
      art.dataset.spread = String(idx);

      const bgWrap = document.createElement('div');
      bgWrap.className = 'spread-bg-wrap';
      const bgImg = document.createElement('img');
      bgImg.className = 'spread-bg';
      bgImg.src = sp._resolvedBg;
      bgImg.alt = sp.bgAlt || sp.title;
      bgWrap.appendChild(bgImg);

      const popups = document.createElement('div');
      popups.className = 'spread-popups';

      (sp.hotspots || []).forEach((hs) => {
        const btn = document.createElement('button');
        btn.className = 'hotspot';
        btn.dataset.egg = hs.eggKey;
        btn.title = hs.title || '';
        btn.style.left = hs.left;
        btn.style.top = hs.top;
        btn.style.width = hs.width;
        btn.style.height = hs.height;
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          triggerEgg(hs.eggKey, null);
        });
        popups.appendChild(btn);
      });

      (sp.layers || []).forEach((layer) => {
        const layerEl = document.createElement('div');
        layerEl.className = 'popup-layer';
        if (layer.miniBuddy) layerEl.classList.add('mini-buddy');
        if (layer.fgLayer) layerEl.classList.add('fg-layer');
        if (layer.left !== undefined) layerEl.style.left = layer.left;
        if (layer.right !== undefined) layerEl.style.right = layer.right;
        if (layer.top !== undefined) layerEl.style.top = layer.top;
        if (layer.bottom !== undefined) layerEl.style.bottom = layer.bottom;
        if (layer.width !== undefined) layerEl.style.width = layer.width;
        if (layer.depth !== undefined) layerEl.style.setProperty('--depth', `${layer.depth}px`);
        if (layer.delay !== undefined) layerEl.style.setProperty('--delay', `${layer.delay}s`);

        if (layer.shadow) {
          const sh = document.createElement('div');
          sh.className = layer.shadow === 'subtle' ? 'popup-shadow subtle' : 'popup-shadow';
          layerEl.appendChild(sh);
        }

        const card = document.createElement('div');
        card.className = 'popup-card';
        if (layer.idleAnim) card.classList.add(layer.idleAnim);
        (layer.cardClasses || []).forEach((c) => card.classList.add(c));
        if (layer.eggKey) {
          card.classList.add('clickable');
          card.dataset.egg = layer.eggKey;
          if (layer.title) card.title = layer.title;
          card.addEventListener('click', (e) => {
            e.stopPropagation();
            triggerEgg(layer.eggKey, card);
          });
        }

        if (layer.halo) {
          const haloEl = document.createElement('div');
          haloEl.className = layer.halo;
          card.appendChild(haloEl);
        }

        const img = document.createElement('img');
        img.src = resolveBookAsset(basePath, layer.src);
        img.alt = layer.alt || '';
        card.appendChild(img);
        layerEl.appendChild(card);
        popups.appendChild(layerEl);
      });

      art.append(bgWrap, popups);
      spreadsFrag.appendChild(art);
    });

    spreadsMount.appendChild(spreadsFrag);
    spreadEls = [...spreadsMount.querySelectorAll('.spread')];

    // 重建底部圆点（封面 + N 幕 + 封底）
    chapterDotsNav.innerHTML = '';
    const dotDefs = [
      { page: -1, label: '封面', aria: '封面' },
      ...spreads.map((sp, i) => ({ page: i, label: sp.shortLabel || sp.title, aria: sp.title })),
      { page: backCoverPageIdx, label: '封底', aria: '封底' },
    ];
    dotDefs.forEach((d) => {
      const b = document.createElement('button');
      b.className = 'chapter-dot';
      b.dataset.page = String(d.page);
      b.dataset.label = d.label;
      b.setAttribute('aria-label', d.aria);
      b.addEventListener('click', () => goToPage(d.page));
      chapterDotsNav.appendChild(b);
    });
    dotBtns = [...chapterDotsNav.querySelectorAll('.chapter-dot')];
  }

  async function mount(bookManifest, bookBasePath, savedProgress = {}) {
    clearAnimTimers();
    clearStoryTimers();
    particles.stop();

    manifest = bookManifest;
    basePath = bookBasePath;
    spreads = manifest.spreads || [];
    eggs = manifest.eggs || {};
    lastSpreadIdx = Math.max(0, spreads.length - 1);
    backCoverPageIdx = spreads.length;
    totalEggs = Object.keys(eggs).length;
    eggUnit = manifest.backCover?.eggUnit || '枚彩蛋';

    discoveredEggs.clear();
    (savedProgress.discoveredEggs || []).forEach((k) => {
      if (eggs[k]) discoveredEggs.add(k);
    });

    applyBookTheme(manifest.theme || {}, basePath);
    buildDomFromManifest();
    mounted = true;
    showGestureHint();
    resetClosedFrontState(true);
    curRx = 7;
    curRy = -5;

    await music.setPreset(manifest.audio?.musicPreset || 'seaside-piano', {
      ambient: manifest.audio?.ambient || null,
    });
    if (!mounted) return;
    updateUI();
  }

  function unmount() {
    mounted = false;
    swipeActive = false;
    swipePointerId = null;
    clearAnimTimers();
    clearStoryTimers();
    particles.stop();
    music.stop();
    hidePageHints();
    hideCaptionBar();
  }

  const readerApi = {
    mount,
    unmount,
    openBook,
    closeToCover,
    closeToBackCover,
    openFromBackCover,
    returnFromBackToFront,
    goToPage,
    toggleFold,
    triggerEgg,
    getState: () => ({
      bookId: manifest?.meta?.id || null,
      currentPage,
      isFolded,
      isFlipping,
      discoveredCount: discoveredEggs.size,
      totalEggs,
    }),
  };

  window.__storybook = {
    openBook,
    closeToCover,
    closeToBackCover,
    openFromBackCover,
    returnFromBackToFront,
    goToPage,
    toggleFold,
    triggerEgg,
    sfx: {
      getStats: sfx.getStats,
      selfTestSamples: sfx.selfTestSamples,
    },
    get state() {
      return {
        currentPage,
        isFolded,
        isFlipping,
        discoveredCount: discoveredEggs.size,
        totalEggs,
      };
    },
  };

  return readerApi;
}
