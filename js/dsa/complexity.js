'use strict';

(() => {
  document.querySelectorAll('#deck > .slide').forEach((slide, index) => {
    if (index === 0) return;
    const number = document.createElement('span');
    number.className = 'slide-page-number';
    number.textContent = index + 1;
    slide.append(number);
  });

  const question = document.querySelector('#deck [data-original-slide="2"]');
  const answer = document.querySelector('#deck [data-original-slide="3"]');
  const from = question.querySelector('h2');
  const to = answer.querySelector('h2');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let previous;
  let animations = [];

  document.addEventListener('slidechange', () => {
    const current = document.querySelector('#deck .slide.active');
    if (current === previous) return;
    const forward = previous === question && current === answer;
    previous = current;
    animations.forEach(animation => animation.cancel());
    animations = [];
    if (!forward || reducedMotion.matches) return;

    // Measure in slide coordinates so viewport scaling and rotation have no effect.
    question.classList.add('measuring');
    const dx = from.offsetLeft - to.offsetLeft;
    const dy = from.offsetTop - to.offsetTop;
    const scale = parseFloat(getComputedStyle(from).fontSize) / parseFloat(getComputedStyle(to).fontSize);
    question.classList.remove('measuring');

    animations.push(to.animate([
      {transformOrigin: 'top left', transform: `translate(${dx}px, ${dy}px) scale(${scale})`},
      {transformOrigin: 'top left', transform: 'translate(0, 0) scale(1)'}
    ], {duration: 750, easing: 'ease-in-out'}));

    animations.push(answer.querySelector('.computer-resources').animate(
      [{opacity: 0}, {opacity: 1}], {delay: 550, duration: 250, fill: 'backwards'}
    ));
  });
})();
