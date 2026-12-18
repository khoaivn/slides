'use strict';

(() => {
  const deck = document.getElementById('deck');
  const tag = (name, vi, en) => `<${name} data-vi="${vi}">${en}</${name}>`;
  const p = (vi, en) => tag('p', vi, en);
  function slide(vi, en, body) {
    const n = deck.children.length + 1;
    const content = body
      ? tag('h2', vi, en) + `<div class="content" data-page="${n}">${body}</div><span class="page">${n}</span>`
      : '<h1>Stack - Queue</h1><p class="authors">dung.phamtrung@phenikaa-uni.edu.vn</p>';
    deck.insertAdjacentHTML('beforeend', `<section class="slide${body ? '' : ' cover'}" data-title="${en}" data-vi-title="${vi}" data-time="—">
      ${content}<aside class="speaker-notes" data-vi="3. slide Stack Queue.pptx, trang ${n}">3. slide Stack Queue.pptx, slide ${n}</aside>
    </section>`);
  }

  // Positions use the 960 × 540 slide coordinates from the source.
  const figure = (name, box, drawing) =>
    `<svg class="${name}" viewBox="0 0 ${box}" aria-hidden="true">${drawing}</svg>`;
  const label = (x, y, text, vi = text) =>
    `<text x="${x}" y="${y}" data-vi="${vi}">${text}</text>`;
  const stack = figure('stack', '400 270', `
    <g fill="white" stroke="#555">
      <rect x="1" y="1" width="85" height="26"/>
      <rect x="313" y="1" width="86" height="26"/>
      ${Array.from({length:6}, (_,i) => `<rect x="154" y="${80+i*32.5}" width="85" height="27" stroke-dasharray="${i<4?'none':'4 3'}" opacity="${i === 5 ? .4 : 1}"/>`).join('')}
    </g>
    <path d="M98 13 Q159 26 166 61 M228 75 Q236 28 284 17" stroke="black" fill="none"/>
    <path d="M160 57L170 55L169 75Z M279 13L298 13L282 23Z"/>
    ${label(102,60,'Push')}${label(293,60,'Pop')}`);

  const covers = ['#714621','#7f1b22','#434e23','#12487b','#9b7022','#321d11',
    '#aa2831','#ae6823','#126b7c','#183531','#bc2024','#1653a3','#861820','#828453',
    '#32251a','#38713b','#076677'];
  const books = figure('books', '338 512', covers.map((color,i) => {
    const x = [41,22,51,32,26,76,57,65,72,80,65,69,57,110,74,91,81][i];
    const y = 444-i*25;
    const width = Math.min(310-x, 226-i*1.6);
    const fold = width*(.34+.15*Math.cos(i*2));
    const slope = 30-i*1.4;
    const thick = [31,18,17,12,20,28,14,28,12,31,15,16,17,12,23,30,22][i];
    return `<g transform="translate(${x} ${y}) rotate(${Math.sin(i*4)*5})" stroke-linejoin="round">
      <path d="M0 0l${fold} ${slope} ${width-fold} ${-slope}v${thick}l${fold-width} ${slope}L0 ${thick}Z" fill="#f5dfba" stroke="${color}" stroke-width="3"/>
      <path d="M0 0L${fold} ${slope}v${thick}L0 ${thick}Z" fill="#000" opacity=".3"/>
      <path d="M0 0L${width-fold} -22L${width} 0L${fold} ${slope}Z" fill="${color}"/>
      <path d="M${fold+2} ${slope+thick*.55}l${width-fold-5} ${-slope}" stroke="#b6a082"/>
    </g>`;
  }).join(''));

  const queue = figure('queue','620 210', `
    <g fill="#83ff00" stroke="black" stroke-width="5">
      ${[18,213,249,285,321,357,548].map(x => `<rect x="${x}" y="52" width="36" height="85"/>`).join('')}
    </g>
    <path d="M198 90H81V83L62 93L81 103V96H198Z M537 90H422V83L402 93L422 103V96H537Z"/>
    ${label(303,34,'QUEUE','HÀNG ĐỢI')}${label(136,76,'DEQUEUE')}${label(477,76,'ENQUEUE')}
    ${[1,2,3,4,5].map((v,i)=>label(231+36*i,165,v)).join('')}
    ${label(225,200,'FRONT','ĐẦU')}${label(376,200,'END','CUỐI')}`);

  const people = figure('people','1000 299', `
    <text x="500" y="75" fill="#24ace5" font-size="74" letter-spacing="12">QUEUE</text>
    <path d="M30 263H973" stroke="#ccc" stroke-width="6"/>
    <path d="M46 175H142V263H46Z" fill="#ffbc55"/>
    <path d="M36 176H153" stroke="#e18838" stroke-width="9"/>
    <rect x="95" y="131" width="44" height="32" rx="3" fill="#344055"/>
    <path d="M117 160V175" stroke="#344055" stroke-width="6"/>
    <circle cx="67" cy="135" r="18" fill="#8b2216"/>
    <circle cx="73" cy="137" r="12" fill="#ec9b55"/>
    <path d="M52 171Q56 133 82 155L99 171" fill="#e64447"/>
    ${['#e4465e','#80aa34','#00ada6','#218287','#da3025','#148c97','#a64a25','#996251',
      '#ffad1c','#fa8133','#b49941','#114d47','#438897','#4fb3ca'].map((color,i) => {
      const x=[187,235,276,335,390,494,550,609,660,720,764,822,882,938][i];
      const scale=[1,.5,1,.86,.67,.83,.81,1,.84,.51,.87,1,.88,.7][i];
      const skin=['#ed9366','#f3b57e','#be6241','#92422b'][i%4];
      const hair=[3,7,8,12].includes(i)?'#b9babb':'#511d19';
      return `<g transform="translate(${x} 258) scale(${scale})" stroke-linecap="round">
        <path d="M-8 -79L-13 -40L-7 0M9 -79L15 -38L23 0" stroke="#284557" stroke-width="12" fill="none"/>
        <path d="M-7 0h-10M23 0h-9" stroke="#592720" stroke-width="7"/>
        <path d="M-18 -124Q0 -145 17 -125L${i%3===0?26:19} -75H-20Z" fill="${color}"/>
        <circle cy="-153" r="18" fill="${hair}"/><circle cx="-5" cy="-148" r="14" fill="${skin}"/>
        <circle cx="-13" cy="-151" r="2"/><path d="M-14 -142q4 3 7 0" fill="none" stroke="white"/>
        <path d="M10 -122L18 -99L-12 -91" stroke="${skin}" stroke-width="8" fill="none"/>
        ${i===2?'<rect x="-50" y="-119" width="44" height="34" fill="#d99457"/>':''}
        ${i%3===0?'<path d="M-10 -81q0 -25 16 0" fill="none" stroke="#74391d" stroke-width="3"/><rect x="-20" y="-83" width="35" height="27" fill="#a3542e"/>':''}
      </g>`;
    }).join('')}
    <path d="M411 202H465L450 237H423ZM421 249H452L467 193H480" stroke="#879597" stroke-width="3" fill="none"/>
    <circle cx="427" cy="255" r="5"/><circle cx="448" cy="255" r="5"/>`);

  const priority = figure('priority','440 390', `
    ${[9,4,5,3,2,1].map((v,i) => `<rect x="236" y="${55+i*47}" width="58" height="47" rx="3" fill="${i?'#6bb4ff':'#f57b80'}"/>
      <text x="265" y="${87+i*47}" fill="white" font-size="27">${v}</text>`).join('')}
    <path d="M195 78H222M264 46Q302 6 356 45M168 342Q210 383 261 348" stroke="#aaa" fill="none" stroke-width="5"/>
    <path d="M218 69L234 78L218 87Z M345 45L363 51L357 33Z M247 345L267 340L261 358Z" fill="#aaa"/>
    ${label(111,70,'Element with the','Phần tử có mức')}${label(111,101,'highest priority','ưu tiên cao nhất')}
    ${label(366,75,'Dequeue')}${label(163,331,'Enqueue')}`);

  function code(text) {
    const html = text.replace(/[A-Z][A-Za-z ]+!|\b\w+\b/g, (word, offset) => {
      let type = 'variable';
      if (word.endsWith('!')) type = 'alert';
      else if (/^(if|else|while|return)$/.test(word)) type = 'keyword';
      else if (text[offset + word.length] === '(') type = 'function';
      else if (/^\d+$/.test(word)) type = 'number';
      else if (word === 'NULL') type = 'literal';
      return `<span class="${type}">${word}</span>`;
    });
    return `<pre translate="no" class="pseudocode">${html}</pre>`;
  }
  function compare(array, list, init = '') {
    const row = (a,b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
    return `<table class="compare"><thead><tr><th>Array</th><th>Singly Linked list</th></tr></thead>
      <tbody>${row(array,list)}${init ? row(code(init),code('head = NULL')) : ''}</tbody></table>`;
  }
  const definition = (name, vi, en) =>
    `<p><span class="name">${name}</span> ${tag('span',vi,en)}</p>`;
  const head = definition('head','là con trỏ chỉ vào đầu danh sách','points to the first node in the list');
  const array = definition('arr','là mảng có max phần tử','is an array of size max');
  const operations = p('Khởi tạo','Initialize') + p('Thêm một phần tử','Insert an element') +
    p('Lấy ra một phần tử','Remove an element');
  const removeHead = code(`getAtHead(head)
  if (head != NULL)
    tmp = head->data
    head = head->next
    return tmp
  else
    List is empty!
    return -1`);

  slide('Ngăn xếp và hàng đợi', 'Stack - Queue');

  slide('Ngăn xếp', 'Stack', p('Là cấu trúc dữ liệu danh sách với nguyên tắc “vào sau ra trước”',
    'A list that follows the “last in, first out” principle') + stack + books);
  slide('Các thao tác trên ngăn xếp', 'Stack operations', operations);
  slide('Khởi tạo ngăn xếp', 'Initializing a stack', compare(
    definition('max','là số phần tử nhiều nhất có trong Stack','is the maximum number of elements in the stack') +
    array + definition('top','là chỉ số của phần tử ở trên cùng','is the index of the top element'),
    head, 'reset arr\ntop = -1'));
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
    p('Kiểm tra biểu thức toán học có hợp lệ không', 'Check whether the mathematical expression is valid') +
    '<div class="expression" data-tex="\\{[(a+b)*c]+d\\}"></div>');
  slide('Hàng đợi', 'Queue', p('Là cấu trúc dữ liệu danh sách với nguyên tắc “vào trước ra trước”',
    'A list that follows the “first in, first out” principle') + queue + people);
  slide('Các thao tác trên hàng đợi', 'Queue operations', operations);
  slide('Khởi tạo hàng đợi', 'Initializing a queue', compare(
    definition('max','là số phần tử nhiều nhất có trong Queue','is the maximum number of elements in the queue') +
    array + definition('left','là chỉ số của phần tử bắt đầu','is the index of the first element') +
    definition('right','là chỉ số của phần tử kết thúc','is the index of the last element') +
    definition('count','là số các phần tử','is the number of elements'),
    head, 'reset arr\nleft = 0\nright = -1\ncount = 0'));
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
  slide('Hàng đợi ưu tiên', 'Priority queue',
    p('Là một cấu trúc dữ liệu hàng đợi và các phần tử có thêm chỉ số “độ ưu tiên”. Phần tử có thứ tự ưu tiên cao hơn sẽ được xếp lên trước và truy vấn trước.',
      'A queue in which each element has a priority. Elements with higher priority come first and are retrieved first.') +
    p('Hàng đợi ưu tiên là một cấu trúc cho phép nó tự động sắp xếp các phần tử của nó.',
      'A priority queue automatically orders its elements.') + priority);

  startPresentation({beforeStart: initPresentationSections});
})();
