'use strict';

// Counting Sort simulation.
function initCountingSimulation() {
  const cumulative = new URLSearchParams(location.search).get('variant') === 'cumulative';
  let input = [3, 0, 2, 3, 0, 2, 3, 2, 0, 3, 3, 0, 2, 2, 3];
  let k, steps, frequencies, afterCumulative, last;

  function buildSteps() {
    k = Math.max(...input);
    const count = Array(k + 1).fill(0);
    const output = Array(input.length).fill(null);
    steps = [];
    let index = null;
    afterCumulative = undefined;

    function record(line, i = null, j = null, value = null, outputCell = null) {
      steps.push({line, i, j, index, value, outputCell, count: [...count], output: [...output]});
    }

    record(1);
    for (let i = 0; i <= input.length; i++) {
      record(2, i, null, input[i] ?? null);
      if (i === input.length) break;
      const value = input[i];
      count[value]++;
      record(3, i, null, value);
    }
    frequencies = [...count];
    if (cumulative) {
      for (let i = 1; i <= k + 1; i++) {
        record(4, i, null, i <= k ? i : null);
        if (i > k) break;
        count[i] += count[i - 1];
        record(5, i, null, i);
      }
      afterCumulative = steps.length - 1;
      for (let i = input.length - 1; i >= -1; i--) {
        record(6, i, null, input[i] ?? null);
        if (i < 0) break;
        const j = input[i];
        record(7, i, j, j);
        count[j]--;
        record(8, i, j, j, count[j]);
        output[count[j]] = j;
        record(9, i, j, j, count[j]);
      }
      record(10);
    } else {
      index = 0;
      record(4);
      for (let i = 0; i <= k + 1; i++) {
        record(5, i, null, i <= k ? i : null);
        if (i > k) break;
        for (let j = 0; j <= count[i]; j++) {
          record(6, i, j, i);
          if (j === count[i]) break;
          const written = index;
          output[index] = i;
          record(7, i, j, i, written);
          index++;
          record(8, i, j, i, written);
        }
      }
      record(9);
    }
    last = steps.length - 1;
  }
  buildSteps();

  const byId = id => document.getElementById(id);
  const code = byId('code');
  if (cumulative) {
    code.replaceChildren(byId('cumulative-code').content.cloneNode(true));
    byId('count-after-snapshot').hidden = false;
  }
  const lines = [...code.querySelectorAll('.line')];
  for (const line of lines) {
    const text = line.querySelector('.code-text');
    text.replaceChildren(...highlightPseudocode(text.textContent));
  }
  const playButton = byId('play');
  const previous = byId('prev');
  const next = byId('next');
  const speed = byId('speed');
  const timeline = byId('timeline');
  initPlaybackSpeed();
  const values = byId('values');
  const countField = byId('array-count');
  values.value = input.join(', ');
  function load(numbers) {
    input = numbers;
    values.value = input.join(', ');
    countField.value = input.length;
    buildSteps();
    timeline.max = last;
    jump(0);
  }
  values.oninput = () => values.setCustomValidity('');
  byId('inputs').onsubmit = event => {
    event.preventDefault();
    const items = values.value.trim().split(/[,\s]+/);
    if (items.length < 2 || items.length > 15 || items.some(item => !/^[0-9]$/.test(item))) {
      values.setCustomValidity(document.documentElement.lang === 'en'
        ? 'Enter 2–15 digits separated by commas.' : 'Nhập 2–15 chữ số cách nhau bằng dấu phẩy.');
      values.reportValidity();
      return;
    }
    load(items.map(Number));
  };
  byId('random-array').onclick = () => {
    if (!countField.reportValidity()) return;
    values.setCustomValidity('');
    load(Array.from({length: Number(countField.value)}, () => Math.floor(Math.random() * 10)));
  };
  let position = 0;
  let timer = null;

  function renderCells(target, values, active, isOutput = false) {
    target.replaceChildren(...values.map((value, cellIndex) => {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.classList.toggle('current', cellIndex === active);
      cell.classList.toggle('filled', isOutput && value !== null);
      const contents = document.createElement('div');
      contents.className = 'value';
      setSortCellLabel(contents, value ?? '·');
      const label = document.createElement('div');
      label.className = 'index';
      label.textContent = cellIndex;
      cell.append(contents, label);
      return cell;
    }));
  }

  function render() {
    const step = steps[position];
    const reading = step.line === 2 || step.line === 3 ||
      (cumulative && step.line >= 6 && step.line <= 9);
    renderCells(byId('input'), input, reading ? step.i : null);
    const accumulating = cumulative && (step.line === 4 || step.line === 5);
    renderCells(byId('frequencies'), accumulating ? frequencies : step.count, accumulating ? null : step.value);
    if (cumulative) {
      const cumulativeCount = accumulating ? step.count : steps[afterCumulative].count;
      const visibleCount = accumulating || position >= afterCumulative ? cumulativeCount : Array(k + 1).fill(null);
      renderCells(byId('count-after'), visibleCount, accumulating ? step.value : null);
    }
    renderCells(byId('output'), step.output, step.outputCell, true);
    const positionLabel = cumulative ? 'C[j]' : 'index';
    const positionValue = cumulative ? step.count[step.j] : step.index;
    byId('vars').textContent =
      `k = ${k}   i = ${step.i ?? '—'}   j = ${step.j ?? '—'}   ${positionLabel} = ${positionValue ?? '—'}`;
    byId('count').textContent = `${position + 1} / ${steps.length}`;
    updateSimulationProgress(timeline, position);
    updateArrayPlayback(playButton, timer !== null);
    previous.disabled = position === 0;
    next.disabled = position === last;
    lines.forEach((line, i) => {
      const active = i + 1 === step.line;
      line.classList.toggle('active', active);
      if (active) line.setAttribute('aria-current', 'step');
      else line.removeAttribute('aria-current');
    });
    keepSortCodeLineVisible(code);
  }

  function stop() {
    clearTimeout(timer);
    timer = null;
    updateArrayPlayback(playButton, false);
  }

  function jump(value) {
    stop();
    position = Math.max(0, Math.min(last, value));
    render();
  }

  function tick() {
    position++;
    render();
    if (position === last) stop();
    else timer = setTimeout(tick, 550 / Number(speed.value));
  }

  function play() {
    if (timer !== null) {
      stop();
      return;
    }
    if (position === last) {
      position = 0;
      render();
    }
    updateArrayPlayback(playButton, true);
    timer = setTimeout(tick, 550 / Number(speed.value));
  }

  function togglePseudocode() {
    code.hidden = !code.hidden;
  }

  byId('reset').onclick = () => jump(0);
  previous.onclick = () => jump(position - 1);
  next.onclick = () => jump(position + 1);
  playButton.onclick = play;
  timeline.max = last;
  timeline.oninput = () => jump(Number(timeline.value));

  const parentOrigin = location.protocol === 'file:' || location.origin === 'null' ? '*' : location.origin;
  document.addEventListener('keydown', event => {
    if (event.target.matches('input, select, textarea') || event.target.isContentEditable || event.altKey || event.ctrlKey ||
        event.metaKey || event.isComposing) return;
    const key = event.key.toLowerCase();
    if (key === ' ' && event.target.matches('button')) return;
    if (key === 'arrowup' || key === 'arrowdown') jump(position + (key === 'arrowdown' ? 1 : -1));
    else if (key === ' ') play();
    else if (key === 'c') {
      if (!event.repeat) togglePseudocode();
    } else if (['arrowleft', 'arrowright', 'e', 'v', 'p'].includes(key)) {
      if (parent === window) return;
      parent.postMessage({type: 'presentation-key', key: event.key, repeat: event.repeat}, parentOrigin);
    } else return;
    event.preventDefault();
  });

  window.addEventListener('message', event => {
    if (event.source !== parent || (parentOrigin !== '*' && event.origin !== parentOrigin)) return;
    const {type, delta} = event.data ?? {};
    if (type === 'selection-pause') stop();
    if (type === 'selection-play') play();
    if (type === 'selection-pseudocode') togglePseudocode();
    if (type === 'selection-step' && (delta === -1 || delta === 1)) jump(position + delta);
    if (type === 'selection-speed' && (delta === -1 || delta === 1)) {
      changePlaybackSpeed(delta);
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });
  exposeRemoteSimulation({
    timeline, code, isPlaying: () => timer !== null, seek: jump,
    setPlaying: playing => updateArrayPlayback(playButton, playing), toggleCode: togglePseudocode
  });
  fitSortPseudocode(code, code.parentElement, document.querySelector('.array-controls'));
  render();
}

initCountingSimulation();
initSimulationLanguage();
