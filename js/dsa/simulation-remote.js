'use strict';

function exposeRemoteSimulation({timeline, code, isPlaying, seek, setPlaying, toggleCode}) {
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
