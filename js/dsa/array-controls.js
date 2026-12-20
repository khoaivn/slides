'use strict';

function initSimulationControls(tick, pause, toggleCode) {
  const $ = id => document.getElementById(id);
  const speed = $('speed');
  const previous = $('prev') || $('previous');
  const lab = document.querySelector('.lab, .array-simulation');
  const counter = document.createElement('span');
  counter.id = 'simulation-step';
  const error = $('error') || document.createElement('p');
  error.id = 'error';
  error.setAttribute('role', 'alert');
  lab.append(counter, error);
  document.addEventListener('input', () => { error.textContent = ''; });
  document.addEventListener('click', event => {
    if (event.target.closest('button')) error.textContent = '';
  }, true);

  const icons = [
    [$('reset'), 'M3 10a9 9 0 1 1 2.6 8.4M3 4v6h6'],
    [previous, 'm14 6-6 6 6 6M8 12h12'],
    [$('next'), 'm10 6 6 6-6 6M4 12h12'],
    [$('apply') || document.querySelector('[data-accessible="apply"]'), 'M7 7h10v10M7 17 17 7']
  ];
  for (const [button, path] of icons) button.querySelector('path').setAttribute('d', path);

  // Start a fresh interval at the new speed without advancing an extra step.
  let timer = null;
  function stop() {
    clearTimeout(timer);
    timer = null;
  }
  function start() {
    stop();
    timer = setTimeout(() => {
      tick();
      if (timer !== null) start();
    }, 650 / Number(speed.value));
  }
  speed.oninput = () => {
    $('speed-value').textContent = speed.value + '×';
    if (timer !== null) start();
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.isComposing ||
        event.target.isContentEditable || event.target.closest?.('input, textarea, select')) return;
    const key = event.key.toLowerCase();
    if (key === ' ' && event.target.closest?.('button')) return;
    if (key === 'arrowup') previous.click();
    else if (key === 'arrowdown') $('next').click();
    else if (key === ' ' && !event.repeat) $('play').click();
    else if (key === 'c' && !event.repeat) toggleCode();
    else if (key === '-' || key === '=') changePlaybackSpeed(key === '=' ? 1 : -1);
    else if (key !== ' ' && key !== 'c') {
      if (parent === window || !['arrowleft','arrowright','home','end','pageup','pagedown',
          'n','o','f','l','p','e','v','escape'].includes(key)) return;
      parent.postMessage({type:'presentation-key', key:event.key, code:event.code,
        shiftKey:event.shiftKey, repeat:event.repeat}, location.origin === 'null' || location.protocol === 'file:' ? '*' : location.origin);
    }
    event.preventDefault();
  });
  return {start, stop, get playing() { return timer !== null; }};
}

function validArrayCount(field) {
  if (field.value && field.validity.valid) return true;
  const range = field.min + '–' + field.max;
  document.getElementById('error').textContent = document.documentElement.lang === 'en'
    ? 'Enter an integer in the range ' + range + '.' : 'Nhập số lượng nguyên trong khoảng ' + range + '.';
  field.focus();
  return false;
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
  const counter = document.getElementById('simulation-step');
  counter.textContent = position + ' / ' + timeline.max;
  counter.classList.toggle('complete', position === Number(timeline.max));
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

// Measure the actual monospace advance, including indentation in Linked Lists.
function sizeCodeColumn(code) {
  if (code.hidden || !code.firstElementChild) return;
  const row = code.firstElementChild;
  const probe = document.createElement('span');
  probe.style.cssText = 'position:absolute;visibility:hidden;width:10ch;font:inherit';
  row.append(probe);
  const advance = probe.offsetWidth / 10;
  probe.remove();
  if (!advance) return;
  const widths = Array.from(code.children, line => {
    const text = line.lastElementChild;
    return text.textContent.length * advance + (parseFloat(getComputedStyle(text).paddingInlineStart) || 0);
  });
  document.documentElement.style.setProperty('--listing-width', Math.ceil(Math.max(...widths) + 57) + 'px');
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
      sizeCodeColumn(code);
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
