// engine/theme-loader.js — 动态套用单书桌面插画、装帧 CSS 变量与分幕光影

const APPLIED_VAR_KEYS = new Set();

export function resolveBookAsset(basePath, rel) {
  if (!rel) return '';
  if (/^(https?:|data:|\/|\.\/|\.\.\/)/.test(rel)) return rel;
  const cleanBase = basePath.endsWith('/') ? basePath : `${basePath}/`;
  return `${cleanBase}${rel}`;
}

export function applyBookTheme(theme = {}, basePath = './books/miu-bakery/') {
  const rootStyle = document.documentElement.style;

  // 清理上一本书遗留的 CSS 变量
  APPLIED_VAR_KEYS.forEach((k) => rootStyle.removeProperty(k));
  APPLIED_VAR_KEYS.clear();

  if (theme.vars && typeof theme.vars === 'object') {
    Object.entries(theme.vars).forEach(([k, v]) => {
      rootStyle.setProperty(k, v);
      APPLIED_VAR_KEYS.add(k);
    });
  }

  if (theme.deskBg) {
    const bgUrl = resolveBookAsset(basePath, theme.deskBg);
    const absBgUrl = new URL(bgUrl, document.baseURI).href;
    rootStyle.setProperty('--desk-bg-image', `url('${absBgUrl}')`);
    APPLIED_VAR_KEYS.add('--desk-bg-image');
  }

  document.body.dataset.binding = theme.bindingVariant || 'linen-foil';

  // 写入该书专属分幕桌面环境光渐变规则
  let styleEl = document.getElementById('book-scene-tints');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'book-scene-tints';
    document.head.appendChild(styleEl);
  }

  const tints = theme.sceneTints || {};
  const rules = [];
  if (tints.default) {
    rules.push(`body[data-view="reader"] .desk-bg::after { background: ${tints.default}; }`);
  }
  Object.entries(tints).forEach(([sceneId, bg]) => {
    if (sceneId === 'default' || !bg) return;
    rules.push(`body[data-view="reader"][data-scene="${sceneId}"] .desk-bg::after { background: ${bg}; }`);
  });

  const nightScenes = Array.isArray(theme.nightDimScenes) ? theme.nightDimScenes : ['starlight', 'back'];
  if (nightScenes.length > 0) {
    const sel = nightScenes.map((s) => `body[data-view="reader"][data-scene="${s}"] .desk-sunbeam`).join(',\n');
    rules.push(`${sel} { opacity: 0.25; }`);
  }

  styleEl.textContent = rules.join('\n');
}

export function applyShelfTheme() {
  const rootStyle = document.documentElement.style;
  APPLIED_VAR_KEYS.forEach((k) => rootStyle.removeProperty(k));
  APPLIED_VAR_KEYS.clear();

  delete document.body.dataset.binding;
  document.body.dataset.scene = 'shelf';
}
