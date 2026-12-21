'use strict';

const memory = element('div');
memory.innerHTML = `<svg viewBox="0 0 1148 178" text-anchor="middle">
  <g stroke="#2563eb" stroke-width="2" fill="#eef5ff">
    <rect x="160" y="54" width="270" height="68" rx="4"/>
    <rect x="716" y="54" width="270" height="68" rx="4"/>
    <path d="M430 88H716l-14-8m14 8-14 8" fill="none"/>
  </g>
  <text x="295" y="38">p</text><text x="851" y="38">aa</text>
  <text x="295" y="96">0x7ffeefbff5dc</text><text x="851" y="96">10</text>
  <text x="851" y="158">0x7ffeefbff5dc</text>
</svg>`;

page('A pointer stores an address', 'Con trỏ lưu địa chỉ',
  code(`int aa = 10;
int *p = &aa;
printf("%p %d", (void *)p, *p);`),
  memory,
  ['The address is illustrative. The & operator takes an address and * accesses the object there.', 'Địa chỉ trên chỉ là ví dụ. Toán tử & lấy địa chỉ, còn * truy cập đối tượng tại địa chỉ đó.']);

page('Two ways to reach one object', 'Hai cách truy cập cùng một đối tượng',
  ['A function can change a caller’s variable by using its address.', 'Hàm có thể thay đổi biến của bên gọi thông qua địa chỉ của biến.'],
  code(`int aa = 10;
int *p = &aa;
*p = 25;
printf("%d", aa);`),
  ['The program prints 25. Both aa and *p refer to the same integer.', 'Chương trình in 25. Cả aa và *p đều chỉ đến cùng một số nguyên.'],
  ['Pointers also give access to array elements, strings and dynamically allocated nodes.', 'Con trỏ còn giúp truy cập phần tử mảng, chuỗi và các nút được cấp phát động.']);

page('Pointer arithmetic', 'Phép toán trên con trỏ',
  code(`int arr[3] = {11, 22, 33};
int *p = arr;
printf("%d", *(p + 1));`),
  table([[['Address', 'Địa chỉ'], 'p', 'p + 1', 'p + 2'],
    [['Value', 'Giá trị'], 11, 22, 33], [['Byte offset for 4-byte int', 'Độ lệch theo byte nếu int dài 4 byte'], 0, 4, 8]], true),
  ['Adding 1 advances by one element. The program prints 22.', 'Cộng 1 dịch con trỏ sang phần tử kế tiếp. Chương trình in 22.']);

page('Dynamic allocation in C', 'Cấp phát động trong C',
  ['Use <stdlib.h>. Check the size and the returned pointer before writing to the array.', 'Dùng <stdlib.h>. Kiểm tra kích thước và con trỏ trả về trước khi ghi vào mảng.'],
  code(`int n;
if (scanf("%d", &n) != 1 || n < 1 || n > 10000) {
  return 1;
}
int *arr = malloc(n * sizeof *arr);
if (arr == NULL) {
  return 1;
}
for (int i = 0; i < n; i++) {
  arr[i] = i;
}
free(arr);`));

page('Matching allocation and release', 'Cấp phát và giải phóng bộ nhớ',
  table([[['Allocation', 'Cấp phát'], ['Purpose', 'Mục đích'], ['Release', 'Giải phóng']],
    ['malloc', ['Reserve bytes', 'Cấp phát một vùng nhớ'], 'free(p)'],
    ['calloc', ['Set every byte to zero', 'Đặt mọi byte về 0'], 'free(p)'],
    ['realloc', ['Resize a block', 'Đổi kích thước vùng nhớ'], 'free(p)'],
    ['new int', ['Create one integer', 'Tạo một số nguyên'], 'delete p'],
    ['new int[n]', ['Create an array', 'Tạo một mảng'], 'delete[] p']]),
  ['For a positive size, save the result of realloc in a temporary pointer. A failed request leaves the original block allocated.', 'Với kích thước dương, lưu kết quả realloc vào con trỏ tạm. Nếu yêu cầu thất bại, vùng nhớ cũ vẫn còn.']);

page('Pointer exercises', 'Bài tập về con trỏ',
  ['Swap two integers through their addresses.', 'Hoán đổi hai số nguyên qua địa chỉ của chúng.'],
  ['Reverse an array using two pointers that move toward each other.', 'Đảo ngược mảng bằng hai con trỏ đi từ hai đầu vào giữa.'],
  ['Walk through a string with a pointer and count letters and digits separately.', 'Dùng con trỏ duyệt chuỗi và đếm riêng chữ cái, chữ số.'],
  ['Allocate an m by n integer matrix, read and print it, then release the memory.', 'Cấp phát ma trận số nguyên m hàng, n cột. Nhập, in ma trận rồi giải phóng bộ nhớ.']);
