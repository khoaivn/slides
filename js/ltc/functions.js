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
  ['A function groups statements for a specific task. It helps organize and reuse code.', 'Hàm là một khối mã thực hiện một nhiệm vụ cụ thể. Giúp tổ chức mã nguồn tốt hơn, tăng khả năng tái sử dụng.'],
  code(`int heading(void) {
  puts("Students");
  return 0;
}`),
  table([[['Return type', 'Kiểu trả về'], ['Name', 'Tên hàm'], ['Parameters', 'Tham số'], ['Body', 'Thân hàm']],
    ['int', 'heading', ['None', 'Không có'], ['Print a heading and return 0', 'In tiêu đề rồi trả về 0']]]),
  ['A function may take parameters or none. It may return a value or no value.', 'Hàm có thể nhận tham số hoặc không. Hàm có thể trả về giá trị hoặc không.']);

page('Declaration and definition', 'Khai báo và định nghĩa hàm',
  ['Declare a function first if you call it before its definition.', 'Nếu một hàm được gọi trước khi định nghĩa, bạn cần khai báo trước.'],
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
  page(en, vi, code(`#include <stdio.h>

void modifyValue(${parameter}) {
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
  ['Global variables are declared outside functions. Limit their use because changes can be difficult to track.', 'Biến toàn cục được khai báo ngoài tất cả các hàm. Hạn chế dùng biến toàn cục để tránh lỗi do khó kiểm soát được.']);

exercise('Given a positive integer n, determine whether it is prime.', 'Cho một số nguyên dương n. Hãy kiểm tra xem n có phải số nguyên tố không.', '21', 'NO');
exercise('Given a positive integer n, print the reversed integer.', 'Cho một số nguyên dương n. Hãy in số nguyên đảo ngược của số n.', '123', '321');
exercise('Given integers a and b, print their GCD and LCM.', 'Cho hai số nguyên a và b. Hãy in ra GCD và LCM của hai số nguyên đó.', '12 18', '6 36');
