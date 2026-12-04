// engine/storage.js — 本地阅读进度与全收集印章持久化

const STORAGE_KEY = 'storybook_collection_v1';

function readRoot() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeRoot(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // 隐私模式或存储受限时静默忽略
  }
}

export function createCollectionStorage() {
  function loadBookProgress(bookId) {
    const root = readRoot();
    const rec = root[bookId];
    if (!rec || typeof rec !== 'object') {
      return { discoveredEggs: [], lastPage: -1, completedOnce: false, updatedAt: 0 };
    }
    return {
      discoveredEggs: Array.isArray(rec.discoveredEggs) ? rec.discoveredEggs : [],
      lastPage: typeof rec.lastPage === 'number' ? rec.lastPage : -1,
      completedOnce: Boolean(rec.completedOnce),
      updatedAt: Number(rec.updatedAt) || 0,
    };
  }

  function saveBookProgress(bookId, { discoveredEggs, lastPage, totalEggs = 16, completedOnce = false }) {
    if (!bookId) return null;
    const root = readRoot();
    const prev = loadBookProgress(bookId);
    const mergedEggs = Array.isArray(discoveredEggs) ? [...new Set(discoveredEggs)] : prev.discoveredEggs;
    const nextRecord = {
      discoveredEggs: mergedEggs,
      lastPage: typeof lastPage === 'number' ? lastPage : prev.lastPage,
      completedOnce: Boolean(prev.completedOnce || completedOnce || mergedEggs.length >= totalEggs),
      updatedAt: Date.now(),
    };
    root[bookId] = nextRecord;
    writeRoot(root);
    return nextRecord;
  }

  function getAllProgress() {
    return readRoot();
  }

  return {
    loadBookProgress,
    saveBookProgress,
    getAllProgress,
  };
}
