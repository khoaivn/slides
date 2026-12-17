'use strict';

(() => {
  const box = document.querySelector('.supercomputer-speed');
  if (!box) return;
  const slide = box.closest('.slide');
  const link = box.querySelector('a');
  const formula = box.querySelector('[data-tex]');
  const base = 'https://top500.org/lists/top500/';
  const cacheKey = 'dsa.top500.hpl';
  let record = {edition: '2026/11', checked: '2026/12', speed: 2198.4};
  let request;

  function month() {
    const now = new Date();
    return now.getFullYear() + '/' + String(now.getMonth() + 1).padStart(2, '0');
  }

  function render() {
    const [year, mm] = record.checked.split('/');
    link.textContent = document.documentElement.lang === 'vi'
      ? 'tháng ' + mm + '/' + year
      : new Date(+year, +mm - 1).toLocaleString('en-US', {month: 'long', year: 'numeric'});
    link.href = base + 'list/' + record.edition + '/';
    // Rmax is reported in petaflops, not theoretical peak performance.
    const [mantissa, exponent] = record.speed.toExponential().split('e');
    formula.dataset.tex = mantissa + ' \\times 10^{' + (15 + Number(exponent)) + '}';
    window.renderPresentationMath?.(formula);
  }

  function valid(data) {
    const period = /^\d{4}\/(0[1-9]|1[0-2])$/;
    return data && period.test(data.edition) && period.test(data.checked)
      && data.edition >= record.edition && data.edition <= data.checked
      && data.checked >= record.checked && data.checked <= month()
      && Number.isFinite(data.speed) && data.speed > 0;
  }

  // TOP500 does not serve CORS headers. Only request public ranking pages,
  // and parse the reader response as text, never as HTML.
  async function read(path, signal) {
    const response = await fetch('https://r.jina.ai/' + base + path, {
      signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer'
    });
    if (!response.ok) throw new Error('TOP500 unavailable');
    return response.text();
  }

  async function refresh() {
    request?.abort();
    if (!slide.classList.contains('active')) return;
    const controller = new AbortController();
    request = controller;
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const index = await read('', controller.signal);
      const edition = index.match(/\[Current List\]\(https:\/\/top500\.org\/lists\/top500\/(\d{4}\/\d{2})\b/)?.[1];
      if (!edition || edition < record.edition || edition > month()) return;
      const table = await read('list/' + edition + '/', controller.signal);
      const text = table.replace(/[|*]/g, ' ');
      const first = text.match(/Rank\s+System\s+Cores\s+Rmax\s*\(PFlop\/s\)\s*Rpeak\s*\(PFlop\/s\)[^\n]*\n(?:[-: \t]+\n)?\s*1\s*\[[\s\S]*?(?=\n\s*2\s*\[)/);
      const values = first?.[0].trim().match(/([\d,]+)\s+([\d,.]+)\s+([\d,.]+)\s+[\d,.]+$/);
      if (!values || controller.signal.aborted) return;
      const speed = Number(values[2].replaceAll(',', ''));
      const peak = Number(values[3].replaceAll(',', ''));
      const next = {edition, checked: month(), speed};
      if (!valid(next) || !Number.isFinite(peak) || speed > peak) return;
      record = next;
      render();
      try { localStorage.setItem(cacheKey, JSON.stringify(record)); } catch { /* Private browsing */ }
    } catch {
      // Keep the last verified month and speed together when offline.
    } finally {
      clearTimeout(timer);
    }
  }

  try {
    const saved = JSON.parse(localStorage.getItem(cacheKey));
    if (valid(saved)) record = saved;
  } catch { /* The slide includes a verified offline fallback. */ }
  document.addEventListener('presentationlanguagechange', render);
  document.addEventListener('slidechange', refresh);
  window.addEventListener('pageshow', event => { if (event.persisted) refresh(); });
})();
