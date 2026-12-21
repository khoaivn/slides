'use strict';

page('Three factorials, one repeated calculation', 'Ba giai thừa dùng cùng một phép tính',
  ['To compute the factorials of 5, 3 and 7, which part of the loop has to change?', 'Để tính giai thừa của 5, 3 và 7, phần nào của vòng lặp cần thay đổi?'],
  code(`long long result = 1;
for (int i = 2; i <= 5; i++) {
  result *= i;
}
std::cout << result;`),
  ['Only the upper bound changes. A parameter can supply it.', 'Chỉ cận trên thay đổi. Ta có thể truyền cận này qua tham số.']);

page('Reusing a function', 'Dùng lại một hàm',
  ['For inputs from 0 to 20, the result fits in a signed 64-bit integer.', 'Với đầu vào từ 0 đến 20, kết quả nằm trong phạm vi số nguyên có dấu 64 bit.'],
  code(`long long factorial(int n) {
  long long result = 1;
  for (int i = 2; i <= n; i++) {
    result *= i;
  }
  return result;
}`),
  table([['factorial(5)', 'factorial(3)', 'factorial(7)'], [120, 6, 5040]], true));

page('Parts of a function', 'Các thành phần của hàm',
  ['A function groups statements that perform a particular task.', 'Hàm tập hợp các câu lệnh để thực hiện một nhiệm vụ cụ thể.'],
  code(`int heading(void) {
  puts("Students");
  return 0;
}`),
  table([[['Return type', 'Kiểu trả về'], ['Name', 'Tên hàm'], ['Parameters', 'Tham số'], ['Body', 'Thân hàm']],
    ['int', 'heading', ['None', 'Không có'], ['Print a heading and return 0', 'In tiêu đề rồi trả về 0']]]),
  ['Use void as the return type when the function returns no value.', 'Dùng kiểu trả về void nếu hàm không trả về giá trị.']);

page('Declaration and definition', 'Khai báo và định nghĩa hàm',
  ['A declaration lets the compiler check the call before it sees the function body.', 'Khai báo giúp trình biên dịch kiểm tra lời gọi trước khi gặp thân hàm.'],
  code(`#include <stdio.h>

int add(int a, int b);

int main(void) {
  printf("5 + 3 = %d", add(5, 3));
  return 0;
}

int add(int a, int b) {
  return a + b;
}`));

for (const [en, vi, parameter, target, argument, result, why] of [
  ['Pass by value', 'Truyền tham trị', 'int x', 'x', 'a', 10,
    ['Only the local copy x changes.', 'Chỉ bản sao cục bộ x thay đổi.']],
  ['Pass a pointer', 'Truyền con trỏ', 'int *x', '*x', '&a', 100,
    ['The function receives a copy of the address and writes through it.', 'Hàm nhận bản sao của địa chỉ rồi ghi vào biến tại địa chỉ đó.']],
  ['Pass by reference in C++', 'Truyền tham chiếu trong C++', 'int &x', 'x', 'a', 100,
    ['The reference x is another name for a.', 'Tham chiếu x là tên khác của a.']]
]) {
  page(en, vi, code(`void modifyValue(${parameter}) {
  ${target} = 100;
}

int main(void) {
  int a = 10;
  modifyValue(${argument});
  printf("%d", a);
  return 0;
}`),
  table([[['Before', 'Trước lời gọi'], ['Parameter', 'Tham số'], ['After', 'Sau lời gọi']],
    ['a = 10', parameter + ' = ' + argument, 'a = ' + result]], true), why);
}

page('Local and global variables', 'Biến cục bộ và biến toàn cục',
  code(`int count = 1;

void show(void) {
  int count = 2;
  printf("%d", count);
}`),
  ['Inside show, the local count hides the global variable. The call prints 2.', 'Trong show, biến count cục bộ che khuất biến toàn cục. Lời gọi in 2.'],
  ['The global count remains 1. Passing values as parameters makes dependencies easier to see.', 'Biến count toàn cục vẫn bằng 1. Truyền giá trị qua tham số giúp người đọc biết hàm cần dữ liệu nào.']);

page('Function exercises', 'Bài tập về hàm',
  ['Write a function that tests whether a positive integer is prime.', 'Viết hàm kiểm tra số nguyên dương có phải số nguyên tố hay không.'],
  ['Write a function that returns the digits of a positive integer in reverse order.', 'Viết hàm trả về số đảo ngược của một số nguyên dương.'],
  ['Write functions for the greatest common divisor and least common multiple of two integers.', 'Viết các hàm tính ước chung lớn nhất và bội chung nhỏ nhất của hai số nguyên.']);
