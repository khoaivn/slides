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

const question = document.querySelector('.ai-question');
if (question) {
  const lines = question.querySelectorAll('h2 span');
  function centerQuestion() {
    if (!question.classList.contains('active')) {
      question.classList.remove('answered');
      return;
    }
    for (const line of lines) {
      const x = (question.clientWidth - line.offsetWidth) / 2 - line.offsetLeft;
      line.style.setProperty('--start-x', x + 'px');
    }
  }
  document.addEventListener('slidechange', centerQuestion);
  document.addEventListener('presentationlanguagechange', centerQuestion);
  const reasons = question.querySelectorAll('.ai-reasons > ul > li');
  const examples = question.querySelectorAll('.ai-examples > div');
  function syncExample() {
    const step = question.classList.contains('active') ? window.deckRemote.step() : 0;
    if (step > 0) question.classList.add('answered');
    reasons.forEach((reason, index) => {
      const current = index + 1 === step;
      reason.setAttribute('aria-current', String(current));
      examples[index].setAttribute('aria-hidden', String(!current));
    });
  }
  document.addEventListener('presentationstepchange', syncExample);
  document.addEventListener('slidechange', syncExample);
  centerQuestion();
  document.fonts.ready.then(centerQuestion);
}
