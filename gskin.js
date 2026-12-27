(()=>{
if(window!==top||/live=1|dged/.test(location.search))return;
const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],home=q('#home'),list=q('#tlist');
if(!home||!list)return;
const ART={'من سيربح المليون':'mill','اختيار من متعدد':'quiz','عجلة الحظ':'wheel','صح أم خطأ':'tf','صناديق المفاجآت':'boxes','سباق الخيل':'race','فرقعة البالونات':'balloon','لعبة الطيران':'plane','أسئلة بالصور':'pic','اكتب الإجابة':'type','توصيل ومطابقة':'match','لعبة الذاكرة':'memory','تصنيف المجموعات':'groups','اكتشف الأجزاء':'parts','ترتيب الحروف':'letters','المشنقة':'hang','الكلمة المفقودة':'missing','ترتيب الجمل':'order','كلمات متقاطعة':'cross','بحث عن الكلمات':'search','ضرب الخلد':'mole','مطاردة المتاهة':'maze','الأفعى':'snake','وضع المعلّم':'team','قلب البلاطات':'tiles','بطاقات تعليمية':'flash'};
const TABS=['أسئلة وإجابات','مطابقة وتصنيف','كلمات','حركة','أدوات الفصل'];
const gx=document.createElement('div');gx.id='gx';
gx.innerHTML=`<button class=gs type=button aria-label="الصوت"></button><div class=gh><img class=gf src=art/games/bird.webp alt=""><div><h1>اختر لعبتك</h1><p>تعلّم .. العب .. تميّز</p></div></div>
<div class=gc><span>عدد الأسئلة <b id=gq></b></span><span>قوالب الألعاب <b id=gn></b></span></div>
<ol><li><button data-go=tabQl><b>1</b>أضف أسئلتك</button></li><li><button data-go=grid><b>2</b>اختر القالب</button></li><li><button data-go=play><b>3</b>ابدأ اللعب</button></li></ol>
<div class=gt role=tablist>${TABS.map((t,i)=>`<button role=tab data-g=${i}>${t}</button>`).join('')}</div>
<div class=gp><div class=gg></div><div class=gd></div></div>`;
const bar=document.createElement('nav');bar.id='gbar';
bar.innerHTML='<button data-go=tabQl>الأسئلة</button><button data-go=tabPv>المعاينة</button><button data-go=tabSt>إعدادات القالب</button>';
const lay=q('.layout'),wide=matchMedia('(min-width:900px)');lay.firstElementChild.classList.add('gold');lay.prepend(gx);home.append(bar);document.body.classList.add('gskin');
const grid=gx.querySelector('.gg'),src=all('#tlist .tc');
const board=()=>q('#tabPv').closest('.board')||q('#tabPv').parentElement;
const show=el=>{if(wide.matches&&el===board())return;el.scrollIntoView({behavior:'smooth',block:'start'})};
let cat=0,page=0;
const FIRST=['اختيار من متعدد','من سيربح المليون','صح أم خطأ','عجلة الحظ','سباق الخيل','صناديق المفاجآت','لعبة الطيران','فرقعة البالونات'];
const nm=t=>t.querySelector('b').textContent;
const pool=()=>cat?src.filter(t=>+t.dataset.g===cat):[...FIRST.map(n=>src.find(t=>nm(t)===n)).filter(Boolean),...src.filter(t=>+t.dataset.g===0&&!FIRST.includes(nm(t)))];
const snd=gx.querySelector('.gs'),mt=q('#mt');
if(mt){const p=()=>snd.classList.toggle('off',mt.textContent.includes('🔇'));snd.onclick=()=>{mt.click();p()};p()}else snd.remove();
const draw=()=>{
 gx.querySelectorAll('.gt button').forEach(b=>b.setAttribute('aria-selected',+b.dataset.g===cat));
 grid.textContent='';
 const items=pool(),pages=Math.ceil(items.length/8),dots=gx.querySelector('.gd');
 page=Math.min(page,pages-1);dots.textContent='';
 if(pages>1)for(let i=0;i<pages;i++){const d=document.createElement('button');d.type='button';d.setAttribute('aria-label','صفحة '+(i+1));d.setAttribute('aria-current',i===page);d.onclick=()=>{page=i;draw()};dots.append(d)}
 items.slice(page*8,page*8+8).forEach(t=>{
  const name=t.querySelector('b').textContent,c=document.createElement('button');c.type='button';
  const im=new Image();im.src=`art/games/${ART[name]||'blank'}.webp`;im.alt='';c.append(im);
  if(!ART[name]){const d=document.createElement('i');d.append(t.querySelector('.tci').cloneNode(true));c.append(d)}
  const s=document.createElement('span');s.textContent=name;c.append(s);
  c.classList.toggle('on',t.classList.contains('on')||t.getAttribute('aria-selected')==='true');
  c.onclick=()=>{t.click();q('#tabPv').click();draw();show(board())};
  grid.append(c);
 });
};
const count=()=>{q('#gq').textContent=q('#cnt').textContent;q('#gn').textContent=src.length};
new MutationObserver(count).observe(q('#cnt'),{childList:true,characterData:true,subtree:true});
document.addEventListener('click',e=>{
 const g=e.target.closest('#gx [data-g]');if(g){cat=+g.dataset.g;page=0;draw();return}
 const b=e.target.closest('[data-go]');if(!b||!b.closest('#gx,#gbar'))return;
 const k=b.dataset.go;
 if(k==='grid')show(gx.querySelector('.gt'));else if(k==='play')q('#stGo').click();else{q('#'+k).click();show(board())}
});
count();draw();
})();
