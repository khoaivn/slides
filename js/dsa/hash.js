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
      ? `<h2 data-vi="${vi}">${en}</h2><div class="hash-body"><div>${typeof left === 'string' ? left : ''}</div>${right}</div><span class="slide-page-number">${deck.children.length + 1}</span>`
      : `<h1 data-vi="${vi}">${en}</h1><p class="authors">dung.phamtrung@phenikaa-uni.edu.vn</p>`;
    if (!left) section.classList.add('tree-cover');
    if (left instanceof HTMLIFrameElement) {
      section.classList.add('tree-simulation-slide');
      section.querySelector('.hash-body').replaceWith(left);
    }
    section.insertAdjacentHTML("beforeend", `<aside class="speaker-notes" data-vi="7. slide Hash.pptx, trang ${section.dataset.sourceSlide}">7. slide Hash.pptx, slide ${section.dataset.sourceSlide}</aside>`);
    deck.append(section);
    return section;
  }

  function simulation(vi, en, algorithm) {
    const frame = document.createElement('iframe');
    frame.className = 'sort-simulation';
    frame.src = 'assets/dsa-sort/selection-simulation/index.html?v=hash&pseudocode=open&algorithm=' + algorithm;
    frame.title = en;
    frame.dataset.viLabel = vi;
    frame.setAttribute('aria-label', en);
    return slide(vi, en, frame);
  }

  document.addEventListener('slidechange', () => {
    for (const frame of deck.querySelectorAll('.tree-simulation-slide:not(.active) iframe')) {
      frame.contentWindow?.postMessage({type: 'selection-pause'}, location.protocol === 'file:' ? '*' : location.origin);
    }
  });

  const label = (vi, en) => `<span data-vi="${vi}">${en}</span>`;
  function table(headers, rows, focus = -1) {
    return '<table><thead><tr>' + headers.map(h => '<th>' + h + '</th>').join('') +
      '</tr></thead><tbody>' + rows.map((row, i) =>
        `<tr class="${i === focus ? 'focus' : ''}">` + row.map(v => '<td>' + v + '</td>').join('') +
        '</tr>').join('') + '</tbody></table>';
  }

  const names = ['John Smith', 'Lisa Smith', 'Sandra Dee', 'Ted Baker', 'Sam Doe'];
  const numbers = ['521-8976', '521-1234', '521-9655', '418-4165', '521-5030'];
  const name = label('Họ tên', 'Name');
  const phone = label('Số điện thoại', 'Phone number');
  const index = label('Chỉ số', 'Index');
  const key = label('Khóa', 'Key');
  const hash = label('Giá trị băm', 'Hash value');
  slide('Bảng băm', 'Hash tables');
  slide('Tra số điện thoại theo tên', 'Looking up a phone number',
    p('Làm thế nào để tìm nhanh số điện thoại của Sandra Dee trong một danh bạ lớn?',
      'How can we quickly find Sandra Dee’s number in a large directory?') +
    table([name, phone], names.slice(0, 3).map((n, i) => [n, numbers[i]]).concat([['…', '…']]), 2));
  slide('Từ tên đến chỉ số mảng', 'From a name to an array index',
    p('Hàm băm nhận tên làm khóa. Kết quả cho biết cần tra ô nào trong mảng số điện thoại.',
      'The hash function takes a name as its key. Its result tells us which array slot to check.') +
    table([name, hash, phone], names.slice(0, 3).map((n, i) => [n, ['01', '02', '14'][i], numbers[i]]), 2) +
    p('Với Sandra Dee, ta đọc ô 14 và nhận được số 521-9655.',
      'For Sandra Dee, we read slot 14 and get 521-9655.'));

  const text = (x, y, en, vi = en) =>
    `<text x="${x}" y="${y}" dy=".32em" text-anchor="middle" data-vi="${vi}">${en}</text>`;
  const box = (x, y, w, value, fill = '#edf5ff') =>
    `<rect x="${x}" y="${y - 20}" width="${w}" height="40" fill="${fill}" stroke="#627989" stroke-width="2"/>` +
    text(x + w / 2, y, value);
  const arrow = (x, y, end, target, color = '#2563eb') =>
    `<path d="M${x} ${y} L${end - 10} ${target}" stroke="${color}" stroke-width="2"/><path d="M${end - 12} ${target - 6}l12 6-12 6Z" fill="${color}"/>`;
  const svg = content => `<svg viewBox="0 0 1100 390">${content}</svg>`;
  const slots = ['00', '01', '02', '03', '…', '13', '14', '15'];
  slide('Cấu trúc bảng băm', 'How a hash table works',
    p('Bảng băm dùng hàm băm để chọn ô khi chèn hoặc tìm dữ liệu. Ở đây, hàm băm mới đưa John vào ô 02 và Lisa vào ô 01.',
      'A hash table uses a hash function to choose a slot for insertion or lookup. Here, a different function maps John to 02 and Lisa to 01.') +
    svg(text(140, 20, 'Keys', 'Khóa') + text(485, 20, 'Hash function', 'Hàm băm') +
      text(880, 20, 'Buckets', 'Các ô') +
      '<rect x="385" y="48" width="200" height="325" fill="#d3efe4"/>' +
      names.slice(0, 3).map((n, i) => box(40, 100 + i * 110, 200, n) +
        arrow(240, 100 + i * 110, 745, [152, 110, 320][i])).join('') +
      slots.map((s, i) => box(745, 68 + i * 42, 70, s) +
        box(815, 68 + i * 42, 195, ({1:numbers[1], 2:numbers[0], 6:numbers[2]})[i] || '', '#e6f3ed')).join('')));
  slide('Ví dụ về hàm băm', 'Examples of hash functions',
    table([label('Miền khóa', 'Key range'), label('Số ô', 'Buckets'), label('Hàm băm', 'Hash function')], [
      [math('0 \\le x \\le 100000'), '1 000', math('h(x)=x\\bmod 1000')],
      ['a … z', '26', math("h(x)=\\mathrm{code}(x)-\\mathrm{code}(\\text{a})")],
      [label('Tối đa 10 chữ số nhị phân', 'Up to 10 binary digits'), '1 024', math('h(x)=\\sum_{i=0}^{9}x_i 2^i')],
      [label('Tối đa 5 chữ số cơ số 4', 'Up to 5 base-four digits'), '1 024', math('h(x)=\\sum_{i=0}^{4}x_i 4^i')]
    ]) + p('Ở hai dòng cuối, đánh số từ phải sang trái, bắt đầu từ 0. Thêm số 0 vào bên trái nếu thiếu chữ số.',
      'In the last two rows, number the digits from right to left starting at zero. Pad shorter inputs with leading zeros.'));
  slide('Ứng dụng của hàm băm', 'Applications of hashing',
    p('Có thể dùng mã sinh viên hoặc số định danh cá nhân làm khóa tra cứu. Mỗi nhóm chữ số trong số định danh có ý nghĩa riêng.',
      'A student ID or citizen ID can serve as a lookup key. Each group of digits in a Vietnamese citizen ID has a specific meaning.') +
    '<div class="digits">' + [
      ['XXX', 'Tỉnh hoặc quốc gia đăng ký khai sinh', 'Province or country of birth registration'],
      ['X', 'Thế kỷ sinh và giới tính', 'Birth century and gender'],
      ['XX', 'Năm sinh', 'Year of birth'],
      ['XXXXXX', 'Dãy số ngẫu nhiên', 'Random digits']
    ].map(([digits, vi, en]) => `<div><span>${digits}</span><div data-vi="${vi}">${en}</div></div>`).join('') +
    '</div>' + p('Chữ ký số cũng dùng hàm băm. Chẳng hạn, SHA-256 tạo giá trị băm 256 bit từ nội dung tài liệu.',
      'Digital signatures also use hash functions. For example, SHA-256 produces a 256-bit digest of a document.'));

  sourcePage = 8;
  slide('Thế nào là hàm băm tốt?', 'What makes a good hash function?',
    p('Khi miền khóa có nhiều phần tử hơn số ô, nhiều khóa buộc phải dùng chung một ô.',
      'When there are more possible keys than slots, some keys must share a slot.') +
    table([label('Khóa đầu vào', 'Input keys'), label('Hàm băm', 'Hash function'), label('Chỉ số nhận được', 'Resulting indices')], [
      ['1, 11, 21, 31, 41', math('x\\bmod 10'), '1, 1, 1, 1, 1'],
      ['1, 11, 21, 31, 41', math('x\\bmod 7'), '1, 4, 0, 3, 6']
    ]) + p('Hàm băm tốt tính nhanh và phân bố khóa tương đối đều. Với dãy trên, bảng 7 ô phân bố khóa đều hơn bảng 10 ô.',
      'A good hash function is fast and spreads keys evenly. For these inputs, seven slots give a better spread than ten.'));

  const keys = [1, 23, 31, 62];
  const rule = math('h(x)=x\\bmod 10');
  slide('Va chạm', 'Collisions', rule +
    table([key, hash], keys.map(x => [x, x % 10]), 2) +
    p('Hai khóa khác nhau cùng cho giá trị băm 1. Nếu ghi 31 vào ô 1, ta sẽ mất khóa 1.',
      'Two different keys hash to 1. Writing 31 directly into slot 1 would overwrite key 1.'));
  slide('Phương pháp móc xích', 'Separate chaining',
    p('Mỗi ô trỏ tới một danh sách liên kết chứa các khóa có cùng giá trị băm.',
      'Each bucket points to a linked list of keys with the same hash value.') +
    svg(text(115, 28, 'Keys', 'Khóa') + text(486, 28, 'Index', 'Chỉ số') + text(795, 28, 'Linked lists', 'Danh sách liên kết') +
      keys.map((x, i) => box(65, 95 + 80 * i, 100, x) + arrow(165, 95 + 80 * i, 445, 95 + 60 * (x % 10 - 1))).join('') +
      [1, 2, 3, 4, 5].map((x, i) => box(445, 95 + 60 * i, 82, x)).join('') +
      [1, 62, 23].map((x, i) => arrow(527, 95 + 60 * i, 660, 95 + 60 * i) + box(660, 95 + 60 * i, 96, x, '#e6f3ed')).join('') +
      arrow(756, 95, 874, 95) + box(874, 95, 96, 31, '#fff0d7')));

  slide('Hai cách lưu danh bạ bằng móc xích', 'Two layouts for a chained directory',
    p('Trong danh bạ khác, John Smith và Sandra Dee cùng vào ô 152. Ta so sánh tên trong chuỗi để lấy đúng số.',
      'In another directory, John Smith and Sandra Dee share bucket 152. Compare names along the chain to find the right number.') +
    svg([0, 550].map((offset, side) => {
      const start = offset + (side ? 85 : 8);
      return text(offset + 270, 23, side ? 'First record in the table' : 'Pointers to lists',
        side ? 'Bản ghi đầu nằm trong bảng' : 'Bảng lưu con trỏ tới danh sách') +
        ['001', '152', '153', '254'].map((id, i) => {
          const k = [1, 0, 3, 4][i];
          const y = [80, 145, 275, 340][i];
          return box(offset + 8, y, 77, id, i === 1 ? '#fff0d7' : '#edf5ff') +
            (side ? '' : arrow(offset + 85, y, offset + 160, y)) +
            box(side ? start : offset + 160, y, 370, names[k] + '   ' + [numbers[1], numbers[0], numbers[2], numbers[3], numbers[4]][k], '#e6f3ed');
        }).join('') +
        `<path d="M${offset + 195} 165v45h40m-8-6 8 6-8 6" fill="none" stroke="#2563eb" stroke-width="2"/>` +
        box(offset + 237, 210, 295, 'Sandra Dee   521-9655', '#fff0d7');
    }).join('')));
  sourcePage = 10;
  simulation('Chèn khóa bằng móc xích', 'Insertion by chaining', 'chaining');
  sourcePage = 12;
  slide('Phương pháp dò tuyến tính', 'Linear probing',
    p('Nếu ô ban đầu đã có dữ liệu, xét lần lượt từng ô kế tiếp đến khi gặp ô trống. Sau ô cuối, quay về ô 0.',
      'If the initial slot is occupied, check successive slots until one is empty. After the last slot, wrap around to slot 0.') +
    math('h(x)=x\\bmod 7') +
    table([key, hash, label('Thứ tự dò', 'Probe sequence'), label('Ô ghi', 'Final slot')], [
      [76, 6, '6', 6], [93, 2, '2', 2], [40, 5, '5', 5], [47, 5, '5 → 6 → 0', 0],
      [10, 3, '3', 3], [55, 6, '6 → 0 → 1', 1]
    ], 3)).classList.add('probe-example');
  sourcePage = 12;
  simulation('Chèn khóa bằng dò tuyến tính', 'Insertion by linear probing', 'probing');
  startPresentation({beforeStart: initPresentationSections});
})();
