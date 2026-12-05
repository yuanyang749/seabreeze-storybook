// engine/app.js — 绘本馆顶层调度（书目加载、?book= 路由、书架↔阅读器视图切换与存档同步）
import { createCollectionStorage } from './storage.js';
import { createBookSfx } from './book-sfx.js';
import { createCollectionMusic } from './music-engine.js';
import { createStoryParticles } from './particles.js';
import { applyShelfTheme } from './theme-loader.js';
import { createBookshelf } from './shelf.js';
import { createBookReader } from './reader.js';
import { createPomuLoader } from './pomu-icon.js';

const Q = new URLSearchParams(location.search);
if (Q.has('capture')) document.body.classList.add('capture-mode');

const shelfView = document.getElementById('shelf-view');
const readerView = document.getElementById('reader-view');
const particleCanvas = document.getElementById('particle-canvas');

const storage = createCollectionStorage();
const sfx = createBookSfx({ baseUrl: './shared/audio' });
const music = createCollectionMusic();
const particles = createStoryParticles(particleCanvas);
const loader = createPomuLoader(document.getElementById('pomu-loader'));

let catalog = null;
let currentBookId = null;

function setViewMode(mode) {
  document.body.dataset.view = mode;
  shelfView.hidden = mode !== 'shelf';
  readerView.hidden = mode !== 'reader';
}

const shelf = createBookshelf({
  container: shelfView,
  music,
  onSelectBook: (book) => {
    sfx.unlock();
    music.unlock();
    openBookById(book.id, { pushHistory: true, autoStartAudio: true });
  },
  onToggleMusic: async () => {
    sfx.unlock();
    await music.toggleOrStart();
    shelf.syncMusicUI?.();
  },
});

async function activateShelfMusic() {
  if (document.body.dataset.view !== 'shelf') return;
  await music.setPreset('library-lounge', { ambient: 'gallery_breeze' });
  const startPromise = music.ensureStart().catch(() => {});
  shelf.syncMusicUI?.();
  await startPromise;
  shelf.syncMusicUI?.();
}

function unlockLobbyAudioOnGesture(e) {
  if (document.body.dataset.view !== 'shelf') return;
  if (e?.target?.closest?.('#btn-shelf-music')) return;
  if (!music.muted && !music.isRunning()) {
    sfx.unlock();
    music.ensureStart().then(() => shelf.syncMusicUI?.()).catch(() => {});
  }
}

window.addEventListener('click', unlockLobbyAudioOnGesture, { capture: true, passive: true });
window.addEventListener('pointerup', unlockLobbyAudioOnGesture, { capture: true, passive: true });
window.addEventListener('touchend', unlockLobbyAudioOnGesture, { capture: true, passive: true });
window.addEventListener('keydown', unlockLobbyAudioOnGesture, { capture: true, passive: true });

const reader = createBookReader({
  sfx,
  music,
  particles,
  storage,
  onProgressChange: () => {
    if (catalog && document.body.dataset.view === 'shelf') {
      shelf.render(catalog, storage.getAllProgress());
    }
  },
  onBackToShelf: () => backToShelf({ pushHistory: true }),
});

async function openBookById(bookId, { pushHistory = true, autoStartAudio = false } = {}) {
  const bookMeta = catalog?.books?.find((b) => b.id === bookId && b.status === 'ready');
  if (!bookMeta) {
    backToShelf({ pushHistory: false });
    return false;
  }

  loader.show(`波姆正在翻开《${bookMeta.title}》…`, { delayMs: 140 });
  try {
    const res = await fetch(bookMeta.manifestUrl);
    if (!res.ok) throw new Error(`Failed to load ${bookMeta.manifestUrl}`);
    const manifest = await res.json();

    currentBookId = bookMeta.id;
    setViewMode('reader');
    const saved = storage.loadBookProgress(bookMeta.id);
    await reader.mount(manifest, bookMeta.basePath, saved);
    if (autoStartAudio) {
      music.ensureStart().catch(() => {});
    }

    if (pushHistory) {
      const url = new URL(location.href);
      url.searchParams.set('book', bookMeta.id);
      history.pushState({ book: bookMeta.id }, '', url);
    }
    return true;
  } finally {
    loader.hide();
  }
}

function backToShelf({ pushHistory = true } = {}) {
  reader.unmount();
  currentBookId = null;
  setViewMode('shelf');
  applyShelfTheme();
  if (catalog) {
    shelf.render(catalog, storage.getAllProgress());
  }
  activateShelfMusic();
  if (pushHistory) {
    const url = new URL(location.href);
    url.searchParams.delete('book');
    history.pushState({ book: null }, '', url);
  }
}

addEventListener('popstate', () => {
  const id = new URLSearchParams(location.search).get('book');
  if (id) openBookById(id, { pushHistory: false });
  else backToShelf({ pushHistory: false });
});

async function bootstrap() {
  loader.show('波姆正在整理海风绘本馆…', { delayMs: 140 });
  try {
    const res = await fetch('./books/catalog.json');
    catalog = await res.json();

    const initialBookId = new URLSearchParams(location.search).get('book');
    if (initialBookId && catalog.books.some((b) => b.id === initialBookId && b.status === 'ready')) {
      await openBookById(initialBookId, { pushHistory: false });
    } else {
      backToShelf({ pushHistory: false });
    }
  } finally {
    loader.hide();
  }
}

bootstrap();

window.__collection = {
  openBookById,
  backToShelf,
  reader,
  sfx,
  music,
  loader,
  get catalog() { return catalog; },
  getState: () => ({
    view: document.body.dataset.view,
    currentBookId,
    reader: currentBookId ? reader.getState() : null,
    progress: storage.getAllProgress(),
  }),
};
