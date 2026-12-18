const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
syncTheme();
$('#theme').onclick = () => {
  const value = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  applyTheme(value);
  try { localStorage.setItem('theme', value); } catch {}
};

const menu = $('#menu');
function drawer(open) {
  $('#links').classList.toggle('open',open);
  menu.setAttribute('aria-expanded',open);
  menu.textContent = open ? '×' : '☰';
  if(open) $('#links a').focus();
}
menu.onclick = () => drawer(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', e => { if(e.target !== menu) drawer(false); });
document.addEventListener('keydown', e => {
  if(e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true'){
    drawer(false);
    menu.focus();
  }
});
const links = all('#links a');
const sections = links.map(a => $(a.hash));
function spy(){
  let current = sections.findLastIndex(s => s.getBoundingClientRect().top <= 120);
  if(innerHeight + scrollY >= document.documentElement.scrollHeight - 3) current = links.length - 1;
  links.forEach((a,i) => i === current ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'));
}
addEventListener('scroll',spy,{passive:true});
addEventListener('resize',spy);
spy();

for(const group of all('.filter')){
  const items = [...group.nextElementSibling.children];
  for(const button of group.children) button.onclick = () => {
    for(const b of group.children) b.setAttribute('aria-pressed',b===button);
    for(const item of items) item.hidden = button.textContent !== 'All' && !item.dataset.type.split(' ').includes(button.textContent);
  };
}
for(const card of all('.tilt')){
  card.onpointermove = e => {
    if(motion.matches || e.pointerType !== 'mouse') return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*7+'deg');
    card.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*7+'deg');
  };
  card.onpointerleave = () => card.removeAttribute('style');
}
const observer = new IntersectionObserver(entries => {
  for(const {target,isIntersecting} of entries) if(isIntersecting){
    if(!motion.matches) target.animate([{opacity:.35,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:430,easing:'ease-out'});
    observer.unobserve(target);
  }
});
all('.block').forEach(el=>observer.observe(el));

let timer;
$('#copy').onclick=async()=>{
  const address=$('.email').href.slice(7);
  try {
    await navigator.clipboard.writeText(address);
    $('#toast').textContent='Email copied';
  } catch {
    $('#toast').textContent='Copy manually · '+address;
  }
  clearTimeout(timer);
  timer=setTimeout(()=>$('#toast').textContent='',3500);
};
