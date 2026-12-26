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
  const colors = {
    red: '#dc3036', blue: '#3078dc', yellow: '#efb21b', green: '#159673',
    purple: '#8655c7', orange: '#ea7624', silver: '#9bafbf'
  };
  // Each profile defines the roofline from the tail to the hood and the side windows.
  const profiles = {
    Sedan: ['L9 30L32 26L54 11H94Q104 11 126 28', 'M42 26L57 15H94L116 27Z'],
    Hatchback: ['L12 14L24 9H85Q96 9 119 29', 'M19 15L84 13Q94 13 109 27H24Z'],
    SUV: ['L9 12L17 5H97L121 25', 'M16 11H95L112 24H16Z'],
    CUV: ['L14 21L37 8H89Q100 8 122 27', 'M24 22L41 12H89L112 26Z'],
    MPV: ['L8 12Q8 5 20 5H105Q116 5 138 30', 'M15 10H104Q110 10 128 27H15Z'],
    'Pick-up': ['L6 24H62V7H104L122 25', 'M68 12H102L114 24H68Z'],
    Coupe: ['L12 34Q32 31 56 17Q79 4 120 31', 'M48 27Q75 6 109 29Z']
  };
  const cars = [
    ['Sedan', 'blue'], ['Hatchback', 'yellow'], ['SUV', 'red'], ['CUV', 'green'], ['MPV', 'silver'],
    ['Pick-up', 'orange'], ['SUV', 'blue'], ['Coupe', 'purple'], ['Sedan', 'red'], ['Hatchback', 'green'],
    ['SUV', 'red'], ['MPV', 'purple'], ['CUV', 'red'], ['Pick-up', 'blue'], ['Coupe', 'yellow'],
    ['Hatchback', 'red'], ['Sedan', 'green'], ['MPV', 'orange'], ['SUV', 'red'], ['SUV', 'silver']
  ];
  for (const [type, color] of cars) {
    const [roof, windows] = profiles[type];
    const car = document.createElement('div');
    car.className = 'search-car';
    if (type === 'SUV' && color === 'red') car.classList.add('match');
    car.innerHTML = `<svg viewBox="0 0 160 62" aria-hidden="true">
      <ellipse cx="80" cy="56" rx="72" ry="3" fill="#e1e6ea"/>
      <g stroke="#243747" stroke-width="2" stroke-linejoin="round">
        <path fill="${colors[color]}" d="M6 45V36${roof}L146 32Q155 34 155 44L151 49H10Z"/>
        <path d="${windows}" fill="#e1f4ff"/>
        <path d="M80 14V26" stroke-width="3"/>
        <path d="M46 45H114" opacity=".55"/>
      </g>
      <path d="M8 37H16M144 37H152" stroke="white" stroke-width="4"/>
      ${[33, 128].map(x => `<circle cx="${x}" cy="46" r="12" fill="#243747"/>
        <circle cx="${x}" cy="46" r="6" fill="#dce5ec" stroke="#526472" stroke-width="2"/>`).join('')}
    </svg><span>${type}</span>`;
    cells.append(car);
  }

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
