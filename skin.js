/* skin.js — يلتقط تلقائيًا ملفات الجرافيكس الجاهزة إن وُضعت في مجلد art:
   art/falcon-hero.png (صقر بخلفية شفافة) · art/logo.png (شعار بخلفية شفافة) · art/bg.jpg (خلفية المشهد).
   لا شيء يتعطّل إن لم توجد؛ يبقى الرسم البرمجي الافتراضي. */
(function(){
  var d=document.documentElement;
  function probe(f,cls,cb){var i=new Image();i.onload=function(){d.classList.add(cls);if(cb)cb(i)};i.onerror=function(){};i.src='art/'+f}
  probe('falcon-hero.png','x-falcon',function(){
    [].forEach.call(document.querySelectorAll('img[data-falcon]'),function(e){e.src='art/falcon-hero.png'});
  });
  probe('bg.jpg','x-bg');
  probe('logo.png','x-logo',function(){
    var w=document.querySelector('.plaque-wrap');if(!w)return;
    var h=document.createElement('h1');h.className='logo-h';
    var im=new Image();im.src='art/logo.png';im.alt='ساحة الألعاب التعليمية';im.className='logo-img';
    h.appendChild(im);w.innerHTML='';w.appendChild(h);
  });
})();
