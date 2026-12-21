'use strict';

page('What does an operator do?', 'Toán tử là gì?',
  ['Operators are symbols that perform operations on data.', 'Toán tử là các ký hiệu dùng để thực hiện các phép toán trên dữ liệu.'],
  table([['+', '−', '×', '÷'], ['3 + 7', '3 - 7', '3 * 7', '3 / 7'], [10, -4, 21, 0]], true),
  ['Both operands are integers. Division discards the fractional part.', 'Cả hai toán hạng đều là số nguyên nên phép chia bỏ phần thập phân.']);

page('Operator groups in C', 'Các nhóm toán tử trong C',
  ['C operators fall into the following main groups.', 'Trong C, toán tử được chia thành các nhóm chính sau.'],
  table([[['Group', 'Nhóm'], ['Operators', 'Toán tử']],
    [['Arithmetic', 'Toán tử số học'], '+  -  *  /  %'],
    [['Relational', 'Toán tử quan hệ'], '==  !=  >  <  >=  <='],
    [['Logical', 'Toán tử logic'], '&&  ||  !'],
    [['Assignment', 'Toán tử gán'], '=  +=  -=  *=  /=  %='],
    [['Bitwise', 'Toán tử bitwise'], '&  |  ^  ~  <<  >>'],
    [['Increment and decrement', 'Toán tử tăng giảm'], '++  --'],
    [['Conditional', 'Toán tử điều kiện'], '?:'],
    [['Pointer', 'Toán tử con trỏ'], '*  &']]));

function operations(en, vi, rows, source, ...rest) {
  const pair = element('div');
  pair.className = 'dsa-columns dsa-wide-left';
  pair.append(table([[['Operator', 'Toán tử'], ['Meaning', 'Ý nghĩa'], ['Expression', 'Biểu thức'], ['Result', 'Kết quả']], ...rows]), code(source));
  page(en, vi, pair, ...rest);
}

operations('Arithmetic', 'Toán tử số học', [
  ['+', ['Addition', 'Cộng'], '3 + 7', 10],
  ['-', ['Subtraction', 'Trừ'], '3 - 7', -4],
  ['*', ['Multiplication', 'Nhân'], '3 * 7', 21],
  ['/', ['Integer division', 'Chia nguyên'], '3 / 7', 0],
  ['%', ['Remainder', 'Chia lấy dư'], '3 % 7', 3]
], `int a = 3;
int b = 7;
int sum = a + b;
int sub = a - b;
int mul = a * b;
int div = a / b;
int mod = a % b;`, ['For positive integers, the remainder is smaller than the divisor. The divisor must be nonzero.', 'Với số nguyên dương, số dư nhỏ hơn số chia. Số chia phải khác 0.']);

operations('Comparisons', 'Toán tử quan hệ', [
  ['==', ['Equal', 'Bằng'], '4 == 7', 0],
  ['!=', ['Unequal', 'Khác'], '4 != 7', 1],
  ['>', ['Greater than', 'Lớn hơn'], '4 > 7', 0],
  ['<', ['Less than', 'Nhỏ hơn'], '4 < 7', 1],
  ['>=', ['At least', 'Lớn hơn hoặc bằng'], '4 >= 7', 0],
  ['<=', ['At most', 'Nhỏ hơn hoặc bằng'], '4 <= 7', 1]
], `int a = 4;
int b = 7;
if (a != b) {
  printf("a != b");
}`, ['In C, a true comparison yields 1 and a false comparison yields 0.', 'Trong C, phép so sánh đúng cho kết quả 1, sai cho kết quả 0.']);

operations('Assignment', 'Toán tử gán', [
  ['=', 'x = 10', 'x = 10', 10],
  ...['+', '-', '*', '/', '%'].map((op, i) => [op + '=', 'x = x ' + op + ' 3', 'x ' + op + '= 3', [13, 7, 30, 3, 1][i]])
], `int x = 10;
x += 5;
x *= 2;
printf("%d", x);`, ['Each row starts with x equal to 10. What does the program print?', 'Mỗi dòng trong bảng bắt đầu với x bằng 10. Chương trình in ra giá trị nào?'],
  ['The value changes from 10 to 15 and then to 30.', 'Giá trị tăng từ 10 lên 15 rồi nhân đôi thành 30.']);

operations('Logical operators', 'Toán tử logic', [
  ['&&', ['Both conditions hold', 'Cả hai điều kiện đúng'], '5 > 3 && 3 > 0', 1],
  ['||', ['At least one holds', 'Ít nhất một điều kiện đúng'], '5 < 3 || 3 > 0', 1],
  ['!', ['Negation', 'Phủ định'], '!(5 > 3)', 0]
], `int a = 6;
int b = 7;
if (a > 5 && b < 10) {
  printf("OK");
}`, ['Check whether a number is even or odd.', 'Kiểm tra số chẵn hay lẻ.'],
code(`if (n % 2 == 0 && n > 0) {
  puts("Positive even number");
}`));

operations('Bitwise operators', 'Toán tử bitwise', [
  ['&', ['Both bits set', 'Cả hai bit bằng 1'], '5 & 3', 1],
  ['|', ['At least one bit set', 'Ít nhất một bit bằng 1'], '5 | 3', 7],
  ['^', ['Different bits', 'Hai bit khác nhau'], '5 ^ 3', 6],
  ['~', ['Invert all bits', 'Đảo mọi bit'], '~5', -6],
  ['<<', ['Shift left', 'Dịch trái'], '5 << 2', 20],
  ['>>', ['Shift right', 'Dịch phải'], '5 >> 2', 1]
], `int a = 5;
int b = 3;
int c = a & b;
int d = a | b;
int e = a ^ b;
int f = ~a;
int g = a << 2;
int h = a >> 2;`, ['The example uses two’s complement. Compare 0101 and 0011 one bit at a time.', 'Ví dụ dùng biểu diễn bù hai. Hãy so sánh từng cặp bit của 0101 và 0011.']);

page('Shifting the bits of 5', 'Dịch các bit của số 5',
  table([[['Expression', 'Biểu thức'], 7, 6, 5, 4, 3, 2, 1, 0, ['Value', 'Giá trị']],
    ...[5, 10, 2].map((x, i) => [['5', '5 << 1', '5 >> 1'][i], ...x.toString(2).padStart(8, '0'), x])], true),
  ['A left shift moves each 1 one place toward the higher bits. Here the value doubles.', 'Dịch trái một vị trí đưa mỗi bit 1 sang hàng cao hơn. Trong ví dụ này giá trị tăng gấp đôi.'],
  ['A right shift drops the last bit of 0101, leaving 0010.', 'Dịch phải một vị trí bỏ bit cuối của 0101, còn lại 0010.']);

page('Bitwise AND and logical AND', 'Phép VÀ trên bit và phép VÀ logic',
  code(`printf("%d\\n", 5 & 2);
printf("%d\\n", 5 && 2);`),
  ['0101 and 0010 have no common 1 bit, so the first line prints 0.', '0101 và 0010 không có vị trí nào cùng bằng 1 nên dòng đầu in 0.'],
  ['Both numbers are nonzero, so the second line prints 1.', 'Cả hai số đều khác 0 nên dòng thứ hai in 1.']);

page('Operator precedence', 'Thứ tự ưu tiên của toán tử',
  ['Read these groups from highest to lowest precedence.', 'Các nhóm dưới đây xếp theo thứ tự ưu tiên từ cao xuống thấp.'],
  table([[1, 2, 3, 4, 5], ['* / %', '+ -', '<< >>', '< <= > >=', '== !='], [6, 7, 8, 9, 10], ['&', '^', '|', '&&', '||']], true),
  ['Assignment comes after these groups. Parentheses change the grouping.', 'Phép gán có ưu tiên thấp hơn các nhóm trên. Dùng dấu ngoặc để thay đổi cách nhóm toán hạng.'],
  code(`int a = 2 + 3 * 4;    // 14
int b = (2 + 3) * 4;  // 20`));

exercise('Given three positive integers a, b and c, the birth years of X, Y and Z, print YES if X and Y were born in the same year and Z in a different year. Otherwise print NO.',
  'Cho bộ ba số nguyên dương a, b, c trong đó a là năm sinh của bạn X, b là năm sinh của Y, c là năm sinh của bạn Z. Nếu X, Y sinh cùng năm và khác năm với Z thì in ra “YES”, nếu không in ra “NO”.',
  '2005 2005 2006', 'YES');
exercise('Given three positive integers a, b and c, print YES if they can be the ages of a father and his two children. He was at least 20 when each child was born. Otherwise print NO.',
  'Cho bộ ba số nguyên dương a, b, c. Nếu a là số tuổi của bố (bố đủ 20 tuổi mới có con), b là tuổi của con thứ nhất, c là tuổi của con thứ hai thì in ra “YES”, nếu không in ra “NO”.',
  '38 20 12', 'NO');
exercise('Given an integer a, print its tens digit.', 'Cho một số nguyên a. Hãy in ra chữ số hàng chục của a.', '123', '2');
exercise('Swap two integers a and b without another variable.', 'Cho hai số nguyên a và b. Không dùng thêm biến nữa hãy hoán đổi giá trị a và b.', '3 7', '7 3');
