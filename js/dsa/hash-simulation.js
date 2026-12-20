'use strict';

function createHashSimulation(type) {
  const chain = type === 'chaining';
  const size = chain ? 10 : 7;
  const input = chain ? [1, 23, 31, 62] : [76, 93, 40, 47, 10, 55];
  const $ = id => document.getElementById(id);
  const local = (vi, en) => document.documentElement.lang === 'en' ? en : vi;
  const code = [
    chain ? 'chainInsert(A, T)' : 'linearProbe(A, T)',
    '  for j = 0 to length(A) − 1',
    '    x = A[j]',
    '    i = x % ' + size,
    ...(chain ? ['    append(T[i], x)'] : [
      '    while T[i] ≠ null',
      '      i = (i + 1) % 7',
      '    T[i] = x'
    ]),
    '  return T'
  ];

  function steps(values) {
    const table = Array.from({length: size}, () => []);
    const frames = [];
    if (values.length > size) throw new RangeError('Too many keys');
    function save(line, j = -1, i = -1) {
      frames.push({line, j, i, values, table: table.map(row => row.slice())});
    }
    save(0);
    values.forEach((x, j) => {
      save(1, j);
      save(2, j);
      let i = x % size;
      save(3, j, i);
      // The input limit guarantees a free slot on every insertion.
      if (!chain) {
        save(4, j, i);
        while (table[i].length) {
          i = (i + 1) % size;
          save(5, j, i);
          save(4, j, i);
        }
      }
      table[i].push(x);
      save(code.length - 2, j, i);
    });
    save(code.length - 1);
    return frames;
  }

  const lab = document.querySelector('.lab');
  const view = document.createElement('div');
  view.id = 'hash-view';
  view.innerHTML = '<div></div><output></output>' +
    Array.from({length: size}, (_, i) => `<div class="bucket"><span>${i}</span><div></div></div>`).join('');
  lab.append(view);
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = '../../../css/hash-simulation.css';
  document.head.append(style);
  const tokens = view.firstElementChild;
  const status = view.querySelector('output');

  function render({values, table, line, j, i}) {
    const done = line === code.length - 1;
    const write = line === code.length - 2;
    const x = values[j];
    while (tokens.childElementCount < values.length) tokens.append(document.createElement('span'));
    while (tokens.childElementCount > values.length) tokens.lastChild.remove();
    [...tokens.children].forEach((node, k) => {
      node.textContent = values[k];
      node.className = done || k < j ? 'processed' : k === j ? 'current' : '';
    });
    status.textContent = done ? local('Đã chèn tất cả các khóa', 'All keys inserted')
      : i < 0 ? (j < 0 ? local('Bảng rỗng', 'Empty table') : 'x = ' + x)
      : `${x} % ${size} = ${x % size}     ` + (write ? local('Ghi vào ô ', 'Write to slot ')
        : local('Xét ô ', 'Check slot ')) + i;
    view.querySelectorAll('.bucket').forEach((row, k) => {
      row.className = 'bucket ' + (i === k ? (write ? 'writing' : 'current') : table[k].length ? 'processed' : '');
      row.lastElementChild.classList.toggle('dense', table[k].length > 7);
      row.lastElementChild.textContent = table[k].join(' → ');
    });
  }

  function bind(apply) {
    const count = $('array-count');
    count.min = 1;
    count.max = size;
    count.value = input.length;
    function invalid() {
      $('error').textContent = local(`Nhập 1–${size} số nguyên từ 0 đến 99.`, `Enter 1–${size} integers from 0 to 99.`);
    }
    $('apply').onclick = () => {
      const parts = $('array').value.trim().split(/[\s,;]+/);
      if (parts.length > size || parts.some(v => !/^\d{1,2}$/.test(v))) return invalid();
      count.value = parts.length;
      apply(parts.map(Number));
    };
    $('random-array').onclick = () => {
      if (!count.value || !count.checkValidity()) return invalid();
      $('array').value = Array.from({length: Number(count.value)}, () => Math.floor(Math.random() * 99) + 1).join(', ');
      $('apply').click();
    };
  }
  return {name: code[0], input, code, steps, render, bind};
}
