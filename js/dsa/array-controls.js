'use strict';

function initPlaybackSpeed() {
  const speed = document.getElementById('speed');
  const label = document.getElementById('speed-value');
  speed.addEventListener('input', () => { label.textContent = speed.value + '×'; });
}

function changePlaybackSpeed(delta) {
  const speed = document.getElementById('speed');
  speed.value = String(Number(speed.value) + delta * Number(speed.step));
  speed.dispatchEvent(new Event('input', {bubbles: true}));
}

function updateArrayPlayback(button, playing) {
  const timeline = document.getElementById('timeline');
  const replay = !playing && timeline.value === timeline.max;
  const en = document.documentElement.lang === 'en';
  const label = playing ? (en ? 'Pause' : 'Tạm dừng') :
    replay ? (en ? 'Replay' : 'Chạy lại') : (en ? 'Play' : 'Chạy mô phỏng');
  button.setAttribute('aria-label', label);
  button.title = label;
  const path = button.querySelector('path');
  path.setAttribute('d', playing ? 'M6 5h4v14H6z M14 5h4v14h-4z' :
    replay ? 'M3 10a9 9 0 1 1 2.6 8.4M3 4v6h6' : 'M5 4v16l14-8z');
  path.style.fill = replay ? 'none' : 'currentColor';
  path.style.stroke = replay ? 'currentColor' : 'none';
  path.style.strokeWidth = '2';
}

function updateSimulationProgress(timeline, position) {
  timeline.value = position;
  timeline.style.setProperty('--simulation-progress', `${100 * position / Math.max(1, Number(timeline.max))}%`);
}

// Sorting and searching simulation.
function setSortCellLabel(cell, value) {
  const label = document.createElement('span');
  label.className = 'sort-cell-label';
  label.textContent = value;
  cell.append(label);
}

function keepSortCodeLineVisible(code) {
  const activeLine = code.querySelector('.highlight, .line.active');
  if (code.hidden || !activeLine || code.scrollHeight <= code.clientHeight) return;
  const viewport = code.getBoundingClientRect();
  const line = activeLine.getBoundingClientRect();
  if (line.bottom > viewport.top + code.clientHeight) {
    code.scrollTop += line.bottom - viewport.top - code.clientHeight;
  } else if (line.top < viewport.top) {
    code.scrollTop -= viewport.top - line.top;
  }
}

function fitSortPseudocode(code, panel, controls) {
  const root = document.documentElement;
  const localFile = location.protocol === 'file:';
  const targetOrigin = localFile ? '*' : location.origin;
  let rise = 0;
  let codeBottom;
  let lastRequest = 0;
  let pending = false;

  function fit() {
    pending = false;
    let requested = 0;
    if (!code.hidden) {
      // Reserve the longest line plus the number gutter, panel padding and scrollbar.
      const longest = Math.max(0, ...Array.from(code.children, row => row.lastElementChild.textContent.length));
      root.style.setProperty('--listing-width', Math.ceil(longest * 12.1 + 57) + 'px');
      const panelTop = panel.getBoundingClientRect().top;
      const controlsBottom = controls.getBoundingClientRect().bottom;
      const panelChrome = Math.max(0, panel.offsetHeight - code.offsetHeight);
      const border = code.offsetHeight - code.clientHeight;
      const available = controlsBottom - panelTop - panelChrome;
      if (available > 0) {
        code.style.maxHeight = Math.floor(available) + 'px';
        const requiredHeight = code.scrollHeight + border;
        requested = Math.min(sortCodeMaxRise, Math.max(0, Math.ceil(requiredHeight - available + rise)));
        const limit = codeBottom === undefined ? available : codeBottom - panelTop - panelChrome;
        code.style.maxHeight = Math.floor(limit) + 'px';
      } else {
        code.style.maxHeight = '';
      }
      keepSortCodeLineVisible(code);
    }
    if (parent !== window && requested !== lastRequest) {
      lastRequest = requested;
      parent.postMessage({type: 'sort-code-needs-space', rise: requested}, targetOrigin);
    }
  }

  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(fit);
  }

  new ResizeObserver(schedule).observe(controls);
  new MutationObserver(schedule).observe(code, {childList: true, attributes: true, attributeFilter: ['hidden']});
  window.addEventListener('resize', schedule);
  document.fonts.ready.then(schedule);
  window.addEventListener('message', event => {
    const fromParent = event.source === parent &&
      (event.origin === location.origin || (localFile && ['null', 'file://'].includes(event.origin)));
    if (!fromParent || event.data?.type !== 'sort-code-space') return;
    const value = event.data.rise;
    if (!Number.isFinite(value) || value < 0 || value > sortCodeMaxRise) return;
    rise = value;
    codeBottom = Number.isFinite(event.data.bottom) ? event.data.bottom : undefined;
    root.style.setProperty('--sort-code-rise', rise + 'px');
    schedule();
  });
  fit();
}

// Shared simulation language.
function initSimulationLanguage() {
  {
    const root = document.documentElement;
    const attributes = ['aria-label', 'title', 'placeholder'];
    const originals = new WeakMap();

    function localize(node, key, value, write) {
      let saved = originals.get(node);
      let entry = saved?.[key];
      if (!entry || entry.rendered !== value) {
        const label = value.trim().replace(/\s+/g, ' ');
        const en = Object.hasOwn(presentationTranslations.en, label) ? presentationTranslations.en[label] : undefined;
        const vi = Object.hasOwn(presentationTranslations.vi, label) ? presentationTranslations.vi[label] : undefined;
        if (en === undefined && vi === undefined) return;
        if (!saved) originals.set(node, saved = {});
        saved[key] = entry = {
          en: en === undefined ? value : value.replace(/\S[\s\S]*\S|\S/, () => en),
          vi: vi === undefined ? value : value.replace(/\S[\s\S]*\S|\S/, () => vi)
        };
      }
      entry.rendered = entry[root.lang];
      if (value !== entry.rendered) write(entry.rendered);
    }

    function translate(node) {
      if (node.nodeType === Node.TEXT_NODE) {
        if (!node.parentElement?.closest('script, style, .pseudocode, #code')) {
          localize(node, 'text', node.data, value => { node.data = value; });
        }
      } else if (node.nodeType === Node.ELEMENT_NODE && !node.matches('script, style')) {
        for (const name of attributes) {
          if (node.hasAttribute(name)) {
            localize(node, name, node.getAttribute(name), value => node.setAttribute(name, value));
          }
        }
        node.childNodes.forEach(translate);
      }
    }

    const observer = new MutationObserver(records => {
      observer.disconnect();
      for (const record of records) {
        if (record.type === 'childList') record.addedNodes.forEach(translate);
        else translate(record.target);
      }
      observe();
    });

    function observe() {
      observer.observe(root, { subtree: true, childList: true, characterData: true,
        attributes: true, attributeFilter: attributes });
    }

    function setLanguage(language) {
      observer.disconnect();
      root.lang = language;
      translate(root);
      observe();
      document.dispatchEvent(new Event('presentationlanguagechange'));
    }

    window.addEventListener('message', event => {
      const localFile = location.protocol === 'file:' && ['null', 'file://'].includes(event.origin);
      if (event.source !== parent || (event.origin !== location.origin && !localFile)) return;
      const { type, language } = event.data ?? {};
      if (type === 'presentation-language' && (language === 'en' || language === 'vi')) {
        setLanguage(language);
      }
    });
    observe();
  }
}
