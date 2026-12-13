{
const slots=[...document.querySelectorAll('.slot')];
const $=id=>document.getElementById(id);
let page=0;
function go(i){
  page=Math.max(0,Math.min(slots.length-1,i));
  slots.forEach((s,j)=>s.classList.toggle('on',j===page));
  $('prev').disabled=page===0;$('next').disabled=page===slots.length-1;
  $('count').textContent=(page+1)+' / '+slots.length;
  const n=slots[page+1];if(n)n.querySelectorAll('img').forEach(im=>im.loading='eager');
}
function fit(){
  const mobile=innerWidth<=760;
  const w=mobile?$('stage').clientWidth:Math.min(document.body.clientWidth-40,1123,(innerHeight-150)*297/210);
  $('stage').style.maxWidth=mobile?'':w+'px';
  const PW=1122.52;/* 297mm at 96dpi: the page's own width, known even while a page is hidden */
  slots.forEach(s=>{s.firstElementChild.style.transform=mobile?'':'scale('+w/PW+')';});
}
$('prev').onclick=()=>go(page-1);$('next').onclick=()=>go(page+1);
document.addEventListener('keydown',e=>{if(innerWidth<=760)return;if(e.key==='ArrowLeft')go(page-1);if(e.key==='ArrowRight')go(page+1);
  if((e.ctrlKey||e.metaKey)&&['s','p'].includes(e.key.toLowerCase()))e.preventDefault();});
document.addEventListener('contextmenu',e=>{if(e.target.tagName==='IMG')e.preventDefault();});
let x0=null;$('stage').addEventListener('touchstart',e=>x0=e.touches[0].clientX,{passive:true});
$('stage').addEventListener('touchend',e=>{if(x0===null||innerWidth<=760)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>50)go(page+(dx<0?1:-1));x0=null;});
new ResizeObserver(fit).observe(document.body);
go(0);fit();
}
