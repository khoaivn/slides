'use strict';

function exposeRemoteSimulation({timeline, code, isPlaying, seek, setPlaying, toggleCode}) {
  if (window !== parent) enableSlideSwipes();

  // Pack position, playback, and code visibility into the existing remote acknowledgement.
  let applied;
  window.remoteSimulation = {
    read: () => Number(timeline.value) * 4 + (code.hidden ? 2 : 0) + Number(isPlaying()),
    restore(state) {
      if (state === applied) return;
      const position = Math.floor(state / 4);
      if (position > Number(timeline.max)) return;
      applied = state;
      if (position !== Number(timeline.value)) seek(position);
      if (code.hidden !== Boolean(state & 2)) toggleCode();
      setPlaying(Boolean(state & 1));
    }
  };
}

// Touch events stay inside an iframe. Its local x-axis already follows the
// slide when the parent rotates the deck for a portrait phone.
function enableSlideSwipes() {
  let start;
  const options = {capture: true, passive: true};
  document.addEventListener('touchstart', event => {
    start = null;
    if (event.touches.length !== 1 ||
        event.target.closest('input, textarea, select, button, label, a, [contenteditable], [role="slider"]')) return;
    const {clientX, clientY, identifier} = event.touches[0];
    start = {clientX, clientY, identifier};
  }, options);
  document.addEventListener('touchcancel', () => { start = null; }, options);
  document.addEventListener('touchend', event => {
    const first = start;
    start = null;
    const last = event.changedTouches[0];
    if (!first || event.touches.length || last.identifier !== first.identifier) return;
    const dx = last.clientX - first.clientX;
    const dy = last.clientY - first.clientY;
    if (Math.abs(dx) < innerWidth * 0.08 || Math.abs(dx) <= 1.5 * Math.abs(dy)) return;
    parent.postMessage({type: 'presentation-key', key: dx < 0 ? 'ArrowRight' : 'ArrowLeft'},
      location.protocol === 'file:' ? '*' : location.origin);
  }, options);
}
