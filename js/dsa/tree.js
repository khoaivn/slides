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
      ? `<h2 data-vi="${vi}">${en}</h2><div class="tree-body"><div>${left}</div>${right}</div>`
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
    return `<svg viewBox="0 0 560 440">${edges}${nodes}</svg>`;
  }

  function familyTree() {
    const people = [
      [420, 66, 'Ông', 'Grandfather'], [620, 66, 'Bà', 'Grandmother'],
      [148, 232, 'Mẹ', 'Mother'], [268, 232, 'Bố', 'Father'],
      [772, 232, 'Cô', 'Aunt'], [892, 232, 'Chú', 'Uncle'],
      [78, 398, 'An'], [208, 398, 'Bình'], [338, 398, 'Chi'],
      [767, 398, 'Dũng'], [897, 398, 'Hà']
    ];
    const portraits = people.map(([x, y, vi, en], i) => {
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
        <text y="78" data-vi="${vi}">${en || vi}</text>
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

  function generalTree() {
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
    return `<svg viewBox="0 0 560 440">${edges}${nodes}</svg>`;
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

  const binaryTree = diagram([2,7,5,2,6,null,9,null,null,5,11,null,null,4]);

  slide('Cây', 'Trees');
  slide('Cây gia phả', 'Family tree', familyTree());
  slide('Cây thư mục', 'Directory tree', directoryTree());
  slide('Sơ đồ tổ chức', 'Organizational chart', '<img src="assets/tree/image9.jpg" alt="">');
  slide('Từ thân cây đến các nhánh', 'From trunk to branches', branchingTree(true), branchingTree(false));
  slide('Cách biểu diễn cây', 'Representing a tree', branchingTree(false), binaryTree);
  slide('Cây là gì?', 'What is a tree?',
    p('Cây gồm các nút nối với nhau bằng các cạnh theo quan hệ cha và con.',
      'A tree consists of nodes connected by edges between parents and children.') +
    p('Mỗi nút ngoài gốc có đúng một nút cha. Từ gốc đến mỗi nút chỉ có một đường đi đơn.',
      'Every node except the root has one parent. A unique simple path connects the root to each node.'), generalTree());
  slide('Nút gốc và nút lá', 'Root and leaf nodes',
    p('Nút gốc không có cha. Trong hình, nút 0 là gốc.', 'The root has no parent. Here, node 0 is the root.') +
    p('Nút lá không có con. Nút 4 là một lá dù nó không nằm ở tầng cuối.',
      'A leaf has no children. Node 4 is a leaf even though it is above the bottom level.'), generalTree());
  slide('Cây nhị phân', 'Binary trees',
    p('Mỗi nút có tối đa hai con. Ta phân biệt con trái và con phải.',
      'Each node has at most two children, distinguished as left and right.') +
    p('Nút gốc 2 có con trái là 7 và con phải là 5.', 'Root 2 has left child 7 and right child 5.'), binaryTree);
  slide('Lưu trữ bằng con trỏ', 'Pointer representation',
    p('Mỗi nút lưu một giá trị và hai con trỏ. Con trỏ rỗng cho biết nút con tương ứng không tồn tại.',
      'Each node holds a value and two pointers. A null pointer indicates a missing child.') +
    code('record Node\n    value: integer\n    left: pointer to Node\n    right: pointer to Node'), binaryTree);

  for (const base of [1, 0]) {
    slide('Mảng đánh chỉ số từ ' + base, 'Array indexing from ' + base,
      p('Với nút ở vị trí n, ta tính chỉ số của các nút liên quan như sau.',
        'For a node at index n, the related indices are') +
      p('Con trái', 'Left child') + math(base ? '2n' : '2n+1') +
      p('Con phải', 'Right child') + math(base ? '2n+1' : '2n+2') +
      p('Nút cha (trừ trường hợp nút gốc)', 'Parent (except for the root)') +
      math(base ? '\\lfloor n/2 \\rfloor' : '\\lfloor (n-1)/2 \\rfloor'),
      base ? diagram([1,2,3,4,5,6,7]) : arrayLinks());
  }
  slide('Vị trí trống trong mảng', 'Empty array positions',
    p('Nút 5 ở vị trí 2 chỉ có con phải. Ta để trống vị trí 5 và lưu nút 9 ở vị trí 6.',
      'Node 5 at index 2 has only a right child. We leave index 5 empty and store node 9 at index 6.') +
    p('Mảng bắt đầu từ chỉ số 0.', 'The array starts at index 0.') +
    '<p>[2, 7, 5, 2, 6, ∅, 9, ∅, ∅, 5, 11, ∅, ∅, 4]</p>', binaryTree);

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
      p(['Thăm nút trước khi duyệt hai cây con.', 'Thăm nút sau cây con trái và trước cây con phải.', 'Thăm nút sau khi duyệt cả hai cây con.'][position],
        ['Visit the node before both subtrees.', 'Visit the node between the left and right subtrees.', 'Visit the node after both subtrees.'][position]) +
      code(en + '(node)\n    if node = null then return\n    ' + steps.join('\n    ')), binaryTree);
    if (!position) {
      slide('Duyệt tiền thứ tự trên mảng', 'Preorder traversal on an array',
        p('Bắt đầu ở chỉ số 0. Bỏ qua các vị trí trống hoặc ngoài mảng.', 'Start at index 0. Skip empty positions and indices beyond the array.') +
        code(`Preorder(i)
    if ${math("i \\geq ")}length(A) or A[i] = null
        return
    Visit(A[i])
    Preorder(${math('2i+1')})
    Preorder(${math('2i+2')})`) +
        '<p>34 → 17 → 68 → 66 → 71</p>', diagram([34,17,66,null,68,71]));
    }
    const values = letters.slice();
    if (position === 2) {
      values[11] = 'X';
      values[12] = 'U';
    }
    trace('Thực hành duyệt ' + vi, en + ' practice', values,
      order.map(i => i > 6 ? i + 4 : i),
      p('Bắt đầu từ A. Hãy dự đoán nút tiếp theo trước mỗi bước.', 'Start at A. Predict the next node before each step.'));
  }

  const bst = [34,17,66,null,25,50,71,null,null,null,null,null,null,68,94];
  slide('Cây nhị phân tìm kiếm (BST)', 'Binary search trees (BSTs)',
    p('Với mỗi nút, mọi khóa trong cây con trái đều nhỏ hơn khóa của nút đó.',
      'At each node, every key in the left subtree is smaller than the node’s key.') +
    p('Theo quy ước ở đây, mọi khóa trong cây con phải đều lớn hơn hoặc bằng khóa của nút.',
      'In this implementation, every key in the right subtree is greater than or equal to the node’s key.'), diagram(bst));
  trace('Tìm khóa 68', 'Searching for 68', bst, [0,2,6,13],
    code(`Search(node, key)
    while node ≠ null
        if key = node.key then return node
        if key &lt; node.key
            node ← node.left
        else
            node ← node.right
    return null`));
  const inserted = bst.slice();
  inserted[11] = 45;
  slide('Chèn khóa 45', 'Inserting 45',
    p('Từ 34, đi sang phải đến 66 rồi sang trái đến 50. Chèn 45 vào vị trí con trái còn trống của 50.',
      'From 34, go right to 66 and left to 50. Insert 45 as the missing left child of 50.') +
    code(`Insert(t, k)
    if t = null then return Node(k)
    if k &lt; t.key
        t.left ← Insert(t.left, k)
    else
        t.right ← Insert(t.right, k)
    return t`), diagram(inserted,[0,2,5,11]));
  slide('Bài tập xây dựng cây tìm kiếm', 'Building a search tree',
    p('Với mỗi dãy, hãy bắt đầu từ cây rỗng và chèn lần lượt từng khóa từ trái sang phải.',
      'For each sequence, start with an empty tree and insert the keys from left to right.') +
    '<p>45, 47, 36, 31, 29, 48, 9, 73, 32, 46</p><p>34, 47, 50, 11, 87, 85, 91, 71, 32</p>' +
    p('Duyệt trung thứ tự để kiểm tra xem các khóa có tăng dần không.', 'Check that an inorder traversal yields the keys in ascending order.'));
  slide('Ba trường hợp xóa nút', 'Three deletion cases',
    p('Nút lá 25 có thể xóa trực tiếp.', 'Remove leaf 25 directly.') +
    p('Nút 17 chỉ có một con. Khi xóa 17, nối 34 với 25.', 'Node 17 has one child. To delete 17, link 34 to 25.') +
    p('Nút 34 có hai con. Thay khóa 34 bằng khóa nhỏ nhất trong cây con phải là 45, rồi xóa nút 45 cũ.',
      'Node 34 has two children. Replace 34 with 45, the smallest key in the right subtree, then remove the original 45.'), diagram(inserted,[0,11]));
  slide('Thuật toán xóa nút', 'Deletion algorithm',
    code(`Delete(t, k)
    if t = null then return null
    if k &lt; t.key
        t.left ← Delete(t.left, k)
    else if k &gt; t.key
        t.right ← Delete(t.right, k)
    else
        if t.left = null then return t.right
        if t.right = null then return t.left
        t.key ← Minimum(t.right).key
        t.right ← Delete(t.right, t.key)
    return t`),
    '<div>' + p('Hàm trả về gốc mới của cây con sau khi xóa.', 'The function returns the new subtree root after deletion.') +
    p('Để tìm khóa nhỏ nhất, đi theo các con trái cho đến khi không còn con trái.', 'To find the minimum, follow left children until there is no left child.') + '</div>');
  slide('So sánh độ phức tạp', 'Time complexity',
    p('Tìm tuần tự trong n phần tử có thể phải kiểm tra cả n phần tử.', 'A linear search may inspect all n elements.') +
    math('O(n)') + p('Trên cây tìm kiếm có chiều cao h, mỗi lần so sánh chỉ cần đi xuống một nhánh.', 'In a search tree of height h, each comparison follows a single branch.') + math('O(h+1)'),
    '<div>' + p('Nếu cây luôn cân bằng, chi phí tìm kiếm và xây dựng bằng n lần chèn lần lượt là', 'When the tree stays balanced, search and construction by n insertions respectively cost') +
    math('O(\\log n),\\quad O(n\\log n)') +
    p('Nếu chèn các khóa tăng dần vào BST không tự cân bằng, cây có thể lệch hẳn sang phải. Khi đó, chi phí tương ứng là', 'Inserting sorted keys into an ordinary BST can produce a right chain. The corresponding worst-case costs are') +
    math('O(n),\\quad O(n^2)') + '</div>');

  startPresentation({beforeStart: initPresentationSections});
})();
