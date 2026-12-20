// שי אוטוטק: התנהגות משותפת לעמודי המשנה ולגלריה בדף הבית
(function(){
  var RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var y=document.getElementById('y');if(y)y.textContent=new Date().getFullYear();
  var prog=document.getElementById('prog');
  if(prog)addEventListener('scroll',function(){prog.style.transform='scaleX('+(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+')';},{passive:true});
  // תפריט נייד
  var mb=document.getElementById('menu'),dr=document.getElementById('drawer');
  if(mb&&dr)mb.addEventListener('click',function(){var o=dr.classList.toggle('open');mb.setAttribute('aria-expanded',o);});
  // הופעה בגלילה
  var els=document.querySelectorAll('.rv,.incl li,.ad');
  if('IntersectionObserver' in window&&!RM){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    els.forEach(function(el){io.observe(el);});
  }else els.forEach(function(el){el.classList.add('in');});
  // מונה עבודות
  var cnt=document.getElementById('wcount');
  if(cnt&&!RM){var N=+cnt.dataset.n,st=performance.now();(function c(now){var p=Math.min(1,(now-st)/1800);cnt.textContent=Math.round(N*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(c);})(st);}
  // מסננים
  var chips=document.querySelectorAll('.chip'),cards=document.querySelectorAll('.wk');
  chips.forEach(function(ch){ch.addEventListener('click',function(){
    var k=ch.dataset.k;chips.forEach(function(c){c.setAttribute('aria-pressed',c===ch);});
    var j=0;cards.forEach(function(w){var on=k==='all'||(' '+w.dataset.c+' ').indexOf(' '+k+' ')>-1;w.classList.toggle('hide',!on);
      if(on&&!RM){w.classList.remove('in');w.style.setProperty('--i',j++%6);requestAnimationFrame(function(){requestAnimationFrame(function(){w.classList.add('in');});});}});
    if(history.replaceState)history.replaceState(null,'',k==='all'?location.pathname:'#'+k);
  });});
  if(location.hash){var h=document.querySelector('.chip[data-k="'+location.hash.slice(1)+'"]');if(h)h.click();}
  // חלון עבודה
  var W=window.WORKS||{},lb=document.getElementById('lb');
  if(!lb)return;
  var st=lb.querySelector('.stagei'),th=lb.querySelector('.thumbs'),cap=lb.querySelector('.lbcap'),last=null;
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function show(w,i){
    var im=w.imgs,b=im.findIndex(function(x){return x[0]==='לפני';}),a=-1;
    for(var k=im.length-1;k>=0;k--)if(/^אחרי$/.test(im[k][0])){a=k;break;}
    var cmp=(i==='cmp');
    if(cmp){
      st.innerHTML='<img src="'+im[b][1]+'" alt="'+esc(w.car)+' לפני"><img class="ov" src="'+im[a][1]+'" alt="'+esc(w.car)+' אחרי"><span class="knob"></span><span class="lt l1">לפני</span><span class="lt l2">אחרי</span><input type="range" min="0" max="100" value="50" aria-label="השוואת לפני ואחרי">';
      var r=st.querySelector('input');r.addEventListener('input',function(){st.style.setProperty('--c',(100-r.value)+'%');});st.style.setProperty('--c','50%');
      if(!RM){var t0=performance.now();(function an(now){var p=Math.min(1,(now-t0)/1600);var v=50+28*Math.sin(p*Math.PI*2)*(1-p);st.style.setProperty('--c',v+'%');r.value=100-v;if(p<1&&lb.classList.contains('open'))requestAnimationFrame(an);})(t0);}
    }else st.innerHTML='<img src="'+im[i][1]+'" alt="'+esc(w.car+(im[i][0]?' - '+im[i][0]:''))+'">';
    var tb='';
    if(b>-1&&a>-1)tb+='<button data-i="cmp" aria-current="'+cmp+'"><img src="'+im[a][2]+'" alt=""><span>לפני ואחרי</span></button>';
    im.forEach(function(x,k){tb+='<button data-i="'+k+'" aria-current="'+(i===k)+'"><img src="'+x[2]+'" alt=""><span>'+esc(x[0]||'תמונה')+'</span></button>';});
    th.innerHTML=im.length>1?tb:'';
    th.querySelectorAll('button').forEach(function(bt){bt.addEventListener('click',function(){var v=bt.dataset.i;show(w,v==='cmp'?'cmp':+v);});});
  }
  function open(id){
    var w=W[id];if(!w)return;last=document.activeElement;
    var im=w.imgs,hasB=im.some(function(x){return x[0]==='לפני';})&&im.some(function(x){return x[0]==='אחרי';});
    show(w,hasB?'cmp':w.main);
    var wa='https://wa.me/972506917701?text='+encodeURIComponent('שלום שי, ראיתי באתר את העבודה על '+w.car+' ואשמח להצעת מחיר. דגם הרכב שלי ושנת ייצור: ');
    cap.innerHTML='<small>'+esc(w.cat)+'</small><b>'+esc(w.car)+'</b><p>'+esc(w.line)+'</p><div class="cta"><a class="pill p-gold" target="_blank" rel="noopener" href="'+wa+'">'+document.getElementById('waic').innerHTML+'רוצה כזה ברכב שלי</a></div>';
    lb.classList.add('open');lb.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';lb.querySelector('.x').focus();
  }
  function close(){lb.classList.remove('open');lb.setAttribute('aria-hidden','true');document.body.style.overflow='';if(last)last.focus();}
  cards.forEach(function(c){c.addEventListener('click',function(e){e.preventDefault();open(c.dataset.id);});c.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open(c.dataset.id);}});});
  lb.querySelector('.x').addEventListener('click',close);
  lb.addEventListener('click',function(e){if(e.target===lb)close();});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&lb.classList.contains('open'))close();});
})();
