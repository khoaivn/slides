'use strict';

for (const item of document.querySelectorAll('.ltc-list li + li, .ltc-process li + li, .ltc-editorial p + p, .ltc-environment > div + div, .ltc-table tr + tr')) {
  item.classList.add('intro-reveal');
}
function syncCourseLinks() {
  for (const link of document.querySelectorAll('.ltc-syllabus a')) {
    link.search = '?lang=' + document.documentElement.lang;
  }
}
document.addEventListener('presentationlanguagechange', syncCourseLinks);
startPresentation();
document.addEventListener('DOMContentLoaded', initSlideReveals, {once: true});

// The final exercise can still have steps after the last slide is reached.
function updateLastStep() {
  const last = document.querySelector('#deck > .slide:last-child.active');
  if (last) {
    document.getElementById('nextBtn').disabled = !last.querySelector('.intro-reveal[aria-hidden="true"]');
  }
}
for (const event of ['DOMContentLoaded', 'slidechange', 'presentationstepchange']) {
  document.addEventListener(event, updateLastStep);
}
