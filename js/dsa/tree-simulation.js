'use strict';

function initTreeSimulation(algorithm, {controls, timeline}) {
  const $ = id => document.getElementById(id);
  const visitAt = ['Preorder', 'Inorder', 'Postorder'].indexOf(algorithm);
  const traversal = visitAt >= 0;
  let source = traversal ? treeExamples.binary :
    algorithm === 'Delete' ? treeExamples.deletion : treeExamples.bst;
  const key = $('key');
  const code = $('code');
  const output = $('tree-result');
  if (!traversal && window !== window.top) {
    // Keep the iframe at display resolution. Zoom only its inner layout.
    const main = document.querySelector('main');
    function fitBst() {
      if (!innerWidth || !innerHeight) return;
      const scale = Math.min(innerWidth / 1214, innerHeight / 574);
      main.style.zoom = scale;
      main.style.minHeight = Math.floor(innerHeight / scale) + 'px';
    }
    window.addEventListener('resize', fitBst);
    fitBst();
  }
  document.title = algorithm;
  $('heap-view').hidden = false;
  const array = $('pushup-array');
  if (traversal) array.replaceWith(output);
  else {
    array.remove();
    document.querySelector('.lab-head').append($('tree-parameters'));
    document.querySelector('.lab').append(output);
  }
  document.querySelector('.heap-output').hidden = true;
  $('array-count').max = 15;
  $('tree-parameters').hidden = traversal;
  output.hidden = false;
  code.classList.add('pseudocode', 'sort-pseudocode', 'pushup-code');
  code.dataset.algorithm = algorithm;
  code.lang = 'en';
  code.translate = false;
  code.hidden = new URLSearchParams(location.search).get('pseudocode') !== 'open';
  $('pseudocodeToggle').setAttribute('aria-expanded', String(!code.hidden));
  const currentLabel = document.querySelector('.legend .active').parentElement.lastChild;
  const clock = initSimulationControls(() => {
    seek(Number(timeline.value) + 1);
    if (timeline.value === timeline.max) setPlaying(false);
  }, () => setPlaying(false), toggleCode);
  let frames = [], language = 'vi';
  const t = (vi, en) => language === 'vi' ? vi : en;

  const programs = {
    Search: [
      'BST(node, key)',
      '  if node is Null then',
      '    return None',
      '  if key < node->value',
      '    return BST(node->left, key)',
      '  else if key > node->value',
      '    return BST(node->right, key)',
      '  else',
      '    return node'
    ],
    Insert: [
      'InsertNode(node treeN, node newN)',
      '  if (treeN == NULL)',
      '    treeN = newN',
      '  else if (newN->value < treeN->value)',
      '    InsertNode(treeN->left, newN)',
      '  else if (newN->value > treeN->value)',
      '    InsertNode(treeN->right, newN)'
    ],
    Delete: [
      'DeleteNode(node nodeD)',
      '  if (nodeD->left == NULL)',
      '    nodeD = nodeD->right',
      '  else if (nodeD->right == NULL)',
      '    nodeD = nodeD->left',
      '  else',
      '    node temp = nodeD->right',
      '    while (temp->left != NULL)',
      '      temp = temp->left',
      '    nodeD->value = temp->value',
      '    DeleteNode(temp)'
    ]
  };
  if (traversal) {
    const lines = [algorithm + '(node->left)', algorithm + '(node->right)'];
    lines.splice(visitAt, 0, 'Visit(node)');
    programs[algorithm] = [algorithm + '(node)', '  if node == null then return',
      ...lines.map(line => '  ' + line)];
  }
  programs[algorithm].forEach((line, index) => {
    const row = document.createElement('div');
    row.className = 'code-line';
    const number = document.createElement('span');
    number.className = 'code-number';
    number.textContent = index + 1;
    const statement = document.createElement('span');
    statement.className = 'code-text';
    statement.append(...highlightPseudocode(line));
    row.append(number, statement);
    code.append(row);
  });

  // Store immutable snapshots so rewinding also undoes structural edits.
  function buildFrames() {
    const values = source.slice(), path = [], result = [];
    const target = Number(key.value);
    frames = [];
    let comparisons = 0, writes = 0;
    let originalSlots;
    function step(line, index, status = '', child = -1) {
      const text = programs[algorithm][line - 1]?.trim() || '';
      if (/^(if |else if |while )/i.test(text)) comparisons++;
      if (traversal ? text === 'Visit(node)' : algorithm === 'Delete' ? [3,5,10].includes(line) : status === 'inserted') writes++;
      frames.push({line, index, child, comparisons, writes, originalSlots, values: values.slice(), path: path.slice(), result: result.slice(), status});
    }
    function walk(i) {
      if (values[i] == null) return;
      step(1, i);
      step(2, i);
      for (let action = 0; action < 3; action++) {
        if (action === visitAt) {
          path.push(i);
          result.push(values[i]);
          step(action + 3, i);
        } else {
          const child = 2*i + (action < visitAt ? action + 1 : action);
          step(action + 3, i, '', child);
          if (values[child] == null) step(2, i, 'null');
          else walk(child);
        }
      }
    }

    function descend(i) {
      const insert = algorithm === 'Insert';
      step(1, i);
      step(2, i);
      if (values[i] == null) {
        if (insert) values[i] = target;
        step(3, i, insert ? 'inserted' : 'missing');
        return;
      }
      path.push(i);
      step(4, i);
      if (target < values[i]) {
        step(5, i, '', 2*i+1);
        descend(2*i+1);
      } else {
        step(6, i);
        if (target > values[i]) {
          step(7, i, '', 2*i+2);
          descend(2*i+2);
        } else if (insert) {
          step(6, i, 'duplicate');
        } else {
          step(8, i);
          step(9, i, 'found');
        }
      }
    }

    function promote(i, child) {
      // The old and new subtree overlap. Read from a snapshot and clear vacated slots.
      const before = values.slice();
      // Promotion changes array indices, but the child and its descendants stay put.
      originalSlots = before.map((_, slot) => slot);
      function move(to, from) {
        if (before[to] == null && before[from] == null) return;
        values[to] = before[from] ?? null;
        originalSlots[to] = from;
        move(2*to + 1, 2*from + 1);
        move(2*to + 2, 2*from + 2);
      }
      move(i, child);
    }
    function remove(i) {
      step(1, i);
      step(2, i);
      const left = 2*i+1, right = left+1;
      if (values[left] == null) {
        promote(i, right);
        step(3, i, 'deleted');
        return;
      }
      step(4, i);
      if (values[right] == null) {
        promote(i, left);
        step(5, i, 'deleted');
        return;
      }
      step(6, i, '', right);
      path.push(i);
      let temp = right;
      step(7, temp);
      step(8, temp, '', 2*temp+1);
      while (values[2*temp+1] != null) {
        temp = 2*temp+1;
        step(9, temp);
        step(8, temp, '', 2*temp+1);
      }
      values[i] = values[temp];
      step(10, i);
      step(11, temp);
      remove(temp);
    }
    step(0, -1);
    if (traversal) {
      walk(0);
      step(0, -1);
    } else if (algorithm === 'Delete') remove(values.indexOf(target));
    else descend(0);
    timeline.max = frames.length - 1;
  }

  function draw(frame) {
    const svg = $('heap-tree');
    const slots = [];
    frame.values.forEach((v, i) => { if (v != null) slots.push(i); });
    // Keep the initial coordinate system even when the last level disappears.
    const layout = algorithm === 'Delete' ? source : frame.values;
    const occupied = layout === frame.values ? slots : layout.flatMap((v, i) => v == null ? [] : [i]);
    const levels = Math.floor(Math.log2(occupied.at(-1) + 1)) + 1;
    const points = [];
    if (levels <= 4) {
      for (const i of occupied) {
        const level = Math.floor(Math.log2(i + 1));
        points[i] = [(i + 1.5 - 2 ** level) * 600 / 2 ** level, 36 + level * 80];
      }
    } else {
      // For deeper, sparse trees, allocate one horizontal position per node.
      let rank = 0;
      function place(i, depth) {
        if (layout[i] == null) return;
        place(2*i+1, depth+1);
        points[i] = [(rank++ + .5) * 720 / occupied.length, 36 + depth * 80];
        place(2*i+2, depth+1);
      }
      place(0, 0);
    }
    if (traversal && frame.values.join(',') === treeExamples.binary.join(',')) {
      spaceBinaryLeaves(points, 22);
    }
    const width = levels <= 4 ? 600 : 720;
    svg.setAttribute('viewBox', `0 0 ${width} ${levels*80+24}`);
    const position = i => points[frame.originalSlots?.[i] ?? i];
    const signature = layout.join(',') + ':' + frame.values.join(',');
    if (svg.dataset.values !== signature) {
      let edges = '', nodes = '';
      slots.forEach(i => {
        const [x,y] = position(i);
        if (i) {
          const [a,b] = position(Math.floor((i-1)/2));
          edges += `<line class="heap-edge" x1="${a}" y1="${b}" x2="${x}" y2="${y}"/>`;
        }
        const value = frame.values[i];
        nodes += `<g class="heap-node"><title>${value}</title>
          <circle cx="${x}" cy="${y}" r="22"/>
          <text class="heap-value" x="${x}" y="${y+5}" text-anchor="middle">${value}</text>
        </g>`;
      });
      svg.innerHTML = edges + nodes;
      svg.dataset.values = signature;
    }
    const nodes = svg.querySelectorAll('g');
    slots.forEach((i, index) => {
      const state = i === frame.index && !frame.status ? 'active' :
        i === frame.child ? 'pivot' :
        frame.path.includes(i) || (i === frame.index && frame.status && frame.status !== 'null') ? 'done' : '';
      nodes[index].setAttribute('class', 'heap-node ' + (state === 'done' ? 'found' : state));
    });
  }

  function render() {
    const n = Number(timeline.value);
    const frame = frames[n];
    $('prev').disabled = n === 0;
    $('next').disabled = n === frames.length - 1;
    updateSimulationProgress(timeline, n);
    $('comparisons').textContent = frame.comparisons;
    $('writes').textContent = frame.writes;
    draw(frame);
    Array.from(code.children).forEach((line, i) => line.classList.toggle('highlight', frame.line === i+1));
    keepActiveLineVisible(code);
    const status = {
      found: t('Đã tìm thấy', 'Found'), missing: t('Không tìm thấy', 'Not found'),
      inserted: t('Đã chèn', 'Inserted'), duplicate: t('Đã tồn tại', 'Already present'),
      deleted: t('Đã xóa', 'Deleted')
    };
    currentLabel.textContent = frame.status === 'null' ? t('Con trống', 'Null child') : t('Đang xét', 'Current');
    const message = status[frame.status];
    output.textContent = traversal ? frame.result.join(' → ') : (message ? message + ' ' + key.value : '');
  }

  function label(id, text) {
    $(id).title = text;
    $(id).setAttribute('aria-label', text);
  }
  function playbackLabel() {
    updateArrayPlayback($('play'), clock.playing);
  }
  function setPlaying(play) {
    clock.stop();
    if (play) {
      if (timeline.value === timeline.max) seek(0);
      clock.start();
    }
    playbackLabel();
  }
  function seek(n) {
    timeline.value = n;
    render();
    playbackLabel();
  }
  function toggleCode() {
    code.hidden = !code.hidden;
    $('pseudocodeToggle').setAttribute('aria-expanded', String(!code.hidden));
  }
  function translate(lang) {
    language = lang;
    if (traversal) output.setAttribute('aria-label', t('Kết quả duyệt cây', 'Traversal result'));
    document.documentElement.lang = lang;
    $('legend-done').textContent = t('Đã thăm', 'Visited');
    $('legend-neutral').textContent = t('Chưa xử lý', 'Unprocessed');
    $('legend-pivot').textContent = t('Con đã chọn', 'Selected child');
    $('comparisons').nextElementSibling.textContent = t('SO SÁNH', 'COMPARISONS');
    $('writes').nextElementSibling.textContent = traversal ? t('ĐÃ THĂM', 'VISITED') : t('GHI', 'WRITES');
    if (!traversal) $('simulation-step').nextElementSibling.textContent = t('BƯỚC', 'STEP');
    $('operation').textContent = {Search:t('Tìm khóa', 'Search key'), Insert:t('Chèn khóa', 'Insert key'),
      Delete:t('Xóa khóa', 'Delete key')}[algorithm] || '';
    label('heap-tree', t('Cây nhị phân', 'Binary tree'));
    label('array', traversal ? t('Giá trị theo tầng', 'Level-order values') : t('Thứ tự chèn hoặc mảng theo tầng có -1 là ô trống', 'Insertion order or level-order array with -1 for empty slots'));
    label('array-count', t('Số lượng', 'Count'));
    label('apply', t('Áp dụng mảng', 'Apply array'));
    label('random-array', t('Sinh ngẫu nhiên', 'Randomize'));
    document.querySelector('.speed label').firstChild.data = t('Tốc độ ', 'Speed ');
    document.querySelector('.simulation-controls').setAttribute('aria-label', t('Điều khiển mô phỏng', 'Simulation controls'));
    label('prev', t('Bước trước', 'Previous step'));
    label('next', t('Bước tiếp theo', 'Next step'));
    label('reset', t('Về đầu', 'Reset'));
    label('timeline', t('Chọn bước', 'Seek'));
    playbackLabel();
    render();
  }

  const input = $('array');
  const count = $('array-count');
  function inorderSlots(values) {
    const slots = [];
    function visit(i) {
      if (values[i] == null) return;
      visit(2*i + 1);
      slots.push(i);
      visit(2*i + 2);
    }
    visit(0);
    return slots;
  }

  function setTree(values, indexed = traversal) {
    source = values;
    const numbers = values.filter(v => v != null);
    $('error').textContent = '';
    const entries = indexed ? values.map(v => v ?? -1) : numbers;
    input.value = entries.join(', ');
    count.value = entries.length;
    if (!traversal) {
      const preferred = Number(key.value) || {Search:50, Insert:45, Delete:66}[algorithm];
      const options = algorithm === 'Delete' ? numbers.slice().sort((a,b) => a-b) :
        Array.from({length:99}, (_, i) => i+1);
      key.replaceChildren(...options.map(v => new Option(v, v)));
      key.value = options.includes(preferred) ? preferred : numbers[0];
    }
    setPlaying(false);
    buildFrames();
    seek(0);
  }

  function apply() {
    const numbers = input.value.trim().split(/[,\s]+/).map(Number);
    setPlaying(false);
    if (traversal || numbers.includes(-1)) {
      const valid = numbers.length >= 2 && numbers.length <= 15 && numbers.every((v, i) =>
        v === -1 ? i > 0 : Number.isInteger(v) && v >= 1 && v <= 99 &&
          (i === 0 || numbers[Math.floor((i - 1) / 2)] !== -1));
      if (!valid) {
        $('error').textContent = t(
          'Nhập 2–15 ô (1–99, -1 là trống). Gốc và cha của mỗi nút phải có giá trị.',
          'Enter 2–15 slots (1–99, -1 for empty). The root and each node’s parent must exist.');
        return;
      }
      const values = numbers.map(v => v === -1 ? null : v);
      if (!traversal) {
        const keys = inorderSlots(values).map(i => values[i]);
        if (keys.some((v, i) => i > 0 && v <= keys[i - 1])) {
          $('error').textContent = t('Các khóa phải khác nhau và đúng thứ tự BST.',
            'Keys must be distinct and follow BST ordering.');
          return;
        }
      }
      setTree(values, true);
      return;
    }
    if (numbers.length < 2 || numbers.length > 15 || numbers.some(v => !Number.isInteger(v) || v < 1 || v > 99)) {
      $('error').textContent = t('Nhập 2–15 số nguyên từ 1 đến 99.', 'Enter 2–15 integers from 1 to 99.');
      return;
    }
    const values = [];
    for (const n of numbers) {
      let i = 0;
      while (values[i] != null) {
        if (values[i] === n) {
          $('error').textContent = t('Các khóa phải khác nhau.', 'Keys must be distinct.');
          return;
        }
        i = 2*i + (n < values[i] ? 1 : 2);
      }
      if (i >= 31) {
        $('error').textContent = t('Cây vượt quá 5 tầng. Hãy đổi thứ tự chèn.', 'Tree exceeds 5 levels. Change the insertion order.');
        return;
      }
      values[i] = n;
    }
    setTree(values);
  }

  $('apply').onclick = apply;
  input.onkeydown = event => {
    if (event.key === 'Enter') { event.preventDefault(); apply(); }
  };
  $('random-array').onclick = () => {
    if (!validArrayCount(count)) return;
    const pool = Array.from({length:99}, (_,i) => i+1);
    const numbers = Array.from({length:Number(count.value)}, () =>
      pool.splice(Math.floor(Math.random()*pool.length), 1)[0]);
    if (numbers.length > 2) {
      // Keep one child of the root and leave at least one slot empty.
      const keep = 1 + Math.floor(Math.random() * 2);
      const empty = keep === 1 ? 2 : 1;
      const gap = empty + Math.floor(Math.random() * (numbers.length - empty));
      for (let i = 1; i < numbers.length; i++) {
        const parent = Math.floor((i - 1) / 2);
        if (i === gap || numbers[parent] == null || (i !== keep && Math.random() < 0.2)) {
          numbers[i] = null;
        }
      }
    }
    if (!traversal) {
      // Assign keys in ascending order without filling empty slots.
      const sorted = numbers.filter(v => v != null).sort((a,b) => a-b);
      inorderSlots(numbers).forEach((slot, i) => { numbers[slot] = sorted[i]; });
    }
    setTree(numbers, true);
  };
  key.onchange = () => { setPlaying(false); buildFrames(); seek(0); };
  $('play').onclick = () => setPlaying(!clock.playing);
  $('reset').onclick = () => { setPlaying(false); seek(0); };
  $('prev').onclick = () => { setPlaying(false); seek(Number(timeline.value)-1); };
  $('next').onclick = () => { setPlaying(false); seek(Number(timeline.value)+1); };
  timeline.oninput = () => { setPlaying(false); seek(Number(timeline.value)); };
  $('pseudocodeToggle').onclick = toggleCode;
  window.addEventListener('message', ({source, data}) => {
    if (source !== parent) return;
    switch (data?.type) {
      case 'presentation-language': translate(data.language); break;
      case 'selection-pause': setPlaying(false); break;
      case 'selection-play': $('play').click(); break;
      case 'selection-pseudocode': toggleCode(); break;
      case 'selection-step': $(data.delta > 0 ? 'next' : 'prev').click(); break;
      case 'selection-speed':
        changePlaybackSpeed(Math.sign(data.delta));
    }
  });
  if (!traversal) {
    const steps = document.createElement('div');
    steps.innerHTML = '<b id="simulation-step"></b><span></span>';
    $('simulation-step').remove();
    document.querySelector('.stats').append(steps);
  }
  fitSimulationPanel(code);
  setTree(source);
  translate(language);
  exposeRemoteSimulation({timeline, code, isPlaying: () => clock.playing, seek, setPlaying, toggleCode});
}
