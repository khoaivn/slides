'use strict';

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
      if (!node.parentElement?.closest('script, style')) {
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
