'use strict';

{
  const bar = document.querySelector('.presentation-sections');
  const slides = [...document.querySelectorAll('#deck > .slide')];
  const links = [...bar.querySelectorAll('a')];
  const starts = links.map(link => Number(link.hash.slice(1)) - 1);
  const ends = [...starts.slice(1), slides.length];

  bar.style.gridTemplateColumns = starts
    .map((start, index) => `minmax(0, ${ends[index] - start}fr)`)
    .join(' ');

  document.addEventListener('slidechange', () => {
    const active = slides.findIndex(slide => slide.classList.contains('active'));
    links.forEach((link, index) => {
      if (active >= starts[index] && active < ends[index]) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  });
}
