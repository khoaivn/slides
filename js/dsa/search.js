'use strict';

(() => {
  const slides = [...document.querySelectorAll('#deck > .slide')];
  slides.forEach((slide, index) => {
    const title = slide.querySelector('h1, h2');
    slide.dataset.title = title.textContent;
    slide.dataset.viTitle = title.dataset.vi;
    slide.dataset.time = '—';
    slide.insertAdjacentHTML('beforeend', `<aside class="speaker-notes" data-vi="5. slide Search.pptx, trang ${index + 1}">5. slide Search.pptx, slide ${index + 1}</aside>`);
  });

  const values = [7,10,15,19,23,28,32,34,42,49,52];
  const ranges = document.querySelector('.ranges');
  const rows = [];
  let left = 0, right = values.length - 1;
  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    const row = document.createElement('table');
    const cells = row.insertRow();
    values.forEach((value, index) => {
      const cell = cells.insertCell();
      if (index >= left && index <= right) cell.textContent = value;
      if (index === mid) cell.className = 'mid';
    });
    ranges.append(row);
    rows.push(row);
    if (values[mid] === 34) break;
    if (values[mid] < 34) left = mid + 1;
    else right = mid - 1;
  }

  const linear = document.querySelector('.linear');
  const binary = document.querySelector('.binary');
  const target = linear.querySelector('.target');
  const problem = document.querySelector('.search-problem');
  const cells = problem.querySelector('.search-cells');
  linear.querySelectorAll('tr:first-child td').forEach((value, index) => {
    const cell = document.createElement('div');
    cell.innerHTML = `<small>${index}</small><span>${value.textContent}</span>`;
    if (value.textContent === target.textContent) cell.className = 'match';
    cells.append(cell);
  });

  const steps = new Map([
    [problem, {last: 1, show(step) {
      problem.classList.toggle('found', step === 1);
    }}],
    [linear, {last: 5, show(step) {
      target.classList.toggle('scanning', step > 0);
      target.style.setProperty('--column', step);
    }}],
    [binary, {last: rows.length - 1, show(step) {
      rows.forEach((row, index) => row.classList.toggle('pending', index > step));
    }}]
  ]);
  window.presentationStep = (from, to) => {
    const sequence = steps.get(slides[from]);
    if (!sequence || Math.abs(to - from) !== 1) return false;
    const step = window.deckRemote.step() + to - from;
    if (step < 0 || step > sequence.last) return false;
    sequence.show(step);
    return true;
  };
  for (const [slide, sequence] of steps) {
    sequence.show(0);
    slide.addEventListener('click', () => window.deckRemote.go(slides.indexOf(slide) + 1));
  }
  document.addEventListener('slidechange', () => {
    for (const [slide, sequence] of steps) {
      if (!slide.classList.contains('active')) sequence.show(0);
    }
  });
  startPresentation({beforeStart: initPresentationSections});
})();
