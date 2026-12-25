'use strict';

// Keep the original, translatable lesson in the deck. Each listing has its
// own playback context and does not change the numbering of the source slides.
function prepareCodeSlides() {
  const origin = location.protocol === 'file:' ? '*' : location.origin;
  const slides = [...document.querySelectorAll('#deck > .slide')];
  const deck = document.body.dataset.presentation;
  for (const slide of slides) {
    if (slide.hasAttribute('data-static-code') || slide.querySelector('iframe')) continue;
    const listings = [...slide.querySelectorAll('pre, code:not(pre code)')];
    if (slide.querySelector('.preorder-example')) {
      const traversal = document.createElement('pre');
      traversal.textContent = `void pre_order(i)
  if (i < Max && Arr[i] != Null)
    printf(Arr[i])
    pre_order(2 * i + 1)
    pre_order(2 * i + 2)`;
      listings.push(traversal);
    }
    if (!listings.length) continue;
    const programs = listings.map(node => {
      const source = node.cloneNode(true);
      const formulas = [...source.querySelectorAll('[data-tex]')].map(token => ({
        tex: token.dataset.tex, text: token.textContent
      }));
      return {source: source.textContent.trim(), formulas};
    });
    const frame = document.createElement('iframe');
    frame.className = 'sort-simulation lesson-frame';
    frame.setAttribute('aria-label', 'Code simulation');
    frame.dataset.viLabel = 'Mô phỏng mã lệnh';
    const hasTheory = slide.querySelector('p, svg, ol, .cost, table:not(.compare), .compare td p');
    if (hasTheory) slide.classList.add('has-theory', 'reading-lesson');
    for (const listing of listings) listing.classList.remove('intro-reveal');
    const first = slide.querySelector('.lesson-body > :not(pre)');
    first?.classList.remove('intro-reveal');
    if (hasTheory && !slide.querySelector('.preorder-example')) {
      slide.addEventListener('click', event => {
        if (!slide.classList.contains('reading-lesson') || event.target.closest('a, button, input')) return;
        event.stopImmediatePropagation();
        window.deckRemote.go(slides.indexOf(slide) + 1);
      });
    }
    slide.classList.add('code-slide');
    function prompt() {
      const first = slide.querySelector('.lesson-body > p:first-child, .ltc-problem, .linear-description');
      return first?.textContent.trim() || '';
    }
    document.addEventListener('presentationlanguagechange', () => {
      frame.contentWindow.postMessage({type:'lesson-prompt', prompt:prompt()}, origin);
    });
    frame.onload = () => {
      frame.contentWindow.postMessage({
        type:'code-lesson', deck, programs, prompt:prompt(),
        language:document.documentElement.lang
      }, origin);
    };
    frame.src = 'assets/code-simulation.html';
    slide.append(frame);
  }
  // Install after each subject has registered its own reversible teaching steps.
  window.addEventListener('DOMContentLoaded', () => {
    const previous = window.presentationStep;
    window.presentationStep = (from, to) => {
      const slide = slides[from];
      if (!slide?.classList.contains('has-theory') || Math.abs(to - from) !== 1) {
        return previous?.(from, to);
      }
      const reading = slide.classList.contains('reading-lesson');
      if (reading && previous?.(from, to)) return true;
      if (reading !== (to > from)) return false;
      slide.classList.toggle('reading-lesson', !reading);
      const frame = slide.querySelector('.lesson-frame');
      frame.contentWindow.postMessage({type:reading ? 'simulation-panel-measure' : 'selection-pause'}, origin);
      if (!reading && document.activeElement === frame) document.getElementById('deck').focus();
      return true;
    };
  }, {once:true});
  document.addEventListener('slidechange', () => {
    for (const slide of slides) {
      if (!slide.classList.contains('active') && slide.classList.contains('has-theory')) {
        slide.classList.add('reading-lesson');
      }
    }
    for (const frame of document.querySelectorAll('.slide:not(.active) .lesson-frame')) {
      frame.contentWindow.postMessage({type:'selection-pause'}, origin);
    }
  });
}
