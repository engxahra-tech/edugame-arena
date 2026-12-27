(()=>{
const desk=matchMedia('(min-width:900px) and (min-aspect-ratio:4/3)');
const fx=document.createElement('div');fx.id='fx';fx.setAttribute('aria-hidden','true');document.body.appendChild(fx);
const add=(c,x,y,delay)=>{const e=document.createElement('i');e.className=c;e.style.cssText=`left:${x}%;top:${y}%;animation-delay:${delay}s`;fx.appendChild(e)};
const draw=()=>{fx.textContent='';const d=desk.matches;
  (d?[[9.5,15],[33.6,14.5],[82.5,14.5],[95,14]]:[[12.8,10.8],[34.6,15.8],[69,16],[93.6,10.8]]).forEach((p,i)=>add('lamp',p[0],p[1],-i*.8));
  const sky=d?[[14,7],[19,12],[24,6],[30,15],[76,7],[80,13],[87,5],[91,11]]:[[20,7],[27,11],[44,9],[56,8],[60,13],[45,21],[58,20],[77,8],[75,24],[22,23]];
  sky.forEach((p,i)=>add('star',p[0],p[1],-i*.55));
  for(let i=0;i<14;i++)add('dust',Math.random()*96+2,55+Math.random()*40,-Math.random()*9);
  if(d)[80.3,61.4,44].forEach((x,i)=>add('shine',x,89.3,i*1.5));
};
desk.addEventListener('change',draw);draw();
const f=document.querySelector('.falcon');
f.addEventListener('click',()=>{f.classList.remove('hop');void f.offsetWidth;f.classList.add('hop')});
f.addEventListener('animationend',e=>{if(e.animationName==='hop')f.classList.remove('hop')});
})();
