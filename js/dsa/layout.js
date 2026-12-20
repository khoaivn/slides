'use strict';

// Both dimensions use the 1280 × 720 slide coordinate system. Only the deck
// knows how much of the space above the diagram is occupied by the title.
function initSimulationPanels() {
  const requests = new WeakMap();
  function place(frame) {
    const request = requests.get(frame);
    if (!request) return;
    const slide = frame.closest('.slide');
    // The deck can stretch X and Y independently and rotate in portrait.
    const rotated = !document.body.classList.contains('preview') &&
      matchMedia('screen and (orientation: portrait)').matches;
    function bounds(element) {
      const r = element.getBoundingClientRect();
      return rotated ? {left:r.top, right:r.bottom, top:-r.right, bottom:-r.left,
        width:r.height, height:r.width} : r;
    }
    const box = bounds(frame);
    if (!box.width || !slide.classList.contains('active')) return;
    const title = slide.querySelector('h2');
    const range = document.createRange();
    range.selectNodeContents(title);
    const text = bounds(range);
    const localScale = frame.offsetWidth / 1214;
    const scaleY = box.height / frame.offsetHeight * localScale;
    const previous = Number(frame.dataset.codeRise || 0);
    const baseTop = box.top + previous * scaleY;
    const panelLeft = box.left + request.left * box.width;
    const top = Math.max(bounds(slide).top,
      text.right + 8 * box.width / 1214 > panelLeft ? text.bottom : -Infinity);
    const room = Math.max(0, Math.floor((baseTop - top) / scaleY + 0.01));
    const rise = Math.min(request.rise, room);
    // The Tree deletion slide renders at display resolution to avoid WebKit blur.
    frame.dataset.codeRise = rise;
    frame.style.setProperty('--panel-rise', rise * localScale + 'px');
    frame.contentWindow.postMessage({type:'simulation-panel-space', rise}, request.origin);
  }

  window.addEventListener('message', event => {
    const local = location.protocol === 'file:' && ['null', 'file://'].includes(event.origin);
    if ((!local && event.origin !== location.origin) || event.data?.type !== 'simulation-panel-size') return;
    const {rise, left} = event.data;
    if (!Number.isFinite(rise) || rise < 0 || !Number.isFinite(left) || left < 0 || left > 1) return;
    const frame = [...document.querySelectorAll('#deck iframe.sort-simulation')]
      .find(item => item.contentWindow === event.source);
    if (!frame) return;
    requests.set(frame, {rise, left, origin: local ? '*' : event.origin});
    place(frame);
  });
  function refresh() {
    for (const frame of document.querySelectorAll('#deck .active iframe.sort-simulation')) {
      place(frame);
      frame.contentWindow.postMessage({type:'simulation-panel-measure'}, location.protocol === 'file:' ? '*' : location.origin);
    }
  }
  document.addEventListener('slidechange', refresh);
  document.addEventListener('presentationlanguagechange', refresh);
  window.addEventListener('resize', refresh);
  document.fonts.ready.then(refresh);
}

if (document.documentElement.dataset.page === 'deck') initSimulationPanels();

let nodeValueMetrics;

function centerNodeValue(label, maxWidth = Infinity) {
  nodeValueMetrics ??= document.createElement('canvas').getContext('2d');
  nodeValueMetrics.textAlign = 'center';
  const style = getComputedStyle(label);
  nodeValueMetrics.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const metrics = nodeValueMetrics.measureText(label.textContent);
  const scale = metrics.width > maxWidth ? maxWidth / metrics.width : 1;
  if (scale < 1) {
    label.setAttribute('textLength', maxWidth);
    label.setAttribute('lengthAdjust', 'spacingAndGlyphs');
  }
  label.style.dominantBaseline = 'alphabetic';
  label.setAttribute('dx', scale * (metrics.actualBoundingBoxLeft - metrics.actualBoundingBoxRight) / 2);
  label.setAttribute('dy', (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2);
}
