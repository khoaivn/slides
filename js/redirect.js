'use strict';

if (document.documentElement.dataset.page === 'redirect') {
  const pages = [
    'index.html', 'en.html', 'vi.html', 'remote.html', 'research.html', 'ltc.html', 'dsa.html',
    'DSA-introduction.html', 'DSA-sort.html', 'DSA-complexity.html',
    'DSA-linked-lists.html', 'DSA-search.html', 'DSA-stackqueue.html',
    'DSA-tree.html', 'DSA-hash.html',
    'LTC-arrays.html', 'LTC-control.html', 'LTC-data-types.html', 'LTC-file.html',
    'LTC-functions.html', 'LTC-operators.html', 'LTC-pointers.html',
    'LTC-struct.html', 'LTC-introduction.html',
    'NCS-Csonet2026.html', 'NCS-Csonet2026-note.html', 'NCS-fairIM.html',
    'NCS-Soict2026.html', 'NCS-Soict2026-note.html', 'NCS-Soict2026-vi.pdf',
    'assets/code-simulation.html', 'assets/dsa-linked-lists/simulation.html',
    'assets/dsa-sort/counting-simulation/index.html',
    'assets/dsa-sort/selection-simulation/index.html'
  ];
  const aliases = new Map([
    ['ncs-soict.html', 'NCS-Soict2026.html'],
    ['ncs-soict-note.html', 'NCS-Soict2026-note.html'],
    ['ltc-arrays-2.html', 'LTC-arrays.html'],
    ['dsa-introdution.html', 'DSA-introduction.html'],
    ['research-list.html', 'research.html'],
    ['ltc-list.html', 'ltc.html'],
    ['dsa-list.html', 'dsa.html']
  ]);

  const base = '/khoai/';
  if (location.pathname.startsWith(base)) {
    let key = '';
    try {
      key = decodeURIComponent(location.pathname.slice(base.length)).toLowerCase();
    } catch {
      // An invalid escape has no usable page name. Fall back to the home page.
    }
    if (key.endsWith('/')) key += 'index.html';
    if (!key.includes('.')) key += '.html';
    const target = aliases.get(key) || pages.find(page => page.toLowerCase() === key);
    const parents = new Map([
      ['dsa', 'dsa.html'],
      ['ltc', 'ltc.html'],
      ['ncs', 'research.html']
    ]);
    const prefix = key.split(/[-/]/, 1)[0];
    const path = base + (target ?? parents.get(prefix) ?? '');
    if (path !== location.pathname) {
      location.replace(target ? path + location.search + location.hash : path);
    }
  }
}
