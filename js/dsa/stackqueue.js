'use strict';

(() => {
  const deck = document.getElementById('deck');
  const tag = (name, vi, en) => `<${name} data-vi="${vi}">${en}</${name}>`;
  const p = (vi, en) => tag('p', vi, en);
  const columns = (left, right, style = '') =>
    `<div class="columns ${style}"><div>${left}</div><div>${right}</div></div>`;
  function slide(vi, en, body) {
    const n = deck.children.length + 1;
    const content = body
      ? tag('h2', vi, en) + `<div class="content">${body}</div><span class="page">${n}</span>`
      : '<h1>Stack - Queue</h1><p class="authors">dung.phamtrung@phenikaa-uni.edu.vn</p>';
    deck.insertAdjacentHTML('beforeend', `<section class="slide${body ? '' : ' cover'}" data-title="${en}" data-vi-title="${vi}" data-time="—">
      ${content}<aside class="speaker-notes" data-vi="3. slide Stack Queue.pptx, trang ${n}">3. slide Stack Queue.pptx, slide ${n}</aside>
    </section>`);
  }

  const svg = (body, height = 380) => `<svg viewBox="0 0 540 ${height}" aria-hidden="true">${body}</svg>`;
  const label = (x, y, text, vi = text) => `<text x="${x}" y="${y}" data-vi="${vi}">${text}</text>`;
  const cell = (x, y, w, text, accent = false) =>
    `<rect x="${x}" y="${y}" width="${w}" height="48" rx="4" fill="${accent ? '#147672' : '#e3f4f1'}" stroke="#147672" stroke-width="2"/>
     <text class="${accent ? 'inverse' : ''}" x="${x + w / 2}" y="${y + 32}">${text}</text>`;
  const arrow = (path, x, y, angle) =>
    `<path d="${path}" stroke="#536e79" stroke-width="3" fill="none"/>
     <path transform="translate(${x} ${y}) rotate(${angle})" d="M0 0l-15 -7v14Z" fill="#536e79"/>`;
  const colors = ['#285467', '#b85539', '#147672', '#d69b41', '#546ca1', '#218684'];
  const books = svg(colors.map((color, i) => {
    const x = 100 + [0, 28, 6, 41, 14, 33][i], y = 298 - i * 48;
    return `<g transform="translate(${x} ${y})">
      <path d="M300 0H25a24 24 0 0 0 0 48H300" fill="${color}"/>
      <path d="M296 6H75v36h221q-8 -18 0 -36" fill="#fff6df"/>
      <path d="M82 19H292M82 31H292" stroke="#d8c8ab" stroke-width="2"/>
      <path d="M34 4v40M46 4v40" stroke="#ffe9af" stroke-width="4"/></g>`;
  }).join(''));
  const stack = svg([4,3,2,1].map((v,i) => cell(202,128+i*55,136,v,i===0)).join('') +
    label(75,65,'Push') + label(465,65,'Pop') +
    arrow('M75 82V152H193',193,152,0) + arrow('M347 152H465V82',465,82,-90) +
    label(270,105,'Top','Đỉnh'));
  const people = svg(colors.map((color,i) =>
    `<g transform="translate(${55 + i*85} ${[22,0,34,9,28,15][i]})">
      <path d="M-12 196l-8 96M12 196l8 96" stroke="#28475b" stroke-width="18" stroke-linecap="round"/>
      <path d="M-22 293h-15M20 293H6" stroke="#152f41" stroke-width="13" stroke-linecap="round"/>
      <rect x="-29" y="104" width="58" height="108" rx="20" fill="${color}"/>
      <circle cy="72" r="27" fill="#e6ae84"/>
      <path d="M-28 68Q-25 31 9 44Q38 50 24 88L10 63Z" fill="#253a44"/>
      <circle cx="-15" cy="75" r="2.8"/>
      <path d="M6 135v45l-25 26" fill="none" stroke="#fff" stroke-opacity=".5" stroke-linecap="round" stroke-width="11"/>
    </g>`).join('') + '<path d="M0 346H540" stroke="#93aeb1" stroke-width="2"/>');
  const queue = svg([1,2,3,4,5].map((v,i) => cell(120+i*61,165,55,v,i===0)).join('') +
    arrow('M111 189H24',24,189,180) + arrow('M516 189H429',429,189,180) +
    label(65,145,'Dequeue') + label(470,145,'Enqueue') +
    label(148,253,'Front','Đầu') + label(392,253,'Rear','Cuối'));
  const priority = svg([9,4,5,3,2,1].map((v,i) => cell(214,30+i*55,112,v,!i)).join('') +
    arrow('M335 54H475',475,54,0) + label(410,100,'Dequeue') +
    arrow('M63 329H205',205,329,0) + label(130,307,'Enqueue') +
    label(105,49,'Highest priority','Ưu tiên cao nhất') + arrow('M68 70H205',205,70,0));

  function code(text) {
    const html = text.replace(/\b(if|else|while|return)\b/g, '<span class="keyword">$1</span>')
      .replace(/\b(\w+)(?=\()/g, '<span class="function">$1</span>')
      .replace(/([A-Z][A-Za-z ]+!)/g, '<span class="alert">$1</span>');
    return `<pre translate="no" class="pseudocode">${html}</pre>`;
  }
  const compare = (array, list) => columns(tag('h3','Mảng','Array') + array,
    tag('h3','Danh sách liên kết đơn','Singly linked list') + list, 'compare');
  const operations = '<ul>' + tag('li','Khởi tạo','Initialize') +
    tag('li','Thêm một phần tử','Insert an element') +
    tag('li','Lấy ra một phần tử','Remove an element') + '</ul>';
  const head = p('head trỏ đến nút đầu danh sách.', 'head points to the first node.') + code('head = NULL');
  const removeHead = code(`getAtHead(head)
  if (head != NULL)
    tmp = head->data
    head = head->next
    return tmp
  else
    List is empty!
    return -1`);

  slide('Ngăn xếp và hàng đợi', 'Stack - Queue');
  slide('Ngăn xếp', 'Stack', p('Ngăn xếp là danh sách hoạt động theo nguyên tắc vào sau, ra trước.',
    'A stack is a list in which the last element added is the first one removed.') + columns(books, stack));
  slide('Các thao tác trên ngăn xếp', 'Stack operations', columns(operations, stack));
  slide('Khởi tạo ngăn xếp', 'Initializing a stack', compare(
    p('max là số phần tử tối đa của ngăn xếp.', 'max is the capacity of the stack.') +
    p('Mảng Arr có max phần tử.', 'Arr is an array of size max.') +
    p('top là chỉ số của phần tử trên cùng.', 'top is the index of the top element.') +
    code('reset Arr\ntop = -1'), head));
  slide('Thêm một phần tử vào ngăn xếp', 'Pushing an element onto a stack', compare(
    code(`push(val, Arr, top)
  if (top != max - 1)
    top++
    Arr[top] = val
  else
    Stack full!`),
    code(`addAtHead(head, val)
  newNode = createNode(val)
  newNode->next = head
  head = newNode`)));
  slide('Lấy một phần tử khỏi ngăn xếp', 'Popping an element from a stack', compare(
    code(`pop(Arr, top)
  if (top == -1)
    Stack is empty!
    return -1
  else
    tmp = Arr[top]
    top--
    return tmp`), removeHead));
  slide('Ứng dụng của ngăn xếp', 'Stack application',
    p('Kiểm tra các dấu ngoặc trong biểu thức toán học có khớp nhau không.',
      'Check whether the brackets in the expression are balanced.') +
    '<div class="expression" data-tex="\\{[(a+b)*c]+d\\}"></div>' +
    '<div class="trace"></div><div class="brackets">' +
    tag('button','Bước trước','Previous step') + '<output aria-live="polite"></output>' +
    tag('button','Bước tiếp','Next step') + '</div>');
  slide('Hàng đợi', 'Queue', p('Hàng đợi là danh sách hoạt động theo nguyên tắc vào trước, ra trước.',
    'A queue is a list in which the first element added is the first one removed.') + columns(people, queue));
  slide('Các thao tác trên hàng đợi', 'Queue operations', columns(operations, queue));
  slide('Khởi tạo hàng đợi', 'Initializing a queue', compare(
    p('max là số phần tử tối đa của hàng đợi.', 'max is the capacity of the queue.') +
    p('Mảng Arr có max phần tử.', 'Arr is an array of size max.') +
    p('left là chỉ số của phần tử đầu tiên.', 'left is the index of the first element.') +
    p('right là chỉ số của phần tử cuối cùng.', 'right is the index of the last element.') +
    p('count là số phần tử trong hàng đợi.', 'count is the number of elements in the queue.') +
    code('reset Arr\nleft = 0\nright = -1\ncount = 0'), head));
  slide('Thêm một phần tử vào hàng đợi', 'Enqueuing an element', compare(
    code(`enQueue(val, Arr, right, count)
  if (count != max)
    if (right == max - 1)
      right = 0
    else
      right++
    count++
    Arr[right] = val
  else
    Queue full!`),
    code(`addAtTail(head, val)
  newNode = createNode(val)
  if (head == NULL)
    head = newNode
  else
    tmp = head
    while (tmp->next != NULL)
      tmp = tmp->next
    tmp->next = newNode`)));
  slide('Lấy một phần tử khỏi hàng đợi', 'Dequeuing an element', compare(
    code(`deQueue(Arr, left, count)
  if (count != 0)
    tmp = Arr[left]
    if (left == max - 1)
      left = 0
    else
      left++
    count--
    return tmp
  else
    Queue empty!
    return -1`), removeHead));
  slide('Hàng đợi ưu tiên', 'Priority queue', columns(
    p('Mỗi phần tử trong hàng đợi có một mức ưu tiên.', 'Each element in the queue has a priority.') +
    p('Hàng đợi tự động xếp phần tử có mức ưu tiên cao hơn lên trước để lấy ra trước.',
      'The queue automatically places higher-priority elements ahead of lower-priority ones for removal.'), priority));

  const [back, next] = deck.querySelectorAll('.brackets button');
  const trace = deck.querySelector('.trace');
  const status = deck.querySelector('.brackets output');
  const brackets = '{[()]}';

  let step = 0;
  function showStep(index) {
    step = index;
    const pending = [];
    for (const symbol of brackets.slice(0, step)) {
      if ('{[('.includes(symbol)) pending.push(symbol);
      else pending.pop();
    }
    trace.innerHTML = pending.map(symbol => `<span>${symbol}</span>`).join('');
    if (!step) status.textContent = '∅';
    else if (step <= 3) status.textContent = `Push ${brackets[step - 1]}`;
    else status.textContent = `${brackets[step - 1]} → Pop ${brackets[brackets.length - step]} ${pending.length ? '' : '✓'}`;
    back.disabled = step === 0;
    next.disabled = step === brackets.length;
  }
  back.onclick = () => showStep(step - 1);
  next.onclick = () => showStep(step + 1);
  showStep(0);
  startPresentation({beforeStart: initPresentationSections});
})();
