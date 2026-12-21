'use strict';

page('How does a program choose its next instruction?', 'Chương trình chọn lệnh tiếp theo như thế nào?',
  table([[['Construct', 'Cấu trúc'], ['What happens next?', 'Lệnh nào chạy tiếp?'], ['Example', 'Ví dụ']],
    [['Sequence', 'Tuần tự'], ['Execute statements in order', 'Chạy các lệnh theo thứ tự'], 'a = 1; b = a + 2;'],
    [['Branch', 'Rẽ nhánh'], ['Choose a path', 'Chọn một nhánh'], 'if, switch'],
    [['Loop', 'Vòng lặp'], ['Repeat a block', 'Lặp lại một khối lệnh'], 'for, while, do … while'],
    [['Input and output', 'Nhập xuất'], ['Read or write data', 'Đọc hoặc ghi dữ liệu'], 'scanf, printf'],
    [['Function call', 'Gọi hàm'], ['Run a named block and return', 'Chạy hàm rồi quay về nơi gọi'], 'sqrt(9)']]));

function flow(kind) {
  const box = element('div');
  const loop = kind === 'loop';
  const tests = loop ? [['Test', 'Điều kiện']] : kind === 'if' ? ['score >= 9', 'score >= 8'] : ['choice == 1', 'choice == 2'];
  const actions = loop ? [['Loop body', 'Thân vòng lặp']] : kind === 'if' ? ['A+', 'A', ['Other', 'Khác']] : [['Rain', 'Mưa'], ['Sun', 'Nắng'], 'default'];
  const end = loop ? 750 : 1020;
  let shapes = '';
  function label(x, y, value) {
    const [en, vi] = [value].flat();
    shapes += `<text x="${x}" y="${y}" text-anchor="middle" dy="8" data-vi="${vi || en}">${en}</text>`;
  }
  function arrow(path) {
    shapes += `<path d="${path}" fill="none" stroke="#17242e" stroke-width="2" marker-end="url(#tip-${kind})"/>`;
  }
  tests.forEach((test, i) => {
    const x = 210 + 340 * i;
    shapes += `<path d="M${x} 10l114 52 -114 52 -114 -52z" fill="#eef5ff" stroke="#2563eb" stroke-width="2"/>`;
    label(x, 62, test);
    arrow(`M${x} 114v62`);
    label(x + 48, 143, ['True', 'Đúng']);
    arrow(`M${x + 114} 62H${loop ? end - 90 : i ? 890 : x + 226}`);
    label(x + 170, 39, ['False', 'Sai']);
  });
  actions.forEach((action, i) => {
    const x = 210 + 340 * i;
    if (i === 2) arrow('M890 62V176');
    shapes += `<rect x="${x - 92}" y="177" width="184" height="52" rx="4" stroke="#166534" stroke-width="2" fill="#e6f3ed"/>`;
    label(x, 203, action);
    arrow(loop ? 'M118 203H34V62H96' : `M${x} 229V260H1020V230`);
  });
  label(end, loop ? 62 : 206, ['Next', 'Tiếp']);
  box.innerHTML = `<svg viewBox="0 0 1148 275"><defs><marker id="tip-${kind}" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5 0 10z"/></marker></defs>${shapes}</svg>`;
  return box;
}

page('The first matching branch', 'Nhánh đầu tiên thỏa điều kiện',
  code(`if (score >= 9) {
  puts("A+");
} else if (score >= 8) {
  puts("A");
} else {
  puts("Other");
}`), flow('if'));
page('Choosing a case with switch', 'Chọn nhánh bằng switch',
  ['Each case has a constant value. A break exits the switch.', 'Mỗi case có một giá trị hằng. Lệnh break thoát khỏi switch.'],
  code(`switch (choice) {
  case 1: puts("Rain"); break;
  case 2: puts("Sun"); break;
  default: puts("Unknown");
}`), flow('switch'));
page('When does a loop stop?', 'Khi nào vòng lặp dừng?',
  ['A while loop checks its condition before each iteration.', 'Vòng lặp while kiểm tra điều kiện trước mỗi lượt.'],
  flow('loop'), ['If the condition stays true, the loop needs another way to exit.', 'Nếu điều kiện luôn đúng, vòng lặp cần một cách khác để thoát.']);

for (const [name, source, en, vi] of [
  ['for', `for (int i = 0; i < 5; i++) {
  printf("%d ", i);
}`, 'Initialize once, test before each iteration and increment after the body.', 'Khởi tạo một lần, kiểm tra trước mỗi lượt và tăng biến đếm sau thân vòng lặp.'],
  ['while', `int i = 0;
while (i < 5) {
  printf("%d ", i);
  i++;
}`, 'Starting at 5 would skip the entire body.', 'Nếu bắt đầu từ 5, chương trình bỏ qua toàn bộ thân vòng lặp.'],
  ['do … while', `int i = 0;
do {
  printf("%d ", i);
  i++;
} while (i < 5);`, 'The first iteration runs even if i starts at 5.', 'Ngay cả khi i bắt đầu từ 5, thân vòng lặp vẫn chạy một lần.']
]) {
  page('The ' + name + ' loop', 'Vòng lặp ' + name, code(source),
    table([[['Iteration', 'Lượt'], 1, 2, 3, 4, 5], [['Output', 'Kết quả'], 0, 1, 2, 3, 4]], true),
    [en, vi]);
}

page('Exercises with positive integers', 'Bài tập với số nguyên dương',
  ['Determine whether n is prime. Test 1, 2 and 9.', 'Kiểm tra n có phải số nguyên tố hay không. Thử với 1, 2 và 9.'],
  ['Reverse the digits of n. For example, 123 becomes 321.', 'Đảo các chữ số của n. Ví dụ, 123 thành 321.'],
  ['Use the remainder modulo 10 to extract the last digit, then divide by 10.', 'Dùng phép chia lấy dư cho 10 để tách chữ số cuối rồi chia nguyên cho 10.']);

page('Exercise with a repeating menu', 'Bài tập tạo menu lặp',
  ['Display the menu again after each choice until the user enters 0.', 'Hiện lại menu sau mỗi lựa chọn cho đến khi người dùng nhập 0.'],
  table([[['Choice', 'Lựa chọn'], ['Weather', 'Thời tiết'], ['Action', 'Hành động']],
    [1, ['Rain', 'Trời mưa'], ['Bring a raincoat', 'Cần mang áo mưa']],
    [2, ['Sun', 'Trời nắng'], ['Bring an umbrella', 'Cần mang ô']],
    [0, '—', ['Exit', 'Thoát']], [['Other', 'Khác'], '—', ['Unknown', 'Không biết mang gì']]]));
