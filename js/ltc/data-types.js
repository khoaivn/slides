'use strict';

page('What does a type determine?', 'Kiểu dữ liệu là gì?',
  ['A data type determines the values a variable can store and how much memory it needs.', 'Kiểu dữ liệu xác định loại giá trị mà một biến có thể lưu trữ và lượng bộ nhớ cần thiết.'],
  table([[['Data', 'Dữ liệu'], ['Type', 'Kiểu'], ['Example', 'Ví dụ']],
    [['Integer', 'Số nguyên'], 'int', '42'],
    [['Floating point', 'Số thực dấu phẩy động'], 'double', '3.14'],
    [['Character', 'Ký tự'], 'char', "'A'"],
    [['Truth value', 'Giá trị logic'], 'bool', 'true']]));

page('Integer types', 'Kiểu số nguyên',
  ['Sizes vary by platform. This example uses 8 bits per byte and a 4-byte long.', 'Kích thước tùy nền tảng. Ví dụ này dùng byte 8 bit và kiểu long 4 byte.'],
  table([[['Type', 'Kiểu'], 'Byte', ['Range', 'Phạm vi'], ['Declaration', 'Khai báo']],
    ['short', 2, '−32 768 … 32 767', 'short c = 5;'],
    ['int', 4, '−2 147 483 648 … 2 147 483 647', 'int a = -10;'],
    ['unsigned int', 4, '0 … 4 294 967 295', 'unsigned int b = 100;'],
    ['long', 4, '−2 147 483 648 … 2 147 483 647', 'long d = 100000L;'],
    ['long long', 8, ['Signed 64-bit integer', 'Số nguyên có dấu 64 bit'], 'long long e = 10000000000LL;']]),
  code('printf("%zu", sizeof(long));'));

page('Floating-point precision', 'Kiểu số thực',
  table([[['Type', 'Kiểu'], ['Typical bytes', 'Số byte thường gặp'], ['Significant digits', 'Số chữ số có nghĩa'], ['Example', 'Ví dụ']],
    ['float', 4, '≈ 7', '3.14f'], ['double', 8, '≈ 15', '3.1415926535'],
    ['long double', '8 / 12 / 16', ['Platform dependent', 'Tùy nền tảng'], '2.718281828459L']]),
  ['Which expression keeps the fractional part of the quotient?', 'Biểu thức nào giữ được phần thập phân của thương?'],
  code(`double a = 5 / 2;
double b = (double)5 / 2;`),
  ['The cast happens before division. The results are 2.0 and 2.5.', 'Phép ép kiểu diễn ra trước phép chia. Hai kết quả lần lượt là 2,0 và 2,5.']);

page('Characters and character codes', 'Kiểu ký tự (char)',
  ['A char occupies one byte. The output format determines how printf displays its value.', 'Một biến char chiếm một byte. Định dạng quyết định cách printf hiển thị giá trị.'],
  code(`char ch = 'A';
printf("%c\\n", ch);
printf("%d\\n", ch);`),
  ['On an ASCII system, the first line prints A and the second prints 65.', 'Trên hệ thống dùng ASCII, dòng đầu in A và dòng sau in 65.']);

const ascii = 'NUL SOH STX ETX EOT ENQ ACK BEL BS HT LF VT FF CR SO SI DLE DC1 DC2 DC3 DC4 NAK SYN ETB CAN EM SUB ESC FS GS RS US SP'.split(' ');
for (let n = 33; n < 127; n++) ascii.push(String.fromCharCode(n));
ascii.push('DEL');
for (const start of [0, 64]) {
  const range = start + '–' + (start + 63);
  const rows = [['Hex', ...'0123456789ABCDEF']];
  for (let n = start; n < start + 64; n += 16) rows.push([n / 16 + 'x', ...ascii.slice(n, n + 16)]);
  const grid = table(rows, true);
  grid.classList.add('prime-tests');
  page('ASCII codes ' + range, 'Bảng mã ASCII ' + range, grid,
    start ? ['Row 4 and column 1 give 0x41, the code for A.', 'Hàng 4 và cột 1 cho mã 0x41 của chữ A.']
      : ['Combine the row and column in hexadecimal. LF is 0x0A and SP is 0x20.', 'Ghép hàng và cột theo hệ thập lục phân. LF là ký tự xuống dòng 0x0A, SP là dấu cách 0x20.']);
}

page('Boolean values', 'Kiểu dữ liệu logic (bool)',
  ['A bool stores true or false. In C17, include <stdbool.h> to use these names.', 'Biến bool lưu giá trị true hoặc false. Trong C17, cần khai báo thư viện <stdbool.h> để dùng các tên này.'],
  code(`#include <stdbool.h>
#include <stdio.h>

int main(void) {
  bool ready = true;
  bool waiting = !ready;
  printf("%d %d", ready, waiting);
  return 0;
}`),
  ['The program prints 1 0. Use sizeof(bool) to check its size in bytes.', 'Chương trình in 1 0. Dùng sizeof(bool) để kiểm tra kích thước theo byte.']);

exercise('Read a character. Print “Uppercase” for an uppercase letter, “Lowercase” for a lowercase letter and “Other” otherwise.',
  'Nhập một ký tự, nếu đó là ký tự chữ in hoa thì in ra “Uppercase”, nếu đó là ký tự in thường thì in ra “Lowercase”, còn lại thì in ra “Other”.',
  'G', 'Uppercase', ['Try m and ? as well.', 'Thử thêm với m và ?.']);

const circle = element('div');
circle.innerHTML = `<svg viewBox="0 0 1100 230" aria-hidden="true">
  <circle cx="550" cy="115" r="108" fill="#eef5ff" stroke="#2563eb" stroke-width="2"/>
  <path d="M550 115l76-76" stroke="currentColor" stroke-width="2"/>
  <circle cx="550" cy="115" r="4"/><text x="575" y="70">r</text>
</svg>`;
const area = exercise('Read a radius and print the area of the circle to two decimal places.',
  'Cho bán kính của đường tròn, hãy in ra diện tích của hình tròn (làm tròn đến 0,01).', '5', '78.54');
circle.className = 'intro-reveal';
area.firstChild.after(circle);
const equation = formula('S = \\pi r^2');
equation.classList.add('intro-reveal');
area.append(equation);
