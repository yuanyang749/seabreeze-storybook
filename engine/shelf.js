// engine/shelf.js — 沉浸式「海风绘本馆」按故事系列分组陈列书架渲染器

const SERIES_CATALOG = [
  {
    id: 'miu-bakery',
    code: 'SERIES 01',
    enLabel: 'MIU & POMU · STORY WORLD',
    shortLabel: '风车烘焙坊',
    sectionTitle: '风车烘焙坊系列',
    headline: '海风与面包的治愈物语',
    styleTag: '吉卜力暖阳水彩',
    craftTag: '布面烫金精装',
    accent: '#dfbc74',
    tint: 'rgba(44, 63, 89, 0.36)',
    folioBg: './shared/art/folio_bg_miu.webp',
    metaBg: './shared/art/meta_bg_miu.webp',
    synopsis: '沿着阳光洒满的海风坡道，跟随猫咪见习生咪呜与团子波姆，从清晨法棍炉香启程，走过海滨小镇与柑橘盐田岛的温柔日常。',
  },
  {
    id: 'ink-teahouse',
    code: 'SERIES 02',
    enLabel: 'INK & MIST · STORY WORLD',
    shortLabel: '雨巷茶馆',
    sectionTitle: '雨巷茶馆系列',
    headline: '烟雨江南与云山的诗意茶旅',
    styleTag: '东方青绿水墨',
    craftTag: '宣纸线装画册',
    accent: '#dfbe78',
    tint: 'rgba(40, 75, 73, 0.38)',
    folioBg: './shared/art/folio_bg_ink.webp',
    metaBg: './shared/art/meta_bg_ink.webp',
    synopsis: '烟雨朦胧的江南水乡与万里云雾茶山之间，旅途小狐狸青瓷携茶灵碧螺寻访旧茶馆、古渡口与秋桂焙青的诗意画卷。',
  },
  {
    id: 'aurora-train',
    code: 'SERIES 03',
    enLabel: 'NORDIC WINTER · STORY WORLD',
    shortLabel: '极光列车',
    sectionTitle: '极光列车系列',
    headline: '穿越极光雪原的暖灯夜航',
    styleTag: '北欧冬夜版画',
    craftTag: '森林鎏金版画',
    accent: '#e4c481',
    tint: 'rgba(32, 61, 51, 0.40)',
    folioBg: './shared/art/folio_bg_aurora.webp',
    metaBg: './shared/art/meta_bg_aurora.webp',
    synopsis: '穿越翡翠极光流转的北欧雪原与冰川海岬，小列车员莉娜与雪球乘蒸汽夜行车与驯鹿雪橇，为寒夜生灵送去暖灯与热可可。',
  },
];

const SERIES_META_MAP = Object.fromEntries(SERIES_CATALOG.map((s) => [s.id, s]));

function el(tag, className = '', attrs = {}) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  Object.entries(attrs).forEach(([k, v]) => {
    if (v !== undefined && v !== null) node.setAttribute(k, String(v));
  });
  return node;
}

function getSeriesKey(bookId = '') {
  return String(bookId).replace(/-\d+$/, '');
}

function getEpisodeNumber(book = {}) {
  const labelMatch = /EP\.(\d+)/i.exec(book.seriesLabel || '');
  if (labelMatch) return Number.parseInt(labelMatch[1], 10);
  const idMatch = /-(\d+)$/.exec(book.id || '');
  if (idMatch) return Number.parseInt(idMatch[1], 10);
  return 1;
}

function getEpisodeBadge(ep) {
  if (ep === 1) return '第 1 集 · 启程';
  if (ep === 2) return '第 2 集 · 续章';
  return `第 ${ep} 集`;
}

function buildTitleNode(rawTitle = '') {
  const titleEl = el('h2', 'shelf-cover-title');
  const match = /^(.*?)\s+(Ⅱ|Ⅲ|Ⅰ)$/.exec(rawTitle.trim());
  if (match) {
    titleEl.append(document.createTextNode(match[1]));
    const badge = el('span', 'shelf-title-numeral');
    badge.textContent = match[2];
    titleEl.appendChild(badge);
  } else {
    titleEl.textContent = rawTitle;
  }
  return titleEl;
}

function createTeaserArt(book) {
  const wrap = el('div', `shelf-cover-teaser teaser-${book.bindingVariant}`);
  if (book.bindingVariant === 'ricepaper-stitch') {
    wrap.innerHTML = `
      <div class="teaser-ink-wash"></div>
      <div class="teaser-bamboo"></div>
      <div class="teaser-seal">茶</div>
    `;
  } else {
    wrap.innerHTML = `
      <div class="teaser-aurora-glow"></div>
      <div class="teaser-snow-pines"></div>
      <div class="teaser-star-emblem">✦</div>
    `;
  }
  return wrap;
}

function getFallbackSeriesMeta(seriesId, sampleBook = {}, idx = 0) {
  return {
    id: seriesId,
    code: `SERIES ${String(idx + 1).padStart(2, '0')}`,
    enLabel: (sampleBook.seriesLabel || seriesId).replace(/\s*·\s*EP\.\d+$/i, ' · STORY WORLD'),
    shortLabel: (sampleBook.title || seriesId).replace(/\s+(Ⅱ|Ⅲ|Ⅰ)$/, ''),
    sectionTitle: `${(sampleBook.title || seriesId).replace(/\s+(Ⅱ|Ⅲ|Ⅰ)$/, '')}系列`,
    headline: sampleBook.subtitle || '手绘立体绘本世界',
    styleTag: sampleBook.styleTag || '手绘典藏画风',
    craftTag: '精选立体装帧',
    accent: sampleBook.coverAccent || '#dfbc74',
    tint: 'rgba(40, 32, 22, 0.36)',
    folioBg: './shared/art/folio_bg_miu.webp',
    metaBg: './shared/art/meta_bg_miu.webp',
    synopsis: sampleBook.description || '',
  };
}

export function createBookshelf({ container, music, onSelectBook, onToggleMusic }) {
  let toastTimer = null;
  let activeSeries = 'all';
  let lastCatalog = null;
  let lastProgress = {};

  function showToast(msg) {
    let toast = document.getElementById('shelf-toast');
    if (!toast) {
      toast = el('div', 'shelf-toast', { id: 'shelf-toast', role: 'status', 'aria-live': 'polite' });
      container.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2400);
  }

  function openBook(book) {
    if (book?.status === 'ready') {
      onSelectBook?.(book);
    } else if (book) {
      showToast(`《${book.title}》正在精心绘制中，将于${book.phaseLabel || '后续阶段'}上架 ✦`);
    }
  }

  function syncMusicUI() {
    const btn = document.getElementById('btn-shelf-music');
    if (!btn) return;
    const isMuted = Boolean(music?.muted);
    const isPlaying = Boolean(music?.isRunning?.());
    btn.classList.toggle('is-muted', isMuted);
    btn.classList.toggle('is-playing', !isMuted && isPlaying);
    btn.setAttribute('aria-pressed', String(!isMuted));
    const labelEl = btn.querySelector('.shelf-music-label');
    if (labelEl) {
      labelEl.textContent = isMuted ? '伴乐已关' : '馆内伴乐';
    }
  }

  function buildBookCard(book, allProgress, animIndex = 0) {
    const isReady = book.status === 'ready';
    const rec = allProgress[book.id] || { discoveredEggs: [], completedOnce: false };
    const count = rec.discoveredEggs?.length || 0;
    const total = book.totalEggs || 16;
    const isComplete = count >= total || rec.completedOnce;
    const pct = Math.min(100, Math.round((count / Math.max(1, total)) * 100));
    const epNum = getEpisodeNumber(book);

    const card = el('article', `shelf-card ${isReady ? 'is-ready' : 'is-coming-soon'}`, {
      'data-book-id': book.id,
      'data-binding': book.bindingVariant || 'linen-foil',
      'data-series': getSeriesKey(book.id),
      'data-episode': epNum,
    });
    card.style.setProperty('--card-delay', `${animIndex * 45}ms`);
    if (book.coverColor) card.style.setProperty('--shelf-cover', book.coverColor);
    if (book.coverAccent) card.style.setProperty('--shelf-accent', book.coverAccent);

    const bookStage = el('div', 'shelf-book-button-wrap');
    const coverBtn = el('button', 'shelf-book-cover', {
      type: 'button',
      'aria-label': isReady ? `翻阅《${book.title}》` : `${book.title}（${book.phaseLabel || '即将上架'}）`,
    });

    const spine = el('div', 'shelf-cover-spine');
    const frame = el('div', 'shelf-cover-frame');

    const series = el('div', 'shelf-cover-series');
    series.textContent = book.seriesLabel || '';

    const title = buildTitleNode(book.title || '');

    const subtitle = el('p', 'shelf-cover-subtitle');
    subtitle.textContent = book.subtitle || '';

    const artBox = el('div', 'shelf-cover-art');
    if (book.coverArt) {
      const img = el('img', '', {
        src: book.coverArt,
        alt: book.coverAlt || book.title,
        loading: 'eager',
        decoding: 'sync',
      });
      img.decode?.().catch(() => {});
      artBox.appendChild(img);
    } else {
      artBox.appendChild(createTeaserArt(book));
    }

    const coverFooter = el('div', `shelf-cover-badge ${isComplete ? 'is-complete' : ''}`);
    coverFooter.textContent = isReady
      ? (isComplete ? '✦ 完读典藏 ✦' : `${book.spreadCount || 6} 幕立体画册`)
      : (book.phaseLabel || '即将上架');

    frame.append(series, title, subtitle, artBox, coverFooter);
    coverBtn.append(spine, frame);

    const ledge = el('div', 'shelf-wood-shadow');
    bookStage.append(coverBtn, ledge);

    // 嵌木深胡桃磨砂黄铜铭牌
    const info = el('div', 'shelf-book-meta');
    const tagsRow = el('div', 'shelf-tags-row');

    const epPill = el('span', 'shelf-style-tag');
    epPill.textContent = getEpisodeBadge(epNum);

    const progressPill = el('span', `shelf-progress-pill ${isComplete ? 'is-complete' : ''}`, {
      'data-progress-for': book.id,
    });
    progressPill.textContent = isReady
      ? (isComplete ? `✦ ${count}/${total} 完读` : `✦ ${count}/${total}`)
      : (book.phaseLabel || '筹备中');

    tagsRow.append(epPill, progressPill);

    const desc = el('p', 'shelf-book-desc', { title: book.description || '' });
    desc.textContent = book.description || '';

    const footer = el('div', 'shelf-card-footer');
    const progressMeter = el('div', 'shelf-mini-meter', {
      title: `已探索 ${count} / ${total} ${book.eggUnit || '枚彩蛋'}`,
    });
    progressMeter.innerHTML = `<span class="shelf-mini-track"><i class="shelf-mini-fill" style="width:${pct}%"></i></span><span class="shelf-mini-label">${pct}%</span>`;

    const cta = el('button', `shelf-cta-btn ${isReady ? 'is-primary' : 'is-disabled'}`, {
      type: 'button',
    });
    cta.textContent = isReady
      ? (count > 0 ? '继续翻阅 →' : '翻阅此书 →')
      : (book.phaseLabel || '敬请期待');

    const handleOpen = () => openBook(book);
    coverBtn.addEventListener('click', handleOpen);
    cta.addEventListener('click', handleOpen);

    footer.append(progressMeter, cta);
    info.append(tagsRow, desc, footer);
    card.append(bookStage, info);
    return card;
  }

  function buildSeriesFolio(meta, items, allProgress) {
    const folio = el('aside', 'shelf-series-folio', {
      'data-series-folio': meta.id,
    });
    folio.style.setProperty('--series-accent', meta.accent || '#dfbc74');
    folio.style.setProperty('--series-tint', meta.tint || 'rgba(44, 63, 89, 0.36)');

    const mainCol = el('div', 'shelf-folio-main');
    const head = el('div', 'shelf-folio-head');

    const eyebrow = el('div', 'shelf-folio-eyebrow');
    eyebrow.textContent = meta.enLabel;

    const headline = el('h3', 'shelf-folio-headline');
    headline.textContent = meta.headline;

    const badges = el('div', 'shelf-folio-badges');
    const stylePill = el('span', 'shelf-folio-pill');
    stylePill.textContent = meta.styleTag;
    const craftPill = el('span', 'shelf-folio-pill is-craft');
    craftPill.textContent = meta.craftTag;
    badges.append(stylePill, craftPill);

    head.append(eyebrow, headline, badges);

    const synopsis = el('p', 'shelf-folio-synopsis');
    synopsis.textContent = meta.synopsis;
    mainCol.append(head, synopsis);

    const sideCol = el('div', 'shelf-folio-side');
    const episodesWrap = el('div', 'shelf-folio-episodes');
    const epHeading = el('div', 'shelf-folio-ep-heading');
    epHeading.textContent = '收录剧集';
    episodesWrap.appendChild(epHeading);

    let seriesCollected = 0;
    let seriesTotal = 0;
    let anyStarted = false;
    let firstInProgressReady = null;
    let firstIncompleteReady = null;

    items.forEach((book) => {
      const epNum = getEpisodeNumber(book);
      const isReady = book.status === 'ready';
      const rec = allProgress[book.id] || { discoveredEggs: [], completedOnce: false };
      const count = rec.discoveredEggs?.length || 0;
      const total = book.totalEggs || 16;
      const isComplete = count >= total || rec.completedOnce;

      seriesCollected += Math.min(total, count);
      seriesTotal += total;
      if (count > 0) anyStarted = true;
      if (isReady && count > 0 && !isComplete && !firstInProgressReady) {
        firstInProgressReady = book;
      }
      if (isReady && !isComplete && !firstIncompleteReady) {
        firstIncompleteReady = book;
      }

      const epBtn = el('button', `shelf-folio-ep-btn ${isComplete ? 'is-complete' : ''}`, {
        type: 'button',
        'data-folio-book-id': book.id,
        'aria-label': `打开第 ${epNum} 集《${book.title}》`,
      });

      const codeSpan = el('span', 'shelf-folio-ep-code');
      codeSpan.textContent = `EP.${String(epNum).padStart(2, '0')}`;

      const subSpan = el('span', 'shelf-folio-ep-name');
      subSpan.textContent = book.subtitle || book.title;

      const statSpan = el('span', 'shelf-folio-ep-stat');
      statSpan.textContent = isReady
        ? (isComplete ? '✓ 完读' : `${count}/${total}`)
        : (book.phaseLabel || '筹备中');

      epBtn.append(codeSpan, subSpan, statSpan);
      epBtn.addEventListener('click', () => openBook(book));
      episodesWrap.appendChild(epBtn);
    });

    const footer = el('div', 'shelf-folio-footer');
    const seriesPct = Math.min(100, Math.round((seriesCollected / Math.max(1, seriesTotal)) * 100));

    const meterWrap = el('div', 'shelf-folio-meter');
    const meterLabel = el('div', 'shelf-folio-meter-label');
    meterLabel.textContent = `系列收集 ${seriesCollected} / ${seriesTotal}`;

    const meterRow = el('div', 'shelf-folio-meter-row');
    meterRow.innerHTML = `<span class="shelf-mini-track"><i class="shelf-mini-fill" style="width:${seriesPct}%"></i></span><span class="shelf-mini-label">${seriesPct}%</span>`;
    meterWrap.append(meterLabel, meterRow);

    const recommendedBook = firstInProgressReady || firstIncompleteReady || items[0];
    const recEp = getEpisodeNumber(recommendedBook);
    const ctaBtn = el('button', 'shelf-folio-cta', { type: 'button' });
    ctaBtn.textContent = anyStarted && recommendedBook
      ? `继续第 ${recEp} 集 →`
      : `从第 ${recEp} 集启程 →`;
    ctaBtn.addEventListener('click', () => openBook(recommendedBook));

    footer.append(meterWrap, ctaBtn);
    sideCol.append(episodesWrap, footer);
    folio.append(mainCol, sideCol);
    return folio;
  }

  function renderSeriesSection({ meta, items, allProgress, startIdx = 0 }) {
    const tier = el('section', 'shelf-tier', {
      'data-series-tier': meta.id,
      'aria-label': meta.sectionTitle,
    });

    const head = el('div', 'shelf-tier-head');
    const titleGroup = el('div', 'shelf-tier-title-group');
    const codeEl = el('span', 'shelf-tier-code');
    codeEl.textContent = meta.code;
    const nameEl = el('span', 'shelf-tier-name');
    nameEl.textContent = meta.sectionTitle;
    titleGroup.append(codeEl, nameEl);

    const lineEl = el('span', 'shelf-tier-line', { 'aria-hidden': 'true' });
    const countEl = el('span', 'shelf-tier-count');
    countEl.textContent = `${items.length} 册典藏`;
    head.append(titleGroup, lineEl, countEl);

    const grid = el('div', `shelf-series-grid ${items.length >= 3 ? 'is-multi-row' : ''}`);
    grid.appendChild(buildSeriesFolio(meta, items, allProgress));
    items.forEach((book, idx) => {
      grid.appendChild(buildBookCard(book, allProgress, startIdx + idx));
    });

    tier.append(head, grid);
    return tier;
  }

  function render(catalog = lastCatalog, allProgress = lastProgress) {
    if (!catalog) return;
    lastCatalog = catalog;
    lastProgress = allProgress || {};
    container.innerHTML = '';

    const books = Array.isArray(catalog.books) ? catalog.books : [];
    const totalPossible = books.reduce((sum, b) => sum + (b.totalEggs || 0), 0);
    const totalCollected = books.reduce((sum, b) => {
      const p = lastProgress[b.id];
      return sum + Math.min(b.totalEggs || 0, p?.discoveredEggs?.length || 0);
    }, 0);

    // 按故事系列分组，并按集数升序排列
    const groupedMap = new Map();
    SERIES_CATALOG.forEach((s) => groupedMap.set(s.id, []));
    books.forEach((b) => {
      const key = getSeriesKey(b.id);
      if (!groupedMap.has(key)) groupedMap.set(key, []);
      groupedMap.get(key).push(b);
    });

    const seriesGroups = [];
    let fallbackIndex = SERIES_CATALOG.length;
    groupedMap.forEach((items, seriesId) => {
      if (!items.length) return;
      const sorted = [...items].sort((a, b) => getEpisodeNumber(a) - getEpisodeNumber(b));
      const meta = SERIES_META_MAP[seriesId] || getFallbackSeriesMeta(seriesId, sorted[0], fallbackIndex++);
      seriesGroups.push({ meta, items: sorted });
    });

    // 1. 商业书馆刊头（品牌标题 + 馆内伴乐胶囊 + 故事筛选栏）
    const header = el('header', 'shelf-header');
    const masthead = el('div', 'shelf-masthead');

    const brand = el('div', 'shelf-brand');
    const eyebrowRow = el('div', 'shelf-eyebrow-row');
    const eyebrowBadge = el('span', 'shelf-eyebrow-badge');
    eyebrowBadge.textContent = '✦';
    const eyebrowText = el('span', 'shelf-eyebrow');
    eyebrowText.textContent = "SEABREEZE · 2.5D COLLECTOR'S LIBRARY";
    eyebrowRow.append(eyebrowBadge, eyebrowText);

    const h1 = el('h1', 'shelf-title');
    h1.textContent = catalog.libraryTitle || '海风绘本馆';
    const subP = el('p', 'shelf-subtitle');
    subP.textContent = catalog.librarySubtitle || '多画风手绘立体有声典藏书阁';
    brand.append(eyebrowRow, h1, subP);

    const toolbar = el('div', 'shelf-toolbar');
    const totalPill = el('span', 'shelf-total-pill', { id: 'shelf-total-pill' });
    totalPill.textContent = `✦ 馆藏发现 ${totalCollected} / ${totalPossible}`;

    const musicBtn = el('button', 'shelf-music-btn', {
      id: 'btn-shelf-music',
      type: 'button',
      title: '开启或关闭书架大厅治愈背景音乐',
      'aria-label': '开关书架治愈背景音乐',
      'aria-pressed': String(!music?.muted),
    });
    musicBtn.innerHTML = `
      <span class="eq-bars" aria-hidden="true"><i></i><i></i><i></i></span>
      <span class="shelf-music-label">馆内伴乐</span>
    `;
    musicBtn.addEventListener('click', () => {
      onToggleMusic?.();
    });

    toolbar.append(totalPill, musicBtn);
    masthead.append(brand, toolbar);

    const filterNav = el('nav', 'shelf-filter-bar', { 'aria-label': '按故事系列筛选' });
    const filterOptions = [
      { id: 'all', label: '全部故事', count: books.length },
      ...seriesGroups.map(({ meta, items }) => ({
        id: meta.id,
        label: meta.shortLabel,
        count: items.length,
      })),
    ];

    filterOptions.forEach((f) => {
      const isSelected = activeSeries === f.id;
      const btn = el('button', `shelf-filter-btn ${isSelected ? 'is-active' : ''}`, {
        type: 'button',
        'data-series': f.id,
        'aria-pressed': String(isSelected),
      });
      btn.append(document.createTextNode(`${f.label} `));
      const countBadge = el('span', 'shelf-filter-count');
      countBadge.textContent = String(f.count);
      btn.appendChild(countBadge);
      btn.addEventListener('click', () => {
        if (activeSeries === f.id) return;
        activeSeries = f.id;
        render(lastCatalog, lastProgress);
      });
      filterNav.appendChild(btn);
    });

    header.append(masthead, filterNav);
    container.appendChild(header);

    // 2. 按故事系列分架陈列（系列导览卡 + 同系列各集顺序展陈）
    const stage = el('section', 'shelf-stage', { 'aria-label': '按故事分类的绘本馆书架陈列' });

    const visibleGroups = activeSeries === 'all'
      ? seriesGroups
      : seriesGroups.filter(({ meta }) => meta.id === activeSeries);

    let cardAnimIdx = 0;
    visibleGroups.forEach(({ meta, items }) => {
      stage.appendChild(renderSeriesSection({
        meta,
        items,
        allProgress: lastProgress,
        startIdx: cardAnimIdx,
      }));
      cardAnimIdx += items.length;
    });

    container.appendChild(stage);
    syncMusicUI();
  }

  return { render, syncMusicUI };
}
