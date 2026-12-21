'use strict';

page('What does an operator do?', 'Toán tử dùng để làm gì?',
  ['An operator acts on one or more values. In 3 + 7, the operands are 3 and 7.', 'Toán tử thực hiện phép tính trên một hoặc nhiều giá trị. Trong 3 + 7, hai toán hạng là 3 và 7.'],
  table([['+', '−', '×', '÷'], ['3 + 7', '3 - 7', '3 * 7', '3 / 7'], [10, -4, 21, 0]], true),
  ['Both operands are integers. Division discards the fractional part.', 'Cả hai toán hạng đều là số nguyên nên phép chia bỏ phần thập phân.']);

function operations(en, vi, rows, ...rest) {
  page(en, vi, table([[['Operator', 'Toán tử'], ['Meaning', 'Ý nghĩa'], ['Expression', 'Biểu thức'], ['Result', 'Kết quả']], ...rows]), ...rest);
}

operations('Arithmetic', 'Toán tử số học', [
  ['+', ['Addition', 'Cộng'], '3 + 7', 10],
  ['-', ['Subtraction', 'Trừ'], '3 - 7', -4],
  ['*', ['Multiplication', 'Nhân'], '3 * 7', 21],
  ['/', ['Integer division', 'Chia nguyên'], '3 / 7', 0],
  ['%', ['Remainder', 'Chia lấy dư'], '3 % 7', 3]
], ['For positive integers, the remainder is smaller than the divisor. The divisor must be nonzero.', 'Với số nguyên dương, số dư nhỏ hơn số chia. Số chia phải khác 0.']);

operations('Comparisons', 'Toán tử quan hệ', [
  ['==', ['Equal', 'Bằng'], '4 == 7', 0],
  ['!=', ['Unequal', 'Khác'], '4 != 7', 1],
  ['>', ['Greater than', 'Lớn hơn'], '4 > 7', 0],
  ['<', ['Less than', 'Nhỏ hơn'], '4 < 7', 1],
  ['>=', ['At least', 'Lớn hơn hoặc bằng'], '4 >= 7', 0],
  ['<=', ['At most', 'Nhỏ hơn hoặc bằng'], '4 <= 7', 1]
], ['In C, a true comparison yields 1 and a false comparison yields 0.', 'Trong C, phép so sánh đúng cho kết quả 1, sai cho kết quả 0.']);

operations('Assignment', 'Toán tử gán', [
  ['=', 'x = 10', 'x = 10', 10],
  ...['+', '-', '*', '/', '%'].map((op, i) => [op + '=', 'x = x ' + op + ' 3', 'x ' + op + '= 3', [13, 7, 30, 3, 1][i]])
], ['Each row starts with x equal to 10. What happens if you run these two statements in sequence?', 'Mỗi dòng trong bảng bắt đầu với x bằng 10. Nếu chạy liên tiếp hai lệnh dưới đây thì x bằng bao nhiêu?'],
code(`x += 5;
x *= 2;`), ['The value changes from 10 to 15 and then to 30.', 'Giá trị tăng từ 10 lên 15 rồi nhân đôi thành 30.']);

operations('Logical operators', 'Toán tử logic', [
  ['&&', ['Both conditions hold', 'Cả hai điều kiện đúng'], '5 > 3 && 3 > 0', 1],
  ['||', ['At least one holds', 'Ít nhất một điều kiện đúng'], '5 < 3 || 3 > 0', 1],
  ['!', ['Negation', 'Phủ định'], '!(5 > 3)', 0]
], ['The second test runs only if n is even.', 'Chương trình chỉ kiểm tra điều kiện thứ hai khi n chẵn.'],
code(`if (n % 2 == 0 && n > 0) {
  puts("Positive even number");
}`));

operations('Bitwise operators', 'Toán tử trên bit', [
  ['&', ['Both bits set', 'Cả hai bit bằng 1'], '5 & 3', 1],
  ['|', ['At least one bit set', 'Ít nhất một bit bằng 1'], '5 | 3', 7],
  ['^', ['Different bits', 'Hai bit khác nhau'], '5 ^ 3', 6],
  ['~', ['Invert all bits', 'Đảo mọi bit'], '~5', -6],
  ['<<', ['Shift left', 'Dịch trái'], '5 << 2', 20],
  ['>>', ['Shift right', 'Dịch phải'], '5 >> 2', 1]
], ['The example uses two’s complement. Compare 0101 and 0011 one bit at a time.', 'Ví dụ dùng biểu diễn bù hai. Hãy so sánh từng cặp bit của 0101 và 0011.']);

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

page('Exercises', 'Bài tập',
  ['Given three birth years, print YES if the first two match and the third differs. Otherwise print NO.', 'Nhập ba năm sinh. In YES nếu hai người đầu sinh cùng năm và người thứ ba sinh khác năm. Ngược lại, in NO.'],
  ['Read the ages of a father and two children. Print YES if he was at least 20 at both births, or NO otherwise.', 'Nhập tuổi bố và hai con. In YES nếu bố đủ 20 tuổi khi từng người con ra đời, ngược lại in NO.'],
  ['Print the tens digit of an integer.', 'In chữ số hàng chục của một số nguyên.'],
  ['Swap two integers without an extra variable.', 'Hoán đổi hai số nguyên mà không dùng biến phụ.']);
