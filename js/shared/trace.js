'use strict';

(() => {
  const $ = id => document.getElementById(id);
  const code = $('code');
  const timeline = $('timeline');
  const labels = {
    reset:['Reset','Đặt lại'], previous:['Previous','Bước trước'], next:['Next','Bước tiếp theo'],
    speed:['Speed','Tốc độ'], timeline:['Progress','Tiến độ'], apply:['Apply','Áp dụng'],
    variant:['Example','Ví dụ'], values:['Input','Đầu vào'],
    count:['Item count','Số phần tử'], random:['Random','Ngẫu nhiên']
  };
  const local = location.protocol === 'file:';
  let lesson, model, steps = [], position = 0, language = 1;
  const text = value => Array.isArray(value) ? value[language] : value;
  const timer = initSimulationControls(() => seek(position + 1, true), pause, toggleCode);
  fitSimulationPanel(code);

  function pause() {
    timer.stop();
    updateArrayPlayback($('play'), false);
  }
  function setPlaying(play) {
    if (!play) return pause();
    if (position === steps.length - 1) seek(0);
    timer.start();
    updateArrayPlayback($('play'), true);
  }
  function toggleCode() {
    code.hidden = !code.hidden;
  }
  function cells(id, values, current, writing) {
    const group = $(id);
    while (group.childElementCount > values.length) group.lastChild.remove();
    values.forEach((value, i) => {
      const cell = group.children[i] || group.appendChild(document.createElement('span'));
      cell.textContent = value;
      if (id !== 'cells') return;
      const index = document.createElement('small');
      index.textContent = i + steps[position].offset;
      cell.append(index);
      cell.className = i === current ? (writing ? 'write' : 'active') :
        position === steps.length - 1 ? 'done' : '';
    });
  }
  function seek(next, running = false) {
    if (!steps.length) return;
    position = Math.max(0, Math.min(steps.length - 1, next));
    if (!running || position === steps.length - 1) timer.stop();
    const state = steps[position];
    $('view').dataset.line = state.line;
    $('prompt').hidden = position !== 0;
    cells('cells', state.array, state.focus, state.write);
    cells('call', state.stack);
    cells('state', state.vars.map(text));
    $('output').textContent = text(state.output);
    for (const row of code.children) row.classList.toggle('active', Number(row.dataset.line) === state.line);
    $('previous').disabled = position === 0;
    $('next').disabled = position === steps.length - 1;
    updateSimulationProgress(timeline, position);
    updateArrayPlayback($('play'), timer.playing);
    keepActiveLineVisible(code);
  }

  function listing(program) {
    code.replaceChildren();
    const formulas = [...program.formulas];
    program.source.split('\n').forEach((line, i) => {
      const row = document.createElement('div');
      row.className = 'line';
      row.dataset.line = i + 1;
      const number = document.createElement('span');
      number.className = 'number';
      number.textContent = i + 1;
      const body = document.createElement('span');
      const add = str => body.append(...highlightPseudocode(str, true));
      while (formulas.length && formulas[0].text && line.includes(formulas[0].text)) {
        const {tex, text} = formulas.shift();
        const at = line.indexOf(text);
        add(line.slice(0, at));
        const token = document.createElement('span');
        token.dataset.tex = tex;
        katex.render(tex, token, {output:'html', throwOnError:false});
        body.append(token);
        line = line.slice(at + text.length);
      }
      add(line);
      if (program.source.startsWith('Algorithm') && i === 0) {
        for (const span of body.children) {
          if (span.textContent === 'INSERT') span.className = 'syntax-function declaration';
        }
      }
      if (/^(Algorithm |void |int |bool |long long |BinarySearch|push|pop|enQueue|deQueue|addAt|getAt)/.test(line) && !line.includes('=') && !line.endsWith(';')) {
        body.querySelector('.syntax-function')?.classList.add('declaration');
      }
      row.append(number, body);
      code.append(row);
    });
  }
  function localized() {
    for (const item of document.querySelectorAll('[data-accessible]')) {
      item.title = text(labels[item.dataset.accessible]);
      item.setAttribute('aria-label', item.title);
    }
    for (const item of document.querySelectorAll('[data-label]')) item.textContent = text(labels[item.dataset.label]);
    if (!model) return;
    $('error').textContent = '';
    $('language').textContent = text(model.language);
    $('values').placeholder = text(model.hint || labels.values);
    $('values').setAttribute('aria-label', $('values').placeholder);
    for (const option of $('variant').options) {
      const n = Number(option.value);
      const source = lesson.programs[n].source;
      option.textContent = lesson.deck === 'dsa-stackqueue' ?
        text(n ? ['Linked list','Danh sách liên kết'] : ['Array','Mảng']) :
        source.startsWith('Algorithm') ? 'Pseudocode' :
        source.startsWith('void insert') ? 'C' :
        text(['Example ','Ví dụ ']) + (n + 1);
    }
  }
  function apply() {
    pause();
    const input = $('values').value.trim();
    const result = model.run(input);
    if (!result) {
      $('error').textContent = text(model.error || ['Check the input.','Kiểm tra lại dữ liệu.']) + ' ' + text(model.hint || '');
      return;
    }
    $('error').textContent = '';
    if (model.array) $('array-count').value = result[0].array.length;
    steps = result;
    timeline.max = steps.length - 1;
    seek(0);
  }
  function select() {
    const variant = Number($('variant').value || 0);
    const program = lesson.programs[variant];
    model = traceModel(program.source, lesson.deck, variant);
    listing(program);
    $('inputs').hidden = model.initial == null;
    $('values').value = model.initial ?? '';
    $('random').hidden = $('array-count').hidden = !model.array;
    localized();
    apply();
  }
  $('inputs').onsubmit = event => { event.preventDefault(); apply(); };
  $('random').onclick = () => {
    if (!validArrayCount($('array-count'))) return;
    const a = Array.from({length:Number($('array-count').value)}, () => Math.floor(Math.random() * 99));
    if (model.sorted) a.sort((a, b) => a - b);
    $('values').value = a.join(', ');
    apply();
  };
  $('variant').onchange = select;
  $('reset').onclick = () => seek(0);
  $('previous').onclick = () => seek(position - 1);
  $('next').onclick = () => seek(position + 1);
  $('play').onclick = () => setPlaying(!timer.playing);
  timeline.oninput = () => seek(Number(timeline.value));
  exposeRemoteSimulation({timeline, code, isPlaying:() => timer.playing, seek, setPlaying, toggleCode});
  window.addEventListener('message', event => {
    if (event.source !== parent || (!local && event.origin !== location.origin)) return;
    const {type, delta, language:lang} = event.data || {};
    if (lang === 'vi' || lang === 'en') {
      document.documentElement.lang = lang;
      language = Number(lang === 'vi');
      localized();
      seek(position, true);
    }
    if (type === 'code-lesson' || type === 'lesson-prompt') $('prompt').textContent = event.data.prompt;
    if (type === 'code-lesson' && !lesson) {
      lesson = event.data;
      $('variant').hidden = lesson.programs.length < 2;
      lesson.programs.forEach((_, i) => $('variant').add(new Option('', i)));
      select();
    }
    if (type === 'selection-pause') pause();
    if (type === 'selection-play') setPlaying(!timer.playing);
    if (type === 'selection-pseudocode') toggleCode();
    if (type === 'selection-step') seek(position + delta);
    if (type === 'selection-speed') changePlaybackSpeed(delta);
  });
})();
