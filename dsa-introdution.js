'use strict';

{
  const slides = [...document.querySelectorAll('#deck .slide')];
  const reveals = new Map(slides.flatMap((slide, index) => {
    const parts = [...slide.querySelectorAll('.intro-reveal')];
    return parts.length ? [[index, parts]] : [];
  }));

  function showStep(parts, step) {
    parts.forEach((part, index) => {
      if (index < step) part.removeAttribute('aria-hidden');
      else part.setAttribute('aria-hidden', 'true');
    });
  }

  window.presentationStep = (from, to) => {
    const parts = reveals.get(from);
    if (!parts || Math.abs(to - from) !== 1) return false;
    const step = window.deckRemote.step() + Math.sign(to - from);
    if (step < 0 || step > parts.length) return false;
    showStep(parts, step);
    return true;
  };

  for (const [index, parts] of reveals) {
    showStep(parts, 0);
    slides[index].addEventListener('click', () => {
      if (window.deckRemote.step() < parts.length) window.deckRemote.go(index + 1);
    });
  }

  document.addEventListener('slidechange', () => {
    for (const [index, parts] of reveals) {
      if (index !== window.deckRemote.current()) showStep(parts, 0);
    }
  });
}
