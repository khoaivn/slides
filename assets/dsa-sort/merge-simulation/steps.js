const mergeCode=['Merge(A, l, mid, r)','  i = l','  j = mid + 1','  v = l','  while (i <= mid && j <= r)','    if (A[i] <= A[j])','      C[v] = A[i]','      i++','    else','      C[v] = A[j]','      j++','    v++','  while (i <= mid)','    C[v] = A[i]','    i++','    v++','  while (j <= r)','    C[v] = A[j]','    j++','    v++','  return C'];
function mergeSteps(arr,l,mid,r){
 const out=Array(arr.length).fill(null),steps=[];let i=null,j=null,v=null;
 const emit=(line,message,messageEn)=>steps.push({line,message,messageEn,i,j,v,c:[...out]});
 emit(0,'Hai đoạn đầu vào đã được sắp xếp.','Both input ranges are sorted.');i=l;emit(1,'Khởi tạo i ở đầu đoạn trái.','Initialize i at the start of the left range.');j=mid+1;emit(2,'Khởi tạo j ở đầu đoạn phải.','Initialize j at the start of the right range.');v=l;emit(3,'Khởi tạo vị trí ghi v trong C.','Initialize the write position v in C.');
 while(true){emit(4,'Kiểm tra cả hai đoạn còn phần tử.','Check whether both ranges have elements left.');if(!(i<=mid&&j<=r))break;
 emit(5,`So sánh A[${i}] = ${arr[i]} và A[${j}] = ${arr[j]}.`,`Compare A[${i}] = ${arr[i]} and A[${j}] = ${arr[j]}.`);
 if(arr[i]<=arr[j]){out[v]=arr[i];emit(6,`Ghi ${arr[i]} từ đoạn trái vào C[${v}].`,`Write ${arr[i]} from the left range to C[${v}].`);i++;emit(7,'Tăng i.','Increment i.');}
 else{emit(8,'Phần tử ở đoạn phải nhỏ hơn.','The element in the right range is smaller.');out[v]=arr[j];emit(9,`Ghi ${arr[j]} từ đoạn phải vào C[${v}].`,`Write ${arr[j]} from the right range to C[${v}].`);j++;emit(10,'Tăng j.','Increment j.');}
 v++;emit(11,'Tăng v.','Increment v.');}
 while(true){emit(12,'Kiểm tra phần còn lại của đoạn trái.','Check for remaining elements in the left range.');if(i>mid)break;out[v]=arr[i];emit(13,`Chép ${arr[i]} vào C[${v}].`,`Copy ${arr[i]} to C[${v}].`);i++;emit(14,'Tăng i.','Increment i.');v++;emit(15,'Tăng v.','Increment v.');}
 while(true){emit(16,'Kiểm tra phần còn lại của đoạn phải.','Check for remaining elements in the right range.');if(j>r)break;out[v]=arr[j];emit(17,`Chép ${arr[j]} vào C[${v}].`,`Copy ${arr[j]} to C[${v}].`);j++;emit(18,'Tăng j.','Increment j.');v++;emit(19,'Tăng v.','Increment v.');}
 emit(20,'Trả về C: hai đoạn đã được trộn thành một đoạn có thứ tự.','Return C. Both ranges have been merged into one sorted range.');return steps;
}
if(typeof module!=='undefined')module.exports={mergeSteps,mergeCode};
