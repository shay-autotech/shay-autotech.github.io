/* שי אוטוטק | הקישורים והתוכן זמינים בכל עמוד גם בטעינה ישירה */
(()=>{
'use strict';
const host=document.getElementById('autotech');
if(!host||!host.querySelector('.fh-header'))return;
const pick=(selector,root=host)=>root.querySelector(selector);
const all=(selector,root=host)=>Array.from(root.querySelectorAll(selector));
const product=pick('.fh-product'),header=pick('.fh-header'),main=pick('main');
const siteMenu=pick('#site-menu'),box=pick('#lightbox'),inner=pick('.fh-content',box);
const page=host.dataset.pageId;
const quiet=matchMedia('(prefers-reduced-motion: reduce)');
const on=()=>!quiet.matches&&typeof Element.prototype.animate==='function';
const running=new Map();
const curve='cubic-bezier(.21,.72,.22,1)';
const landscape=pick('.sg-landscape>img');
const clamp01=x=>Math.max(0,Math.min(1,x));
let paintId=0,settleTimer=0,tracked=[],pressedPanel=null;
const activeDialog=()=>siteMenu.open||box.open;
const reduced=()=>{
 host.dataset.motion=on()?'on':'off';
 if(!on()){
   for(const fx of running.values())fx.cancel();
   running.clear();
   all('.sm-glint').forEach(n=>n.classList.remove('sm-glint'));
   all('.sm-out').forEach(n=>n.remove());
 }
 survey();
};
function draw(n,frames,duration,delay=0,easing=curve,after){
 if(!n||!n.isConnected||!on()){if(after)after();return}
 const previous=running.get(n);if(previous)previous.cancel();
 const fx=n.animate(frames,{duration,delay,fill:'backwards',easing});
 running.set(n,fx);
 const done=()=>{if(running.get(n)===fx){running.delete(n);if(after)after()}};
 fx.finished.then(done,done);
}
function rise(n,amount=8,duration=340,delay=0,base=.57){
 draw(n,[{opacity:base,translate:'0 '+amount+'px'},{opacity:1,translate:'0 0px'}],duration,delay);
}
function glint(n){
 if(!n||!on())return;
 n.classList.add('sm-glint');
 draw(n,[{backgroundPosition:'0% 50%'},{backgroundPosition:'100% 50%'}],780,70,'cubic-bezier(.34,.08,.46,1)',()=>n.classList.remove('sm-glint'));
}
function introduce(){
 if(!on()||activeDialog()||window.scrollY>90||location.hash&&location.hash!=='#top')return;
 if(page==='home'){
   all('.fh-tile').forEach((n,i)=>rise(n,12,410,i*45,.46));
   glint(pick('.fh-hero em'));
 }else{
   draw(pick('.sv-beauty'),[{opacity:.48},{opacity:1}],380);
   rise(pick('.sv-copy h1'),7,320,0,.65);
   glint(pick('.sv-value'));
 }
}
function findPanels(){
 for(const x of tracked){
  x.el.style.removeProperty('opacity');
  x.el.style.removeProperty('translate');
 }
 tracked=[];
 const add=(el,anchor,kind,rank)=>{
  if(!el||!anchor)return;
  tracked.push({el,anchor,kind,rank,mode:'ready'});
 };
 if(page==='home')add(pick('.sg-words'),pick('.fh-story h2'),'words',0);
 else add(pick('.sv-choices h2'),pick('.sv-choices'),'service',0);
 all('.fh-jobs figure').forEach((f,i)=>{f.classList.add('sg-work');add(f,f,'work',i%2)});
 all('.sv-feed-list article').forEach((a,i)=>{a.classList.add('sg-post');add(a,a,'post',i)});
 all('.fh-process li').forEach((li,i)=>add(li,li,'steps',i));
}
function reveal(x,narrow){
 const {el,kind,rank}=x;
 x.mode='shown';
 el.style.removeProperty('opacity');
 el.style.removeProperty('translate');
 if(el.matches(':focus-within'))return;
 const words=kind==='words',step=kind==='steps';
 const start=words?(narrow?'0px 25px':'36px 6px'):kind==='service'?'20px 0':(step?'0 19px':(narrow?'0 26px':'0 36px'));
 const base=step ? .55 : words ? .31 : .29;
 const delay=kind==='post'?rank*(narrow?85:115):narrow?0:rank*105;
 draw(el,[{opacity:base,translate:start},{opacity:1,translate:'0px 0px'}],words?760:step?510:660,delay,'cubic-bezier(.21,.58,.24,1)');
}
function paintScroll(settled=false){
 if(!on())return;
 const top=header.getBoundingClientRect().bottom,bottom=window.innerHeight;
 const height=bottom-top,narrow=product.clientWidth<=720;
 if(height<60)return;
 
 const records=tracked.map(x=>[x,x.anchor.getBoundingClientRect()]);
 const scene=page==='home'?landscape.parentElement.getBoundingClientRect():null;
 const max=document.documentElement.scrollHeight-window.innerHeight;
 const fraction=max<1?0:clamp01(window.scrollY/max);
 header.style.setProperty('--sg-read',String(fraction));
 if(scene){
   const h=landscape.offsetHeight;
   const progress=clamp01((bottom-scene.top)/(height+h));
   const pan=narrow?(.018+progress*.062)*h:(progress-.5)*.101*h;
   landscape.style.setProperty('--sg-pan',pan.toFixed(2)+'px');
   landscape.style.setProperty('--sg-fade',String(.65+.35*clamp01(progress*2.55)));
 }
 for(const [x,r] of records){
  if(!r.width||!r.height)continue;
  const node=x.el;
  if(r.top>=bottom+2||(x.kind==='words'?node.getBoundingClientRect().bottom:r.bottom)<top-20){
    if(x.mode==='shown')running.get(node)?.cancel();
    x.mode='ready';
    if(node.style.opacity===''){
       node.style.opacity=x.kind==='steps'?'.55':'.30';
       node.style.translate=x.kind==='words'?(narrow?'0px 25px':'36px 6px'):x.kind==='service'?'20px 0px':x.kind==='steps'?'0px 19px':narrow?'0px 26px':'0px 36px';
    }
    continue;
  }
  if(x.mode==='shown'||node===pressedPanel)continue;
  const threshold=x.kind==='words'?Math.min(165,height*.24):Math.min(180,r.height*.53,height*.26);
  const depth=bottom-r.top;
  if((depth>=threshold||settled&&depth>=18)&&(x.kind==='words'?node.getBoundingClientRect().bottom:r.bottom)>=top+Math.min(38,r.height*.42)){
    if(!activeDialog())reveal(x,narrow);
  }
 }
}
function requestPaint(){
 if(paintId||!on())return;
 paintId=requestAnimationFrame(()=>{paintId=0;paintScroll()});
 clearTimeout(settleTimer);
 settleTimer=setTimeout(()=>paintScroll(true),270);
}
function survey(){
 clearTimeout(settleTimer);
 if(paintId)cancelAnimationFrame(paintId);
 paintId=0;
 findPanels();
 if(!on())return;
 paintScroll();
 requestPaint();
}

function selectOption(button){
 const index=button.dataset.path;
 all('[data-path]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 all('[data-choice]').forEach(n=>{n.hidden=n.dataset.choice!==index});
 rise(pick('[data-choice]:not([hidden])'),5,215,0,.65);
 requestPaint();
}
function filterWorks(button){
 const kind=button.dataset.filter;
 if(button.getAttribute('aria-pressed')==='true')return;
 all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 all('[data-category]').forEach(n=>{n.hidden=n.dataset.category!==kind});
 pick('.sx-rest').hidden=kind!=='rear';
 for(const t of tracked)if(t.kind==='work')t.mode='ready';
 requestPaint();
}
function swapImage(img,src,info){
 const parent=img.parentElement;
 all('.sm-out',parent).forEach(ghost=>{running.get(ghost)?.cancel();ghost.remove()});
 let last=null;
 if(on()&&img.complete&&img.naturalWidth&&img.offsetWidth){
   last=img.cloneNode(false);last.classList.add('sm-out');
   last.setAttribute('aria-hidden','true');last.alt='';img.after(last);
 }
 img.removeAttribute('srcset');
 img.dataset.img=info.shot;img.alt=info.alt;
 if(!img.classList.contains('fh-zoom-img')){img.width=Number(info.w);img.height=Number(info.h)}
 img.src=src;
 if(last){
   const fade=()=>{
    if(!last.isConnected)return;
    if(!on()||img.dataset.img!==info.shot){last.remove();return}
    draw(last,[{opacity:1},{opacity:0}],270,0,'cubic-bezier(.28,0,.24,1)',()=>last.remove());
   };
   if(img.decode)img.decode().then(fade,()=>last.remove());else fade();
 }
}
function setShot(button){
 const figure=button.closest('figure');
 if(button.getAttribute('aria-pressed')==='true')return;
 const info=button.dataset,zoom=pick('[data-expand]',figure);
 swapImage(pick('img',zoom),info.thumb,info);
 zoom.setAttribute('href',info.full);zoom.setAttribute('aria-label','הגדלה · '+info.alt);
 pick('figcaption span',figure).textContent=info.caption;
 all('[data-shot]',figure).forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
}
function create(tag,content,cls){
 const node=document.createElement(tag);if(content)node.textContent=content;if(cls)node.className=cls;return node;
}
function cta(title,url,cls='fh-cta'){
 const a=create('a',title,cls);a.href=url;
 if(url.startsWith('https:')){a.target='_blank';a.rel='noopener noreferrer'}
 return a;
}
function show(dialog){
 if(!dialog.showModal||dialog.open)return;
 dialog.showModal();
 document.documentElement.classList.add('modal-open');
 dialog.scrollTop=0;
}
function expand(a){
 const poster=a.hasAttribute('data-post');
 const source=pick('img',a),frame=create('div',null,'sm-large');
 const picture=create('img',null,poster?'sv-poster-img':'fh-zoom-img');
 picture.alt=source.alt;picture.src=a.href;picture.dataset.img=source.dataset.img;
 const caption=create('h2');caption.id='lightbox-title';
 inner.replaceChildren(caption);
 box.dataset.state=poster?'poster':'zoom';
 if(poster){
  caption.textContent=a.dataset.caption;
  const profile=pick('.sv-guide',a.closest('article'));
  inner.append(picture);
  if(a.dataset.action)inner.append(cta(a.dataset.action.startsWith('tel:')?'לחיוג לחילוץ':'לבדיקת התאמה בוואטסאפ',a.dataset.action));
  inner.append(cta(profile.textContent.trim(),profile.href,a.dataset.action?'fh-text':'fh-cta'));
 }else{
  const fig=a.closest('figure');
  caption.textContent=pick('figcaption b',fig).textContent;
  const note=create('p',pick('figcaption span',fig).textContent);note.setAttribute('aria-live','polite');
  frame.append(picture);inner.append(frame,note);
  const shots=all('[data-shot]',fig);
  if(shots.length===2){
   const label=()=>shots[0].getAttribute('aria-pressed')==='true'?'לתמונה אחרי ההתקנה':'לתמונה לפני ההתקנה';
   const button=create('button',label(),'fh-text');button.type='button';
   button.addEventListener('click',()=>{
    const next=shots.find(btn=>btn.getAttribute('aria-pressed')==='false');
    setShot(next);swapImage(picture,next.dataset.full,next.dataset);
    note.textContent=next.dataset.caption;button.textContent=label();
   });
   inner.append(button);
  }
 }
 show(box);
}
for(const dialog of [siteMenu,box]){
 dialog.addEventListener('click',e=>{
   if(e.target.closest('[data-close],a')){dialog.close();return}
   if(e.target===dialog){
     const r=dialog.getBoundingClientRect();
     if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
   }
 });
 dialog.addEventListener('close',()=>{
  if(!activeDialog())document.documentElement.classList.remove('modal-open');
  if(dialog===box){const title=create('h2','תצוגה מוגדלת');title.id='lightbox-title';inner.replaceChildren(title)}
  all('[data-menu]').forEach(b=>b.setAttribute('aria-expanded','false'));
  requestPaint();
 });
}
host.addEventListener('click',e=>{
 const b=e.target.closest('a,button');
 if(!b||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button>0)return;
 if(b.hasAttribute('data-menu')){
  if(!siteMenu.showModal){location.href=page==='home'?'#services':'../index.html#services';return}
  b.setAttribute('aria-expanded','true');
  pick('#menu-title').textContent=b.dataset.menu==='mobile'?'תפריט':'השירותים שלנו';
  show(siteMenu);return;
 }
 if(b.matches('[data-post],[data-expand]')&&box.showModal){e.preventDefault();expand(b);return}
 if(b.hasAttribute('data-shot'))setShot(b);
 if(b.hasAttribute('data-path')&&b.getAttribute('aria-pressed')!=='true')selectOption(b);
 if(b.hasAttribute('data-filter'))filterWorks(b);
});
main.addEventListener('toggle',e=>{
 if(e.target.matches('details[open]')&&pick('summary',e.target).matches(':focus,:hover'))rise(pick('p',e.target),4,195,0,.62);
 requestPaint();
},true);
// Keep a moving control under the pointer until the press ends.
main.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return;
 pressedPanel=e.target.closest('.sg-work,.sg-post,.sg-words');
 running.get(pressedPanel)?.pause();
},{passive:true});
function releasePanel(e){
 if(!pressedPanel||e.isPrimary===false)return;
 const fx=running.get(pressedPanel);
 pressedPanel=null;
 if(fx?.playState==='paused')fx.play();
 requestPaint();
}
window.addEventListener('pointerup',releasePanel,true);
window.addEventListener('pointercancel',releasePanel,true);
window.addEventListener('blur',releasePanel);
window.addEventListener('scroll',requestPaint,{passive:true});
window.addEventListener('resize',requestPaint,{passive:true});
window.addEventListener('pageshow',requestPaint);
if(window.ResizeObserver)new ResizeObserver(requestPaint).observe(main);
if(quiet.addEventListener)quiet.addEventListener('change',reduced);
else quiet.addListener(reduced);
if(location.protocol==='https:'||location.protocol==='http:'){
 for(const a of all('a[href$="index.html"]')){
   if(a.origin===location.origin)a.href=a.href.slice(0,-10);
 }
}
host.classList.add('interactive');
reduced();
const hero=all('.fh-tile img,.sv-beauty');
const imagesReady=Promise.allSettled(hero.map(i=>i.decode?i.decode():Promise.resolve()));
Promise.race([imagesReady,new Promise(r=>setTimeout(r,230))]).then(introduce);
})();

/* Measurement notice and on/off choice */
(()=>{
const KEY='sa-measure',NOTE='sa-note-seen';
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const set=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const off=()=>get(KEY)==='off';
const clear=()=>{for(const c of document.cookie.split(';')){const n=c.split('=')[0].trim();if(n.indexOf('_ga')===0){for(const d of ['',';domain='+location.hostname,';domain=.'+location.hostname])document.cookie=n+'=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/'+d}}};
const btn=document.querySelector('[data-measure-toggle]'),state=document.querySelector('[data-measure-state]');
const paint=()=>{if(!btn)return;btn.textContent=off()?'להפעיל מדידה':'לכבות מדידה';state.textContent=off()?'המדידה כבויה בדפדפן הזה.':'המדידה פועלת.'};
if(btn){paint();btn.addEventListener('click',()=>{if(off()){set(KEY,'on')}else{set(KEY,'off');clear()}set(NOTE,'1');paint();const n=document.querySelector('.sa-note');if(n)n.remove()})}
/* Counts taps on WhatsApp and phone links. Nothing about the visitor or the message is sent. */
document.addEventListener('click',e=>{
 const a=e.target.closest&&e.target.closest('a[href^="https://wa.me/"],a[href^="tel:"]');
 if(!a||off()||typeof window.gtag!=='function')return;
 const area=a.closest('section[id],dialog[id],header,footer');
 window.gtag('event',a.protocol==='tel:'?'phone_click':'whatsapp_click',{place:area?area.id||area.tagName.toLowerCase():'top'});
},true);
if(get(NOTE)||off())return;
const base=document.querySelector('script[src$="assets/site.js"]').getAttribute('src').replace('assets/site.js','');
const n=document.createElement('section');n.className='sa-note';n.setAttribute('aria-label','הודעה על מדידת שימוש באתר');
n.innerHTML='<p>האתר מודד את השימוש בו בעזרת <bdi dir="ltr">Google Analytics</bdi> וקובצי <bdi dir="ltr">Cookie</bdi>, כדי לשפר אותו. <a href="'+base+'privacy/">מדיניות פרטיות</a></p><div><button type="button" data-ok>הבנתי</button><button type="button" data-no>בלי מדידה</button></div>';
n.querySelector('[data-ok]').addEventListener('click',()=>{set(NOTE,'1');n.remove()});
n.querySelector('[data-no]').addEventListener('click',()=>{set(KEY,'off');set(NOTE,'1');clear();n.remove();paint()});
document.body.appendChild(n);
})();
