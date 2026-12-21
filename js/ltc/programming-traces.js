'use strict';

function programmingTrace({source, lines, model, configure, integer, sequence, example}) {
  const has = token => source.includes(token);
  const main = ['main()'];
  if (has('A[100]')) {
    configure(null, null, (_, step) => {
      const data = [2, 6, 8, 5, 90, 32, ...Array(94).fill(0)];
      let max = data[0];
      const show = (line, i) => {
        const base = Math.min(92, Math.floor(i / 8) * 8);
        step(line, ['i = ' + i, 'max = ' + max, `A[${base}…${base + 7}]`],
          {array:data.slice(base, base + 8), offset:base, focus:i - base});
      };
      show(4, 0);
      for (let i = 1; i < data.length; i++) {
        show(5, i);
        show(6, i);
        if (data[i] > max) {
          max = data[i];
          show(7, i);
        }
      }
      step(9, ['max = ' + max], {output:'Max = ' + max});
    });
  } else if (has('circumference')) {
    example([6,[],null,main], [7,['radius = 5.0'],null,main],
      [8,['radius = 5.0'],null,main], [13,['r = 5.0'],null,[...main,'circumference(5)']],
      [14,['2 × 3.14159 × 5 = 31.4159'],null,[...main,'circumference(5)']],
      [8,['result = 31.4159'],null,main], [9,['result = 31.4159'],'Circumference for radius 5.00 is 31.42',main]);
  } else if (has('score >=')) {
    integer(8, 0, 10, (n, step) => {
      const vars = ['score = ' + n];
      step(1, [...vars, 'score >= 9 → ' + (n >= 9)]);
      if (n < 9) step(3, [...vars, 'score >= 8 → ' + (n >= 8)]);
      step(n >= 9 ? 2 : n >= 8 ? 4 : 6, vars, {output:n >= 9 ? 'A+' : n >= 8 ? 'A' : 'Other'});
    });
  } else if (has('switch (choice)')) {
    integer(1, 0, 9, (n, step) => {
      const vars = ['choice = ' + n];
      step(1, vars);
      step(n === 1 ? 2 : n === 2 ? 3 : 4, vars, {output:n === 1 ? 'Rain' : n === 2 ? 'Sun' : 'Unknown'});
    });
  } else if (has('Vong thu')) {
    configure(null, null, (_, step) => {
      const post = has('do {'), counted = has('for (');
      let output = '';
      const show = (line, i) => step(line, ['i = ' + i], {output});
      show(1, 0);
      for (let i = 0; i < 5; i++) {
        if (!post) show(counted ? 1 : 2, i);
        output += 'Vong thu ' + i + '\n';
        show(counted ? 2 : 3, i);
        show(counted ? 1 : 4, i + 1);
        if (post) show(5, i + 1);
      }
      if (!post) show(counted ? 1 : 2, 5);
    });
  } else if (has('int sum = a + b')) {
    example([1,['a = 3']], [2,['a = 3','b = 7']],
      [3,['sum = 3 + 7 = 10']], [4,['sub = 3 − 7 = −4']],
      [5,['mul = 3 × 7 = 21']], [6,['div = 3 / 7 = 0']], [7,['mod = 3 % 7 = 3']]);
  } else if (has('if (a != b)')) {
    example([1,['a = 4']], [2,['a = 4','b = 7']], [3,['4 != 7 → true']], [4,['a != b'],'a != b']);
  } else if (has('if (a > 5')) {
    example([1,['a = 6']], [2,['a = 6','b = 7']], [3,['6 > 5 → true']], [3,['7 < 10 → true']], [4,['true && true'],'OK']);
  } else if (has('int c = a & b')) {
    configure(null, null, (_, step) => {
      const values = [5, 3, 5 & 3, 5 | 3, 5 ^ 3, ~5, 5 << 2, 5 >> 2];
      values.forEach((value, i) => {
        const bits = (value & 255).toString(2).padStart(8, '0');
        step(i + 1, ['abcdefgh'[i] + ' = ' + value, ['Low eight bits','Tám bit thấp']], {array:[...bits]});
      });
    });
  } else if (has('x += 5')) {
    example([1,['x = 10']], [2,['x = 15']], [3,['x = 30']], [4,['x = 30'],'30']);
  } else if (has('Positive even')) {
    integer(6, -99, 99, (n, step) => {
      step(0, ['n = ' + n]);
      step(1, [n + ' % 2 = ' + n % 2, n % 2 ? '' : 'n > 0 → ' + (n > 0)]);
      if (n % 2 === 0 && n > 0) step(2, ['n = ' + n], {output:'Positive even number'});
    });
  } else if (has('5 & 2')) {
    example([0,['5 = 0101','2 = 0010']], [1,['0101 & 0010 = 0000'],'0'], [2,['true && true'],'0\n1']);
  } else if (has('2 + 3 * 4')) {
    example([0,['3 × 4 = 12']], [1,['a = 14']], [2,['a = 14','b = 20']]);
  } else if (has('sizeof(long)')) {
    example([0,[['Example platform: 32-bit long','Ví dụ với long 32 bit']]], [1,['sizeof(long) = 4'],'4']);
  } else if (has('(double)5')) {
    example([1,['5 / 2 = 2','a = 2.0']], [2,['5.0 / 2 = 2.5','b = 2.5']]);
  } else if (has('char ch')) {
    example([1,["ch = 'A'"]], [2,['%c'],'A'], [3,['%d'],'A\n65']);
  } else if (has('bool ready')) {
    example([5,['ready = true']], [6,['ready = true','waiting = false']], [7,['ready = 1','waiting = 0'],'1 0']);
  } else if (has('A[i + 1]') || has('A[i - 1]')) {
    const insert = has('A[i - 1]');
    sequence('1, 2, 3, 4, 5', (array, step) => {
      const n = array.length, pos = Math.min(1, n - 1);
      const show = (line, i, write) => step(line, ['pos = ' + pos, 'i = ' + i, insert ? 'x = 7' : '', 'n = ' + n],
        {array, focus:i, write});
      show(0, insert ? n : pos);
      for (let i = insert ? n : pos; insert ? i > pos : i < n - 1; i += insert ? -1 : 1) {
        show(1, i);
        array[i] = array[i + (insert ? -1 : 1)];
        show(2, i, true);
      }
      if (insert) {
        array[pos] = 7;
        show(4, pos, true);
      } else array.pop();
      step(insert ? 5 : 4, ['n = ' + array.length], {array});
    });
  } else if (has('int x = 7;')) {
    configure(null, null, (_, step) => {
      const array = [7,3,7,5,7];
      let output = '';
      step(1, [], {array});
      step(2, ['x = 7'], {array});
      array.forEach((v, i) => {
        const vars = ['i = ' + i,'x = 7'];
        step(3, vars, {array, focus:i, output});
        step(4, [...vars, v + ' == 7'], {array, focus:i, output});
        if (v === 7) {
          output += i + ' ';
          step(5, vars, {array, focus:i, output});
        }
      });
    });
  } else if (has('int A[5]')) {
    configure(null, null, (_, step) => {
      const address = has('%p');
      const array = address ? [1,2,3,4,5] : Array(5).fill('—');
      step(1, ['int A[5]'], {array});
      if (!address) array[4] = 4;
      step(2, address ? [['Example addresses','Địa chỉ minh họa']] : ['A[4] = 4'],
        {array, focus:address ? 1 : 4, write:!address, output:address ? '0x1000 0x1004' : ''});
    });
  } else if (has('[3][4]') || has('[3][3][3]')) {
    const cube = has('[3][3][3]');
    configure(null, null, (_, step) => {
      for (let i = 0; i < (cube ? 9 : 3); i++) {
        const name = cube ? `A[${Math.floor(i / 3)}][${i % 3}]` : `a[${i}]`;
        step(1, [name], {array:Array.from({length:cube ? 3 : 4}, (_, j) => name + '[' + j + ']')});
      }
    });
  } else if (has('char s[10]')) {
    configure('Hello', ['1–9 ASCII characters','1–9 ký tự ASCII'], (input, step) => {
      if (!/^[ -~]{1,9}$/.test(input)) return false;
      const array = [...input, ...(input.length < 9 ? ['\\n'] : []), '\\0'];
      step(1, ['s'], {array:[...'Hello','\\0']});
      step(2, ['fgets'], {array, focus:array.length - 1});
      step(3, ['%s'], {array, output:input});
    });
  } else if (has('std::string family')) {
    configure('Nguyen Van, An', ['Family name, given name','Họ và đệm, tên'], (input, step) => {
      const names = input.split(',').map(v => v.trim());
      if (names.length !== 2 || names.some(v => !v || v.length > 24)) return false;
      const name = names.join(' '), pos = name.lastIndexOf(' ');
      step(2, ['family = ' + names[0]]);
      step(3, ['given = ' + names[1]]);
      step(4, ['name = ' + name]);
      const found = name.includes('Nguyen');
      step(5, ['find → ' + (found ? name.indexOf('Nguyen') : 'npos')]);
      const output = found ? name + '\n' : '';
      if (found) step(6, ['name'], {output});
      step(8, ['pos = ' + new TextEncoder().encode(name.slice(0, pos)).length], {output});
      step(9, ['substr'], {output:output + name.slice(pos + 1)});
    });
  } else if (has('int aa')) {
    const address = '0x7ffeefbff5dc';
    const first = has('aa = 55');
    const vars = ['p → aa', 'p = ' + address];
    const output = address + ' 10';
    example([1,['aa = 10']], [2,[...vars,'aa = 10']],
      [3,[...vars,first ? '*p = 10' : '*p = 25'],first ? output : ''],
      [4,[...vars,first ? 'aa = 55' : 'aa = 25'],first ? output : '25'],
      ...(first ? [[5,[...vars,'*p = 55'],output + ' 55']] : []));
  } else if (has('int arr[3]')) {
    configure(null, null, (_, step) => {
      const array = [11,22,33];
      step(1, ['arr'], {array});
      step(2, ['p → arr[0]'], {array, focus:0});
      step(3, ['p + 1 → arr[1]'], {array, focus:1, output:'22'});
    });
  } else if (has('malloc(')) {
    integer(5, 1, 9, (n, step) => {
      const array = Array(n).fill('—');
      step(2, ['n = ' + n]);
      step(5, ['arr → ' + n + ' × sizeof(int)'], {array});
      step(6, ['arr != NULL'], {array});
      for (let i = 0; i < n; i++) {
        step(9, ['i = ' + i], {array, focus:i});
        array[i] = i;
        step(10, ['arr[' + i + '] = ' + i], {array, focus:i, write:true});
      }
      step(12, [['Memory released','Đã giải phóng bộ nhớ']]);
    });
  } else if (has('long long result')) {
    const fn = has('factorial');
    const loop = (n, step) => {
      let result = 1;
      const stack = fn ? [...main, 'factorial(' + n + ')'] : main;
      step(fn ? 2 : 1, ['result = 1'], {stack});
      for (let i = 2; i <= n; i++) {
        step(fn ? 3 : 2, ['i = ' + i, 'result = ' + result], {stack});
        result *= i;
        step(fn ? 4 : 3, ['i = ' + i, 'result = ' + result], {stack});
      }
      step(fn ? 6 : 5, ['result = ' + result], {stack:main, output:(fn ? 'return ' : '') + result});
    };
    if (fn) integer(5, 0, 18, loop);
    else {
      model.language = 'C++';
      configure(null, null, (_, step) => loop(5, step));
    }
  } else if (has('modifyValue')) {
    const copy = has('int x)'), address = has('int *x');
    const stack = [...main,'modifyValue()'];
    const binding = address ? 'x → a' : copy ? 'x = 10' : 'x ≡ a';
    example([8,['a = 10'],null,main], [9,['a = 10'],null,main],
      [3,['a = 10',binding],null,stack], [4,[copy ? 'a = 10' : 'a = 100',address ? '*x = 100' : 'x = 100'],null,stack],
      [10,[copy ? 'a = 10' : 'a = 100'],copy ? '10' : '100',main]);
  } else if (has('int add')) {
    example([5,[],null,main], [6,['add(5, 3)'],null,main],
      [10,['a = 5','b = 3'],null,[...main,'add(5, 3)']], [11,['return 8'],null,[...main,'add(5, 3)']],
      [6,[],'5 + 3 = 8',main]);
  } else if (has('heading(void)')) {
    example([1,['heading()']], [2,['heading()'],'Students'], [3,['return 0'],'Students']);
  } else if (has('void show')) {
    example([1,['global count = 1']], [3,[],null,['show()']], [4,['local count = 2'],null,['show()']], [5,['local count = 2'],'2',['show()']]);
  } else if (has('struct Quat')) {
    example([1,['Quat']], [2,['so_canh']], [3,['van_toc_gio']], [4,['thuong_hieu[30]']],
      [7,['aa']], [8,['bb[0]','bb[1]','bb[2]','bb[3]']], [9,['aa.so_canh = 4']], [10,['aa.so_canh = 4','bb[0].van_toc_gio = 3']]);
  } else if (has('struct Date')) {
    example([1,['Date']], [2,['day','month','year']], [4,['Student']], [6,['dob → Date']], [9,['An','5','9','2006']], [10,['s.dob'],'05/09/2006']);
  } else if (has('students[3]')) {
    configure(null, null, (_, step) => {
      const rows = ['An 19 3.50','Binh 20 3.00','Chi 19 3.75'];
      let output = '';
      step(1, ['students[3]']);
      rows.forEach((row, i) => {
        step(3, ['p → students[' + i + ']']);
        step(4, ['p→name = ' + row.split(' ')[0]]);
        step(5, [row]);
      });
      rows.forEach((row, i) => {
        step(10, ['p → students[' + i + ']'], {output});
        output += row + '\n';
        step(11, [row], {output});
      });
    });
  } else if (has('p->age++')) {
    example([1,['s.age = 19']], [2,['p → s']], [3,['p→age = 20']], [4,['s.age = 20'],'20']);
  } else if (has('struct Student')) {
    example([1,['Student']], [2,['name[50]']], [3,['age']], [4,['gpa']], [7,['An','19','3.50']]);
  } else if (has('FILE *out')) {
    example([4,['data.txt','w']], [5,['out != NULL']], [9,['data.txt ← 10 students!']], [10,['fclose(out) = 0']], [11,['return 0']]);
  } else if (has('FILE *in')) {
    example([4,['data.txt','r']], [5,['in != NULL']], [9,['buffer[100]']], [10,['buffer ← 10 students!']],
      [11,['printf'],'10 students!'], [13,['ferror(in) = 0'],'10 students!'], [14,['fclose(in)'],'10 students!']);
  } else if (has('std::ofstream')) {
    const header = 'ID Name Score', record = 'ms01 Nguyen 9';
    example([1,['data.txt','out']], [3,[header]], [4,[header,record]], [5,['out.close()']],
      [8,['data.txt','in']], [11,['line = ' + header]], [12,['line = ' + header],header],
      [11,['line = ' + record],header], [12,['line = ' + record],header + '\n' + record],
      [14,['in.eof() = true'],header + '\n' + record]);
  }
  if (!model.run) throw new Error('Missing trace: ' + lines[0]);
}
