{
const $ = id => document.getElementById(id);
const spreads = [...document.querySelectorAll('.spread')];
let page = 0;
$('dots').innerHTML = spreads.map((s, i) => '<button class="dot" type="button" data-i="' + i + '" aria-label="Go to page ' + (i + 1) + ' of ' + spreads.length + '"><span></span></button>').join('');
function go(i){
  page = Math.max(0, Math.min(spreads.length - 1, i));
  spreads.forEach((s, j) => s.classList.toggle('on', j === page));
  document.querySelectorAll('.dot').forEach((d, j) => d.setAttribute('aria-current', j === page));
  $('prev').disabled = page === 0; $('next').disabled = page === spreads.length - 1;
}
$('prev').onclick = () => go(page - 1);
$('next').onclick = () => go(page + 1);
$('dots').addEventListener('click', e => { const d = e.target.closest('.dot'); if (d) go(+d.dataset.i); });
document.addEventListener('keydown', e => {
  if (innerWidth <= 760) return;
  if (e.key === 'ArrowLeft') go(page - 1);
  if (e.key === 'ArrowRight') go(page + 1);
});
function fit(){
  const st = $('stage'), dk = $('deck');
  if (innerWidth <= 760) { dk.style.transform = ''; st.style.height = ''; return; }
  const k = Math.min(1, st.clientWidth / 1120, (innerHeight - 140) / 800);
  dk.style.transform = 'scale(' + k + ')';
  st.style.height = (800 * k) + 'px';
}
const ro = new ResizeObserver(fit); ro.observe(document.body);
go(0); fit();
}
