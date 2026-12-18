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
  const notes = document.createElement('section');
  if (algorithm === 'Delete') {
    notes.style.cssText = 'font: 18px/1.3 var(--dsa-text-font); color: var(--ink); margin-top: 8px';
    notes.innerHTML = '<div></div><ul style="margin:0;padding-left:1.25em"><li></li><li></li></ul>';
    $('heap-view').append(notes);
  }
  document.title = algorithm;
  $('heap-view').hidden = false;
  $('pushup-array').hidden = false;
  document.querySelector('.heap-output').hidden = true;
  $('array-count').max = 15;
  $('tree-parameters').hidden = traversal;
  output.hidden = false;
  code.classList.add('pseudocode', 'pushup-code');
  code.dataset.algorithm = algorithm;
  code.lang = 'en';
  code.translate = false;
  code.hidden = new URLSearchParams(location.search).get('pseudocode') !== 'open';
  $('pseudocodeToggle').setAttribute('aria-expanded', String(!code.hidden));
  const currentLabel = document.querySelector('.legend .active').parentElement.lastChild;
  const speed = $('speed');
  let frames = [], timer, language = 'vi';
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
    const lines = [algorithm + '(node->left)', algorithm + '(node.right)'];
    lines.splice(visitAt, 0, 'Visit(node)');
    programs[algorithm] = [algorithm + '(node)', '  if node = null then return',
      ...lines.map(line => '  ' + line)];
  }
  programs[algorithm].forEach((line, index) => {
    const row = document.createElement('div');
    row.className = 'code-line';
    const number = document.createElement('span');
    number.className = 'code-number';
    number.textContent = index + 1;
    const statement = document.createElement('span');
    statement.className = 'pushup-statement';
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
    function step(line, index, status = '', child = -1) {
      const text = programs[algorithm][line - 1]?.trim() || '';
      if (/^(if |else if |while )/i.test(text)) comparisons++;
      if (traversal ? text === 'Visit(node)' : algorithm === 'Delete' ? [3,5,10].includes(line) : status === 'inserted') writes++;
      frames.push({line, index, child, comparisons, writes, values: values.slice(), path: path.slice(), result: result.slice(), status});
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
      if (values[child] == null) {
        values[i] = null;
        return;
      }
      values[i] = values[child];
      promote(2*i+1, 2*child+1);
      promote(2*i+2, 2*child+2);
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

  // Compact level-order indices keep the array and sparse tree in sync.
  function draw(frame) {
    const svg = $('heap-tree');
    const slots = [];
    frame.values.forEach((v, i) => { if (v != null) slots.push(i); });
    const levels = Math.floor(Math.log2(slots.at(-1) + 1)) + 1;
    const points = [];
    if (levels <= 4) {
      for (const i of slots) {
        const level = Math.floor(Math.log2(i + 1));
        points[i] = [(i + 1.5 - 2 ** level) * 600 / 2 ** level, 36 + level * 80];
      }
    } else {
      // For deeper, sparse trees, allocate one horizontal position per node.
      let rank = 0;
      function place(i, depth) {
        if (frame.values[i] == null) return;
        place(2*i+1, depth+1);
        points[i] = [(rank++ + .5) * 720 / slots.length, 36 + depth * 80];
        place(2*i+2, depth+1);
      }
      place(0, 0);
    }
    if (traversal && frame.values.join(',') === treeExamples.binary.join(',')) {
      spaceBinaryLeaves(points, 22);
    }
    const width = levels <= 4 ? 600 : 720;
    svg.setAttribute('viewBox', `0 0 ${width} ${levels*80+24}`);
    const signature = frame.values.join(',');
    if (svg.dataset.values !== signature) {
      let edges = '', nodes = '';
      const cells = slots.map((i, index) => {
        const [x,y] = points[i];
        if (i) {
          const [a,b] = points[Math.floor((i-1)/2)];
          edges += `<line class="heap-edge" x1="${a}" y1="${b}" x2="${x}" y2="${y}"/>`;
        }
        const value = frame.values[i];
        nodes += `<g class="heap-node"><title>A[${index}] = ${value}</title>
          <circle cx="${x}" cy="${y}" r="22"/>
          <text class="heap-value" x="${x}" y="${y+5}" text-anchor="middle">${value}</text>
          <text class="heap-index" x="${x}" y="${y+36}" text-anchor="middle">${index}</text></g>`;
        const cell = document.createElement('li');
        const number = document.createElement('b');
        setSortCellLabel(number, value);
        const label = document.createElement('small');
        label.textContent = index;
        cell.append(number, label);
        return cell;
      });
      svg.innerHTML = edges + nodes;
      $('pushup-array').replaceChildren(...cells);
      svg.dataset.values = signature;
    }
    const nodes = svg.querySelectorAll('g');
    slots.forEach((i, index) => {
      const state = i === frame.index && !frame.status ? 'active' :
        i === frame.child ? 'pivot' :
        frame.path.includes(i) || (i === frame.index && frame.status && frame.status !== 'null') ? 'done' : '';
      nodes[index].setAttribute('class', 'heap-node ' + (state === 'done' ? 'found' : state));
      $('pushup-array').children[index].firstChild.className = state;
    });
  }

  function render() {
    const n = Number(timeline.value);
    const frame = frames[n];
    $('step-count').textContent = n + ' / ' + timeline.max;
    $('prev').disabled = n === 0;
    $('next').disabled = n === frames.length - 1;
    updateSimulationProgress(timeline, n);
    $('comparisons').textContent = frame.comparisons;
    $('writes').textContent = frame.writes;
    draw(frame);
    Array.from(code.children).forEach((line, i) => line.classList.toggle('highlight', frame.line === i+1));
    const status = {
      found: t('Đã tìm thấy', 'Found'), missing: t('Không tìm thấy', 'Not found'),
      inserted: t('Đã chèn', 'Inserted'), duplicate: t('Đã tồn tại', 'Already present'),
      deleted: t('Đã xóa', 'Deleted')
    };
    const sequence = traversal ? frame.result : frame.path.map(i => source[i]);
    if (algorithm === 'Delete' && frame.status === 'deleted') sequence.length = 0;
    if (frame.status === 'inserted') sequence.push(Number(key.value));
    currentLabel.textContent = frame.status === 'null' ? t('Con trống', 'Null child') : t('Đang xét', 'Current');
    const message = status[frame.status];
    output.textContent = [sequence.join(' → '), message && message + ' ' + key.value].filter(Boolean).join('   ·   ');
  }

  function label(id, text) {
    $(id).title = text;
    $(id).setAttribute('aria-label', text);
  }
  function playbackLabel() {
    label('play', timer ? t('Tạm dừng', 'Pause') : t('Chạy mô phỏng', 'Play'));
    $('play').querySelector('path').setAttribute('d', timer ? 'M8 5v14M16 5v14' : 'M8 5l11 7-11 7Z');
  }
  function setPlaying(play) {
    clearInterval(timer);
    timer = null;
    if (play) {
      if (timeline.value === timeline.max) seek(0);
      timer = setInterval(() => {
        seek(Number(timeline.value) + 1);
        if (timeline.value === timeline.max) setPlaying(false);
      }, 650 / Number(speed.value));
    }
    playbackLabel();
  }
  function seek(n) {
    timeline.value = n;
    render();
  }
  function toggleCode() {
    code.hidden = !code.hidden;
    $('pseudocodeToggle').setAttribute('aria-expanded', String(!code.hidden));
  }
  function translate(lang) {
    language = lang;
    if (algorithm === 'Delete') {
      notes.firstElementChild.textContent = t('Chú ý khi lưu cây bằng mảng', 'Notes on array representation');
      const [sentinel, bounds] = notes.querySelectorAll('li');
      sentinel.textContent = t('Tự quy ước giá trị biểu diễn nút null, thường là −1.',
        'Choose a value to represent a null node, usually −1.');
      bounds.textContent = t('Mọi vị trí ngoài phạm vi mảng mặc định là nút null.',
        'Treat every out-of-bounds index as a null node.');
    }
    document.documentElement.lang = lang;
    $('legend-done').textContent = t('Đã thăm', 'Visited');
    $('legend-neutral').textContent = t('Chưa xử lý', 'Unprocessed');
    $('legend-pivot').textContent = t('Con đã chọn', 'Selected child');
    $('comparisons').nextElementSibling.textContent = t('SO SÁNH', 'COMPARISONS');
    $('writes').nextElementSibling.textContent = traversal ? t('ĐÃ THĂM', 'VISITED') : t('GHI', 'WRITES');
    $('step-count').nextElementSibling.textContent = t('BƯỚC THỰC HIỆN', 'STEPS');
    $('operation').textContent = {Search:t('Tìm khóa', 'Search key'), Insert:t('Chèn khóa', 'Insert key'),
      Delete:t('Xóa khóa', 'Delete key')}[algorithm] || '';
    label('heap-tree', t('Cây nhị phân', 'Binary tree'));
    label('array', traversal ? t('Giá trị theo tầng', 'Level-order values') : t('Thứ tự chèn khóa', 'Key insertion order'));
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
  function setTree(values) {
    source = values;
    const numbers = values.filter(v => v != null);
    input.value = numbers.join(', ');
    count.value = numbers.length;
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
    if (numbers.length < 2 || numbers.length > 15 || numbers.some(v => !Number.isInteger(v) || v < 1 || v > 99)) {
      output.textContent = t('Nhập 2–15 số nguyên từ 1 đến 99.', 'Enter 2–15 integers from 1 to 99.');
      return;
    }
    if (traversal) {
      // Preserve the example's missing children when editing its values.
      let next = 0;
      const shape = treeExamples.binary;
      setTree(numbers.length === shape.filter(v => v != null).length ?
        shape.map(v => v == null ? null : numbers[next++]) : numbers);
      return;
    }
    const values = [];
    for (const n of numbers) {
      let i = 0;
      while (values[i] != null) {
        if (values[i] === n) {
          output.textContent = t('Các khóa phải khác nhau.', 'Keys must be distinct.');
          return;
        }
        i = 2*i + (n < values[i] ? 1 : 2);
      }
      if (i >= 31) {
        output.textContent = t('Cây vượt quá 5 tầng. Hãy đổi thứ tự chèn.', 'Tree exceeds 5 levels. Change the insertion order.');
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
    if (!count.reportValidity()) return;
    const pool = Array.from({length:99}, (_,i) => i+1);
    const numbers = Array.from({length:Number(count.value)}, () =>
      pool.splice(Math.floor(Math.random()*pool.length), 1)[0]);
    if (!traversal) {
      // Assign sorted keys in inorder to generate a complete search tree.
      const sorted = numbers.slice().sort((a,b) => a-b);
      let next = 0;
      function fill(i) {
        if (i >= numbers.length) return;
        fill(2*i+1);
        numbers[i] = sorted[next++];
        fill(2*i+2);
      }
      fill(0);
    }
    setTree(numbers);
  };
  key.onchange = () => { setPlaying(false); buildFrames(); seek(0); };
  $('play').onclick = () => setPlaying(!timer);
  $('reset').onclick = () => { setPlaying(false); seek(0); };
  $('prev').onclick = () => { setPlaying(false); seek(Number(timeline.value)-1); };
  $('next').onclick = () => { setPlaying(false); seek(Number(timeline.value)+1); };
  timeline.oninput = () => { setPlaying(false); render(); };
  speed.oninput = () => {
    $('speed-value').textContent = speed.value + '×';
    if (timer) setPlaying(true);
  };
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
        speed.value = Number(speed.value) + Math.sign(data.delta)*0.25;
        speed.oninput();
    }
  });
  document.addEventListener('keydown', event => {
    if (event.target.matches('select,textarea,input[type=number]') || event.ctrlKey || event.metaKey || event.altKey) return;
    if (!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','c','C','-','=','Home','End','PageDown','PageUp'].includes(event.key)) return;
    event.preventDefault();
    parent.postMessage({type:'presentation-key', key:event.key, repeat:event.repeat}, '*');
  });
  fitSortPseudocode(code, code.closest('.panel'), controls);
  setTree(source);
  translate(language);
  exposeRemoteSimulation({timeline, code, isPlaying: () => Boolean(timer), seek, setPlaying, toggleCode});
}
