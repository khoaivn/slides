'use strict';

{
  const toggle = document.getElementById('languageToggle');
  const deckSlides = [...document.querySelectorAll('#deck .slide')];
  const simulations = [...document.querySelectorAll('iframe.sort-simulation')];
  const defaultLanguage = document.documentElement.lang;
  const dictionaries = presentationTranslations;
  const edits = [];

  function register(value, write, vietnamese) {
    if (!value) return;
    const key = value.trim().replace(/\s+/g, ' ');
    const vi = vietnamese ?? (Object.hasOwn(dictionaries.vi, key) ? dictionaries.vi[key] : undefined);
    const en = Object.hasOwn(dictionaries.en, key) ? dictionaries.en[key] : undefined;
    if (vi !== undefined || en !== undefined) {
      edits.push({
        en: en === undefined ? value : value.replace(/\S[\s\S]*\S|\S/, () => en),
        vi: vi === undefined ? value : value.replace(/\S[\s\S]*\S|\S/, () => vi),
        write
      });
    }
  }

  const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement;
    if (!parent || parent.closest('script, style, code, pre, [translate="no"], [data-tex], #languageToggle, #overviewGrid, #sectionLabel, #slideTime, #noteText, #quotaCounts, #quotaStatus, #quotaToggle, #streamDecision')) continue;
    register(node.data, value => { node.data = value; }, parent.dataset.vi);
  }
  for (const name of ['title', 'aria-label', 'alt', 'data-title', 'placeholder']) {
    for (const node of document.querySelectorAll('[' + name + ']')) {
      if (node === toggle || node.closest('[translate="no"]')) continue;
      const vietnamese = name === 'aria-label' ? node.dataset.viLabel : undefined;
      register(node.getAttribute(name), value => node.setAttribute(name, value), vietnamese);
    }
  }

  function languageUrl(language) {
    const url = new URL(location.href);
    url.searchParams.set('lang', language);
    return url;
  }

  function syncSlideLabels() {
    const slide = deckSlides.find(item => item.classList.contains('active'));
    if (!slide) return;
    const vietnamese = document.documentElement.lang === 'vi';
    document.getElementById('sectionLabel').textContent = slide.dataset.title;
    document.getElementById('noteText').textContent = slide.querySelector('.speaker-notes').textContent;
    document.getElementById('slideTime').textContent =
      (vietnamese ? 'Thời lượng gợi ý ' : 'Suggested time ') + slide.dataset.time;
    toggle.href = languageUrl(toggle.hreflang);
  }

  function updateFullscreenLabel() {
    const button = document.getElementById('fullBtn');
    const active = document.fullscreenElement || document.documentElement.classList.contains('presentation-immersive');
    const english = active ? 'Exit fullscreen (F)' : 'Fullscreen (F)';
    button.title = document.documentElement.lang === 'vi' ? dictionaries.vi[english] : english;
    button.setAttribute('aria-label', button.title);
  }

  function syncSimulation(frame) {
    const origin = location.protocol === 'file:' ? '*' : location.origin;
    frame.contentWindow?.postMessage({
      type: 'presentation-language',
      language: document.documentElement.lang
    }, origin);
  }

  for (const frame of simulations) {
    frame.addEventListener('load', () => syncSimulation(frame));
  }

  function setLanguage(language) {
    const vietnamese = language === 'vi';
    document.documentElement.lang = language;
    for (const edit of edits) edit.write(edit[language]);

    const overviewButtons = document.querySelectorAll('#overviewGrid button');
    deckSlides.forEach((slide, index) => {
      // SOICT titles are translated in the slide headings.
      const heading = slide.querySelector('h2');
      if (heading?.querySelector('[data-vi]') || heading?.hasAttribute('data-vi')) {
        slide.dataset.title = heading.textContent.trim();
      }
      overviewButtons[index].lastChild.textContent = slide.dataset.title;
      slide.querySelector('.slide-page-number')?.setAttribute('aria-label',
        (vietnamese ? 'Trang ' : 'Slide ') + (index + 1));
    });

    const target = vietnamese ? 'en' : 'vi';
    toggle.lang = target;
    toggle.hreflang = target;
    toggle.textContent = target.toUpperCase();
    toggle.title = vietnamese ? 'Switch to English' : 'Chuyển sang tiếng Việt';
    toggle.setAttribute('aria-label', toggle.title);
    syncSlideLabels();
    updateFullscreenLabel();
    simulations.forEach(syncSimulation);
    document.dispatchEvent(new Event('presentationlanguagechange'));
  }

  document.addEventListener('slidechange', syncSlideLabels);
  document.addEventListener('fullscreenchange', updateFullscreenLabel);
  document.addEventListener('presentationfullscreenchange', updateFullscreenLabel);
  toggle.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    window.deckRemote.setLanguage(toggle.hreflang, {updateUrl: true});
  });
  window.deckRemote.setLanguage = (language, {updateUrl = false} = {}) => {
    if (language !== 'en' && language !== 'vi') return;
    if (updateUrl) history.replaceState(history.state, '', languageUrl(language));
    if (document.documentElement.lang !== language) setLanguage(language);
  };
  const requested = new URLSearchParams(location.search).get('lang');
  setLanguage(requested === 'en' || requested === 'vi' ? requested : defaultLanguage);
}
