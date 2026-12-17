'use strict';

(() => {
  const deck = document.getElementById('deck');
  const p = (vi, en) => `<p data-vi="${vi}">${en}</p>`;
  const math = tex => `<span data-tex="${tex}"></span>`;
  const code = text => `<div class="pseudocode">${text}</div>`;

  function slide(vi, en, left, right = '') {
    const section = document.createElement('section');
    section.className = 'slide';
    section.dataset.title = en;
    section.dataset.viTitle = vi;
    section.dataset.sourceSlide = deck.children.length + 1;
    section.dataset.time = '—';
    section.innerHTML = left
      ? `<h2 data-vi="${vi}">${en}</h2><div class="tree-body"><div>${left}</div>${right}</div><span class="slide-page-number">${section.dataset.sourceSlide}</span>`
      : `<h1 data-vi="${vi}">${en}</h1><p class="authors">dung.phamtrung@phenikaa-uni.edu.vn</p>`;
    if (!left) section.classList.add('tree-cover');
    section.insertAdjacentHTML("beforeend", `<aside class="speaker-notes" data-vi="4. slide Tree.pptx, trang ${section.dataset.sourceSlide}">4. slide Tree.pptx, slide ${section.dataset.sourceSlide}</aside>`);
    deck.append(section);
    return section;
  }

  // Array positions identify nodes even when values repeat.
  function diagram(values, path = []) {
    const points = values.map((value, i) => {
      const level = Math.floor(Math.log2(i + 1));
      const width = 560 / 2 ** level;
      return [(i + 1.5 - 2 ** level) * width, 42 + level * 116];
    });
    let edges = '', nodes = '';
    values.forEach((value, i) => {
      if (value == null) return;
      const [x, y] = points[i];
      if (i) {
        const [a, b] = points[Math.floor((i - 1) / 2)];
        edges += `<line x1="${a}" y1="${b}" x2="${x}" y2="${y}"/>`;
      }
      nodes += `<g data-index="${i}" class="${path.includes(i) ? 'visited' : ''}"><circle cx="${x}" cy="${y}" r="29"/><text x="${x}" y="${y + 8}">${value}</text></g>`;
    });
    return `<svg viewBox="0 0 560 ${values.length > 15 ? 550 : 440}">${edges}${nodes}</svg>`;
  }

  function familyTree() {
    const people = [
      [420,66], [620,66], [148,232], [268,232], [772,232], [892,232],
      [78,398], [208,398], [338,398], [767,398], [897,398]
    ];
    const portraits = people.map(([x, y], i) => {
      const hair = i < 2 ? '#98a5ac' : i % 3 ? '#55392e' : '#30272b';
      const shirt = ['#187b80', '#bd6045', '#536da0', '#ad791d'][i % 4];
      return `<g transform="translate(${x} ${y})">
        <circle r="48"/>
        <path fill="${shirt}" d="M-32 32Q0 -7 32 32Q0 60 -32 32"/>
        <ellipse cy="-6" rx="24" ry="27" fill="#ffd4aa"/>
        <path fill="${hair}" d="${i % 2
          ? 'M-26 11Q-36 -37 0 -37Q32 -37 26 12L12 -21Q-3 -9 -20 -9Z'
          : 'M-24 -3Q-30 -39 0 -36Q29 -35 24 -4L15 -20Q-4 -13 -17 -18Z'}"/>
        <path d="M-9 -6v2M9 -6v2M-6 5Q0 11 6 5" stroke="#51372c" stroke-width="3" stroke-linecap="round" fill="none"/>
      </g>`;
    });
    return `<svg viewBox="0 0 1040 490">
      <path class="kinship" d="M420 66H620M520 66V158M268 232V158H772V232M148 232H268M772 232H892
        M208 232V398M78 398V325H338V398M832 232V325M767 398V325H897V398"/>
      ${portraits.join('')}
    </svg>`;
  }

  function directoryTree() {
    // Parent index, column, row and name. Files have no children.
    const entries = [
      [null,0,5,'C:/'], [0,1,2,'MyDocuments'], [0,1,5,'MyVideos'], [0,1,8,'MyPictures'],
      [1,2,0,'Maths'], [1,2,1,'English'], [1,2,3,'ComputerScience'], [1,2,5,'Timetable.doc'],
      [3,2,7,'Photos'], [3,2,9.5,'Cartoons'],
      [4,3,0,'Primary-numbers.txt'], [5,3,1,'Essay.doc'], [6,3,2,'Hello-world.py'],
      [6,3,3,'Space-invader.py'], [6,3,4,'Pacman.py'], [8,3,6,'sea.jpg'],
      [8,3,7,'house.jpg'], [8,3,8,'cat.jpg'], [9,3,9,'Mickey.png'], [9,3,10,'Bugs-bunny.png']
    ];
    const columns = [15, 210, 515, 850];
    const labelWidth = label => ({ "C:/": 31, MyDocuments: 133, MyPictures: 104, Maths: 58, English: 66, ComputerScience: 158, Photos: 64, Cartoons: 82 })[label];
    let links = '', icons = '';
    entries.forEach(([parent, column, row, name]) => {
      const x = columns[column], y = 25 + row * 44;
      if (parent !== null) {
        const [, col, r, label] = entries[parent];
        const start = columns[col] + 48 + labelWidth(label) + 10;
        links += `<path d="M${start} ${25 + r * 44}H${x - 36}V${y}H${x}"/>`;
      }
      const icon = name.includes('.')
        ? '<path fill="#dce9ef" stroke="#668293" d="M4 -15H21L30 -6V15H4Z M21 -15V-6H30 M10 0H24 M10 6H21"/>'
        : '<path fill="#bb8125" d="M0 12V-14H14L18 -10H35V12Z"/><path fill="#f4c055" d="M0 12L4 -6H39L35 12Z"/>';
      icons += `<g transform="translate(${x} ${y})">${icon}<text x="48" y="7">${name}</text></g>`;
    });
    return `<svg class="directory" viewBox="0 0 1140 490"><g fill="none" stroke="#829ba6" stroke-width="2">${links}</g>${icons}</svg>`;
  }

  function branchingTree(leafy) {
    const wood = [], leaves = [];
    function branch(x, y, angle, length, depth) {
      const a = x + length * Math.sin(angle), b = y - length * Math.cos(angle);
      wood.push(`<path stroke-width="${1.55 ** depth * 1.7}" d="M${x} ${y}Q${x} ${(y+b)/2} ${a} ${b}"/>`);
      if (depth > 0) {
        branch(a, b, angle * .72 - .54, length * .78, depth - 1);
        branch(a, b, angle * .72 + .54, length * .78, depth - 1);
      } else if (leafy) {
        for (const turn of [-65, 0, 65]) {
          const color = turn < 0 ? '#48865e' : turn ? '#85af56' : '#b1cd6a';
          leaves.push(`<path transform="translate(${a} ${b}) rotate(${angle*180/Math.PI+turn})"
            fill="${color}" d="M0 0Q-19 -16 0 -36Q19 -16 0 0"/>`);
        }
      }
    }
    branch(280, 452, 0, 108, 6);
    return `<svg viewBox="0 0 560 490"><g stroke="#825336" stroke-linecap="round" fill="none">${wood.join('')}</g>${leaves.join('')}</svg>`;
  }

  function generalTree(labels = false) {
    const levels = [
      [[0,260]], [[1,130,0],[2,260,0],[2,390,0]],
      [[3,48,0],[4,132,0],[7,226,0],[6,417,2],[5,518,2]],
      [[6,34,0],[6,130,2],[6,200,2],[6,270,2],[6,370,3],[6,440,3],[6,510,3]]
    ];
    let edges = '', nodes = '';
    levels.forEach((level, depth) => level.forEach(([value,x,parent]) => {
      const y = 42 + depth * 116;
      if (depth) edges += `<line x1="${levels[depth-1][parent][1]}" y1="${y-116}" x2="${x}" y2="${y}"/>`;
      nodes += `<circle cx="${x}" cy="${y}" r="28"/><text x="${x}" y="${y+8}">${value}</text>`;
    }));
    const captions = labels ? `
      <text x="340" y="50" data-vi="Gốc">Root</text>
      <text x="130" y="450" data-vi="Lá">Leaf</text>` : '';
    return `<svg viewBox="0 0 560 ${labels ? 470 : 440}">${edges}${nodes}${captions}</svg>`;
  }

  function arrayLinks() {
    let cells = '', arcs = '';
    for (let i = 0; i <= 10; i++) {
      const x = 30 + i * 50;
      cells += `<rect x="${x-25}" y="154" width="50" height="52" fill="#edf6f4" stroke="#73999b"/><text x="${x}" y="188">${i}</text>`;
      if (i >= 5) continue;
      const side = i === 1 || i === 2 ? 1 : -1;
      const y = 180 + side * 26;
      for (const offset of [1, 2]) {
        const end = 30 + (2*i + offset) * 50;
        const top = y + side * (end - x) * .48;
        arcs += `<g transform="translate(${end} ${y})" color="${offset === 1 ? '#478031' : '#176fa5'}">
          <path d="M${x-end} 0 C${x-end} ${top-y} 0 ${top-y} 0 0" stroke="currentColor" stroke-width="3" fill="none"/>
          <path d="M0 0l-6 ${side*12}h12Z" fill="currentColor"/></g>`;
      }
    }
    return `<svg viewBox="0 0 560 360">${cells}${arcs}</svg>`;
  }

  const binaryValues = [2,7,5,2,6,null,9,null,null,5,11,null,null,4];
  const binaryTree = diagram(binaryValues);

  function arrayTable(values) {
    const row = cells => '<tr>' + cells.map(v => `<td>${v ?? ''}</td>`).join('') + '</tr>';
    return `<table class="tree-array">${row(values)}${row(values.map((_, i) => i))}</table>`;
  }

  slide('Cây', 'Tree');
  slide('Cây gia phả', 'Family tree', familyTree());
  slide('Cây thư mục', 'Directory tree', directoryTree());
  slide('Cây tổ chức', 'Organizational chart', '<img src="assets/tree/image9.jpg" alt="">');
  slide('Từ thân cây đến các nhánh', 'From trunk to branches', branchingTree(true), branchingTree(false));
  slide('Cách biểu diễn cây', 'Representing a tree', branchingTree(false), binaryTree);
  slide('Khái niệm', 'Definition',
    p('Cây là cấu trúc dữ liệu phổ biến gồm các nút liên kết với nhau theo quan hệ cha con.',
      'A tree is a widely used data structure whose nodes are linked by parent–child relationships.'), generalTree());
  slide('Gốc và lá', 'Root and leaves', generalTree(true));
  slide('Cây nhị phân', 'Binary trees',
    `<p><span data-vi="Trong cây nhị phân, mỗi nút có tối đa hai nút con,">Each node in a binary tree has at most two children,</span><br>
      <span data-vi="gồm một nút con trái và một nút con phải.">one on the left and one on the right.</span></p>`, binaryTree);
  slide('Lưu trữ bằng con trỏ', 'Pointer representation',
    `<pre class="node-code" translate="no"><code lang="en">typedef struct Node {
    struct Node *left;
    int value;
    struct Node *right;
} Node;</code></pre>
    <table class="node-fields" translate="no">
      <thead><tr><th>left</th><th>value</th><th>right</th></tr></thead>
      <tbody><tr><td>NULL</td><td>11</td><td>NULL</td></tr></tbody>
    </table>`, diagram(binaryValues, [10]));

  for (const base of [1, 0]) {
    slide('Lưu trữ bằng mảng', 'Array representation',
      p('Với nút cha ở vị trí', 'For a parent at index') + math('n') +
      p('Vị trí con trái', 'Left child index') + math(base ? '2n' : '2n+1') +
      p('Vị trí con phải', 'Right child index') + math(base ? '2n+1' : '2n+2') +
      p('Với nút con ở vị trí', 'For a child at index') + math('n') +
      p('Vị trí nút cha', 'Parent index') + math(base ? '\\lfloor n/2 \\rfloor' : '\\lfloor (n-1)/2 \\rfloor'),
      base ? diagram([1,2,3,4,5,6,7]) : arrayLinks());
  }
  slide('Lưu trữ bằng mảng', 'Array representation', binaryTree + arrayTable(binaryValues));

  function trace(vi, en, values, order, intro) {
    const section = slide(vi, en, intro +
      '<button data-vi="Bước tiếp">Next step</button> <button data-vi="Làm lại">Reset</button><output aria-live="polite"></output>',
      diagram(values));
    const [next, reset] = section.querySelectorAll('button');
    let count = 0;
    function show(n) {
      count = n;
      next.disabled = count === order.length;
      const visited = order.slice(0, count);
      for (const node of section.querySelectorAll('g')) {
        const index = Number(node.dataset.index);
        node.classList.toggle('visited', visited.includes(index));
        node.classList.toggle('current', visited.at(-1) === index);
      }
      section.querySelector('output').textContent = visited.map(i => values[i]).join(' → ');
    }
    next.onclick = () => show(count + 1);
    reset.onclick = () => show(0);
  }

  const letters = [...'ABCDEFG'];
  for (const [position, vi, en, order] of [
    [0, 'tiền thứ tự', 'Preorder', [0,1,3,4,2,5,6]],
    [1, 'trung thứ tự', 'Inorder', [3,1,4,0,5,2,6]],
    [2, 'hậu thứ tự', 'Postorder', [3,4,1,7,8,5,6,2,0]]
  ]) {
    const steps = [en + '(node.left)', en + '(node.right)'];
    steps.splice(position, 0, 'Visit(node)');
    slide('Duyệt ' + vi, en + ' traversal',
      code(en + '(node)\n    if node = null then return\n    ' + steps.join('\n    ')) +
      '<p>' + ['2 7 2 6 5 11 5 9 4', '2 7 5 6 11 2 5 4 9', '2 5 11 6 7 4 9 5 2'][position] + '</p>', binaryTree);
    if (!position) {
      const array = [34,17,66,null,68,71,null,null];
      const calls = [0,1,3,4,9,10,2,5,11,12,6];
      const example = slide('Duyệt tiền thứ tự', 'Preorder traversal',
        math('\\mathrm{Max}=8') +
        '<div class="call"></div><button data-vi="Bước tiếp">Next step</button> <button data-vi="Làm lại">Reset</button><output aria-live="polite"></output>',
        '<div>' + diagram(array) + arrayTable(array) + '</div>');
      const [next, reset] = example.querySelectorAll('button');
      let step = 0;
      function call(index) {
        step = index;
        const i = calls[index];
        example.querySelector('.call').innerHTML = code(`pre_order(${i})
    if ${math(i + ' < \\mathrm{Max}')} and Arr[${i}] ≠ null
        Visit(Arr[${i}])
        pre_order(${math('2 \\cdot ' + i + '+1')})
        pre_order(${math('2 \\cdot ' + i + '+2')})`);
        window.renderPresentationMath?.(example.querySelector('.call'));
        example.querySelectorAll('g').forEach(node => node.classList.toggle('current', +node.dataset.index === i));
        example.querySelector('output').textContent = calls.slice(0,index+1).map(k => array[k]).filter(v => v != null).join(' → ');
        next.disabled = index === calls.length - 1;
      }
      next.onclick = () => call(step + 1);
      reset.onclick = () => call(0);
      call(0);
    }
    const values = letters.slice();
    if (position === 2) {
      values[11] = 'X';
      values[12] = 'U';
    }
    trace('Duyệt ' + vi, en + ' traversal', values, order.map(i => i > 6 ? i + 4 : i), '');
  }

  const bst = [34,17,66,null,25,50,71,null,null,null,null,null,null,68,94];
  const bstTitle = ['Cây nhị phân tìm kiếm', 'Binary search trees'];
  const buildTitle = ['Xây dựng cây nhị phân tìm kiếm', 'Building a binary search tree'];
  slide(...bstTitle,
    p('Cây nhị phân tìm kiếm (BST) là cây nhị phân có tính chất sau ở mỗi nút.',
      'In a binary search tree (BST), the following properties hold at every node.') +
    p('Mọi giá trị trong cây con trái đều nhỏ hơn giá trị của nút.',
      'Every value in the left subtree is less than the node’s value.') +
    p('Mọi giá trị trong cây con phải đều lớn hơn hoặc bằng giá trị của nút.',
      'Every value in the right subtree is greater than or equal to the node’s value.'), diagram(bst));
  trace(...bstTitle, bst, [0,2,5],
    math('\\mathrm{key}=50') + code(`BST(node, key)
    if node is null then
        return None
    if key &lt; node.value then
        return BST(node.left, key)
    else if key &gt; node.value then
        return BST(node.right, key)
    else
        return node`));
  const inserted = bst.slice();
  inserted[11] = 45;
  slide(...buildTitle,
    code(`InsertNode(ref treeN, newN)
    if treeN = null then
        treeN ← newN
    else if newN.value &lt; treeN.value then
        InsertNode(treeN.left, newN)
    else if newN.value &gt; treeN.value then
        InsertNode(treeN.right, newN)`), diagram(inserted,[0,2,5,11]));
  slide(...buildTitle,
    '<p>45, 47, 36, 31, 29, 48, 9, 73, 32, 46</p><p>34, 47, 50, 11, 87, 85, 91, 71, 32</p>');
  const deletion = inserted.slice();
  deletion[12] = 56;
  deletion[28] = 70;
  slide(...buildTitle,
    p('Xóa nút lá', 'Delete a leaf') +
    p('Xóa nút có một con', 'Delete a node with one child') +
    p('Xóa nút có hai con', 'Delete a node with two children') +
    '<ul><li data-vi="Nút trái nhất của cây con phải">Leftmost node in the right subtree</li>' +
    '<li data-vi="Nút phải nhất của cây con trái">Rightmost node in the left subtree</li></ul>', diagram(deletion));
  slide('Xóa nút', 'Node deletion',
    code(`DeleteNode(ref nodeD)
    if nodeD.left = null then
        nodeD ← nodeD.right
    else if nodeD.right = null then
        nodeD ← nodeD.left
    else
        ref temp ← nodeD.right
        while temp.left ≠ null
            rebind temp to temp.left
        nodeD.value ← temp.value
        DeleteNode(temp)`));
  slide('So sánh độ phức tạp', 'Time complexity comparison',
    p('Tìm kiếm tuần tự', 'Linear search') + math('O(n)') +
    p('Cây nhị phân tìm kiếm', 'Binary search tree') +
    '<div class="bst-cost">' + p('Xây dựng cây', 'Construction') + math('O(n \\log n)') +
    p('Tìm kiếm', 'Search') + math('O(\\log n)') + '</div>');

  startPresentation({beforeStart: initPresentationSections});
})();
