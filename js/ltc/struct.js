'use strict';

page('One record per student', 'Mỗi sinh viên là một bản ghi',
  ['A struct groups related fields. Each field has its own name and type.', 'Kiểu struct nhóm các trường có liên quan. Mỗi trường có tên và kiểu riêng.'],
  code(`struct Student {
  char name[50];
  int age;
  float gpa;
};

struct Student s = {"An", 19, 3.5f};`),
  table([['s.name', 's.age', 's.gpa'], ['An', 19, '3.50']], true));

page('Pointers to records', 'Con trỏ đến bản ghi',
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

page('Nested structures', 'Cấu trúc lồng nhau',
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

page('Exercise on student records', 'Bài tập quản lý sinh viên',
  ['Store each student’s name, gender, hometown, age, date of birth, GPA, height and weight.', 'Lưu họ tên, giới tính, quê quán, tuổi, ngày sinh, điểm GPA, chiều cao và cân nặng của mỗi sinh viên.'],
  ['Write functions to enter and display the list.', 'Viết hàm nhập và in danh sách.'],
  ['Search by name, age or GPA range.', 'Tìm kiếm theo tên, tuổi hoặc khoảng điểm GPA.'],
  ['Sort the records by GPA. Keep each student’s fields together when moving records.', 'Sắp xếp theo GPA. Khi đổi vị trí, hãy di chuyển toàn bộ bản ghi của từng sinh viên.']);
