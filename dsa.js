'use strict';

const deckType = document.body.dataset.presentation;
const linkedLists = deckType === 'dsa-linked-lists';
const sorting = deckType === 'dsa-sort';

startPresentation({
  beforeStart() {
    if (sorting) {
      initSortSections();
      initSortCodeSpace();
    }
    if (linkedLists) addLinkedListTranslations();
    initPresentationSections();
  },
  afterLanguage() {
    if (linkedLists) initLinkedListDiagrams();
  }
});

if (!linkedLists) {
  const onReady = sorting ? initSortDeck :
    deckType === 'dsa-complexity' ? initSlideReveals : initIntroductionDeck;
  document.addEventListener('DOMContentLoaded', onReady, {once: true});
}
