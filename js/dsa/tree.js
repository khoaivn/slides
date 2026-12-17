'use strict';

(() => {
  const deck = document.getElementById('deck');
  const p = (vi, en) => `<p data-vi="${vi}">${en}</p>`;
  const math = tex => `<span data-tex="${tex}"></span>`;

  function slide(vi, en, left, right = '') {
    const section = document.createElement('section');
    section.className = 'slide';
    section.dataset.title = en;
    section.dataset.viTitle = vi;
    section.dataset.sourceSlide = deck.children.length + 1;
    section.dataset.time = '—';
    section.innerHTML = left
      ? `<h2 data-vi="${vi}">${en}</h2><div class="tree-body"><div>${typeof left === 'string' ? left : ''}</div>${right}</div><span class="slide-page-number">${section.dataset.sourceSlide}</span>`
      : `<h1 data-vi="${vi}">${en}</h1><p class="authors">dung.phamtrung@phenikaa-uni.edu.vn</p>`;
    if (!left) section.classList.add('tree-cover');
    if (left instanceof HTMLIFrameElement) {
      section.classList.add('tree-simulation-slide');
      section.querySelector('.tree-body').replaceWith(left);
    }
    section.insertAdjacentHTML("beforeend", `<aside class="speaker-notes" data-vi="4. slide Tree.pptx, trang ${section.dataset.sourceSlide}">4. slide Tree.pptx, slide ${section.dataset.sourceSlide}</aside>`);
    deck.append(section);
    return section;
  }

  const diagram = treeDiagram;

  function simulation(vi, en, algorithm) {
    const frame = document.createElement('iframe');
    frame.className = 'sort-simulation';
    frame.src = 'assets/tree/simulation.html?v=39&algorithm=' + algorithm;
    frame.title = en;
    frame.dataset.viLabel = vi;
    frame.setAttribute('aria-label', en);
    slide(vi, en, frame);
  }

  document.addEventListener('slidechange', () => {
    for (const frame of deck.querySelectorAll('.tree-simulation-slide:not(.active) iframe')) {
      frame.contentWindow?.postMessage({type: 'selection-pause'}, location.protocol === 'file:' ? '*' : location.origin);
    }
  });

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

  function organizationChart() {
    // Coordinates are in the slide's fixed 1200 × 550 drawing area.
    const boxes = [], links = [];
    function unit(x, y, width, height, vi, en, type = '') {
      boxes.push(`<div class="org-unit ${type}" style="left:${x}px;top:${y}px;width:${width}px;height:${height}px">
        <span data-vi="${vi}">${en}</span></div>`);
      return {center: x + width / 2, top: y, bottom: y + height};
    }
    function branch(parent, children) {
      const start = parent ? parent.bottom : 0;
      const center = parent ? parent.center : 600;
      const fork = children[0].top - (parent ? (children[0].top - start) / 2 : 13);
      const ends = [center, ...children.map(child => child.center)];
      if (parent) links.push(`<path d="M${center} ${start}V${fork}"/>`);
      links.push(`<path d="M${Math.min(...ends)} ${fork}H${Math.max(...ends)}"/>`);
      for (const child of children) {
        links.push(`<path d="M${child.center} ${fork}V${child.top}" marker-end="url(#org-arrow)"/>`);
      }
    }

    unit(454, 0, 292, 36, 'Bộ Quốc phòng', 'Ministry of National Defence', 'org-root');
    unit(312, 49, 266, 34, 'Bộ Tổng Tham mưu', 'General Staff', 'org-staff');
    unit(622, 49, 266, 34, 'Tổng cục Chính trị', 'General Department of Politics', 'org-staff');
    links.push('<path d="M600 36V487"/><path d="M600 66H578" marker-end="url(#org-arrow)"/><path d="M600 66H622" marker-end="url(#org-arrow)"/>');
    branch(null, [
      unit(12, 107, 276, 39, 'Tổng cục Hậu cần', 'General Department of Logistics'),
      unit(296, 107, 282, 39, 'Tổng cục Kỹ thuật', 'General Department of Technology'),
      unit(622, 107, 282, 39, 'Tổng cục Công nghiệp quốc phòng', 'General Department of Defence Industry'),
      unit(912, 107, 276, 39, 'Tổng cục Tình báo quốc phòng', 'General Department of Defence Intelligence')
    ]);

    const group = (x, width, vi, en) => unit(x, 166, width, 58, vi, en, 'org-group');
    const regions = group(0, 202, 'Các quân khu (1, 2, 3, 4, 5, 7, 9)', 'Military regions (1, 2, 3, 4, 5, 7, 9)');
    const corps = group(210, 184, 'Các quân đoàn (1, 2, 3, 4)', 'Army corps (1, 2, 3, 4)');
    const arms = group(402, 176, 'Các binh chủng PB, ĐC, TTG, CB, TTLL, HH', 'Artillery, special forces, armour, engineers, signals, chemical corps');
    const air = group(622, 162, 'Quân chủng Phòng không – Không quân', 'Air Defence and Air Force');
    const navy = group(792, 115, 'Quân chủng Hải quân', 'Navy');
    const border = group(915, 127, 'BTL Bộ đội Biên phòng', 'Border Guard Command');
    const cyber = group(1050, 150, 'BTL Tác chiến không gian mạng', 'Cyberspace Operations Command');
    branch(null, [regions, corps, arms, air, navy, border, cyber]);

    const child = (x, width, vi, en) => unit(x, 244, width, 57, vi, en);
    const brigade = (x, width) => child(x, width, 'Lữ đoàn', 'Brigade');
    const division = (x, width) => child(x, width, 'Sư đoàn', 'Division');
    const province = child(65, 72, 'Bộ CHQS tỉnh, TP', 'Provincial military command');
    branch(regions, [brigade(0, 61), province, division(141, 61)]);
    branch(province, [unit(30, 321, 142, 48, 'Ban CHQS huyện, quận', 'District military command')]);
    branch(corps, [brigade(210, 74), division(288, 106)]);
    [['Trung đoàn','Regiment'], ['Tiểu đoàn','Battalion'], ['Đại đội','Company'],
      ['Trung đội','Platoon'], ['Tiểu đội','Squad']].forEach(([vi,en], i) => {
      unit(288, 300 + 30*i, 106, 31, vi, en);
    });
    branch(arms, [brigade(438, 104)]);
    branch(air, [division(608, 60), brigade(672, 56), child(732, 70, 'Trung đoàn', 'Regiment')]);
    const zone = child(806, 84, 'Vùng Hải quân', 'Naval region');
    branch(navy, [zone, brigade(894, 58)]);
    branch(zone, [unit(774, 321, 74, 65, 'Tiểu đoàn', 'Battalion'), unit(852, 321, 66, 65, 'Lữ đoàn', 'Brigade')]);
    const guards = child(956, 108, 'Biên phòng tỉnh, TP', 'Provincial border guard');
    branch(border, [guards]);
    branch(guards, [
      unit(924, 321, 78, 72, 'Hải đoàn biên phòng', 'Border guard flotilla'),
      unit(1006, 321, 78, 72, 'Đồn biên phòng', 'Border guard station'),
      unit(1088, 321, 78, 72, 'Hải đội biên phòng', 'Border guard squadron')
    ]);
    branch(cyber, [child(1068, 68, 'Trung tâm', 'Centre'), brigade(1140, 60)]);

    branch(null, [
      ['Các học viện, nhà trường', 'Academies and schools'],
      ['Các viện nghiên cứu', 'Research institutes'],
      ['Các cơ quan trực thuộc', 'Subordinate agencies'],
      ['Các cục chức năng', 'Functional departments'],
      ['Các đơn vị kinh tế', 'Economic units']
    ].map(([vi,en], i) => unit(104 + 200*i, 500, 192, 46, vi, en)));

    return `<div class="org-chart">
      <svg viewBox="0 0 1200 550" aria-hidden="true">
        <defs><marker id="org-arrow" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path fill="#526472" stroke="none" d="M0 0L8 4L0 8L2 4Z"/>
        </marker></defs>
        ${links.join('')}
      </svg>
      ${boxes.join('')}
    </div>`;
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

  const binaryValues = treeExamples.binary;
  const binaryTree = diagram(binaryValues);

  function arrayTable(values) {
    const row = cells => '<tr>' + cells.map(v => `<td>${v ?? ''}</td>`).join('') + '</tr>';
    return `<table class="tree-array">${row(values)}${row(values.map((_, i) => i))}</table>`;
  }

  slide('Cây', 'Tree');
  slide('Cây gia phả', 'Family tree', familyTree());
  slide('Cây thư mục', 'Directory tree', directoryTree());
  slide('Cây tổ chức', 'Organizational chart', organizationChart());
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

  // The original PowerPoint uses a 960 × 600 canvas. Each entry is one click,
  // including the connector that appears with the corresponding recursive call.
  function preorderExample() {
    const values = [34, 17, 66, null, 68, 71, null, null];
    function call(i, x, y, width, link = '') {
      const gap = i < 3 ? ' ' : '';
      const fn = '<tspan fill="#795e26">pre_order</tspan>';
      const arr = '<tspan fill="#001080">Arr</tspan>';
      const num = n => `<tspan fill="#098658">${n}</tspan>`;
      const lines = [
        `<tspan fill="blue">void</tspan> ${fn}(<tspan fill="blue">${i}</tspan>)`,
        `  <tspan fill="#af00db">if</tspan> (${i}${gap}&lt;${gap}Max${gap}&amp;&amp;${gap}${arr}[${i}]${gap}!=${gap}Null)`,
        `    <tspan fill="#795e26">printf</tspan>(${arr}[${i}])`,
        ...[1, 2].map(offset => `    ${fn}(${num(2)} * ${i} + ${num(offset)})`)
      ];
      return `${link ? `<path d="${link}" stroke="#009688" fill="none"/>` : ''}
        <g class="pseudocode" transform="translate(${x} ${y})">
          <rect width="${width}" height="121.2" stroke="#009688" fill="none"/>
          ${lines.map((line, n) => `<text x="9.6" y="${24 + 20.4*n}">${line}</text>`).join('')}
        </g>`;
    }
    const print = (i, x) => `<text class="preorder-result" x="${x}" y="586">${values[i]}</text>`;
    const steps = [
      call(0, 109.09, 0, 266.33),
      print(0, 219.25),
      call(1, 3.85, 148.83, 250.58, 'M142.43 85.11L129.14 148.83'),
      print(1, 349.6),
      call(3, 17.52, 287.14, 214.33, 'M37.64 232.46C37.64 269 3.6 260 3.6 287S3.6 347.74 17.52 347.74'),
      call(4, 245.5, 287.14, 208.25, 'M187.46 254.58L349.63 287.15'),
      print(4, 480),
      call(9, 17.52, 425.46, 208.25, 'M280.76 376.36L121.64 425.46'),
      call(10, 231.85, 425.46, 221.92, 'M442.59 391.26C442.59 411 464 403 464 422V466Q464 486.06 453.77 486.06'),
      call(2, 433.32, 148.83, 266.33, 'M293.86 106.41L566.49 148.84'),
      print(2, 610.4),
      call(5, 472, 287.14, 208.25, 'M467.4 234.1Q467.4 347.74 472 347.74'),
      print(5, 740.75),
      call(11, 472, 425.46, 221.92, 'M659.3 369.9C659.3 385 696 375 696 405V468Q696 486.06 693.92 486.06'),
      call(12, 712.15, 425.46, 227.56, 'M654.93 391.66Q825.92 391.66 825.92 425.46'),
      call(6, 699.65, 287.14, 208.25, 'M617.2 251.3L803.78 287.14')
    ];
    const cells = values.map((v, i) => `
      <g transform="translate(${399.31 + 46.26*i} 2.49)">
        <rect width="46.26" height="40.15" fill="none" stroke="black"/>
        <text x="23.13" y="27" font-size="${v == null ? 17.33 : 18.67}">${v ?? 'null'}</text>
        <text x="23.13" y="62" font-size="13.33" fill="#611bb8">${i}</text>
      </g>`).join('');
    const nodes = [[842,64,0],[776,160,1],[935,159,2],[823,262,4],[916,262,5]];
    const graphic = `<svg class="preorder-example" viewBox="0 0 960 600" translate="no">
      <g text-anchor="middle" fill="#009688">
        ${cells}
        <text x="720" y="107" font-size="24">Max = 8</text>
        <path stroke="black" stroke-width="2" fill="none" d="M823 262L776 160L842 64L935 159L916 262"/>
        ${nodes.map(([x,y,i]) => `<circle cx="${x}" cy="${y}" r="19" fill="#70e1ce"/>
          <text x="${x}" y="${y+5}" fill="white" font-size="15">${values[i]}</text>`).join('')}
      </g>
      <rect x="110.88" y="555.94" width="738.24" height="44" rx="7.3" stroke="black" fill="none"/>
      ${steps.map(content => `<g class="preorder-step">${content}</g>`).join('')}
    </svg>`;
    const index = deck.children.length;
    const example = slide('Duyệt tiền thứ tự', 'Preorder traversal', graphic);
    example.querySelector('h2').remove();
    example.querySelector('.tree-body').replaceWith(example.querySelector('svg'));
    const groups = example.querySelectorAll('.preorder-step');
    function reveal(count) {
      groups.forEach((group, n) => group.classList.toggle('revealed', n < count));
    }
    window.presentationStep = (from, to) => {
      if (from !== index || Math.abs(to - from) !== 1) return false;
      const count = window.deckRemote.step() + to - from;
      if (count < 0 || count > groups.length) return false;
      reveal(count);
      return true;
    };
    example.addEventListener('click', () => window.deckRemote.go(index + 1));
    document.addEventListener('slidechange', () => {
      if (!example.classList.contains('active')) reveal(0);
    });
  }

  const letters = [...'ABCDEFG'];
  for (const [position, vi, en, order] of [
    [0, 'tiền thứ tự', 'Preorder', [0,1,3,4,2,5,6]],
    [1, 'trung thứ tự', 'Inorder', [3,1,4,0,5,2,6]],
    [2, 'hậu thứ tự', 'Postorder', [3,4,1,7,8,5,6,2,0]]
  ]) {
    simulation('Duyệt ' + vi, en + ' traversal', en);
    if (!position) preorderExample();
    const values = letters.slice();
    if (position === 2) {
      values[11] = 'X';
      values[12] = 'U';
    }
    trace('Duyệt ' + vi, en + ' traversal', values, order.map(i => i > 6 ? i + 4 : i), '');
  }

  const bst = treeExamples.bst;
  const bstTitle = ['Cây nhị phân tìm kiếm', 'Binary search trees'];
  const buildTitle = ['Xây dựng cây nhị phân tìm kiếm', 'Building a binary search tree'];
  slide(...bstTitle,
    p('Cây nhị phân tìm kiếm (BST) là cây nhị phân có tính chất sau ở mỗi nút.',
      'In a binary search tree (BST), the following properties hold at every node.') +
    p('Mọi giá trị trong cây con trái đều nhỏ hơn giá trị của nút.',
      'Every value in the left subtree is less than the node’s value.') +
    p('Mọi giá trị trong cây con phải đều lớn hơn hoặc bằng giá trị của nút.',
      'Every value in the right subtree is greater than or equal to the node’s value.'), diagram(bst));
  simulation('Tìm kiếm trên cây BST', 'Binary search tree lookup', 'Search');
  simulation('Chèn nút vào cây tìm kiếm', 'Binary search tree insertion', 'Insert');
  slide(...buildTitle,
    '<p>45, 47, 36, 31, 29, 48, 9, 73, 32, 46</p><p>34, 47, 50, 11, 87, 85, 91, 71, 32</p>');
  const deletion = treeExamples.deletion;
  slide(...buildTitle,
    p('Xóa nút lá', 'Delete a leaf') +
    p('Xóa nút có một con', 'Delete a node with one child') +
    p('Xóa nút có hai con', 'Delete a node with two children') +
    '<ul><li data-vi="Nút trái nhất của cây con phải">Leftmost node in the right subtree</li>' +
    '<li data-vi="Nút phải nhất của cây con trái">Rightmost node in the left subtree</li></ul>', diagram(deletion));
  simulation('Xóa nút', 'Node deletion', 'Delete');
  slide('So sánh độ phức tạp', 'Time complexity comparison',
    p('Tìm kiếm tuần tự', 'Linear search') + math('O(n)') +
    p('Cây nhị phân tìm kiếm', 'Binary search tree') +
    '<div class="bst-cost">' + p('Xây dựng cây', 'Construction') + math('O(n \\log n)') +
    p('Tìm kiếm', 'Search') + math('O(\\log n)') + '</div>');

  startPresentation({beforeStart: initPresentationSections});
})();
