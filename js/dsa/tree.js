'use strict';

(() => {
  const deck = document.getElementById('deck');
  const p = (vi, en) => `<p data-vi="${vi}">${en}</p>`;
  const math = tex => `<span data-tex="${tex}"></span>`;

  // Keep PowerPoint references independent of the displayed page number.
  let sourcePage = 1;
  function slide(vi, en, left, right = '') {
    const section = document.createElement('section');
    section.className = 'slide';
    section.dataset.title = en;
    section.dataset.viTitle = vi;
    section.dataset.sourceSlide = sourcePage++;
    section.dataset.time = '—';
    section.innerHTML = left
      ? `<h2 data-vi="${vi}">${en}</h2><div class="tree-body"><div>${typeof left === 'string' ? left : ''}</div>${right}</div><span class="slide-page-number">${deck.children.length + 1}</span>`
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
    frame.src = 'assets/dsa-sort/selection-simulation/index.html?v=panel-gap&pseudocode=open&algorithm=' + algorithm;
    const bstOperation = ['Search', 'Insert', 'Delete'].includes(algorithm);
    if (!bstOperation) frame.title = en;
    frame.dataset.viLabel = vi;
    frame.setAttribute('aria-label', en);
    const section = slide(vi, en, frame);
    if (bstOperation) section.classList.add('bst-operation-slide');
    return section;
  }

  document.addEventListener('slidechange', () => {
    for (const frame of deck.querySelectorAll('.tree-simulation-slide:not(.active) iframe')) {
      frame.contentWindow?.postMessage({type: 'selection-pause'}, location.protocol === 'file:' ? '*' : location.origin);
    }
  });

  function familyTree() {
    // Each row lists the horizontal position, hairstyle, hair and clothing colors.
    const generations = [
      [[520, 'bun', '#eff3fa', '#72528e']],
      [[265, 'receding', '#858791', '#2b6488'], [775, 'bob', '#766a66', '#ad4e56']],
      [[135, 'wave', '#3b2931', '#157878'], [395, 'crop', '#312533', '#b66828'],
       [645, 'bun', '#693924', '#5363a0'], [905, 'part', '#36242a', '#31765a']],
      [[70, 'tails', '#442831', '#da6060'], [200, 'tuft', '#663726', '#3480ac'],
       [330, 'bob', '#282638', '#9560aa'], [460, 'crop', '#543327', '#159994'],
       [580, 'wave', '#372636', '#d38424'], [710, 'tails', '#814628', '#467ac1'],
       [840, 'part', '#312532', '#c7527d'], [970, 'tuft', '#4a3028', '#658e40']]
    ];
    const styles = {
      bun: 'M-24 0Q-30 -35 0 -34Q30 -35 24 0Q13 -3 5 -23Q-3 -9 -24 0',
      receding: 'M-23 2Q-29 -28 -10 -28Q-15 -17 9 -25Q26 -30 23 2L16 -14Q0 -23 -16 -14Z',
      bob: 'M-25 2Q-29 -35 0 -34Q29 -35 25 2L18 -13H5L1 -22L0 -13H-18Z',
      wave: 'M-24 0Q-32 -28 -13 -30Q5 -43 20 -26Q30 -21 24 0L13 -19Q8 -9 -13 -11Z',
      crop: 'M-23 0Q-30 -16 -22 -23Q-20 -34 -10 -32Q-2 -40 6 -33Q19 -36 21 -25Q30 -21 23 0L17 -15Q10 -10 3 -15Q-5 -10 -12 -15Z',
      part: 'M-23 0Q-31 -32 -3 -34Q23 -37 25 -19L21 0L13 -20Q4 -10 -17 -10Z',
      tuft: 'M-20 -10Q-10 -25 -14 -34L-5 -29L-3 -38Q12 -34 18 -16Q6 -23 -3 -13L-3 -19Z'
    };

    function portrait([x, style, hair, shirt], level, index) {
      const kid = level === 3;
      const skin = ['#ffd2a6', '#e9a578', '#ffc191'][(index + level) % 3];
      const glasses = level < 2 || style === 'part' && !kid;
      const ink = '#402a2c';
      return `<g transform="translate(${x} ${50 + 130 * level})">
        <circle r="47" style="fill:${shirt}18"/>
        <g fill="${hair}">
          ${style === 'bun' ? '<ellipse cy="-32" rx="13" ry="11"/>' : ''}
          ${style === 'tails' ? '<ellipse cx="-25" cy="-11" rx="11" ry="13"/><ellipse cx="25" cy="-11" rx="11" ry="13"/>' : ''}
          ${['bob', 'wave'].includes(style) ? '<rect x="-27" y="-31" width="54" height="55" rx="18"/>' : ''}
        </g>
        <path fill="${shirt}" d="M-31 33Q0 -4 31 33A45 45 0 0 1 -31 33"/>
        <path fill="#fff7df" d="${kid ? 'M-15 30H15V35H-15Z' : 'M-17 21L-7 34L0 26L7 34L17 21L0 15Z'}"/>
        <g transform="translate(0 ${kid ? 3 : -3})" fill="${skin}">
          <ellipse cx="-22" rx="5" ry="7"/><ellipse cx="22" rx="5" ry="7"/>
          <ellipse cy="-2" rx="23" ry="${kid ? 22 : 26}"/>
          <path fill="${hair}" d="${styles[style] || styles.part}"/>
          <g fill="${ink}">
            <ellipse cx="-9" rx="2.4" ry="${kid ? 3.6 : 2.6}"/><ellipse cx="9" rx="2.4" ry="${kid ? 3.6 : 2.6}"/>
          </g>
          ${kid ? '<ellipse cx="-14" cy="7" rx="5" ry="3" fill="#f68e78"/><ellipse cx="14" cy="7" rx="5" ry="3" fill="#f68e78"/>' : ''}
          <g fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round">
            ${glasses ? '<ellipse cx="-10" rx="8" ry="7"/><ellipse cx="10" rx="8" ry="7"/><path d="M-2 0H2M-18 -2L-23 -4M18 -2L23 -4"/>' : ''}
            ${level < 2 ? '<path stroke="#a56750" stroke-width="1.3" d="M-18 8l4 -1M18 8l-4 -1M-5 -10H5"/>' : ''}
            <path d="M-6 10Q0 ${kid ? 18 : 15} 6 10"/>
          </g>
          ${style === 'receding' ? '<path fill="#77727a" d="M-13 12Q0 -2 13 12L0 9Z"/>' : ''}
        </g>
      </g>`;
    }

    const links = generations.slice(1).flatMap((row, level) =>
      generations[level].map(([x], i) => {
        const y = 50 + level * 130;
        return `M${x} ${y}v65M${row[2 * i][0]} ${y + 130}v-65H${row[2 * i + 1][0]}v65`;
      })
    );
    return `<svg viewBox="0 0 1040 490">
      <path class="kinship" d="${links.join(' ')}"/>
      ${generations.flatMap((row, level) => row.map((person, i) => portrait(person, level, i))).join('')}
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

  function pointerTree(values) {
    // Positions follow the array indices, including gaps for missing children.
    const centers = [570, 300, 840, 130, 480, null, 1010, null, null, 320, 600, null, null, 890];
    const nodes = values.map((value, i) => {
      if (value == null) return '';
      const y = 92 + 232 * Math.floor(Math.log2(i + 1));
      const fields = [-1, 1].map(side => {
        const child = 2 * i + (side < 0 ? 1 : 2);
        const x = side * 78;
        if (values[child] == null) return `<text x="${x}" y="10">NULL</text>`;
        const dx = centers[child] - centers[i];
        return `<circle cx="${x}" cy="0" r="6" style="fill:var(--teal)"/>
          <path d="M${x} 0 V50 C${x} 120 ${dx} 120 ${dx} 190"
            fill="none" stroke="var(--teal)" stroke-width="3" marker-end="url(#node-arrow)"/>`;
      }).join('');
      return `<g transform="translate(${centers[i]} ${y})">
        <rect x="-32" y="-38" width="64" height="76" fill="#e6f3ed"/>
        <g fill="none" stroke="var(--ink)" stroke-width="3">
          <rect x="-124" y="-38" width="248" height="76" rx="4"/>
          <path d="M-32 -38v76 M32 -38v76"/>
        </g>
        <text y="10">${value}</text>${fields}
      </g>`;
    }).join('');
    return `<svg class="pointer-tree" viewBox="0 0 1140 838">
      <defs>
        <marker id="node-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M0 0L6 3L0 6Z" fill="var(--teal)"/>
        </marker>
      </defs>
      <text x="492" y="32">left</text>
      <text x="570" y="32">value</text>
      <text x="648" y="32">right</text>
      ${nodes}
    </svg>`;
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
  sourcePage = 7;
  slide('Khái niệm', 'Definition',
    p('Cây là cấu trúc dữ liệu phổ biến gồm các nút liên kết với nhau theo quan hệ cha con.',
      'A tree is a widely used data structure whose nodes are linked by parent–child relationships.'), generalTree());
  slide('Gốc và lá', 'Root and leaves', generalTree(true));
  slide('Cây nhị phân', 'Binary trees',
    `<p><span data-vi="Trong cây nhị phân, mỗi nút có tối đa hai nút con,">Each node in a binary tree has at most two children,</span><br>
      <span data-vi="gồm một nút con trái và một nút con phải.">one on the left and one on the right.</span></p>`, binaryTree);
  const pointerTitle = ['Lưu trữ bằng con trỏ', 'Pointer representation'];
  slide(...pointerTitle,
    `<pre class="node-code" translate="no"><code lang="en"><span class="syntax-keyword">typedef</span> <span class="syntax-keyword">struct</span> <span class="syntax-type">Node</span> {
  <span class="syntax-keyword">struct</span> <span class="syntax-type">Node</span> <span class="syntax-operator">*</span><span class="syntax-variable">left</span>;
  <span class="syntax-keyword">int</span> <span class="syntax-variable">value</span>;
  <span class="syntax-keyword">struct</span> <span class="syntax-type">Node</span> <span class="syntax-operator">*</span><span class="syntax-variable">right</span>;
} <span class="syntax-type">Node</span>;</code></pre>`,
    `<svg class="node-fields" viewBox="0 0 540 150" role="img" aria-label="Node: left NULL, value 11, right NULL">
      <text x="90" y="34">left</text>
      <text x="270" y="34">value</text>
      <text x="450" y="34">right</text>
      <rect x="180" y="54" width="180" height="88" fill="#e6f3ed"/>
      <g fill="none" stroke="var(--ink)" stroke-width="2">
        <rect x="1" y="54" width="538" height="88" rx="4"/>
        <path d="M180 54v88 M360 54v88"/>
      </g>
      <text x="90" y="106">NULL</text>
      <text x="270" y="106">11</text>
      <text x="450" y="106">NULL</text>
    </svg>`).dataset.staticCode = '';

  slide(...pointerTitle, pointerTree(binaryValues), binaryTree)
    .querySelector('.tree-body').classList.add('dsa-wide-left');

  sourcePage = 12;
  slide('Lưu trữ bằng mảng', 'Array representation',
    p('Với nút cha ở vị trí', 'For a parent at index') + math('n') +
    p('Vị trí con trái', 'Left child index') + math('2n+1') +
    p('Vị trí con phải', 'Right child index') + math('2n+2') +
    p('Với nút con ở vị trí', 'For a child at index') + math('n') +
    p('Vị trí nút cha', 'Parent index') + math('\\lfloor (n-1)/2 \\rfloor'),
    arrayLinks());
  slide('Lưu trữ bằng mảng', 'Array representation', binaryTree + arrayTable(binaryValues) +
    '<div class="array-notes">' +
    p('Chú ý khi lưu cây bằng mảng', 'Notes on array representation') +
    '<ul><li data-vi="Tự quy ước giá trị biểu diễn nút null, thường là −1.">Choose a value to represent a null node, usually −1.</li>' +
    '<li data-vi="Mọi vị trí ngoài phạm vi mảng mặc định là nút null.">Treat every out-of-bounds index as a null node.</li></ul></div>');

  // Use the reference drawing’s 960 × 600 coordinates. Each step includes its
  // connector so stepping back also hides the corresponding link.
  function preorderExample() {
    const values = [34, 17, 66, null, 68, 71, null, null];
    function call(i, x, y, width, link = '') {
      const gap = i < 3 ? ' ' : '';
      const fn = '<tspan fill="#87530c">pre_order</tspan>';
      const arr = '<tspan fill="#1e40af">Arr</tspan>';
      const num = n => `<tspan fill="#047857">${n}</tspan>`;
      const lines = [
        `<tspan fill="blue">void</tspan> ${fn}(<tspan fill="blue">${i}</tspan>)`,
        `  <tspan fill="#6d28d9">if</tspan> (${i}${gap}&lt;${gap}Max${gap}&amp;&amp;${gap}${arr}[${i}]${gap}!=${gap}Null)`,
        `    <tspan fill="#87530c">printf</tspan>(${arr}[${i}])`,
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
      call(11, 472, 425.46, 221.92, 'M659 370Q703 370 703 432V468Q703 486 694 486'),
      call(12, 712.15, 425.46, 227.56, 'M655 392Q690 392 690 414Q826 414 826 425'),
      call(6, 699.65, 287.14, 208.25, 'M617.2 251.3L803.78 287.14')
    ];
    const cells = values.map((v, i) => `
      <g transform="translate(${399.31 + 46.26*i} 2.49)">
        <rect width="46.26" height="40.15" fill="none" stroke="black"/>
        <text x="23.13" y="27" font-size="${v == null ? 17.33 : 18.67}">${v ?? 'null'}</text>
        <text x="23.13" y="62" font-size="13.33" fill="#17242e">${i}</text>
      </g>`).join('');
    const nodes = [[842,64,0,878,47],[776,160,1,754,132],[935,159,2,949,136],[823,262,4,787,245],[916,262,5,935,242]];
    const graphic = `<svg class="preorder-example" preserveAspectRatio="none" viewBox="0 0 960 600" translate="no">
      <g text-anchor="middle" fill="#009688">
        ${cells}
        <text x="720" y="107" font-size="24">Max = 8</text>
        <path stroke="black" stroke-width="2" fill="none" d="M823 262L776 160L842 64L935 159L916 262"/>
        ${nodes.map(([x,y,i,labelX,labelY]) => `<text x="${labelX}" y="${labelY}" fill="black" font-size="13">${i}</text>
          <ellipse cx="${x}" cy="${y}" rx="19" ry="21" fill="#70e1ce"/>
          <text x="${x}" y="${y+5}" fill="white" font-size="15">${values[i]}</text>`).join('')}
      </g>
      <rect x="110.88" y="555.94" width="738.24" height="43" rx="7.3" stroke="black" fill="none"/>
      ${steps.map(content => `<g class="preorder-step">${content}</g>`).join('')}
    </svg>`;
    const example = slide('Duyệt tiền thứ tự', 'Preorder traversal', graphic);
    example.querySelector('h2').hidden = true;
    example.querySelector('.tree-body').replaceWith(example.querySelector('svg'));
    const groups = example.querySelectorAll('.preorder-step');
    registerSteps(example, groups.length, count => {
      groups.forEach((group, n) => group.classList.toggle('revealed', n < count));
    });
  }

  function registerSteps(example, total, reveal) {
    const index = Array.from(deck.children).indexOf(example);
    const previous = window.presentationStep;
    window.presentationStep = (from, to) => {
      if (from !== index) return previous?.(from, to);
      if (Math.abs(to - from) !== 1) return false;
      const count = window.deckRemote.step() + to - from;
      if (count < 0 || count > total) return false;
      reveal(count);
      return true;
    };
    example.addEventListener('click', () => window.deckRemote.go(index + 1));
    document.addEventListener('slidechange', () => {
      if (!example.classList.contains('active')) reveal(0);
    });
    reveal(0);
  }

  simulation('Duyệt tiền thứ tự', 'Preorder traversal', 'Preorder');
  preorderExample();
  sourcePage = 17;
  simulation('Duyệt trung thứ tự', 'Inorder traversal', 'Inorder');
  sourcePage = 19;
  simulation('Duyệt hậu thứ tự', 'Postorder traversal', 'Postorder');

  sourcePage = 21;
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
  function deletionExample() {
    // Keep the original positions as links change on PowerPoint slide 25.
    const points = {
      34: [203, 39], 17: [62, 137], 66: [332, 137],
      25: [112, 240], 50: [246, 240], 71: [439, 240],
      45: [166, 343], 56: [293, 343], 68: [391, 343],
      94: [516, 343], 70: [422, 449]
    };
    function edge(parent, child, timing = '') {
      const [x, y] = points[parent];
      const [a, b] = points[child];
      return `<line x1="${x}" y1="${y + 29}" x2="${a}" y2="${b - 29}" ${timing}/>`;
    }
    function node(value, timing = '', position = value) {
      const [x, y] = points[position];
      return `<g transform="translate(${x} ${y})" ${timing}>
        <circle r="29"/><text class="node-value" y="8">${value}</text>
      </g>`;
    }
    const tree = `<svg viewBox="0 0 560 490">
      ${edge(34, 17, 'data-until="5"')}${edge(17, 25, 'data-until="5"')}
      ${edge(34, 25, 'data-from="5"')}
      ${edge(34, 66)}${edge(66, 50)}${edge(66, 71)}
      ${edge(50, 45, 'data-until="2"')}${edge(50, 56)}${edge(71, 94)}
      ${edge(71, 68, 'data-until="9"')}${edge(68, 70, 'data-until="9"')}
      ${edge(71, 70, 'data-from="9"')}
      ${[34, 25, 50, 56, 71, 94, 70].map(value => node(value)).join('')}
      ${node(45, 'data-until="2"')}${node(17, 'data-until="4"')}
      ${node(66, 'data-until="7"')}${node(68, 'data-from="7"', 66)}
      ${node(68, 'data-until="8"')}
    </svg>`;
    const example = slide(...buildTitle,
      `<div data-from="1">${p('Xoá nút lá', 'Delete a leaf')}</div>
      <div data-from="3">${p('Xoá nút có một con', 'Delete a node with one child')}</div>
      <div data-from="6">
        ${p('Xoá nút có hai con', 'Delete a node with two children')}
        <ul>
          <li data-vi="Nút trái nhất của nhánh bên phải">Leftmost node in the right subtree</li>
          <li data-vi="Nút phải nhất của nhánh bên trái">Rightmost node in the left subtree</li>
        </ul>
      </div>`, tree);
    example.classList.add('deletion-example');
    const parts = example.querySelectorAll('[data-from], [data-until]');
    registerSteps(example, 9, count => {
      for (const part of parts) {
        const {from, until} = part.dataset;
        part.classList.toggle('is-hidden', from ? count < Number(from) : count >= Number(until));
      }
    });
  }
  deletionExample();
  simulation('Xóa nút', 'Node deletion', 'Delete');
  slide('So sánh độ phức tạp', 'Time complexity comparison',
    p('Tìm kiếm tuần tự', 'Linear search') + math('O(n)') +
    p('Cây nhị phân tìm kiếm', 'Binary search tree') +
    '<div class="bst-cost">' + p('Xây dựng cây', 'Construction') + math('O(n \\log n)') +
    p('Tìm kiếm', 'Search') + math('O(\\log n)') + '</div>');

  startPresentation({beforeStart: initPresentationSections});
})();
