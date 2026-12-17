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

(() => {
  for (const code of document.querySelectorAll('.complexity-rules code, .prime-demo .complexity-code code')) {
    code.replaceChildren(...highlightPseudocode(code.textContent, true));
  }

  const demo = document.querySelector('.prime-demo');
  if (!demo) return;
  const input = demo.querySelector('.prime-call span');
  const results = [...demo.querySelectorAll('dd')];
  const [comparison, time, count] = demo.querySelectorAll('.prime-checks > div > div');
  const limit = 1000;
  const tests = [...demo.querySelectorAll('tbody tr')].map(row => {
    const n = Number(row.cells[0].textContent.replace(/\s/g, ''));
    const output = String(primeCheck(n));
    const expected = row.cells[1].textContent;
    const ms = Number(row.dataset.ms);
    return {row, mark: row.querySelector('.complexity-reveal'), output, expected, ms,
      passed: output === expected && ms <= limit};
  });

  function primeCheck(n) {
    if (n === 2 || n === 3) return true;
    if (n < 3 || n % 2 === 0 || n % 3 === 0) return false;
    for (let i = 5; i * i <= n; i += 6) {
      if (n % i === 0 || n % (i + 2) === 0) return false;
    }
    return true;
  }

  let previous = 0;
  let timer;
  function render() {
    const step = tests.filter(test => !test.mark.hasAttribute('aria-hidden')).length;
    const run = step > previous && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    previous = step;
    clearTimeout(timer);
    for (const element of [input, ...results, comparison, time]) {
      element.getAnimations().forEach(animation => animation.cancel());
    }
    const active = tests[step - 1];
    function score(completed) {
      let passed = 0;
      tests.forEach((test, index) => {
        test.row.toggleAttribute('aria-current', test === active);
        test.mark.textContent = index < completed ? (test.passed ? '✓' : '×') : '';
        if (index < completed && test.passed) passed++;
      });
      count.textContent = passed + ' / ' + tests.length;
    }
    score(run ? step - 1 : step);
    if (!active) {
      input.textContent = 'n';
      for (const element of [...results, comparison, time]) element.textContent = '—';
      return;
    }

    const {row, output, expected, ms} = active;
    input.textContent = row.cells[0].textContent;
    results[0].textContent = output;
    results[1].textContent = ms + ' ms';
    results[2].textContent = row.dataset.mb + ' MB';
    comparison.textContent = output + (output === expected ? ' = ' : ' ≠ ') + expected;
    time.textContent = ms + ' ms ' + (ms <= limit ? '≤' : '>') + ' 1 s';
    if (!run) return;

    // Animate layout and paint only. Compositing descendants of the scaled
    // slide can temporarily rasterize all its text at the unscaled size.
    const cell = row.cells[0];
    const table = cell.closest('table');
    const dx = table.offsetLeft + cell.offsetLeft + (cell.offsetWidth - input.offsetWidth) / 2 - input.offsetLeft;
    const dy = table.offsetTop + cell.offsetTop + (cell.offsetHeight - input.offsetHeight) / 2 - input.offsetTop;
    input.animate([{left: dx + 'px', top: dy + 'px', backgroundColor: '#d6ece8'},
      {left: '0px', top: '0px', backgroundColor: '#d6ece8'}],
      {duration: 600, easing: 'ease-in-out'});
    for (const result of results) {
      result.animate([{color: 'transparent', left: '-150px'}, {color: 'var(--ink)', left: '0px'}],
        {delay: 650, duration: 400, fill: 'backwards', easing: 'ease-out'});
    }
    const reveal = [{color: 'transparent'}, {color: 'var(--ink)'}];
    comparison.animate(reveal, {delay: 1150, duration: 250, fill: 'backwards'});
    time.animate(reveal, {delay: 1500, duration: 250, fill: 'backwards'});
    timer = setTimeout(() => score(step), 1900);
  }

  // Follow the deck's existing click, keyboard and remote reveal steps.
  const observer = new MutationObserver(render);
  for (const {mark} of tests) observer.observe(mark, {attributeFilter: ['aria-hidden']});
  render();
})();
