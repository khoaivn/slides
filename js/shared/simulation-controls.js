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

function keepActiveLineVisible(code) {
  const activeLine = code.querySelector('.highlight, .line.active');
  if (code.hidden || !activeLine || code.scrollHeight <= code.clientHeight) return;
  const viewport = code.getBoundingClientRect();
  const line = activeLine.getBoundingClientRect();
  const scale = viewport.height / code.clientHeight;
  if (!scale) return;
  if (line.bottom > viewport.bottom) {
    code.scrollTop += Math.ceil((line.bottom - viewport.bottom) / scale);
  } else if (line.top < viewport.top) {
    code.scrollTop -= Math.ceil((viewport.top - line.top) / scale);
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

function fitSimulationPanel(code) {
  const root = document.documentElement;
  const panel = code.parentElement;
  const local = location.protocol === 'file:';
  panel.classList.add('simulation-panel');
  let rise = 0;
  let pending = false;
  let lastRequest;

  function fit() {
    pending = false;
    let needed = 0;
    code.style.removeProperty('--code-gap');
    if (!code.hidden && code.lastElementChild && innerWidth >= 721) {
      sizeCodeColumn(code);
      const rect = panel.getBoundingClientRect();
      if (!rect.width) return;
      const scale = rect.width / panel.offsetWidth;
      // Always request space at the original spacing. Measuring the compressed
      // height here would alternate between expanding and shrinking the panel.
      const gaps = code.childElementCount - 1;
      const content = (code.lastElementChild.getBoundingClientRect().bottom -
        code.firstElementChild.getBoundingClientRect().top) / scale;
      const overflow = content - code.clientHeight;
      needed = Math.max(0, Math.ceil(overflow + rise));
      if (overflow > 0 && gaps && (rise > 0 || parent === window)) {
        const normal = parseFloat(getComputedStyle(code.children[1]).marginBlockStart);
        const gap = Math.max(0, Math.floor((normal - overflow / gaps) * 64) / 64);
        code.style.setProperty('--code-gap', gap + 'px');
      }
      keepActiveLineVisible(code);
    }
    if (parent !== window && needed !== lastRequest) {
      lastRequest = needed;
      parent.postMessage({type:'simulation-panel-size', rise:needed}, local ? '*' : location.origin);
    }
  }
  function schedule() {
    if (pending) return;
    pending = true;
    queueMicrotask(fit);
  }
  new ResizeObserver(schedule).observe(code);
  new MutationObserver(schedule).observe(code, {childList:true, attributes:true, attributeFilter:['hidden']});
  window.addEventListener('resize', schedule);
  document.fonts.ready.then(schedule);
  window.addEventListener('message', event => {
    if (event.source !== parent ||
        (event.origin !== location.origin && !(local && ['null','file://'].includes(event.origin)))) return;
    if (event.data?.type === 'simulation-panel-measure') return schedule();
    if (event.data?.type !== 'simulation-panel-space') return;
    const value = event.data.rise;
    if (!Number.isFinite(value) || value < 0 || value > 720 || value === rise) return;
    rise = value;
    root.style.setProperty('--panel-rise', rise + 'px');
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
