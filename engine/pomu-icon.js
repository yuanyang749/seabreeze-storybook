// engine/pomu-icon.js — 波姆专属品牌 SVG 图标与全站可复用加载组件
const SVG_NS = 'http://www.w3.org/2000/svg';
let svgUid = 0;

function svgNode(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([k, v]) => {
    if (v !== undefined && v !== null) node.setAttribute(k, String(v));
  });
  return node;
}

/**
 * 构建矢量波姆团子 SVG 图标（每个实例分配独立渐变 ID，避免 hidden 状态引起渐变引用失效）
 * @param {{ size?: number, variant?: 'happy'|'excited', className?: string, ariaHidden?: boolean }} opts
 */
export function createPomuSvg({ size = 24, variant = 'happy', className = '', ariaHidden = true } = {}) {
  svgUid += 1;
  const gradId = `pomu-grad-${svgUid}`;
  const isExcited = variant === 'excited';

  const svg = svgNode('svg', {
    viewBox: '0 0 64 64',
    width: size,
    height: size,
    class: className ? `pomu-svg ${className}` : 'pomu-svg',
    fill: 'none',
  });
  if (ariaHidden) {
    svg.setAttribute('aria-hidden', 'true');
  } else {
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', '波姆图标');
  }

  const defs = svgNode('defs');
  const grad = svgNode('radialGradient', { id: gradId, cx: '38%', cy: '32%', r: '68%' });
  grad.append(
    svgNode('stop', { offset: '0%', 'stop-color': '#ffdce8' }),
    svgNode('stop', { offset: '56%', 'stop-color': '#ffa6c2' }),
    svgNode('stop', { offset: '100%', 'stop-color': '#f3789f' }),
  );
  defs.appendChild(grad);
  svg.appendChild(defs);

  // 兴奋表情右上/左上小星芒装饰
  if (isExcited) {
    svg.append(
      svgNode('path', {
        d: 'M10.5 6.5 L12.1 10.6 L16.2 12.2 L12.1 13.8 L10.5 17.9 L8.9 13.8 L4.8 12.2 L8.9 10.6 Z',
        fill: '#ffb4c9',
        stroke: '#e85a84',
        'stroke-width': '1.5',
        'stroke-linejoin': 'round',
      }),
      svgNode('path', {
        d: 'M53.8 8.5 L55.1 11.8 L58.4 13.1 L55.1 14.4 L53.8 17.7 L52.5 14.4 L49.2 13.1 L52.5 11.8 Z',
        fill: '#ffb4c9',
        stroke: '#e85a84',
        'stroke-width': '1.5',
        'stroke-linejoin': 'round',
      }),
    );
  }

  // 波姆 Q 弹水滴糯米团本体轮廓 + 可可暖描边
  svg.appendChild(
    svgNode('path', {
      d: 'M32 6.5 C37.8 6.5 41.2 12.6 45.4 17.8 C52.2 24.4 58 32.5 58 43.2 C58 53.2 47.4 58.2 32 58.2 C16.6 58.2 6 53.2 6 43.2 C6 32.5 11.8 24.4 18.6 17.8 C22.8 12.6 26.2 6.5 32 6.5 Z',
      fill: `url(#${gradId})`,
      stroke: '#563420',
      'stroke-width': '3.6',
      'stroke-linejoin': 'round',
    }),
  );

  // 左上肩果冻光泽 + 右下角微弱反光
  svg.append(
    svgNode('path', {
      d: 'M19.8 21.8 C15.4 25.5 12.4 30.2 11.4 35.6',
      fill: 'none',
      stroke: '#ffffff',
      'stroke-width': '3.4',
      'stroke-linecap': 'round',
      opacity: '0.92',
    }),
    svgNode('ellipse', {
      cx: '23.5',
      cy: '17.2',
      rx: '2.4',
      ry: '1.5',
      transform: 'rotate(-32 23.5 17.2)',
      fill: '#ffffff',
      opacity: '0.92',
    }),
    svgNode('circle', {
      cx: '10.8',
      cy: '40.8',
      r: '1.7',
      fill: '#ffffff',
      opacity: '0.86',
    }),
    svgNode('path', {
      d: 'M47.8 49.6 C49.4 48.2 50.6 46.5 51.3 44.6',
      fill: 'none',
      stroke: '#ffffff',
      'stroke-width': '2.4',
      'stroke-linecap': 'round',
      opacity: '0.58',
    }),
  );

  // 双颊粉晕 + 豆豆眼
  svg.append(
    svgNode('ellipse', { cx: '16.4', cy: '45.2', rx: '5.2', ry: '4.1', fill: '#f2648b', opacity: '0.78' }),
    svgNode('ellipse', { cx: '47.6', cy: '45.2', rx: '5.2', ry: '4.1', fill: '#f2648b', opacity: '0.78' }),
    svgNode('circle', { cx: '22.8', cy: '38.2', r: '4.5', fill: '#3f210e' }),
    svgNode('circle', { cx: '41.2', cy: '38.2', r: '4.5', fill: '#3f210e' }),
    svgNode('circle', { cx: '22.1', cy: '36.6', r: '1.65', fill: '#ffffff' }),
    svgNode('circle', { cx: '40.5', cy: '36.6', r: '1.65', fill: '#ffffff' }),
  );

  // 表情嘴型：happy 弯月笑眼 / excited 欢呼张嘴
  if (isExcited) {
    svg.append(
      svgNode('path', {
        d: 'M26.6 41.8 Q32 43.2 37.4 41.8 Q37 50.2 32 50.2 Q27 50.2 26.6 41.8 Z',
        fill: '#6f2228',
        stroke: '#3f210e',
        'stroke-width': '2.4',
        'stroke-linejoin': 'round',
      }),
      svgNode('ellipse', {
        cx: '32',
        cy: '47.6',
        rx: '3.2',
        ry: '1.9',
        fill: '#f795aa',
      }),
    );
  } else {
    svg.append(
      svgNode('path', {
        d: 'M27.4 42.6 Q32 47.8 36.6 42.6',
        fill: 'none',
        stroke: '#3f210e',
        'stroke-width': '3',
        'stroke-linecap': 'round',
      }),
    );
  }

  return svg;
}

/**
 * 供卡片、按钮或面板局部复用的波姆轻量行内加载指示器
 */
export function createPomuInlineLoader(label = '波姆正在加载…') {
  const wrap = document.createElement('span');
  wrap.className = 'pomu-inline-loader';
  wrap.setAttribute('role', 'status');
  wrap.appendChild(createPomuSvg({ size: 22, variant: 'happy', className: 'pomu-inline-svg' }));
  const text = document.createElement('span');
  text.className = 'pomu-inline-text';
  text.textContent = label;
  wrap.appendChild(text);
  return wrap;
}

/**
 * 全局通用的波姆弹跳加载遮罩控制器（带防闪烁延迟与安全收起机制）
 */
export function createPomuLoader(overlayEl) {
  if (!overlayEl) {
    return {
      show() {},
      hide() {},
      isVisible: () => false,
    };
  }

  overlayEl.innerHTML = '';
  const card = document.createElement('div');
  card.className = 'pomu-loader-card';

  const stage = document.createElement('div');
  stage.className = 'pomu-loader-stage';
  stage.appendChild(createPomuSvg({ size: 54, variant: 'excited', className: 'pomu-loader-svg' }));

  const shadow = document.createElement('span');
  shadow.className = 'pomu-loader-shadow';
  shadow.setAttribute('aria-hidden', 'true');
  stage.appendChild(shadow);

  const labelEl = document.createElement('div');
  labelEl.className = 'pomu-loader-text';
  labelEl.textContent = '波姆正在整理画册…';

  card.append(stage, labelEl);
  overlayEl.appendChild(card);

  let delayTimer = null;
  let hideTimer = null;
  let visible = false;

  function revealNow() {
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
    overlayEl.hidden = false;
    void overlayEl.offsetWidth;
    overlayEl.classList.add('is-visible');
    visible = true;
  }

  function show(message = '波姆正在整理画册…', { delayMs = 140 } = {}) {
    labelEl.textContent = message;
    if (delayTimer) {
      clearTimeout(delayTimer);
      delayTimer = null;
    }
    if (delayMs <= 0) {
      revealNow();
    } else {
      delayTimer = setTimeout(() => {
        delayTimer = null;
        revealNow();
      }, delayMs);
    }
  }

  function hide() {
    if (delayTimer) {
      clearTimeout(delayTimer);
      delayTimer = null;
    }
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
    visible = false;
    overlayEl.classList.remove('is-visible');
    hideTimer = setTimeout(() => {
      hideTimer = null;
      if (!visible) overlayEl.hidden = true;
    }, 220);
  }

  return {
    show,
    hide,
    isVisible: () => visible,
  };
}
