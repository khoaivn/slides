'use strict';

function highlightPseudocode(text, isC = false){
 const keywords=new Set(['for','if','else','while','return','and','or','do','break','to','downto','Algorithm','End','end']);
 if (isC) {
  for (const type of ['bool','char','long','unsigned','short','double','float','struct','typedef','const','case','switch','default','auto','new','delete','sizeof','class','include','define']) keywords.add(type);
  keywords.add('int');
  keywords.add('void');
 }
 const literals=new Set(['true','false','null']);
 return Array.from(text.matchAll(/"(?:[^"\\]|\\.)*"|\s+|[\p{L}_][\p{L}\p{N}_]*|\d+(?:\.\d+)?|[<>=!≤≥≠+−*/]+|./gu),match=>{
  const token=match[0];
  let kind=keywords.has(token)?'keyword':(literals.has(token)||token.startsWith('"'))?'literal':/^\d/.test(token)?'number':/^[<>=!≤≥≠+−*/]+$/.test(token)?'operator':/^[\p{L}_]/u.test(token)?(text.slice(match.index+token.length).trimStart().startsWith('(')?'function':'variable'):null;
  if(token==='%' || (isC && (token==='|' || token==='&')))kind='operator';
  if(isC && token==='LL' && /\d/.test(text[match.index-1]))kind='number';
  if(!kind)return document.createTextNode(token);
  const span=document.createElement('span');span.className='syntax-'+kind;span.textContent=token;return span;
 });
}
