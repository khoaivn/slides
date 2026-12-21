'use strict';

const storage = element('div');
storage.innerHTML = `<svg viewBox="0 0 1148 240" text-anchor="middle">
  <g stroke="#17242e" stroke-width="2" fill="#eef5ff">
    <rect x="110" y="40" width="196" height="134" rx="4"/>
    <path d="M110 68H306M136 92l15 12-15 12M160 117h28" fill="none"/>
    <path d="M515 28h86l36 36v118H515zM601 28v36h36M535 92h80m-80 24h80m-80 24h55"/>
    <path d="M857 58v96a90 25 0 0 0 180 0V58"/>
    <ellipse cx="947" cy="58" rx="90" ry="25"/>
    <path d="M306 85h209l-12-8m12 8-12 8M637 85h220l-12-8m12 8-12 8" stroke="#d97706" fill="none"/>
    <path d="M515 146H306l12-8m-12 8 12 8M857 146H637l12-8m-12 8 12 8" stroke="#2563eb" fill="none"/>
  </g>
  <text x="208" y="150">C++</text>
  <text x="410" y="72">ofstream</text><text x="410" y="134">ifstream</text>
  <text x="747" y="72" data-vi="Ghi">Write</text><text x="747" y="134" data-vi="Đọc">Read</text>
  <text x="576" y="220">data.txt</text><text x="947" y="220" data-vi="Ổ lưu trữ">Disk</text>
</svg>`;

page('Why save data in a file?', 'Vì sao cần lưu dữ liệu vào tệp?',
  ['A file keeps data available after the program ends. A second program can read the same records later.', 'Tệp giữ dữ liệu sau khi chương trình kết thúc. Chương trình khác có thể đọc lại các bản ghi đó.'],
  storage,
  ['Use a text file for records you want to inspect line by line.', 'Dùng tệp văn bản khi cần xem từng dòng dữ liệu.']);

page('File operations in C', 'Thao tác với tệp trong C',
  ['The <stdio.h> functions use a FILE pointer to identify an open stream.', 'Các hàm trong <stdio.h> dùng con trỏ FILE để xác định luồng đang mở.'],
  table([[['Functions', 'Hàm'], ['Purpose', 'Công dụng']],
    ['fopen, fclose', ['Open and close', 'Mở và đóng tệp']],
    ['fprintf, fscanf', ['Write and read formatted data', 'Ghi và đọc theo định dạng']],
    ['fgets', ['Read up to one line', 'Đọc tối đa một dòng']],
    ['fread, fwrite', ['Read and write blocks of bytes', 'Đọc và ghi từng khối byte']],
    ['fseek, ftell, rewind', ['Move, query the position or return to the start', 'Di chuyển, xem vị trí hoặc quay về đầu tệp']]]));

page('Writing a text file in C', 'Ghi tệp văn bản trong C',
  ['Mode w creates a file or clears its existing contents. Use a to append.', 'Chế độ w tạo tệp mới hoặc xóa nội dung cũ. Dùng a để ghi nối tiếp.'],
  code(`#include <stdio.h>

int main(void) {
  FILE *out = fopen("data.txt", "w");
  if (out == NULL) {
    perror("data.txt");
    return 1;
  }
  int status = fprintf(out, "%d students!\\n", 10);
  int closed = fclose(out);
  return status < 0 || closed != 0;
}`));

page('Reading until the end of a file in C', 'Đọc đến cuối tệp trong C',
  code(`#include <stdio.h>

int main(void) {
  FILE *in = fopen("data.txt", "r");
  if (in == NULL) {
    perror("data.txt");
    return 1;
  }
  char buffer[100];
  while (fgets(buffer, sizeof buffer, in)) {
    printf("%s", buffer);
  }
  int failed = ferror(in);
  fclose(in);
  return failed != 0;
}`),
  ['ferror distinguishes a read error from normal end of file.', 'ferror giúp phân biệt lỗi đọc với trường hợp đã đọc hết tệp.']);

page('File streams in C++', 'Luồng tệp trong C++',
  ['The <fstream> header provides three stream classes.', 'Thư viện <fstream> cung cấp ba lớp luồng tệp.'],
  table([[['Class', 'Lớp'], ['Operation', 'Thao tác'], ['Example', 'Ví dụ']],
    ['std::ofstream', ['Write', 'Ghi'], 'out << score'],
    ['std::ifstream', ['Read', 'Đọc'], 'in >> score'],
    ['std::fstream', ['Read and write', 'Đọc và ghi'], 'std::ios::in | std::ios::out']]));

page('Writing and reading a student record', 'Ghi và đọc bản ghi sinh viên',
  ['This example uses <fstream>, <iostream> and <string>. Close the output stream before reading the file.', 'Ví dụ dùng <fstream>, <iostream> và <string>. Đóng luồng ghi trước khi đọc tệp.'],
  code(`std::ofstream out("data.txt");
if (!out) return 1;
out << "ID Name Score\\n";
out << "ms01 Nguyen 9\\n";
out.close();
if (!out) return 1;

std::ifstream in("data.txt");
if (!in) return 1;
std::string line;
while (std::getline(in, line)) {
  std::cout << line << '\\n';
}
if (in.bad() || !in.eof()) return 1;`));

page('Checking for file errors', 'Kiểm tra lỗi khi làm việc với tệp',
  ['Before reading or writing, check that the file opened in the intended mode.', 'Trước khi đọc hoặc ghi, kiểm tra tệp đã mở thành công với đúng chế độ.'],
  ['If a read stops, check whether the program reached the end or encountered an error.', 'Khi thao tác đọc dừng, kiểm tra xem đã hết tệp hay có lỗi.'],
  ['Close the output file and check the result. A buffered write can fail during close.', 'Đóng tệp ghi và kiểm tra kết quả. Lỗi ghi dữ liệu từ bộ đệm có thể xuất hiện khi đóng tệp.']);
