'use strict';

(() => {
  const $ = id => document.getElementById(id);
  const algorithm = new URLSearchParams(location.search).get('algorithm');
  const visitAt = ['Preorder', 'Inorder', 'Postorder'].indexOf(algorithm);
  const traversal = visitAt >= 0;
  const source = traversal ? treeExamples.binary :
    algorithm === 'Delete' ? treeExamples.deletion : treeExamples.bst;
  const key = $('key');
  const timeline = $('timeline');
  const code = $('code');
  const output = document.querySelector('output');
  const speed = $('speed');
  let frames = [], timer, language = 'vi';
  const t = (vi, en) => language === 'vi' ? vi : en;

  const programs = {
    Search: [
      'BST(node, key)',
      '    if node is null then',
      '        return None',
      '    if key < node.value then',
      '        return BST(node.left, key)',
      '    else if key > node.value then',
      '        return BST(node.right, key)',
      '    else',
      '        return node'
    ],
    Insert: [
      'InsertNode(ref treeN, newN)',
      '    if treeN = null then',
      '        treeN ← newN',
      '    else if newN.value < treeN.value then',
      '        InsertNode(treeN.left, newN)',
      '    else if newN.value > treeN.value then',
      '        InsertNode(treeN.right, newN)'
    ],
    Delete: [
      'DeleteNode(ref nodeD)',
      '    if nodeD.left = null then',
      '        nodeD ← nodeD.right',
      '    else if nodeD.right = null then',
      '        nodeD ← nodeD.left',
      '    else',
      '        ref temp ← nodeD.right',
      '        while temp.left ≠ null',
      '            rebind temp to temp.left',
      '        nodeD.value ← temp.value',
      '        DeleteNode(temp)'
    ]
  };
  if (traversal) {
    const lines = [algorithm + '(node.left)', algorithm + '(node.right)'];
    lines.splice(visitAt, 0, 'Visit(node)');
    programs[algorithm] = [algorithm + '(node)', '    if node = null then return',
      ...lines.map(line => '    ' + line)];
  }
  programs[algorithm].forEach((line, index) => {
    const row = document.createElement('div');
    row.className = 'code-line';
    const number = document.createElement('span');
    number.className = 'code-number';
    number.textContent = index + 1;
    row.append(number, ...highlightPseudocode(line));
    code.append(row);
  });

  // Store immutable snapshots so rewinding also undoes structural edits.
  function buildFrames() {
    const values = source.slice(), path = [], result = [];
    const target = Number(key.value);
    frames = [];
    function step(line, index, status = '') {
      frames.push({line, index, values: values.slice(), path: path.slice(), result: result.slice(), status});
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
          step(action + 3, i);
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
        step(5, i);
        descend(2*i+1);
      } else {
        step(6, i);
        if (target > values[i]) {
          step(7, i);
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
      step(6, i);
      path.push(i);
      let temp = right;
      step(7, temp);
      step(8, temp);
      while (values[2*temp+1] != null) {
        temp = 2*temp+1;
        step(9, temp);
        step(8, temp);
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

  function render() {
    const n = Number(timeline.value);
    const frame = frames[n];
    $('step-count').textContent = n + ' / ' + timeline.max;
    $('prev').disabled = n === 0;
    $('next').disabled = n === frames.length - 1;
    const tree = $('tree');
    const signature = frame.values.join(',');
    if (tree.dataset.values !== signature) {
      tree.innerHTML = treeDiagram(frame.values, [], true);
      tree.dataset.values = signature;
    }
    for (const node of tree.querySelectorAll('g')) {
      const i = Number(node.dataset.index);
      node.classList.toggle('visited', frame.path.includes(i));
      node.classList.toggle('current', i === frame.index);
    }
    Array.from(code.children).forEach((line, i) => line.classList.toggle('highlight', frame.line === i+1));
    const status = {
      found: t('Đã tìm thấy', 'Found'), missing: t('Không tìm thấy', 'Not found'),
      inserted: t('Đã chèn', 'Inserted'), duplicate: t('Đã tồn tại', 'Already present'),
      deleted: t('Đã xóa', 'Deleted')
    };
    const sequence = traversal ? frame.result : frame.path.map(i => source[i]);
    if (algorithm === 'Delete' && frame.status === 'deleted') sequence.length = 0;
    if (frame.status === 'inserted') sequence.push(Number(key.value));
    $('current').textContent = frame.status === 'null' ? t('Con trống', 'Null child') : t('Đang xét', 'Current');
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
      }, 700 / Number(speed.value));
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
    document.documentElement.lang = lang;
    $('visited').textContent = t('Đã thăm', 'Visited');
    $('operation').textContent = {
      Preorder: t('Tiền thứ tự', 'Preorder'), Inorder: t('Trung thứ tự', 'Inorder'),
      Postorder: t('Hậu thứ tự', 'Postorder'), Search: t('Tìm', 'Search'),
      Insert: t('Chèn', 'Insert'), Delete: t('Xóa', 'Delete')
    }[algorithm];
    $('key-label').textContent = t('khóa', 'key');
    $('pseudocodeToggle').textContent = t('Mã giả (C)', 'Pseudocode (C)');
    document.querySelector('.speed label').firstChild.data = t('Tốc độ ', 'Speed ');
    document.querySelector('.simulation-controls').setAttribute('aria-label', t('Điều khiển mô phỏng', 'Simulation controls'));
    label('prev', t('Bước trước', 'Previous step'));
    label('next', t('Bước tiếp theo', 'Next step'));
    label('reset', t('Về đầu', 'Reset'));
    label('timeline', t('Chọn bước', 'Seek'));
    playbackLabel();
    render();
  }

  if (traversal) key.hidden = $('key-label').hidden = true;
  else {
    const options = source.filter(v => v != null);
    if (algorithm !== 'Delete') options.push(9, 32, 45, 56, 70, 87);
    options.sort((a,b) => a-b).forEach(value => key.add(new Option(value, value)));
    key.value = {Search:50, Insert:45, Delete:66}[algorithm];
  }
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
    if (event.target === key || event.ctrlKey || event.metaKey || event.altKey) return;
    if (!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','c','C','-','=','Home','End','PageDown','PageUp'].includes(event.key)) return;
    event.preventDefault();
    parent.postMessage({type:'presentation-key', key:event.key, repeat:event.repeat}, '*');
  });
  buildFrames();
  translate(language);
  exposeRemoteSimulation({timeline, code, isPlaying: () => Boolean(timer), seek, setPlaying, toggleCode});
})();
