'use strict';

if (document.body.dataset.presentation === 'ltc-introduction') {
  document.body.classList.toggle('preview', new URLSearchParams(location.search).has('preview'));
  initPresentation();
  initRemote();
  initPresentationLanguage();
}
