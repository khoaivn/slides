'use strict';

// Introduction deck.
function initIntroductionDeck() {
  for (const code of document.querySelectorAll('#deck .intro-procedure .sort-code:not(.pseudocode) > code')) {
    for (const node of [...code.childNodes]) {
      if (node.nodeType === Node.TEXT_NODE) node.replaceWith(...highlightPseudocode(node.data, true));
    }
  }
  initSlideReveals();
}

function initSlideReveals() {
  const slides = [...document.querySelectorAll('#deck .slide')];
  const reveals = new Map(slides.flatMap((slide, index) => {
    const illustrations = [...slide.querySelectorAll('.intro-property-visual')];
    const parts = [...slide.querySelectorAll('.intro-reveal, .intro-property-copy, .complexity-reveal')];
    if (!parts.length) return [];
    return [[index, {parts, illustrations, lastStep: parts.length - Number(illustrations.length > 0)}]];
  }));

  function showStep({parts, illustrations}, step) {
    const visibleCount = step + Number(illustrations.length > 0);
    parts.forEach((part, index) => {
      if (index < visibleCount) part.removeAttribute('aria-hidden');
      else part.setAttribute('aria-hidden', 'true');
    });
    illustrations.forEach((illustration, index) => {
      if (index === step) illustration.removeAttribute('aria-hidden');
      else illustration.setAttribute('aria-hidden', 'true');
    });
  }

  function syncLastButton() {
    const index = slides.length - 1;
    const sequence = reveals.get(index);
    if (sequence && slides[index].classList.contains('active')) {
      document.getElementById('nextBtn').disabled = window.deckRemote.step() >= sequence.lastStep;
    }
  }
  document.addEventListener('presentationstepchange', syncLastButton);
  document.addEventListener('slidechange', syncLastButton);
  syncLastButton();

  window.presentationStep = (from, to) => {
    const sequence = reveals.get(from);
    if (!sequence || Math.abs(to - from) !== 1) return false;
    const step = window.deckRemote.step() + Math.sign(to - from);
    if (step < 0 || step > sequence.lastStep) return false;
    showStep(sequence, step);
    return true;
  };

  for (const [index, sequence] of reveals) {
    showStep(sequence, 0);
    slides[index].addEventListener('click', () => {
      if (window.deckRemote.step() < sequence.lastStep) window.deckRemote.go(index + 1);
    });
  }

  document.addEventListener('slidechange', () => {
    for (const [index, sequence] of reveals) {
      if (index !== window.deckRemote.current()) showStep(sequence, 0);
    }
  });
}
