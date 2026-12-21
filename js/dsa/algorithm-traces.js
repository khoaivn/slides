'use strict';

function algorithmTrace({source, deck, lines, variant, model, configure, integer, sequence, example}) {
  const pseudo = ['Pseudocode', 'Mã giả'];
  if (source.startsWith('bool primeCheck')) model.language = 'C++';
  if (source.startsWith('BinarySearch')) {
    model.language = pseudo;
    const recursive = source.includes('if (l <=');
    sequence('7,10,15,19,23,28,32,34,42', (array, step) => {
      let l = 0, r = array.length - 1;
      const stack = [];
      function show(line, mid, output) {
        const vars = ['x = 34', 'l = ' + l, 'r = ' + r];
        if (mid != null) vars.push('mid = ' + mid);
        step(line, vars, {array, focus:mid, stack, output});
      }
      show(0);
      do {
        if (recursive) stack.push(`[${l}, ${r}]`);
        if (recursive || l === 0 && r === array.length - 1) show(1);
        show(2);
        if (l > r) return show(lines.length, null, 'return -1');
        const mid = Math.floor((l + r) / 2);
        show(3, mid);
        show(4, mid);
        if (array[mid] === 34) return show(5, mid, 'return ' + mid);
        show(7, mid);
        if (array[mid] > 34) {
          r = mid - 1;
          show(8, mid);
        } else {
          l = mid + 1;
          show(10, mid);
        }
      } while (true);
    }, true);
  } else if (source.startsWith('int search')) {
    const search = deck === 'dsa-search';
    const x = search ? 19 : 5;
    sequence(search ? '34,28,27,7,19,24,29,16' : '3,2,7,4,1,6,9,5', (array, step) => {
      step(1, ['x = ' + x, 'n = ' + array.length], {array});
      for (let i = 0; i < array.length; i++) {
        const vars = ['x = ' + x, 'i = ' + i];
        step(2, vars, {array, focus:i});
        step(3, [...vars, array[i] + ' == ' + x], {array, focus:i});
        if (array[i] === x) return step(4, vars, {array, focus:i, output:'return ' + i});
      }
      step(5, ['i = ' + array.length], {array, output:'return -1'});
    });
  } else if (deck === 'dsa-introdution') {
    const insert = /insert/i.test(source);
    const visit = source.includes('visit');
    const algorithm = source.startsWith('Algorithm');
    if (algorithm) model.language = pseudo;
    sequence('2,4,6,8', (array, step) => {
      const n = array.length, pos = Math.min(1, n - 1);
      const vars = visit ? ['n = ' + n] : ['n = ' + n, 'pos = ' + pos];
      if (insert) vars.push('x = 7');
      step(1, vars, {array});
      let output = '';
      for (let i = insert ? n - 1 : visit ? 0 : pos;
        insert ? i >= pos : i < (visit ? n : n - 1); i += insert ? -1 : 1) {
        const state = [...vars, 'i = ' + i];
        step(2, state, {array, focus:i, output});
        if (insert) array[i + 1] = array[i];
        else if (visit) output += array[i] + ' ';
        else array[i] = array[i + 1];
        step(3, state, {array, focus:insert ? i + 1 : i, write:!visit, output});
      }
      if (insert) array[pos] = 7;
      else if (!visit) array.pop();
      step(insert ? (algorithm ? 5 : 4) : 4, ['n = ' + n, ['Logical size = ' + array.length, 'Số phần tử sau thao tác = ' + array.length]], {array, output});
    });
  } else if (deck === 'dsa-stackqueue') {
    model.language = pseudo;
    const name = lines[0].split('(')[0];
    configure(null, null, (_, step) => {
      const array = [4, 3, 8];
      const show = (line, ...vars) => step(line, vars, {array});
      show(0, variant ? 'head → 4' : 'max = 5');
      if (name === 'reset arr' || name === 'head = NULL') {
        array.length = 0;
        lines.forEach((_, i) => show(i + 1, ...lines.slice(0, i + 1)));
      } else if (name === 'push' || name === 'enQueue') {
        const stack = name === 'push';
        const end = stack ? 'top' : 'right';
        show(1, 'val = 6', end + ' = 2');
        show(2, 'max = 5', stack ? 'top = 2' : 'count = 3');
        if (!stack) show(3, 'right = 2');
        show(stack ? 3 : 6, end + ' = 3');
        if (!stack) show(7, 'count = 4');
        array.push(6);
        step(stack ? 4 : 8, [end + ' = 3', 'val = 6'], {array, focus:3, write:true});
      } else if (name === 'addAtHead' || name === 'addAtTail') {
        const first = name === 'addAtHead';
        show(1, 'val = 6');
        show(2, 'newNode → 6');
        if (first) show(3, '6 → 4');
        else {
          show(3, 'head ≠ NULL');
          for (let i = 0; i < array.length; i++) {
            show(i ? 7 : 5, 'tmp → ' + array[i]);
            show(6, i < 2 ? 'tmp→next ≠ NULL' : 'tmp→next = NULL');
          }
        }
        if (first) array.unshift(6);
        else array.push(6);
        show(first ? 4 : 8, 'head → ' + array.join(' → ') + ' → NULL');
      } else {
        const stack = name === 'pop', queue = name === 'deQueue';
        const value = stack ? 8 : 4;
        show(1, stack ? 'top = 2' : queue ? 'left = 0' : 'head → 4');
        show(2, stack ? 'top ≠ -1' : queue ? 'count = 3' : 'head ≠ NULL');
        show(stack ? 6 : 3, 'tmp = ' + value);
        if (queue) show(4, 'left = 0');
        if (stack) array.pop();
        else array.shift();
        show(stack ? 7 : queue ? 7 : 4, stack ? 'top = 1' : queue ? 'left = 1' : 'head → 3');
        if (queue) show(8, 'count = 2');
        step(stack ? 8 : queue ? 9 : 5, ['tmp = ' + value], {array, output:'return ' + value});
      }
    });
  } else if (source.startsWith('bool primeCheck')) {
    integer(97, 0, 100000, (n, step) => {
      const show = (line, i, output) => step(line, ['n = ' + n, i ? 'i = ' + i : ''], {output});
      show(1);
      show(2);
      if (n === 2 || n === 3) return show(3, null, 'true');
      show(4);
      if (n < 3 || n % 2 === 0 || n % 3 === 0) return show(5, null, 'false');
      for (let i = 5; i * i <= n; i += 6) {
        show(6, i);
        show(7, i);
        if (n % i === 0 || n % (i + 2) === 0) return show(8, i, 'false');
      }
      show(9, null, 'true');
    });
  } else if (source.startsWith('int sum')) {
    integer(4, 1, 10, (a, step) => {
      const vars = ['a = ' + a];
      if (source.includes('if')) vars.push('x = 1');
      if (source.includes('int j')) vars.push('b = 3');
      step(1, [...vars, 'sum = 0']);
      let sum = 0;
      const branch = source.includes('if');
      if (branch) step(2, vars);
      function loop(line, v, end) {
        for (let i = 1; i <= end; i++) {
          step(line, [...vars, v + ' = ' + i, 'sum = ' + sum]);
          sum += i;
          step(line + 1, [...vars, v + ' = ' + i, 'sum = ' + sum]);
        }
      }
      loop(branch ? 3 : 2, 'i', a);
      if (source.includes('int j')) loop(5, 'j', 3);
    });
  } else if (source.startsWith('a =')) {
    configure(null, null, (_, step) => {
      const env = {b:4, c:3};
      step(0, ['b = 4', 'c = 3']);
      lines.forEach((line, i) => {
        const [target, op, first, , second] = line.replace(';', '').split(' ');
        env[target] = op === '+=' ? env[target] + env[first] :
          second ? env[first] + env[second] : Math.sqrt(env.b);
        step(i + 1, [target + ' = ' + env[target], 'O(1)']);
      });
    });
  } else if (source.includes('pre_order')) {
    model.language = pseudo;
    configure(null, null, (_, step) => {
      const array = [34,17,66,'∅',68,71,'∅','∅'];
      const stack = [];
      let output = '';
      function visit(i) {
        stack.push('pre_order(' + i + ')');
        const show = line => step(line, ['i = ' + i], {array, focus:i, stack, output});
        show(1);
        show(2);
        if (i < array.length && array[i] !== '∅') {
          output += array[i] + ' ';
          show(3);
          show(4);
          visit(2 * i + 1);
          show(5);
          visit(2 * i + 2);
        }
        stack.pop();
      }
      visit(0);
      step(0, [], {array, output});
    });
  } else if (source.startsWith('tmp')) {
    sequence('4,3,8', (array, step) => {
      step(0, ['flag = 3'], {array});
      for (let i = 0; i < array.length; i++) {
        const result = variant ? array[i] !== 3 : i < array.length - 1;
        step(1, ['tmp → ' + array[i], 'flag = 3'], {array, focus:i, output:String(result)});
        if (!result) break;
      }
    });
  } else if (deck === 'dsa-tree') {
    example([1,['Node']], [2,['left → NULL']], [3,['left → NULL','value = 11']], [4,['left → NULL','value = 11','right → NULL']]);
  } else {
    example([1,['Node']], [2,['data = 4']], [3,['data = 4','next → NULL']]);
  }
}
