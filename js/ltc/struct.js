'use strict';

page('Struct', 'Struct',
  ['A struct is a user-defined data type that groups related variables.', 'Struct là một kiểu dữ liệu do người dùng định nghĩa, giúp nhóm nhiều biến có liên quan lại với nhau.'],
  ['Store information about an entity such as a student, an employee or a geometric point.', 'Ứng dụng lưu trữ thông tin của một thực thể (sinh viên, nhân viên, điểm hình học…).'],
  code(`struct Quat {
  int so_canh;
  int van_toc_gio;
  char thuong_hieu[30];
};
int main(void) {
  struct Quat aa;
  struct Quat bb[4];
  aa.so_canh = 4;
  bb[0].van_toc_gio = 3;
  return 0;
}`));

page('One record per student', 'Mỗi sinh viên là một bản ghi',
  ['A struct groups related fields. Each field has its own name and type.', 'Kiểu struct nhóm các trường có liên quan. Mỗi trường có tên và kiểu riêng.'],
  code(`struct Student {
  char name[50];
  int age;
  float gpa;
};

struct Student s = {"An", 19, 3.5f};`),
  table([['s.name', 's.age', 's.gpa'], ['An', 19, '3.50']], true));

page('Pointers to records', 'Struct và con trỏ',
  ['Use a dot for a record and an arrow for a pointer to a record.', 'Dùng dấu chấm với bản ghi và dấu mũi tên với con trỏ đến bản ghi.'],
  code(`struct Student s = {"An", 19, 3.5f};
struct Student *p = &s;
p->age++;
printf("%d", s.age);`),
  ['The expressions p->age and (*p).age designate the same field. The program prints 20.', 'Hai biểu thức p->age và (*p).age cùng chỉ một trường. Chương trình in 20.']);

page('An array of students', 'Mảng sinh viên',
  ['Read three records and print the name, age and GPA of each student.', 'Nhập ba bản ghi rồi in tên, tuổi và điểm GPA của từng sinh viên.'],
  code(`struct Student students[3];
for (int i = 0; i < 3; i++) {
  struct Student *p = students + i;
  if (scanf(" %49[^\\n]", p->name) != 1 ||
    scanf("%d%f", &p->age, &p->gpa) != 2) {
    return 1;
  }
}
for (int i = 0; i < 3; i++) {
  struct Student *p = students + i;
  printf("%s %d %.2f\\n", p->name, p->age, p->gpa);
}`));

page('Nested structures', 'Struct lồng nhau',
  ['Group the day, month and year in a Date field.', 'Gom ngày, tháng và năm vào một trường có kiểu Date.'],
  code(`struct Date {
  int day, month, year;
};
struct Student {
  char name[50];
  struct Date dob;
};

struct Student s = {"An", {5, 9, 2006}};
printf("%02d/%02d/%04d", s.dob.day, s.dob.month, s.dob.year);`),
  ['The field s.dob.month holds 9. The program prints 05/09/2006.', 'Trường s.dob.month chứa 9. Chương trình in 05/09/2006.']);

exercise('Write a student management program using structs. Store name, gender, hometown, age, date of birth, GPA, height and weight. Support entry, display and searches by name, age or GPA range. Sort the student list by GPA.',
  'Viết chương trình quản lý sinh viên (họ tên, giới tính, quê quán, tuổi, ngày tháng năm sinh, điểm GPA, chiều cao, cân nặng) dùng struct có chức năng nhập, in, tìm kiếm theo tên hoặc độ tuổi hoặc khoảng điểm. Sắp xếp danh sách sinh viên theo điểm GPA.',
  'An 3.50\nBinh 3.00', 'Binh 3.00\nAn 3.50',
  ['The example shows only names and GPA in ascending order.', 'Ví dụ chỉ hiển thị họ tên và GPA theo thứ tự tăng dần.']);
