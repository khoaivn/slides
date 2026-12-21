'use strict';

if (document.documentElement.dataset.page === "redirect") {
  (() => {
   const canonical={
    'ncs-csonet2026.html':'NCS-Csonet2026.html',
    'ncs-csonet2026-note.html':'NCS-Csonet2026-note.html',
    'ncs-fairim':'NCS-fairIM.html',
    'ncs-fairim.html':'NCS-fairIM.html',
    'ncs-soict2026':'NCS-Soict2026.html',
    'ncs-soict2026.html':'NCS-Soict2026.html',
    'ncs-soict2026-note.html':'NCS-Soict2026-note.html',
    'ncs-soict':'NCS-Soict2026.html',
    'ncs-soict.html':'NCS-Soict2026.html',
    'ncs-soict-note.html':'NCS-Soict2026-note.html',
    'ltc-arrays-2.html':'LTC-arrays-2.html',
    'ltc-arrays.html':'LTC-arrays.html',
    'ltc-control.html':'LTC-control.html',
    'ltc-data-types.html':'LTC-data-types.html',
    'ltc-file.html':'LTC-file.html',
    'ltc-functions.html':'LTC-functions.html',
    'ltc-operators.html':'LTC-operators.html',
    'ltc-pointers.html':'LTC-pointers.html',
    'ltc-struct.html':'LTC-struct.html',
    'ltc-introduction.html':'LTC-introduction.html',
    'dsa-introduction.html':'DSA-introduction.html',
    'dsa-sort.html':'DSA-sort.html',
    'dsa-complexity':'DSA-complexity.html',
    'dsa-complexity.html':'DSA-complexity.html',
    'dsa-linked-lists':'DSA-linked-lists.html',
    'dsa-linked-lists.html':'DSA-linked-lists.html',
    'dsa-introdution':'DSA-introduction.html',
    'dsa-introdution.html':'DSA-introduction.html',
    'remote.html':'remote.html',
    'research.html':'research.html',
    'research-list.html':'research.html',
    'ltc.html':'ltc.html',
    'ltc-list.html':'ltc.html',
    'dsa.html':'dsa.html',
    'dsa-list.html':'dsa.html'
   };
   let filename='';
   try{filename=decodeURIComponent(location.pathname.split('/').pop()).toLowerCase();}catch{}
   const target=Object.hasOwn(canonical,filename)?canonical[filename]:null;
   if(!target)return;
   const path='/slides/'+target;
   if(path!==location.pathname)location.replace(path+location.search+location.hash);
  })();
}
