// engine/shelf.js — 沉浸式「海风绘本馆」商业级双辑典藏书架首页渲染器

const SERIES_FILTERS = [
  { id: 'all', label: '全部典藏', countLabel: '6' },
  { id: 'miu-bakery', label: '风车烘焙坊' },
  { id: 'ink-teahouse', label: '雨巷茶馆' },
  { id: 'aurora-train', label: '极光列车' },
];

function el(tag, className = '', attrs = {}) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  Object.entries(attrs).forEach(([k, v]) => {
    if (v !== undefined && v !== null) node.setAttribute(k, String(v));
  });
  return node;
}

function getSeriesKey(bookId = '') {
  return String(bookId).replace(/-2$/, '');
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

    const card = el('article', `shelf-card ${isReady ? 'is-ready' : 'is-coming-soon'}`, {
      'data-book-id': book.id,
      'data-binding': book.bindingVariant || 'linen-foil',
      'data-series': getSeriesKey(book.id),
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
      const img = el('img', '', { src: book.coverArt, alt: book.coverAlt || book.title });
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

    // 嵌木深胡桃磨砂黄铜铭牌（替换原白底方卡）
    const info = el('div', 'shelf-book-meta');
    const tagsRow = el('div', 'shelf-tags-row');

    const stylePill = el('span', 'shelf-style-tag');
    stylePill.textContent = book.styleTag || '';

    const progressPill = el('span', `shelf-progress-pill ${isComplete ? 'is-complete' : ''}`, {
      'data-progress-for': book.id,
    });
    progressPill.textContent = isReady
      ? (isComplete ? `✦ ${count}/${total} 完读` : `✦ ${count}/${total}`)
      : (book.phaseLabel || '筹备中');

    tagsRow.append(stylePill, progressPill);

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

    const onOpen = () => {
      if (isReady) {
        onSelectBook?.(book);
      } else {
        showToast(`《${book.title}》正在精心绘制中，将于${book.phaseLabel || '后续阶段'}上架 ✦`);
      }
    };

    coverBtn.addEventListener('click', onOpen);
    cta.addEventListener('click', onOpen);

    footer.append(progressMeter, cta);
    info.append(tagsRow, desc, footer);
    card.append(bookStage, info);
    return card;
  }

  function renderTier({ tierTitle, tierCode, countBadge, items, isPair = false, allProgress, startIdx = 0 }) {
    const tier = el('section', 'shelf-tier', { 'aria-label': tierTitle });
    const head = el('div', 'shelf-tier-head');
    head.innerHTML = `
      <div class="shelf-tier-title-group">
        <span class="shelf-tier-code">${tierCode}</span>
        <span class="shelf-tier-name">${tierTitle}</span>
      </div>
      <span class="shelf-tier-line" aria-hidden="true"></span>
      <span class="shelf-tier-count">${countBadge}</span>
    `;

    const row = el('div', `shelf-row ${isPair ? 'is-pair' : ''}`);
    items.forEach((book, idx) => {
      row.appendChild(buildBookCard(book, allProgress, startIdx + idx));
    });

    tier.append(head, row);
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

    // 1. 商业书馆刊头（品牌标题 + 进度与大厅治愈音乐胶囊 + 系列筛选栏）
    const header = el('header', 'shelf-header');
    const masthead = el('div', 'shelf-masthead');

    const brand = el('div', 'shelf-brand');
    brand.innerHTML = `
      <div class="shelf-eyebrow-row">
        <span class="shelf-eyebrow-badge">✦</span>
        <span class="shelf-eyebrow">SEABREEZE · 2.5D COLLECTOR'S LIBRARY</span>
      </div>
      <h1 class="shelf-title">${catalog.libraryTitle || '海风绘本馆'}</h1>
      <p class="shelf-subtitle">${catalog.librarySubtitle || '多画风手绘立体有声典藏书阁'}</p>
    `;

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

    const filterNav = el('nav', 'shelf-filter-bar', { 'aria-label': '绘本系列筛选' });
    SERIES_FILTERS.forEach((f) => {
      const isSelected = activeSeries === f.id;
      const btn = el('button', `shelf-filter-btn ${isSelected ? 'is-active' : ''}`, {
        type: 'button',
        'data-series': f.id,
        'aria-pressed': String(isSelected),
      });
      if (f.id === 'all') {
        btn.innerHTML = `${f.label} <span class="shelf-filter-count">${books.length}</span>`;
      } else {
        btn.textContent = f.label;
      }
      btn.addEventListener('click', () => {
        if (activeSeries === f.id) return;
        activeSeries = f.id;
        render(lastCatalog, lastProgress);
      });
      filterNav.appendChild(btn);
    });

    header.append(masthead, filterNav);
    container.appendChild(header);

    // 2. 分辑胡桃木双层书架
    const stage = el('section', 'shelf-stage', { 'aria-label': '绘本馆书架陈列' });

    if (activeSeries === 'all') {
      const tier1Books = books.filter((b) => !b.id.endsWith('-2'));
      const tier2Books = books.filter((b) => b.id.endsWith('-2'));
      if (tier1Books.length) {
        stage.appendChild(renderTier({
          tierCode: 'COLLECTION I',
          tierTitle: '第一辑 · 启程篇',
          countBadge: `${tier1Books.length} 册`,
          items: tier1Books,
          allProgress: lastProgress,
          startIdx: 0,
        }));
      }
      if (tier2Books.length) {
        stage.appendChild(renderTier({
          tierCode: 'COLLECTION II',
          tierTitle: '第二辑 · 续章篇',
          countBadge: `${tier2Books.length} 册`,
          items: tier2Books,
          allProgress: lastProgress,
          startIdx: tier1Books.length,
        }));
      }
    } else {
      const filtered = books.filter((b) => getSeriesKey(b.id) === activeSeries);
      const label = SERIES_FILTERS.find((f) => f.id === activeSeries)?.label || '';
      stage.appendChild(renderTier({
        tierCode: 'SERIES EDITION',
        tierTitle: `${label} · 完整套书`,
        countBadge: `${filtered.length} 册`,
        items: filtered,
        isPair: filtered.length <= 2,
        allProgress: lastProgress,
        startIdx: 0,
      }));
    }

    container.appendChild(stage);
    syncMusicUI();
  }

  return { render, syncMusicUI };
}
