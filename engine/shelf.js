// engine/shelf.js — 沉浸式「海风绘本馆」书架首页渲染器

function el(tag, className = '', attrs = {}) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  Object.entries(attrs).forEach(([k, v]) => {
    if (v !== undefined && v !== null) node.setAttribute(k, String(v));
  });
  return node;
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

export function createBookshelf({ container, onSelectBook }) {
  let toastTimer = null;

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

  function render(catalog, allProgress = {}) {
    container.innerHTML = '';

    const books = Array.isArray(catalog?.books) ? catalog.books : [];
    const totalPossible = books.reduce((sum, b) => sum + (b.totalEggs || 0), 0);
    const totalCollected = books.reduce((sum, b) => {
      const p = allProgress[b.id];
      return sum + Math.min(b.totalEggs || 0, p?.discoveredEggs?.length || 0);
    }, 0);

    const header = el('header', 'shelf-header');
    header.innerHTML = `
      <div class="shelf-header-top">
        <span class="shelf-eyebrow">HEALING 2.5D PICTUREBOOK LIBRARY</span>
        <span class="shelf-total-pill" id="shelf-total-pill">✦ 馆藏发现 ${totalCollected} / ${totalPossible}</span>
      </div>
      <h1 class="shelf-title">${catalog.libraryTitle || '海风绘本馆'}</h1>
      <p class="shelf-subtitle">${catalog.librarySubtitle || '2.5D 立体书架与多风格手绘有声画册'}</p>
    `;
    container.appendChild(header);

    const stage = el('section', 'shelf-stage', { 'aria-label': '绘本馆书架' });
    const row = el('div', 'shelf-row');

    books.forEach((book) => {
      const isReady = book.status === 'ready';
      const rec = allProgress[book.id] || { discoveredEggs: [], completedOnce: false };
      const count = rec.discoveredEggs?.length || 0;
      const total = book.totalEggs || 16;
      const isComplete = count >= total || rec.completedOnce;

      const card = el('article', `shelf-card ${isReady ? 'is-ready' : 'is-coming-soon'}`, {
        'data-book-id': book.id,
        'data-binding': book.bindingVariant || 'linen-foil',
      });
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

      const title = el('h2', 'shelf-cover-title');
      title.textContent = book.title;

      const subtitle = el('p', 'shelf-cover-subtitle');
      subtitle.textContent = book.subtitle || '';

      const artBox = el('div', 'shelf-cover-art');
      if (book.coverArt) {
        const img = el('img', '', { src: book.coverArt, alt: book.coverAlt || book.title });
        artBox.appendChild(img);
      } else {
        artBox.appendChild(createTeaserArt(book));
      }

      const coverFooter = el('div', 'shelf-cover-badge');
      coverFooter.textContent = isReady
        ? (isComplete ? '✦ 完读典藏 ✦' : `${book.spreadCount || 6} 幕立体剧情`)
        : (book.phaseLabel || '即将上架');

      frame.append(series, title, subtitle, artBox, coverFooter);
      coverBtn.append(spine, frame);

      const ledge = el('div', 'shelf-wood-shadow');
      bookStage.append(coverBtn, ledge);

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

      const desc = el('p', 'shelf-book-desc');
      desc.textContent = book.description || '';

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

      info.append(tagsRow, desc, cta);
      card.append(bookStage, info);
      row.appendChild(card);
    });

    const woodPlank = el('div', 'shelf-oak-plank');
    stage.append(row, woodPlank);
    container.appendChild(stage);
  }

  return { render };
}
