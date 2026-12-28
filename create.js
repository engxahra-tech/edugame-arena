/* شاشة «إنشاء اختبار»: الصورة خلفية وفوقها عناصر حقيقية (للشاشات العريضة) */
(()=>{if(/[?&]live=1/.test(location.search))return;
const W=1669,H=942,$=s=>document.querySelector(s),mq=matchMedia('(min-width:900px) and (orientation:landscape)');
const css=document.createElement('style');css.textContent=`
#cx{position:fixed;inset:0;z-index:44;background:#14125a;display:grid;place-items:center;direction:rtl}
#cx[hidden],#cxB[hidden]{display:none}
#cxS{position:relative;width:min(100vw,${W/H*100}vh);aspect-ratio:${W}/${H};background:url(art/create.webp) center/100% 100%;container-type:inline-size;direction:ltr;font-family:Cairo,sans-serif}
#cxS>*{position:absolute;box-sizing:border-box;margin:0;padding:0;min-height:0;min-width:0;border:0;background:none;box-shadow:none;border-radius:1cqw;font:900 1.55cqw Cairo,sans-serif;color:#06107a;text-align:center;direction:rtl;cursor:pointer}
#cxS>input{cursor:text}#cxS>#cxT{background:linear-gradient(#fdf6da,#fdf0cc,#fff3c2)}#cxS>#cxT:placeholder-shown:not(:focus){background:transparent}
#cxS>button.cxa{display:flex;align-items:center;justify-content:center;border-radius:1cqw;border:.22cqw solid #ffd23f;background:linear-gradient(#2b86ff,#0a4fe6 45%,#0628b0);box-shadow:0 0 0 .1cqw #7a4a00,0 .3cqw 0 .1cqw #a86a00,inset 0 .15cqw 0 rgba(255,255,255,.45)}
#cxS>button.cxa:active{transform:translateY(.2cqw)}
#cxS>div.cxc{display:flex;align-items:center;justify-content:center;direction:ltr;cursor:default;font-size:1cqw;border-radius:99px;border:.18cqw solid #f0b72f;background:#fff6d6}
#cxS>.cxn{opacity:0}#cxS.nav>.cxn,#cxS>.cxn:focus-visible{opacity:1}@media (hover:none){#cxS>.cxn{opacity:.55}}#cxS>input::placeholder{color:inherit;opacity:.85}
#cxS>:focus-visible,#cxB:focus-visible{outline:3px solid #ff9d00}
#cxB{position:fixed;left:10px;bottom:10px;z-index:44;padding:8px 16px;border:0;border-radius:99px;background:#ffd23f;font:900 1rem Cairo,sans-serif;cursor:pointer}`;
document.head.appendChild(css);
const cx=document.createElement('div');cx.id='cx';cx.innerHTML='<div id="cxS"></div>';
const back=document.createElement('button');back.id='cxB';back.textContent='↩ شاشة إنشاء الاختبار';
document.body.append(cx,back);
const S=cx.firstChild;let classic=false,cat=0,pg=0,k=0;
function el(tag,x,y,w,h,label,fn,style){const e=document.createElement(tag);e.style.cssText=`left:${x/W*100}%;top:${y/H*100}%;width:${w/W*100}%;height:${h/H*100}%;${style||''}`;if(label)e.setAttribute('aria-label',label);if(tag=='button'){e.type='button';if(fn)e.onclick=fn}S.appendChild(e);return e}
const hot=(x,y,w,h,l,f)=>el('button',x,y,w,h,l,f);
const old=id=>{classic=true;sync();$(id).click()};
/* الأسئلة: نفس أسطر #data: سؤال|إجابة|صورة|صورة الإجابة|تلميح|فئة|خيارات خاطئة */
const raw=()=>$('#data').value.split('\n'),ok=l=>{const p=l.split('|');return !!(p[0]?.trim()&&p[1]?.trim())};
const lines=()=>raw().filter(ok);
const write=A=>{const d=$('#data');d.value=A.join('\n');d.dispatchEvent(new Event('input'));parse();draw()};
/* نعدّل سطر السؤال وحده ونبقي الأسطر الأخرى كما هي، حتى الناقصة */
const at=A=>A.map((l,i)=>ok(l)?i:-1).filter(i=>i>=0)[k];
const add=()=>{const A=raw().filter(l=>l.trim());A.push('سؤال جديد | الإجابة');k=A.filter(ok).length-1;write(A)};
function change(fn){if(!lines().length)add();const A=raw(),i=at(A),p=A[i].split('|').map(s=>s.trim());while(p.length<7)p.push('');const w=p[6].split(/[؛;]/).filter(Boolean),q=p[0];fn(p,w);p[6]=w.filter(Boolean).join('؛');
 if(p[0]!=q&&IMGS[q]){IMGS[p[0]]=IMGS[q];saveImgs()}A[i]=p.join(' | ');write(A)}
const clean=v=>v.replace(/[|؛;\n]/g,' ').trim();
/* أزرار مرسومة في الصورة */
hot(412,92,245,60,'الأسئلة',()=>old('#tabQl'));hot(163,92,241,60,'المعاينة',()=>old('#tabPv'));
hot(572,160,148,80,'استيراد',()=>$('#impF').click());hot(416,160,149,80,'قائمة الأسئلة',()=>old('#tabQl'));
hot(260,160,148,80,'لصق',()=>{$('#pasteB').click();sync()});hot(95,160,157,80,'تصدير',()=>$('#exb').click());
hot(545,687,173,81,'إعدادات',()=>old('#tabSt'));hot(335,687,200,81,'حفظ',()=>$('#lsv').click());
hot(93,687,230,81,'إضافة سؤال',()=>{add()});
hot(92,785,616,123,'ابدأ اللعب بهذا القالب',()=>$('#pvGo').click());
hot(105,318,62,62,'حذف السؤال',()=>{const A=raw(),i=at(A);if(i!==undefined&&confirm('حذف هذا السؤال؟')){A.splice(i,1);k=Math.max(0,k-1);write(A)}});
const file=document.createElement('input');file.type='file';file.accept='image/*';let slot=2;
file.onchange=()=>{const f=file.files[0];if(!f)return;const im=new Image();im.onload=()=>{const c=document.createElement('canvas'),r=Math.min(1,480/Math.max(im.width,im.height));c.width=im.width*r;c.height=im.height*r;c.getContext('2d').drawImage(im,0,0,c.width,c.height);const u=c.toDataURL('image/jpeg',.8);change(p=>{if(slot==2&&p[2]&&!IMGRX.test(p[2]))p[4]=p[4]||p[2];p[slot]=u});URL.revokeObjectURL(im.src);file.value='';toast('✓ أضيفت الصورة')};im.src=URL.createObjectURL(f)};
const pickImg=s=>{slot=s;file.click()};
hot(177,318,62,62,'صورة السؤال',()=>pickImg(2));
/* حقول حقيقية */
const title=el('input',106,252,590,45,'عنوان الاختبار');title.id='cxT';title.placeholder=' ';/* فارغة: يظهر عنوان الصورة نفسه */title.oninput=()=>{$('#ttl').value=title.value};
const qt=el('input',245,320,445,46,'نص السؤال',0,'background:#0a36ae;color:#fff');qt.placeholder='نص السؤال';qt.onchange=()=>change(p=>p[0]=clean(qt.value)||p[0]);
const ans=['#e0232c','#1466e8','#fbab0c','#2faa1d'].map((c,j)=>{const y=395+j*64,i=el('input',174,y+3,358,40,'إجابة '+(j+1),0,`background:${c};color:${j==2?'#3d2500':'#fff'}`);
 i.onchange=()=>change((p,w)=>{const v=clean(i.value);if(!j){if(v)p[1]=v}else w[j-1]=v});
 /* الدائرة مقصوصة من الصورة نفسها: المحددة من الصف الثالث والفارغة من الأول */
 el('button',553,y-8,60,60,'الإجابة الصحيحة '+(j+1),()=>change((p,w)=>{if(j&&w[j-1])[p[1],w[j-1]]=[w[j-1],p[1]]}),`border-radius:0;background:url(art/create.webp) ${553/(W-60)*100}% ${(j?387:515)/(H-60)*100}%/${W/60*100}% ${H/60*100}%`);
 hot(632,y-3,57,52,'صورة الإجابة',()=>j?toast('الصورة متاحة للإجابة الصحيحة (الأولى)'):pickImg(3));return i});
/* التنقل بين الأسئلة */
/* بحث باسم اللعبة فوق الشريط الأزرق المرسوم */
const find=el('input',785,438,400,45,'ابحث باسم اللعبة',0,'background:#0131d7;color:#fff;border-radius:99px');find.type='search';find.placeholder='🔍 ابحث باسم اللعبة';
const norm=v=>v.replace(/[\u064B-\u0652]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').trim().toLowerCase();
find.oninput=()=>{pg=0;draw()};
/* التنقل بين الأسئلة: في الفراغ بجانب الإجابات، ويظهر عند المرور على البطاقة (ودائماً بخفوت على اللمس) */
/* أسهم بشكل أزرار الثيم (أزرق بإطار ذهبي) وبينها رقم السؤال في خانة كريمية */
[['السؤال السابق',416,'M5 15l7-7 7 7',-1],['السؤال التالي',528,'M5 9l7 7 7-7',1]].forEach(([l,y,path,d])=>{const b=hot(110,y,54,54,l,()=>{k=Math.max(0,Math.min(lines().length-1,k+d));draw()});b.className='cxn cxa';
 b.innerHTML=`<svg viewBox="0 0 24 24" width="66%" height="66%" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`});
const num=el('div',106,481,62,38,'',0,'');num.className='cxn cxc';
S.addEventListener('mousemove',e=>{const r=S.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;S.classList.toggle('nav',x>104&&x<700&&y>310&&y<665)});
/* فئات وقوالب */
const TAB=['أسئلة واجابات','مطابقة وتصنيف','كلمات','حركة','أدوات الفصل'];
const tabs=[[1388,254],[1180,206],[1048,128],[929,117],[756,169]].map(([x,w],g)=>hot(x,334,w,70,'',()=>{cat=g;pg=0;find.value='';draw()}));
const POS=[[1216,503,121],[778,503,121],[1216,635,88],[778,635,88],[1216,733,99],[778,733,99]];
const ART=['متعدد','المليون','عجلة','صح أم','صناديق','الخيل'];
const cards=POS.map(([x,y,h])=>hot(x-4,y-4,x<1000?428:406,h+8,''));
const rank=i=>{const n=ART.findIndex(a=>M[ORD[i]].n.includes(a));return n<0?99:n};
const list=()=>{const q=norm(find.value);if(q)return ORD.map((_,i)=>i).filter(i=>norm(M[ORD[i]].n).includes(q)).sort((a,b)=>rank(a)-rank(b));const own=ORD.map((_,i)=>i).filter(i=>GI[i]==cat);if(cat)return own;const art=ART.map(a=>ORD.findIndex(m=>M[m].n.includes(a)));return[...art,...own.filter(i=>!art.includes(i))].filter(i=>i>=0)};
const pages=()=>Math.max(1,Math.ceil(list().length/6));
[[1436,()=>0,'الأولى'],[1328,()=>pg-1,'السابقة'],[985,()=>pg+1,'التالية'],[875,()=>99,'الأخيرة']].forEach(([x,f,l])=>hot(x,841,92,57,'الصفحة '+l,()=>{pg=Math.max(0,Math.min(pages()-1,f()));draw()}));
const pn=el('div',1112,846,192,50,'',0,'cursor:default;direction:ltr;display:flex;align-items:center;justify-content:center;font-size:2.3cqw;line-height:1');
function draw(){const L=lines();k=Math.max(0,Math.min(k,L.length-1));const p=(L[k]||'').split('|').map(s=>s.trim()),w=(p[6]||'').split(/[؛;]/);
 title.value=$('#ttl').value;qt.value=p[0]||'';ans.forEach((a,j)=>{a.value=(j?w[j-1]:p[1])||''});num.textContent=L.length?`${k+1} / ${L.length}`:'0';
 /* القسم الأول: تبويبات الصورة نفسها. غيره: نرسمها بنفس الشكل والأسماء لينتقل اللون الأصفر */
 tabs.forEach((t,g)=>{const on=g==cat;t.textContent=cat?TAB[g]:'';t.setAttribute('aria-label',TAB[g]);t.setAttribute('aria-pressed',on);
  t.style.background=!cat?'transparent':on?'linear-gradient(#ffe45c,#ffc414)':'linear-gradient(#e4ecff,#b9cbfa)';
  t.style.border=cat?'.2cqw solid '+(on?'#d99200':'#7f97dc'):'0';t.style.borderBottom='0';t.style.borderRadius='1.2cqw 1.2cqw 0 0';t.style.color=on?'#3d1f00':'#06107a'});
 const l=list();/* «1 / 2» مرسومة في الصورة نفسها؛ لا نغطيها إلا إذا تغير الرقم */
 const same=pg==0&&pages()==2;pn.textContent=same?'':`${pg+1} / ${pages()}`;pn.style.background=same?'transparent':'linear-gradient(#fef1c5,#faecc1,#fceec7)';pn.setAttribute('aria-label',`الصفحة ${pg+1} من ${pages()}`);
 cards.forEach((c,j)=>{const i=l[pg*6+j],art=(cat==0||find.value.trim())&&pg==0&&i!==undefined&&rank(i)==j;c.hidden=false;if(i===undefined){const msg=!j&&!l.length;c.textContent=msg?'لا توجد لعبة بهذا الاسم':'';c.setAttribute('aria-label',msg?'لا توجد نتائج':'خانة فارغة');c.tabIndex=-1;c.onclick=null;c.style.background=msg?'#fffaf0':'#4d4f87';c.style.border='0';c.style.cursor='default';return}c.tabIndex=0;c.style.cursor='pointer';
  /* للألعاب الستة نقص بطاقتها من الصورة أينما ظهرت (بعد البحث أيضاً) */
  const r=rank(i),has=r<99;c.setAttribute('aria-label',M[ORD[i]].n);c.textContent=has?'':M[ORD[i]].i+' '+M[ORD[i]].n;
  if(has){const [x,y,h]=POS[r],sx=x-4,sy=y-4,sw=x<1000?428:406,sh=h+8;c.style.background=`url(art/create.webp) ${sx/(W-sw)*100}% ${sy/(H-sh)*100}%/${W/sw*100}% ${H/sh*100}%`}else c.style.background='#fffaf0';
  c.style.border=i==tsel?'.35cqw solid #35d413':has&&r==0?'.45cqw solid #f6c552':has?'0':'.25cqw solid #f0b72f';c.onclick=()=>{pick(i);draw()}})}
let shown=false;
function sync(){const builder=$('#pvGo').getClientRects().length>0||$('#tlist').getClientRects().length>0,modal=$('#pasteM')&&!$('#pasteM').classList.contains('hide'),on=mq.matches&&builder&&!classic&&!modal;
 cx.hidden=!on;back.hidden=!(mq.matches&&builder&&classic);if(on&&!shown)draw();shown=on}
back.onclick=()=>{classic=false;sync()};
$('#impF').addEventListener('change',()=>setTimeout(()=>shown&&draw(),800));
setInterval(sync,300);sync()})();

/* إعدادات القالب بألوان وثيم الصورة المرسلة (على كل الشاشات) */
(()=>{if(/[?&]live=1/.test(location.search))return;
const P='html body #stP',S=document.querySelector('#cxS'),st=document.querySelector('#stP');if(!st)return;
const css=document.createElement('style');css.textContent=`
${P}{box-sizing:border-box;font-size:16px;font-family:Cairo,sans-serif;background:#fdf0c8;border:.4em solid #ffd21f;border-radius:1.6em;box-shadow:0 0 0 .12em #b86e00,inset 0 0 0 .12em #e8a800;padding:.6em;margin:0;overflow:auto}
${P} #stT{margin:0 0 .5em;padding:.35em 1em;border-radius:99px;background:linear-gradient(#cfe8ff,#86bfff);border:.18em solid #2f7fe0;box-shadow:0 0 0 .18em #ffd21f;color:#0a1a80;font:900 1.25em Cairo,sans-serif;text-align:center}
${P} .set{display:flex;flex-direction:column;gap:.35em;margin:0;padding:0;background:none;border:0;box-shadow:none}
${P} .set>label:not([hidden]){display:flex;align-items:center;justify-content:space-between;gap:.6em;min-height:3.1em;margin:0;padding:.2em .8em;background:linear-gradient(#fffdf6,#fdf2d6);border:.14em solid #8ec2ff;border-radius:1em;color:#0a1a80;font:900 1em Cairo,sans-serif;text-align:start}
${P} .set select{width:auto;max-width:55%;min-height:2.4em;margin:0;padding:.1em 1.1em;border:.14em solid #d9820a;border-radius:99px;background:linear-gradient(#ffe566,#ffc21a);box-shadow:0 .14em 0 #b86e00,inset 0 .1em 0 #fff6b8;color:#0a1a80;font:900 .95em Cairo,sans-serif;cursor:pointer}
${P} .set option{background:#fff8e6}
${P} #calm{width:1.4em!important;height:1.4em;margin:0;order:-1;accent-color:#146ee8}
#cxP{position:absolute;left:4.2%;top:8.5%;width:39.8%;height:89%;z-index:3;display:flex;flex-direction:column;gap:1cqw;direction:rtl}
#cxP[hidden]{display:none}
#cxP #stP{flex:1;min-height:0;display:block;font-size:1.22cqw;line-height:1.35}
#cxP button{font-family:Cairo,sans-serif;font-weight:900;cursor:pointer}
#cxGo{flex:none;height:7cqw;border:.45cqw solid #ffd21f;border-radius:99px;background:linear-gradient(#5be04a,#24ae2b 55%,#148a22);box-shadow:0 0 0 .12cqw #b86e00,inset 0 .2cqw 0 rgba(255,255,255,.5);color:#fff;font-size:2.2cqw;text-shadow:0 .2cqw 0 #0a5c12}
#cxX{position:absolute;left:-.6cqw;top:-.6cqw;z-index:2;width:3cqw;height:3cqw;padding:0;border:.2cqw solid #fff;border-radius:50%;background:#e0232c;color:#fff;font-size:1.3cqw}`;
document.head.appendChild(css);if(!S)return;
const box=document.createElement('div');box.id='cxP';box.hidden=true;box.innerHTML='<button type="button" id="cxX" aria-label="إغلاق الإعدادات">✕</button><button type="button" id="cxGo">▶ ابدأ اللعب بهذا القالب</button>';S.appendChild(box);
const mark=document.createComment('stP'),go=box.querySelector('#cxGo');let was=true;
const close=()=>{if(box.hidden)return;st.hidden=was;mark.replaceWith(st);box.hidden=true};
const open=()=>{was=st.hidden;st.before(mark);box.insertBefore(st,go);st.hidden=false;box.hidden=false;
 const m=M[ORD[tsel]];document.querySelector('#stT').textContent='⚙️ إعدادات قالب «'+m.n+'»'};
/* زر «إعدادات» في الشاشة الجديدة يفتح اللوحة هنا بدل الانتقال للشكل القديم */
S.querySelector('[aria-label="إعدادات"]').onclick=()=>box.hidden?open():close();
box.querySelector('#cxX').onclick=close;go.onclick=()=>{close();document.querySelector('#pvGo').click()};
/* اختيار قالب آخر يغلق اللوحة حتى تُحدَّث خياراته */
S.addEventListener('click',e=>{if(!box.contains(e.target)&&!e.target.closest('[aria-label="إعدادات"]'))close()},true);
})();

/* خط الصورة: Baloo Bhaijaan 2 (مرفق مع المشروع، رخصة OFL) */
(()=>{if(/[?&]live=1/.test(location.search))return;
const f=(n,r)=>`@font-face{font-family:CxFont;font-weight:100 900;font-display:swap;src:url(art/font/baloo-bhaijaan-2-${n}-800-normal.woff2) format('woff2');unicode-range:${r}}`;
const s=document.createElement('style');s.textContent=f('arabic','U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF,U+200C-200F')+f('latin','U+0000-00FF,U+2013-2026')+
`html body #cxS,html body #cxS *,html body #cxB,html body #stP,html body #stP *{font-family:CxFont,Cairo,sans-serif!important}`;
document.head.appendChild(s)})();
