'use strict';

// Sorting and searching algorithms.
const algorithms={
bubble:{name:'Bubble Sort',time:'O(n²)',space:'O(1)',stable:'Có',about:'So sánh hai phần tử liền kề và đổi chỗ nếu chúng sai thứ tự. Sau mỗi lượt, phần tử lớn nhất còn lại sẽ “nổi” về cuối mảng. Dừng sớm khi một lượt không có đổi chỗ.',code:['for end = n − 1 downto 1','  swapped = false','  for j = 0 to end − 1','    if A[j] > A[j + 1]','      swap(A[j], A[j + 1])','      swapped = true','  if !swapped: break']},
selection:{name:'Selection Sort',time:'O(n²)',space:'O(1)',stable:'Không',about:'Tìm phần tử nhỏ nhất trong phần chưa sắp xếp, rồi đưa nó về vị trí đầu của phần đó. Ranh giới giữa phần đã sắp xếp và chưa sắp xếp tiến dần sang phải.',code:['for i = 0 to n − 2','  min = i','  for j = i + 1 to n − 1','    if A[j] < A[min]','      min = j','  swap(A[i], A[min])']},
insertion:{name:'Insertion Sort',time:'O(n²)',space:'O(1)',stable:'Có',about:'Giống như xếp những lá bài trên tay: lấy phần tử tiếp theo và chèn vào đúng vị trí trong phần đã sắp xếp. Các phần tử lớn hơn được dịch sang phải. Hiệu quả với mảng nhỏ hoặc gần có thứ tự.',code:['for i = 1 to n − 1','  key = A[i]','  j = i − 1','  while j ≥ 0 and A[j] > key','    A[j + 1] = A[j]','    j = j − 1','  A[j + 1] = key']},
merge:{name:'Merge Sort',time:'O(n log n)',space:'O(n)',stable:'Có',about:'Chia mảng thành hai nửa cho đến khi mỗi phần chỉ có một phần tử. Sau đó trộn các phần đã có thứ tự bằng cách chọn phần tử nhỏ hơn ở đầu hai phần. Bộ đệm tạm được dùng khi trộn.',code:['MergeSort(A, l, r)','  if (l < r)','    mid = (l + r) / 2','    MergeSort(A, l, mid)','    MergeSort(A, mid + 1, r)','    Merge(A, l, mid, r)']},
quick:{name:'Quick Sort',time:'O(n log n)',space:'O(log n)*',stable:'Không',about:'Chọn phần tử cuối làm pivot (mốc), đưa các giá trị nhỏ hơn hoặc bằng pivot sang trái, rồi sắp xếp đệ quy hai phía. *Bộ nhớ trung bình; trường hợp xấu nhất có thời gian O(n²) và bộ nhớ O(n).',code:['quickSort(left, right)','  pivot = A[right]; i = left','  for j = left to right − 1','    if A[j] ≤ pivot','      swap(A[i], A[j]); i++','  swap(A[i], A[right])','  quickSort both partitions']},
heap:{name:'Heap Sort',time:'O(n log n)',space:'O(log n)',stable:'Không',about:'Xây dựng max-heap, trong đó mỗi cha lớn hơn hoặc bằng các con. Đưa phần tử lớn nhất ở gốc về cuối, thu nhỏ heap và khôi phục tính chất heap. Lặp lại cho đến khi mảng có thứ tự.',code:['buildMaxHeap(A)','for end = n − 1 downto 1','  swap(A[0], A[end])','  heapify(0, end)','    choose the larger child','    compare the parent with that child','    swap and continue downward']}
};
algorithms.pushup={
 name:'PushUP',time:'O(n)',space:'O(1)',stable:'—',
 about:'Duyệt các nút cha từ nút cha cuối cùng về gốc. Chọn con lớn hơn và đổi chỗ tối đa một lần tại mỗi nút cha.',
 code:[
  'PushUP(A, max_index)',
  '  par = (max_index - 1) / 2',
  '  for (i = par; i >= 0; i--)',
  '    tmp = 2*i + 1',
  '    if (2*i + 2 <= max_index && A[tmp] < A[2*i + 2])',
  '      tmp = 2*i + 2',
  '    if (A[tmp] > A[i])',
  '      swap(A[tmp], A[i])'
 ]
};
algorithms.heapPushup={
 name:'HeapSort',time:'O(n²)',space:'O(1)',stable:'Không',
 about:'Gọi PushUP trên đoạn từ gốc đến i, rồi đưa giá trị lớn nhất ở gốc về vị trí i. Giảm i và lặp lại.',
 code:[
  'HeapSort(A, n)',
  '  for (i = n - 1; i > 0; i--)',
  '    PushUP(A, i)',
  '    swap(A[0], A[i])'
 ]
};
algorithms.pushdown={
 name:'PushDown',time:'O(log n)',space:'O(1)',stable:'—',
 about:'Từ gốc, so sánh nút đang xét với con lớn hơn. Nếu cần, đổi chỗ rồi tiếp tục xuống vị trí vừa đổi.',
 code:[
  'PushDown(A, root, max_i)',
  '  i = root',
  '  while (2*i + 1 <= max_i)',
  '    tmp = 2 * i + 1',
  '    if (2 * i + 2 <= max_i && A[tmp] < A[2 * i + 2])',
  '      tmp = tmp + 1',
  '    if (A[i] < A[tmp])',
  '      swap(A[i], A[tmp])',
  '      i = tmp',
  '    else',
  '      break'
 ]
};
algorithms.heapPushdown={
 name:'HeapSort',time:'O(n log n)',space:'O(1)',stable:'Không',
 about:'Tạo max-heap từ dưới lên bằng PushDown. Đưa giá trị lớn nhất về cuối đoạn còn lại, rồi vun đống từ gốc.',
 code:[
  'HeapSort(A, n)',
  '  par = (n - 2) / 2',
  '  for (i = par; i >= 0; i--)',
  '    pushDown(A, i, n - 1)',
  '  for (i = n - 1; i > 0; i--)',
  '    swap(A[0], A[i])',
  '    pushDown(A, 0, i - 1)'
 ]
};
algorithms.bubbleBasic={name:'Bubble Sort (không dừng sớm)',time:'O(n²)',space:'O(1)',stable:'Có',about:'So sánh và đổi chỗ các phần tử liền kề. Luôn thực hiện đủ n − 1 lượt, kể cả khi mảng đã có thứ tự; không dùng biến kiểm tra đổi chỗ.',code:['for end = n − 1 downto 1','  for j = 0 to end − 1','    if A[j] > A[j + 1]','      swap(A[j], A[j + 1])']};
algorithms.quickHoare={name:'Quick Sort (Hoare)',time:'O(n log n)',space:'O(log n)*',stable:'Không',about:'Chọn giá trị giữa đoạn làm pivot. Hai con trỏ đi từ hai đầu, dừng ở các giá trị sai phía và đổi chỗ. Khi hai con trỏ gặp hoặc vượt nhau, chia tại j và đệ quy [left..j], [j+1..right]. Điểm chia không nhất thiết là vị trí cuối cùng của pivot. *Trung bình; xấu nhất O(n²) thời gian và O(n) bộ nhớ.',code:['quickSort(left, right)','  if left ≥ right: return','  pivot = A[(left + right) / 2]','  i = left − 1; j = right + 1','  while true','    do i++ while A[i] < pivot','    do j-- while A[j] > pivot','    if i ≥ j: break','    swap(A[i], A[j])','  quickSort(left, j)','  quickSort(j + 1, right)']};
algorithms.quickDivide={name:'Quick Sort',time:'O(n log n)',space:'O(log n)*',stable:'Không',about:'Chọn trung vị để chia đoạn thành phần nhỏ và phần lớn có số lượng bằng nhau hoặc chênh lệch một phần tử. Tiếp tục chia từng phần đến khi còn tối đa một phần tử. Các giá trị bằng nhau có thể nằm ở cả hai phía.',code:['quickSort(A, l, r)','  if (l < r)','    pi = partition(A, l, r)','    quickSort(A, l, pi)','    quickSort(A, pi + 1, r)']};
algorithms.lomutoPartition={name:'Lomuto Partition',time:'O(n)',space:'O(1)',stable:'Không',about:'Chọn phần tử cuối làm pivot. Sau phân hoạch, các phần tử bên trái nhỏ hơn pivot, các phần tử bên phải lớn hơn hoặc bằng pivot.',code:['lomutoPartition(A, l, r)','  pivot = A[r]','  i = l - 1','  for (j = l; j < r; j++)','    if (A[j] < pivot)','      i++','      swap(A[i], A[j])','  swap(A[i + 1], A[r])','  return i + 1']};
algorithms.quickLomuto={name:'Quick Sort (Lomuto)',time:'O(n log n)',space:'O(log n)*',stable:'Không',about:'Dùng Lomuto để đưa pivot về đúng vị trí, rồi sắp xếp hai đoạn không chứa pivot.',code:['quickSort(A, l, r)','  if (l < r)','    pi = lomutoPartition(A, l, r)','    quickSort(A, l, pi - 1)','    quickSort(A, pi + 1, r)']};
algorithms.hoarePartition={name:'Hoare Partition',time:'O(n)',space:'O(1)',stable:'Không',about:'Chọn phần tử đầu làm mốc. Hai con trỏ đi từ hai đầu, đổi chỗ các phần tử sai phía và trả về ranh giới khi gặp nhau.',code:['hoarePartition(A, l, r)','  pivot = A[l]','  i = l - 1','  j = r + 1','  while (true)','    do','      i++','    while (A[i] < pivot)','    do','      j--','    while (A[j] > pivot)','    if (i >= j)','      return j','    swap(A[i], A[j])']};
algorithms.quickHoareSort={name:'Quick Sort (Hoare)',time:'O(n log n)',space:'O(log n)*',stable:'Không',about:'Dùng Hoare chọn phần tử đầu làm mốc để chia đoạn, rồi đệ quy hai phần tại ranh giới trả về.',code:['quickSort(A, l, r)','  if (l < r)','    pi = hoarePartition(A, l, r)','    quickSort(A, l, pi)','    quickSort(A, pi + 1, r)']};
function generateSteps(input,type,options={}) {
 const a = [...input], steps = [];
 let comparisons = 0, writes = 0, heldKey = null, swapped = [];
 function emit(message, line, active = [], pivot = [], done = [], arrayIndices = null) {
  steps.push({a: [...a], message, line, active: [...active], pivot: [...pivot], done: [...done],
    comparisons, writes, heldKey: heldKey ? {...heldKey} : null, arrayIndices, swapped});
  swapped = [];
 }
 function swap(i, j) {
  if (i === j) return;
  [a[i], a[j]] = [a[j], a[i]];
  swapped.push(i, j);
  writes++;
 }
 const range=(l,r)=>Array.from({length:Math.max(0,r-l)},(_,i)=>l+i);const n=a.length;emit('Mảng đã sẵn sàng. Nhấn Chạy mô phỏng hoặc đi từng bước.',-1);
if(type==='bubble'){
 const done=[];
 for(let i=n-1;i>0;i--){
  let changed=false;
  for(let j=0;j<i;j++){
   comparisons++;
   emit('So sánh '+a[j]+' và '+a[j+1]+'.',3,[j,j+1],[],done,{i,j});
   if(a[j]>a[j+1]){
    swap(j,j+1);
    changed=true;
    emit('Đổi chỗ hai phần tử liền kề.',4,[],[j,j+1],done,{i,j});
   }
  }
  done.push(i);
  emit(a[i]+' đã ở đúng vị trí.',0,[],[],done,{i});
  if(!changed){
   emit('Không có đổi chỗ trong lượt này. Mảng đã có thứ tự.',6,[],[],range(0,n),{i});
   break;
  }
 }
}
if(type==='bubbleBasic'){
 const done=[];
 const last=options.bubblePasses===3?Math.max(1,n-3):1;
 const outerName=options.bubbleUseI?'i':'end';
 for(let i=n-1;i>=last;i--){
  emit('Bắt đầu lượt với '+outerName+' = '+i+'; luôn thực hiện đủ các lượt.',0,[],[],done,{i});
  for(let j=0;j<i;j++){
   comparisons++;
   emit('So sánh '+a[j]+' và '+a[j+1]+'.',2,[j,j+1],[],done,{i,j});
   if(a[j]>a[j+1]){
    swap(j,j+1);
    emit('Đổi chỗ hai phần tử liền kề.',3,[j,j+1],[],done,{i,j});
   }
  }
  done.push(i);
  emit(a[i]+' đã ở đúng vị trí. Tiếp tục lượt kế tiếp nếu còn.',0,[],[],done,{i});
 }
}
// Show each complete partition, then recurse on its two parts.
if(type==='hoarePartition'){
 if(n){
  const l=0,r=n-1,pivot=a[l];let pivotIndex=l,i=l-1,j=r+1;
  emit(`hoarePartition(A, ${l}, ${r})`,0,range(l,r+1));
  emit(`Chọn pivot = A[${l}] = ${pivot}.`,1,[],[pivotIndex]);
  emit(`i = ${i}.`,2,[],[pivotIndex],[],{i});
  emit(`j = ${j}.`,3,[],[pivotIndex],[],{i,j});
  while(true){
   emit('Bắt đầu một lượt quét từ hai đầu.',4,[],[pivotIndex],[],{i,j});
   do{
    emit('Dịch con trỏ i sang phải ít nhất một lần.',5,[],[pivotIndex],[],{i,j});
    i++;emit(`Tăng i lên ${i}.`,6,[i],[pivotIndex],[],{i,j});
    comparisons++;emit(`A[${i}] = ${a[i]} < pivot ${pivot}: ${a[i]<pivot?'đúng, tiếp tục':'sai, dừng i'}.`,7,[i],[pivotIndex],[],{i,j});
   }while(a[i]<pivot);
   do{
    emit('Dịch con trỏ j sang trái ít nhất một lần.',8,[i],[pivotIndex],[],{i,j});
    j--;emit(`Giảm j xuống ${j}.`,9,[i,j],[pivotIndex],[],{i,j});
    comparisons++;emit(`A[${j}] = ${a[j]} > pivot ${pivot}: ${a[j]>pivot?'đúng, tiếp tục':'sai, dừng j'}.`,10,[i,j],[pivotIndex],[],{i,j});
   }while(a[j]>pivot);
   emit(`i = ${i}, j = ${j}: i ≥ j là ${i>=j?'đúng':'sai'}.`,11,[i,j],[pivotIndex],[],{i,j});
   if(i>=j){emit(`Trả về j = ${j}. Phần trái [${l}…${j}] ≤ ${pivot}, phần phải [${j+1}…${r}] ≥ ${pivot}. Đây là ranh giới chia, không phải vị trí cố định của pivot.`,12,range(l,j+1),range(j+1,r+1),[],{i,j});break}
   swap(i,j);if(pivotIndex===i)pivotIndex=j;else if(pivotIndex===j)pivotIndex=i;
   emit(`Đổi chỗ A[${i}] và A[${j}]. Giá trị pivot vẫn là ${pivot}.`,13,[i,j],[pivotIndex],[],{i,j});
  }
 }
}
if(type==='lomutoPartition'){
 const left=0,right=n-1;
 emit(`lomutoPartition(A, ${left}, ${right})`,0,range(left,right+1));
 if(n){
  const pivot=a[right];let i=left-1;
  emit(`Chọn pivot = A[${right}] = ${pivot}.`,1,[],[right]);
  emit(`Khởi tạo i = ${i}.`,2,[],[right],[],{i});
  for(let j=left;j<right;j++){
   emit(`j = ${j}: xét A[${j}] = ${a[j]}.`,3,[j],[right],range(left,i+1),{i,j});
   comparisons++;
   emit(`${a[j]} < ${pivot}: ${a[j]<pivot?'đúng':'sai'}.`,4,[j],[right],range(left,i+1),{i,j});
   if(a[j]<pivot){
    i++;emit(`Tăng i lên ${i}.`,5,[i,j],[right],range(left,i),{i,j});
    swap(i,j);emit(`Đổi chỗ A[${i}] và A[${j}].`,6,i===j?[]:[j],[right],range(left,i+1),{i,j});
   }
  }
  swap(i+1,right);
  emit(`Đưa pivot ${pivot} về vị trí ${i+1}.`,7,[],[i+1],range(left,i+1),{i});
  emit(`Trả về ${i+1}. Bên trái < ${pivot}, bên phải ≥ ${pivot}.`,8,[],[i+1],range(left,i+1),{i});
 }
}
if(type==='quickHoareSort'){
 const done=[];
 const sort=(l,r)=>{
  emit(`quickSort(A, ${l}, ${r})`,0,range(l,r+1),[],done);
  emit(l<r?`Đoạn [${l}…${r}] cần phân hoạch.`:`Đoạn [${l}…${r}] có tối đa một phần tử, dừng.`,1,range(l,r+1),[],done);
  if(l>=r){if(l===r)done.push(l);return}
  const pivot=a[l];
  let i=l-1,u=r+1;
  while(true){
   do{
    i++;
    comparisons++;
   }while(a[i]<pivot);
   do{
    u--;
    comparisons++;
   }while(a[u]>pivot);
   if(i>=u)break;
   swap(i,u);
  }
  const pi=u;
  emit(`Hoare trả về pi = ${pi}: phần trái ≤ ${pivot}, phần phải ≥ ${pivot}. pi là ranh giới chia, chưa phải vị trí cố định của pivot.`,2,range(l,pi+1),range(pi+1,r+1),done);
  emit(`Tiếp tục sắp xếp phần trái [${l}…${pi}].`,3,range(l,pi+1),[],done);
  sort(l,pi);
  emit(`Tiếp tục sắp xếp phần phải [${pi+1}…${r}].`,4,range(pi+1,r+1),[],done);
  sort(pi+1,r);
 };
 sort(0,n-1);
}
if(type==='quickLomuto'){
 const done=[];
 const sort=(l,r)=>{
  emit(`quickSort(A, ${l}, ${r})`,0,range(l,r+1),[],done);
  emit(l<r?`Đoạn [${l}…${r}] cần phân hoạch.`:`Đoạn [${l}…${r}] có tối đa một phần tử, dừng.`,1,range(l,r+1),[],done);
  if(l>=r){if(l===r)done.push(l);return}
  const pivot=a[r];
  let i=l-1;
  for(let j=l;j<r;j++){
   comparisons++;
   if(a[j]<pivot){
    i++;
    swap(i,j);
   }
  }
  const pi=i+1;swap(pi,r);done.push(pi);
  emit(`Lomuto trả về pi = ${pi}. Pivot ${pivot} đã đúng vị trí, bên trái < ${pivot}, bên phải ≥ ${pivot}.`,2,[],[pi],done);
  emit(`Sắp xếp phần trái [${l}…${pi-1}], bỏ qua pivot.`,3,range(l,pi),[],done);
  sort(l,pi-1);
  emit(`Sắp xếp phần phải [${pi+1}…${r}], bỏ qua pivot.`,4,range(pi+1,r+1),[],done);
  sort(pi+1,r);
 };
 sort(0,n-1);
}
if(type==='quickDivide'){
 const done=[];
 const sort=(left,right)=>{
  const bounds={l:left,r:right};
  emit(`quickSort(A, ${left}, ${right})`,0,range(left,right+1),[],done,bounds);
  emit(left<right?`Đoạn [${left}…${right}] cần chia tiếp.`:`Đoạn [${left}…${right}] có tối đa một phần tử, dừng.`,1,range(left,right+1),[],done,bounds);
  if(left>=right){if(left===right)done.push(left);return}
  // Partition by rank while preserving the input order within each half.
  const pi=Math.floor((left+right)/2);
  const values=a.slice(left,right+1);
  const leftSize=pi-left+1;
  const partitionIndices={...bounds,pi};
  // Find the boundary value without sorting the displayed segment.
  let boundary;
  for(const value of values){
   let less=0,equal=0;
   for(const other of values){
    comparisons++;
    if(other<value)less++;
    else if(other===value)equal++;
   }
   if(less<leftSize&&less+equal>=leftSize){boundary=value;break}
  }
  const lessCount=values.filter(value=>value<boundary).length;
  let equalSlots=leftSize-lessCount;
  const lower=[],upper=[];
  for(const value of values){
   if(value<boundary||(value===boundary&&equalSlots-->0))lower.push(value);
   else upper.push(value);
  }
  const partitioned=lower.concat(upper);
  for(let offset=0;offset<partitioned.length;offset++){
   if(a[left+offset]!==partitioned[offset])writes++;
   a[left+offset]=partitioned[offset];
  }
  emit(`Chia đều theo số lượng: phần nhỏ [${left}…${pi}] có ${pi-left+1} phần tử, phần lớn [${pi+1}…${right}] có ${right-pi} phần tử. Giá trị bằng nhau có thể ở cả hai phần.`,2,range(left,pi+1),range(pi+1,right+1),done,partitionIndices);
  emit(`Tiếp tục chia phần trái [${left}…${pi}].`,3,range(left,pi+1),[],done,partitionIndices);
  sort(left,pi);
  emit(`Tiếp tục chia phần phải [${pi+1}…${right}].`,4,range(pi+1,right+1),[],done,partitionIndices);
  sort(pi+1,right);
 };
 sort(0,n-1);
}
if(type==='quickHoare'){const done=[];const sort=(l,r)=>{if(l>r)return;if(l===r){done.push(l);emit(`Đoạn một phần tử tại ${l} đã có thứ tự.`,1,[],[],done);return}const mid=Math.floor((l+r)/2),pivot=a[mid];let pivotIndex=mid,i=l-1,j=r+1;emit(`Đoạn [${l}…${r}]: chọn pivot = ${pivot} tại ${mid}.`,2,[],[pivotIndex],done);emit(`Khởi tạo i = ${i}, j = ${j}.`,3,[],[pivotIndex],done);while(true){do{i++;comparisons++;emit(`i = ${i}: so sánh ${a[i]} < pivot ${pivot}.`,5,[i],[pivotIndex],done)}while(a[i]<pivot);do{j--;comparisons++;emit(`j = ${j}: so sánh ${a[j]} > pivot ${pivot}.`,6,[j],[pivotIndex],done)}while(a[j]>pivot);emit(`Kiểm tra i = ${i}, j = ${j}: ${i>=j?'dừng phân hoạch':'tiếp tục đổi chỗ'}.`,7,[i,j],[pivotIndex],done);if(i>=j)break;swap(i,j);if(pivotIndex===i)pivotIndex=j;else if(pivotIndex===j)pivotIndex=i;emit(`Đổi chỗ A[${i}] và A[${j}]; pivot vẫn là ${pivot}.`,8,[i,j],[pivotIndex],done)}emit(`Chia tại j = ${j}: [${l}…${j}] và [${j+1}…${r}]. Điểm chia chưa phải vị trí cố định của pivot.`,9,[j,j+1],[pivotIndex],done);sort(l,j);emit(`Sắp xếp đoạn phải [${j+1}…${r}].`,10,range(j+1,r+1),[],done);sort(j+1,r)};sort(0,n-1)}
if(type==='selection'){
 const end=options.selectionEnd===undefined?n-1:options.selectionEnd+1;
 for(let i=0;i<Math.min(n,end);i++){
  let min=i;
  const done=range(0,i);
  emit(`Bắt đầu lượt i = ${i}.`,0,[],[],done,{i});
  emit(`Tìm giá trị nhỏ nhất từ vị trí ${i}.`,1,[],[min],done,{i,min});
  for(let j=i+1;j<n;j++){
   emit(`Xét phần tử tại vị trí j = ${j}.`,2,[j],[min],done,{i,j,min});
   comparisons++;
   emit(`So sánh ${a[j]} với giá trị nhỏ nhất hiện tại ${a[min]}.`,3,[j],[min],done,{i,j,min});
   if(a[j]<a[min]){
    min=j;
    emit(`Giá trị nhỏ nhất mới là ${a[min]}.`,4,[],[min],done,{i,j,min});
   }
  }
  swap(i,min);
  emit(`Đưa ${a[i]} về vị trí ${i}.`,5,[],[i,min],range(0,i+1),{i,min});
 }
}
if(type==='insertion'){
 for(let i=1;i<n;i++){
  emit(`Bắt đầu lượt i = ${i}.`,0,[i],[],range(0,i),{i});
  const key=a[i];
  heldKey={value:key,index:i};
  emit(`Giữ key = ${key}, tìm vị trí chèn.`,1,[i],[],range(0,i),{i});
  let j=i-1;
  emit(`Gán j = ${j}.`,2,[j],[i],range(0,j),{i,j});
  while(true){
   const hasPredecessor=j>=0;
   if(hasPredecessor)comparisons++;
   emit(hasPredecessor?`So sánh ${a[j]} với key = ${key}.`:'Đã đến đầu mảng.',3,
    hasPredecessor?[j]:[],[j+1],range(0,j).concat(range(j+2,i+1)),{i,j});
   if(!hasPredecessor||a[j]<=key)break;
   a[j+1]=a[j];
   writes++;
   heldKey={value:key,index:j};
   const sorted=range(0,j).concat(range(j+1,i+1));
   emit(`Dịch ${a[j]} sang phải; key = ${key} đang được giữ riêng.`,4,[],[j+1],sorted,{i,j});
   j--;
   emit(`Giảm j xuống ${j}.`,5,[],[j+1],sorted,{i,j});
  }
  a[j+1]=key;
  writes++;
  heldKey=null;
  emit(`Chèn ${key} tại vị trí ${j+1}.`,6,[],[j+1],range(0,i+1),{i,j});
 }
}
if(type==='merge'){
 const sort=(l,r)=>{
  emit(`MergeSort(A, ${l}, ${r})`,0,range(l,r+1),[],[],{l,r});
  emit(l<r?`l < r: tiếp tục chia đoạn [${l}…${r}].`:`l < r sai: đoạn có tối đa một phần tử, dừng.`,1,range(l,r+1),[],[],{l,r});
  if(l>=r)return;
  const m=Math.floor((l+r)/2);
  const indices={l,r,mid:m};
  emit(`mid = ⌊(${l} + ${r}) / 2⌋ = ${m}.`,2,range(l,m+1),range(m+1,r+1),[],indices);
  emit(`Sắp xếp đoạn trái [${l}…${m}].`,3,range(l,m+1),[],[],indices);
  sort(l,m);
  emit(`Sắp xếp đoạn phải [${m+1}…${r}].`,4,range(m+1,r+1),[],[],indices);
  sort(m+1,r);
  const left=a.slice(l,m+1),right=a.slice(m+1,r+1),buffer=[];
  let i=0,j=0;
  while(i<left.length&&j<right.length){
   comparisons++;
   buffer.push(left[i]<=right[j]?left[i++]:right[j++]);
  }
  buffer.push(...left.slice(i),...right.slice(j));
  for(let k=0;k<buffer.length;k++){
   a[l+k]=buffer[k];writes++;
  }
  emit(`Merge(A, ${l}, ${m}, ${r}): đoạn [${l}…${r}] đã được trộn có thứ tự.`,5,range(l,r+1),[],[],indices);
 };
 sort(0,n-1);
}
if(type==='quick'){const done=[];const sort=(l,r)=>{if(l>r)return;if(l===r){done.push(l);emit(`Phần tử tại ${l} đã đúng vị trí.`,0,[],[],done);return}let pivot=a[r],i=l;emit(`Chọn pivot = ${pivot} ở vị trí ${r}.`,1,[],[r],done);for(let j=l;j<r;j++){comparisons++;emit(`So sánh ${a[j]} với pivot = ${pivot}.`,3,[j],[r],done);if(a[j]<=pivot){swap(i,j);emit('Đưa phần tử sang phía trái pivot.',4,[i,j],[r],done);i++}}swap(i,r);done.push(i);emit(`Pivot ${pivot} đã ở vị trí cuối cùng ${i}.`,5,[],[i],done);sort(l,i-1);sort(i+1,r)};sort(0,n-1)}
if(type==='heap'){let done=[];const heapify=(size,root)=>{let largest=root;for(const child of [2*root+1,2*root+2])if(child<size){comparisons++;emit(`So sánh con ${a[child]} với ${a[largest]}.`,5,[largest,child],[],done);if(a[child]>a[largest])largest=child}if(largest!==root){swap(root,largest);emit('Đổi chỗ để khôi phục max-heap.',6,[],[root,largest],done);heapify(size,largest)}};for(let i=Math.floor(n/2)-1;i>=0;i--)heapify(n,i);emit('Max-heap đã được xây dựng.',0);for(let end=n-1;end>0;end--){swap(0,end);done.push(end);emit(`Đưa giá trị lớn nhất ${a[end]} về cuối.`,2,[],[0],done);heapify(end,0)}}
function pushup(maxIndex,trace){
 const par=Math.floor((maxIndex-1)/2);
 trace?.(`par = ${par}`,1,par<0?[]:[par]);
 for(let i=par;i>=0;i--){
  const right=2*i+2;
  let tmp=2*i+1;
  trace?.(`i = ${i}`,2,[i],[],{i});
  trace?.(`tmp = ${tmp}`,3,[i],[tmp],{i,tmp});
  const hasRight=right<=maxIndex;
  if(hasRight)comparisons++;
  trace?.('Kiểm tra con phải.',4,hasRight?[i,right]:[i],[tmp],{i,tmp});
  if(hasRight&&a[tmp]<a[right]){
   tmp=right;
   trace?.(`tmp = ${tmp}`,5,[i],[tmp],{i,tmp});
  }
  comparisons++;
  trace?.('So sánh nút cha với con đã chọn.',6,[i],[tmp],{i,tmp});
  if(a[tmp]>a[i]){
   swap(tmp,i);
   trace?.('Đổi chỗ hai giá trị.',7,[i],[tmp],{i,tmp});
  }
 }
}
if(type==='pushup'){
 emit('PushUP(A, max_index)',0);
 pushup(n-1,(message,line,active,pivot,indices)=>emit(message,line,active,pivot,[],indices));
 emit('Đã duyệt hết các nút cha.',-1);
}
if(type==='heapPushup'){
 const done=[];
 emit('HeapSort(A, n)',0);
 for(let i=n-1;i>0;i--){
  emit(`i = ${i}`,1,[0,i],[],done,{end:i});
  pushup(i);
  emit(`PushUP(A, ${i})`,2,[],[0],done,{end:i});
  swap(0,i);
  done.push(i);
  emit(`Đưa ${a[i]} về vị trí ${i}.`,3,[0],[],done,{end:i});
 }
}
function pushdown(root,maxIndex,trace){
 let i=root;
 trace?.('i = root',1,[i],[],{i});
 while(true){
  const left=2*i+1,right=left+1;
  trace?.('Kiểm tra nút đang xét có con trái.',2,[i],[],{i});
  if(left>maxIndex)break;
  let tmp=left;
  trace?.(`tmp = ${tmp}`,3,[i],[tmp],{i,tmp});
  const hasRight=right<=maxIndex;
  if(hasRight)comparisons++;
  trace?.('Kiểm tra con phải.',4,hasRight?[i,right]:[i],[tmp],{i,tmp});
  if(hasRight&&a[tmp]<a[right]){
   tmp++;
   trace?.(`tmp = ${tmp}`,5,[i],[tmp],{i,tmp});
  }
  comparisons++;
  trace?.('So sánh nút đang xét với con đã chọn.',6,[i],[tmp],{i,tmp});
  if(a[i]<a[tmp]){
   swap(i,tmp);
   trace?.('Đổi chỗ hai giá trị.',7,[i],[tmp],{i,tmp});
   i=tmp;
   trace?.(`i = ${i}`,8,[i],[],{i});
  }else{
   trace?.('Nút đang xét đã lớn hơn hoặc bằng con đã chọn.',9,[i],[tmp],{i,tmp});
   trace?.('Dừng vòng lặp.',10,[i],[tmp],{i,tmp});
   break;
  }
 }
}
if(type==='pushdown'){
 emit('PushDown(A, root, max_i)',0);
 pushdown(0,n-1,(message,line,active,pivot,indices)=>emit(message,line,active,pivot,[],indices));
 emit('Đã hoàn thành PushDown.',-1);
}
if(type==='heapPushdown'){
 const par=Math.floor((n-2)/2);
 const done=[];
 emit('HeapSort(A, n)',0);
 emit(`par = ${par}`,1,[],[],done,{end:par});
 for(let i=par;i>=0;i--){
  emit(`i = ${i}`,2,[i],[],done,{end:i});
  pushdown(i,n-1);
  emit(`pushDown(A, ${i}, ${n-1})`,3,[i],[],done,{end:i});
 }
 for(let i=n-1;i>0;i--){
  emit(`i = ${i}`,4,[0,i],[],done,{end:i});
  swap(0,i);
  done.push(i);
  emit(`Đưa ${a[i]} về vị trí ${i}.`,5,[0],[],done,{end:i});
  pushdown(0,i-1);
  emit(`pushDown(A, 0, ${i-1})`,6,[0],[],done,{end:i});
 }
}
if(type==='pushup'||type==='pushdown'||type==='lomutoPartition'||type==='hoarePartition'){
 // A single pass or partition does not mark the array as sorted.
}else if(type==='bubbleBasic'&&options.bubblePasses===3&&n>4){
 emit('Đã chạy 3 lượt đầu. Ba phần tử cuối đã đúng vị trí; phần còn lại chưa được sắp xếp.',-1,[],[],range(n-3,n));
}else if(type==='selection'&&options.selectionEnd!==undefined&&options.selectionEnd<n-2){
 emit('Hoàn thành các lượt i = 0 đến '+options.selectionEnd+'. Các phần tử còn lại chưa được sắp xếp.',-1,[],[],range(0,Math.min(n,options.selectionEnd+1)));
}else{emit('Hoàn thành! Mảng đã được sắp xếp tăng dần.',-1,[],[],range(0,n))}return steps}

algorithms.linear={name:'Linear Search',time:'O(n)',space:'O(1)',stable:'Không cần',about:'Duyệt từ trái sang phải và so sánh từng phần tử với giá trị cần tìm. Dừng tại lần khớp đầu tiên hoặc khi hết mảng. Không yêu cầu mảng có thứ tự.',code:['for i = 0 to n − 1','  if A[i] == target','    return i','return −1']};
algorithms.binary={name:'Binary Search',time:'O(log n)',space:'O(1)',stable:'Tăng dần',about:'Chỉ hoạt động trên mảng đã sắp xếp tăng dần. So sánh giá trị cần tìm với phần tử giữa, rồi loại bỏ một nửa phạm vi. Công cụ sắp xếp bản sao mảng trước khi tìm; các chỉ số hiển thị thuộc mảng đã sắp xếp. Khi trùng giá trị, có thể trả về bất kỳ vị trí khớp nào.',code:['left = 0; right = n − 1','while left ≤ right','  mid = (left + right) / 2','  if A[mid] == target: return mid','  if A[mid] < target: left = mid + 1','  else: right = mid − 1','return −1']};
function generateSearchSteps(input,type,target){
 if(type==='bst')return generateBSTSteps(input,target);
 const a=type==='binary'?[...input].sort((x,y)=>x-y):[...input],steps=[];let comparisons=0;
 const emit=(message,line,active=[],pivot=[],done=[],excluded=[],result=null)=>steps.push({a:[...a],message,line,active,pivot,done,excluded,comparisons,writes:0,result});
 emit(type==='binary'?`Đã sắp xếp bản sao mảng tăng dần. Tìm ${target} trong mảng này.`:`Tìm ${target} từ trái sang phải.`,-1);
 if(type==='linear'){for(let i=0;i<a.length;i++){comparisons++;emit(`So sánh A[${i}] = ${a[i]} với ${target}.`,1,[i],[],[],Array.from({length:i},(_,j)=>j));if(a[i]===target){emit(`Tìm thấy ${target} tại chỉ số ${i}.`,2,[],[],[i],Array.from({length:i},(_,j)=>j),i);return steps}}}
 else{let l=0,r=a.length-1;const excluded=()=>a.map((_,i)=>i).filter(i=>i<l||i>r);while(l<=r){let m=Math.floor((l+r)/2);emit(`Phạm vi [${l}…${r}], chọn mid = ${m}.`,2,[l,r],[m],[],excluded());comparisons++;emit(`So sánh A[${m}] = ${a[m]} với ${target}.`,3,[l,r],[m],[],excluded());if(a[m]===target){emit(`Tìm thấy ${target} tại chỉ số ${m} trong mảng đã sắp xếp.`,3,[],[],[m],excluded(),m);return steps}if(a[m]<target){l=m+1;emit(`${a[m]} < ${target}: loại nửa trái, left = ${l}.`,4,[],[],[],excluded())}else{r=m-1;emit(`${a[m]} > ${target}: loại nửa phải, right = ${r}.`,5,[],[],[],excluded())}}}
 emit(`Không tìm thấy ${target} trong mảng.`,type==='linear'?3:6,[],[],[],a.map((_,i)=>i),-1);return steps;
}

algorithms.bst={name:'Binary Search Tree',time:'O(h)',space:'O(n)*',stable:'Không cần',about:'Dựng cây theo thứ tự các phần tử trong mảng: giá trị nhỏ hơn đi trái, lớn hơn hoặc bằng đi phải. Tìm từ gốc, chỉ theo một nhánh ở mỗi bước. Giá trị trùng được chèn bên phải. Tìm kiếm mất O(h), với h là chiều cao cây: O(log n) khi cân bằng, O(n) khi cây lệch. *Lưu cây tốn O(n); tìm kiếm lặp dùng O(1) bộ nhớ phụ. Thống kê so sánh chỉ tính giai đoạn tìm kiếm.',code:['node = root','while node ≠ null','  if target == node.value: return node.index','  if target < node.value','    node = node.left','  else: node = node.right','return −1']};
function generateBSTSteps(input,target){
 const nodes=input.map((value,index)=>({value,index,left:null,right:null}));
 for(let i=1;i<nodes.length;i++){let current=0;while(true){const side=nodes[i].value<nodes[current].value?'left':'right';if(nodes[current][side]===null){nodes[current][side]=i;break}current=nodes[current][side]}}
 let current=nodes.length?0:null,comparisons=0;const steps=[],path=[];
 const emit=(message,line,active=[],done=[],result=null)=>steps.push({a:[...input],tree:nodes,message,line,active,pivot:[],done,excluded:[],path:[...path],comparisons,writes:0,result});
 emit(`Cây được dựng theo thứ tự mảng. Bắt đầu tìm ${target} từ gốc.`,0);
 while(current!==null){path.push(current);comparisons++;const node=nodes[current];emit(`So sánh ${target} với nút ${node.value} (A[${current}]).`,2,[current]);if(target===node.value){emit(`Tìm thấy ${target} tại nút A[${current}].`,2,[],[current],current);return steps}const left=target<node.value,side=left?'left':'right';emit(`${target} ${left?'<':'>'} ${node.value}: đi sang ${left?'trái':'phải'}.`,left?4:5,[current]);current=node[side]}
 emit(`Gặp nhánh rỗng. Không tìm thấy ${target} trong cây.`,6,[],[],-1);return steps;
}

// Merge simulation algorithm.
const mergeCode=['Merge(A, l, mid, r)','  i = l','  j = mid + 1','  v = l','  while (i <= mid && j <= r)','    if (A[i] <= A[j])','      C[v] = A[i]','      i++','    else','      C[v] = A[j]','      j++','    v++','  while (i <= mid)','    C[v] = A[i]','    i++','    v++','  while (j <= r)','    C[v] = A[j]','    j++','    v++','  return C'];
function mergeSteps(arr,l,mid,r){
 const out=Array(arr.length).fill(null),steps=[];let i=null,j=null,v=null,comparisons=0;
 const emit=(line,message,messageEn)=>steps.push({line,message,messageEn,i,j,v,comparisons,c:[...out]});
 emit(0,'Hai đoạn đầu vào đã được sắp xếp.','Both input ranges are sorted.');i=l;emit(1,'Khởi tạo i ở đầu đoạn trái.','Initialize i at the start of the left range.');j=mid+1;emit(2,'Khởi tạo j ở đầu đoạn phải.','Initialize j at the start of the right range.');v=l;emit(3,'Khởi tạo vị trí ghi v trong C.','Initialize the write position v in C.');
 while(true){emit(4,'Kiểm tra cả hai đoạn còn phần tử.','Check whether both ranges have elements left.');if(!(i<=mid&&j<=r))break;
 comparisons++;
 emit(5,`So sánh A[${i}] = ${arr[i]} và A[${j}] = ${arr[j]}.`,`Compare A[${i}] = ${arr[i]} and A[${j}] = ${arr[j]}.`);
 if(arr[i]<=arr[j]){out[v]=arr[i];emit(6,`Ghi ${arr[i]} từ đoạn trái vào C[${v}].`,`Write ${arr[i]} from the left range to C[${v}].`);i++;emit(7,'Tăng i.','Increment i.');}
 else{emit(8,'Phần tử ở đoạn phải nhỏ hơn.','The element in the right range is smaller.');out[v]=arr[j];emit(9,`Ghi ${arr[j]} từ đoạn phải vào C[${v}].`,`Write ${arr[j]} from the right range to C[${v}].`);j++;emit(10,'Tăng j.','Increment j.');}
 v++;emit(11,'Tăng v.','Increment v.');}
 while(true){emit(12,'Kiểm tra phần còn lại của đoạn trái.','Check for remaining elements in the left range.');if(i>mid)break;out[v]=arr[i];emit(13,`Chép ${arr[i]} vào C[${v}].`,`Copy ${arr[i]} to C[${v}].`);i++;emit(14,'Tăng i.','Increment i.');v++;emit(15,'Tăng v.','Increment v.');}
 while(true){emit(16,'Kiểm tra phần còn lại của đoạn phải.','Check for remaining elements in the right range.');if(j>r)break;out[v]=arr[j];emit(17,`Chép ${arr[j]} vào C[${v}].`,`Copy ${arr[j]} to C[${v}].`);j++;emit(18,'Tăng j.','Increment j.');v++;emit(19,'Tăng v.','Increment v.');}
 emit(20,'Trả về C: hai đoạn đã được trộn thành một đoạn có thứ tự.','Return C. Both ranges have been merged into one sorted range.');return steps;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {algorithms, generateSteps, generateSearchSteps, generateBSTSteps, mergeSteps, mergeCode};
}
