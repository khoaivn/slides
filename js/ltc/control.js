'use strict';

page('How does a program choose its next instruction?', 'Cấu trúc điều khiển',
  ['Control structures let a program take different actions depending on a condition.', 'Cấu trúc điều khiển giúp chương trình thực hiện các hành động khác nhau dựa trên điều kiện cụ thể.'],
  ['The two main types are branches and loops.', 'Hai loại chính là cấu trúc rẽ nhánh (if else, switch) và cấu trúc lặp (for, while, do-while).'],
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

page('The first matching branch', 'Cấu trúc if else',
  ['Classify scores as A+, A, B+, B, C+, C, D+, D or F.', 'Ví dụ phân loại điểm số A+, A, B+, B, C+, C, D+, D, F.'],
  code(`if (score >= 9) {
  puts("A+");
} else if (score >= 8) {
  puts("A");
} else {
  puts("Other");
}`), flow('if'));
page('Choosing a case with switch', 'Cấu trúc switch',
  ['The expression has an integer type. Each case has a constant value. A break exits the switch.', 'Biểu thức là dạng số nguyên. Giá trị của case là hằng số. Lệnh break thoát khỏi switch.'],
  code(`switch (choice) {
  case 1: puts("Rain"); break;
  case 2: puts("Sun"); break;
  default: puts("Unknown");
}`), flow('switch'));
page('When does a loop stop?', 'Vòng lặp',
  ['A loop repeats a block of statements based on a condition.', 'Vòng lặp là cấu trúc cho phép thực hiện một khối lệnh nhiều lần dựa trên điều kiện xác định.'],
  flow('loop'), ['Identify the starting point, the stopping condition and what changes on each iteration.', 'Trong vòng lặp có 3 yếu tố. Điểm bắt đầu, điểm dừng (giá trị logic) và sự thay đổi trong mỗi vòng.']);

for (const [name, source, en, vi] of [
  ['for', `for (int i = 0; i < 5; i++) {
  printf("Vong thu %d\\n", i);
}`, 'Initialize once, test before each iteration and increment after the body.', 'Khởi tạo một lần, kiểm tra trước mỗi lượt và tăng biến đếm sau thân vòng lặp.'],
  ['while', `int i = 0;
while (i < 5) {
  printf("Vong thu %d\\n", i);
  i++;
}`, 'Starting at 5 would skip the entire body.', 'Nếu bắt đầu từ 5, chương trình bỏ qua toàn bộ thân vòng lặp.'],
  ['do … while', `int i = 0;
do {
  printf("Vong thu %d\\n", i);
  i++;
} while (i < 5);`, 'The first iteration runs even if i starts at 5.', 'Ngay cả khi i bắt đầu từ 5, thân vòng lặp vẫn chạy một lần.']
]) {
  page('The ' + name + ' loop', 'Vòng lặp ' + name, code(source),
    table([[['Iteration', 'Lượt'], 1, 2, 3, 4, 5], [['Output', 'Kết quả'], 0, 1, 2, 3, 4]], true),
    [en, vi]);
}

exercise('Write a program to compute the sum from 1 to 50.', 'Viết chương trình tính tổng từ 1 đến 50.', '1 … 50', '1275');
exercise('Print all numbers divisible by 7 between 20 and 100.', 'Viết chương trình in ra số chia hết cho 7 trong khoảng 20 đến 100.', '20 100', '21 28 35 42 49 56 63 70 77 84 91 98');
exercise('Read an integer. Ask again if it is less than 1 or greater than 10.', 'Viết chương trình nhập số nguyên, nếu số nguyên nhỏ hơn 1 hoặc lớn hơn 10 thì nhập lại.', '0 11 7', '7');
exercise('Given a positive integer n, determine whether n is prime.', 'Cho một số nguyên dương n. Hãy kiểm tra xem n có phải số nguyên tố không.', '19', 'YES');
exercise('Given a positive integer n, print its digits in reverse order.', 'Cho một số nguyên dương n. Hãy in ra số đảo ngược của số đó. Ví dụ 123 thì in ra 321.', '123', '321');
exercise('Display a menu with 1 for rain, 2 for sun and 0 to exit. Print “Can mang ao mua” for 1 and “Can mang o” for 2. Stop on 0. Otherwise print “Khong biet mang gi”.',
  'Viết một chương trình hiển thị một menu gồm 1. Trời mưa, 2. Trời nắng, 0. Exit. Nếu chọn 1 thì hiện “Can mang ao mua”, chọn 2 thì hiện “Can mang o”, chọn 0 thì dừng chương trình, còn không thì hiện “Khong biet mang gi”.',
  '1 2 0', 'Can mang ao mua\nCan mang o');
