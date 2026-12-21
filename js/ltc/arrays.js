'use strict';

page('Contiguous storage', 'Mảng',
  ['An array stores elements of the same type next to each other. The first index is zero.', 'Mảng là tập hợp các phần tử cùng kiểu, lưu trữ liên tiếp trong bộ nhớ. Được đánh số từ 0.'],
  ['Arrays simplify code maintenance and form the basis for dynamic arrays, trees and graphs.', 'Viết code ngắn gọn, dễ bảo trì. Là nền tảng để học các cấu trúc dữ liệu phức tạp hơn như cây, đồ thị, mảng động.'],
  code(`int A[5] = {1, 2, 3, 4, 5};
printf("%p %p", (void *)&A[0], (void *)&A[1]);`),
  table([[['Index', 'Chỉ số'], 0, 1, 2, 3, 4], ['A', 1, 2, 3, 4, 5],
    [['Byte offset for 4-byte int', 'Độ lệch theo byte nếu int dài 4 byte'], 0, 4, 8, 12, 16]], true));

page('Array bounds', 'Giới hạn của mảng',
  ['The declaration reserves five integers. Which index names the last element?', 'Khai báo sau dành chỗ cho năm số nguyên. Phần tử cuối có chỉ số bao nhiêu?'],
  code(`int A[5];
A[4] = 4;`),
  ['A[5] lies outside the array. Reading or writing it causes undefined behavior, even if the compiler accepts the code.', 'A[5] nằm ngoài mảng. Đọc hay ghi A[5] gây ra hành vi không xác định, ngay cả khi trình biên dịch chấp nhận mã.'],
  ['The available memory limits the size of the array.', 'Kích thước lớn nhất của mảng phụ thuộc vào bộ nhớ khả dụng của máy tính.']);

page('Insertion and deletion', 'Bài toán trên mảng',
  ['To insert x, reserve a spare slot and shift from right to left. The insertion position can range from 0 through n.', 'Để chèn x, cần một ô trống và dịch các phần tử từ phải sang trái. Vị trí chèn từ 0 đến n.'],
  code(`for (int i = n; i > pos; i--) {
  A[i] = A[i - 1];
}
A[pos] = x;
n++;`),
  ['To delete an existing element, fill the gap from the right.', 'Để xóa một phần tử đang có, dịch các phần tử bên phải sang trái để lấp ô trống.'],
  code(`for (int i = pos; i < n - 1; i++) {
  A[i] = A[i + 1];
}
n--;`));

page('Traversal and search', 'Duyệt và tìm kiếm',
  ['Print every index where the value is 7.', 'In mọi chỉ số có giá trị bằng 7.'],
  code(`int A[] = {7, 3, 7, 5, 7};
int x = 7;
for (int i = 0; i < 5; i++) {
  if (A[i] == x) {
    printf("%d ", i);
  }
}`),
  ['The loop prints 0, 2 and 4. A break after printf would stop at the first match.', 'Vòng lặp in 0, 2 và 4. Nếu thêm break sau printf, vòng lặp dừng ngay ở lần khớp đầu tiên.']);

page('Rows and columns', 'Mảng nhiều chiều',
  ['An array can contain other arrays. Here each of the three rows holds four integers.', 'Mỗi phần tử của mảng có thể là một mảng khác. Ở đây có ba hàng, mỗi hàng gồm bốn số nguyên.'],
  code('int a[3][4];'),
  table([['', 0, 1, 2, 3], ...[0, 1, 2].map(i => [i, ...[0, 1, 2, 3].map(j => `a[${i}][${j}]`)])], true));

function layers(values) {
  const group = element('div');
  group.className = 'layers';
  values.forEach((layer, k) => {
    const grid = table([[...layer[0]].map((_, j) => `A[${k}][i][${j}]`), ...layer], true);
    if (k === 1) grid.rows[3].cells[0].className = 'selected';
    group.append(grid);
  });
  return group;
}
// Project the three visible faces of A[layer][row][column].
function cube() {
  const drawing = element('div');
  let faces = '';
  function face(x, y, u, v, color, index) {
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const left = x + u[0] * j + v[0] * i;
        const top = y + u[1] * j + v[1] * i;
        const cx = left + (u[0] + v[0]) / 2;
        const cy = top + (u[1] + v[1]) / 2;
        faces += `<path d="M${left} ${top}l${u} ${v} ${-u[0]},${-u[1]}z"
          fill="${color}" stroke="#526472" stroke-width="2"/>
          <text x="${cx}" y="${cy + 6}" font-size="18">${index(i, j)}</text>`;
      }
    }
  }
  const across = [76, 0], down = [0, 54], back = [54, -30];
  face(365, 120, across, down, '#eef5ff', (i, j) => '0' + i + j);
  face(365, 120, across, back, '#e6f3ed', (i, j) => i + '0' + j);
  face(593, 120, back, down, '#fff4df', (i, j) => '' + j + i + 2);
  drawing.innerHTML = `<svg viewBox="0 0 1148 330" text-anchor="middle">${faces}
    <text x="480" y="316" data-vi="Cột">Column</text>
    <text x="292" y="202" data-vi="Hàng">Row</text>
    <text x="827" y="110" data-vi="Lớp">Layer</text>
  </svg>`;
  return drawing;
}

page('A three-dimensional array', 'Mảng ba chiều',
  code('int A[3][3][3];'),
  cube(),
  ['Each cell shows its three indices. Read 122 as layer 1, row 2, column 2.', 'Mỗi ô ghi ba chỉ số. Ô 122 thuộc lớp 1, hàng 2, cột 2.']);

page('Finding a value by its coordinates', 'Tìm giá trị theo tọa độ',
  ['The first index selects depth, the second selects height and the third selects width. What is A[1][2][0]?', 'Chỉ số thứ nhất chọn lớp theo chiều sâu, thứ hai chọn hàng theo chiều cao và thứ ba chọn cột theo chiều rộng. A[1][2][0] bằng bao nhiêu?'],
  layers([[[0, 1, 0], [0, 0, 2], [1, 1, 0], [2, 1, 1]], [[0, 0, 0], [0, 2, 0], [2, 1, 0], [2, 2, 0]], [[0, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]]]),
  ['The highlighted cell contains 2.', 'Ô được đánh dấu chứa giá trị 2.']);

page('Reading a C string', 'Đọc chuỗi trong C',
  ['A C string is an array of characters ending with a null character. Reserve one extra byte for it.', 'Chuỗi là mảng các ký tự, kết thúc bởi ký tự null. Cần dành thêm một byte cho ký tự này.'],
  table([[0, 1, 2, 3, 4, 5], ['H', 'e', 'l', 'l', 'o', '\\0']], true),
  code(`char s[10] = "Hello";
if (fgets(s, sizeof s, stdin)) {
  printf("%s", s);
}`),
  ['fgets can retain the newline. To read a single word, scanf("%9s", s) limits the input to nine characters.', 'fgets có thể giữ lại ký tự xuống dòng. Khi đọc một từ, scanf("%9s", s) giới hạn đầu vào ở chín ký tự.']);

page('C string functions', 'Thư viện <string.h>',
  table([[['Call', 'Lời gọi'], ['Effect', 'Tác dụng']],
    ['strlen(s)', ['Count bytes before the terminator', 'Đếm số byte trước ký tự kết thúc']],
    ['strcpy(dest, src)', ['Copy src into dest', 'Sao chép src vào dest']],
    ['strcat(dest, src)', ['Append src to dest', 'Nối src vào cuối dest']],
    ['strcmp(a, b)', ['Return zero for equal strings', 'Trả về 0 nếu hai chuỗi bằng nhau']],
    ['strstr(a, b)', ['Locate the first occurrence of b in a', 'Tìm lần xuất hiện đầu tiên của b trong a']]]),
  ['Before copying or appending, check that the destination has room for the entire result and its terminator.', 'Trước khi sao chép hoặc nối, hãy kiểm tra vùng đích đủ chỗ cho cả kết quả và ký tự kết thúc.']);

page('Names with std::string', 'Thư viện <string>',
  ['Read two lines with getline and join them with a space. This C++ example uses <iostream> and <string>.', 'Dùng getline đọc hai dòng rồi nối bằng dấu cách. Ví dụ C++ này dùng <iostream> và <string>.'],
  code(`std::string family, given;
std::getline(std::cin, family);
std::getline(std::cin, given);
std::string name = family + " " + given;
if (name.find("Nguyen") != std::string::npos) {
  std::cout << name << '\\n';
}
auto pos = name.find_last_of(' ');
std::cout << name.substr(pos + 1);`),
  ['For Nguyen Van and An, the last line prints An. Use empty() to test for an empty string and length() to get its length.', 'Với hai dòng Nguyen Van và An, lệnh cuối in An. Dùng empty() để kiểm tra chuỗi rỗng và length() để lấy độ dài.']);

exercise('Read an array of n integers and sum its even elements.', 'Nhập mảng số nguyên n phần tử, tính tổng các phần tử chẵn.', '5\n1 2 3 4 5', '6');
exercise('Read an N by M matrix. Compute the sums of the first row and the first column.', 'Nhập ma trận N × M, tính tổng các phần tử trên dòng đầu tiên, cột đầu tiên.', '2 3\n1 2 3\n4 5 6', '6 5');
exercise('Read a string and count letters, digits and special characters.', 'Nhập chuỗi, đếm số ký tự chữ cái, chữ số và ký tự đặc biệt.', 'Ab9!', '2 1 1');
exercise('Compare two input strings and print the greater one in ASCII order.', 'So sánh hai chuỗi nhập từ bàn phím, in ra chuỗi lớn hơn theo bảng mã ASCII.', 'An\nBinh', 'Binh');
exercise('Rewrite the <string> example in C.', 'Viết lại ví dụ thư viện <string> bằng ngôn ngữ C.', 'Nguyen Van\nAn', 'Nguyen Van An\nAn');
exercise('Read a string A and a character c. Remove every occurrence of c from A.', 'Nhập vào một chuỗi A và ký tự c. Hãy xóa hết ký tự c có trong xâu A.', 'banana\na', 'bnn');
exercise('Read strings A and B. Replace each occurrence of B in A with @.', 'Nhập vào hai chuỗi A và B. Hãy thay hết các chuỗi B có trong chuỗi A bằng ký tự “@”.', 'abcabc\nabc', '@@');
