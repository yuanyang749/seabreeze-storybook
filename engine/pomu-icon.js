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
  const grad = svgNode('radialGradient', { id: gradId, cx: '38%', cy: '34%', r: '68%' });
  grad.append(
    svgNode('stop', { offset: '0%', 'stop-color': '#ffdce8' }),
    svgNode('stop', { offset: '56%', 'stop-color': '#ffa6c2' }),
    svgNode('stop', { offset: '100%', 'stop-color': '#f3789f' }),
  );
  defs.appendChild(grad);
  svg.appendChild(defs);

  // 兴奋表情左右上方星芒装饰
  if (isExcited) {
    svg.append(
      svgNode('path', {
        d: 'M9.5 11.2 L11.0 14.8 L14.6 16.3 L11.0 17.8 L9.5 21.4 L8.0 17.8 L4.4 16.3 L8.0 14.8 Z',
        fill: '#ffb4c9',
        stroke: '#e85a84',
        'stroke-width': '1.5',
        'stroke-linejoin': 'round',
      }),
      svgNode('path', {
        d: 'M54.5 12.2 L55.8 15.2 L58.8 16.5 L55.8 17.8 L54.5 20.8 L53.2 17.8 L50.2 16.5 L53.2 15.2 Z',
        fill: '#ffb4c9',
        stroke: '#e85a84',
        'stroke-width': '1.5',
        'stroke-linejoin': 'round',
      }),
    );
  }

  // 波姆宽扁软萌 Q 弹糯米团轮廓（~1.33:1 宽高比）+ 可可暖描边
  svg.appendChild(
    svgNode('path', {
      d: 'M32 14.5 C37.5 14.5 40.5 18.8 45.2 22.8 C53.2 28.4 60 35.2 60 44.2 C60 52.8 48.8 56.5 32 56.5 C15.2 56.5 4 52.8 4 44.2 C4 35.2 10.8 28.4 18.8 22.8 C23.5 18.8 26.5 14.5 32 14.5 Z',
      fill: `url(#${gradId})`,
      stroke: '#563420',
      'stroke-width': '3.6',
      'stroke-linejoin': 'round',
    }),
  );

  // 左肩果冻光泽 + 右下微光
  svg.append(
    svgNode('path', {
      d: 'M17.5 27.6 C13.2 30.8 10.2 34.8 9.2 39.2',
      fill: 'none',
      stroke: '#ffffff',
      'stroke-width': '3.4',
      'stroke-linecap': 'round',
      opacity: '0.92',
    }),
    svgNode('ellipse', {
      cx: '21.8',
      cy: '23.6',
      rx: '2.4',
      ry: '1.4',
      transform: 'rotate(-28 21.8 23.6)',
      fill: '#ffffff',
      opacity: '0.92',
    }),
    svgNode('circle', {
      cx: '9.2',
      cy: '43.8',
      r: '1.6',
      fill: '#ffffff',
      opacity: '0.86',
    }),
    svgNode('path', {
      d: 'M49.2 50.0 C51.0 48.8 52.4 47.2 53.2 45.5',
      fill: 'none',
      stroke: '#ffffff',
      'stroke-width': '2.4',
      'stroke-linecap': 'round',
      opacity: '0.58',
    }),
  );

  // 胖乎乎椭圆腮红 + 宽眼距大圆眼与双高光点
  svg.append(
    svgNode('ellipse', { cx: '14.2', cy: '45.8', rx: '5.5', ry: '3.7', fill: '#f3658c', opacity: '0.78' }),
    svgNode('ellipse', { cx: '49.8', cy: '45.8', rx: '5.5', ry: '3.7', fill: '#f3658c', opacity: '0.78' }),
    svgNode('circle', { cx: '21.5', cy: '40.5', r: '4.6', fill: '#3f210e' }),
    svgNode('circle', { cx: '42.5', cy: '40.5', r: '4.6', fill: '#3f210e' }),
    svgNode('circle', { cx: '20.6', cy: '38.8', r: '1.75', fill: '#ffffff' }),
    svgNode('circle', { cx: '41.6', cy: '38.8', r: '1.75', fill: '#ffffff' }),
    svgNode('circle', { cx: '23.1', cy: '42.1', r: '0.85', fill: '#ffffff' }),
    svgNode('circle', { cx: '44.1', cy: '42.1', r: '0.85', fill: '#ffffff' }),
  );

  // 表情嘴型：happy 弯月笑眼 / excited 欢呼张嘴
  if (isExcited) {
    svg.append(
      svgNode('path', {
        d: 'M26.8 41.8 Q32 43.0 37.2 41.8 Q36.8 49.4 32 49.4 Q27.2 49.4 26.8 41.8 Z',
        fill: '#6f2228',
        stroke: '#3f210e',
        'stroke-width': '2.4',
        'stroke-linejoin': 'round',
      }),
      svgNode('ellipse', {
        cx: '32',
        cy: '46.8',
        rx: '3.2',
        ry: '1.8',
        fill: '#f795aa',
      }),
    );
  } else {
    svg.append(
      svgNode('path', {
        d: 'M27.6 43.2 Q32 47.6 36.4 43.2',
        fill: 'none',
        stroke: '#3f210e',
        'stroke-width': '2.9',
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
  wrap.appendChild(createPomuSvg({ size: 24, variant: 'happy', className: 'pomu-inline-svg' }));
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
  stage.appendChild(createPomuSvg({ size: 62, variant: 'excited', className: 'pomu-loader-svg' }));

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
