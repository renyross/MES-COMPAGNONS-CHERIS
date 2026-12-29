(()=>{
const all=s=>[...document.querySelectorAll(s)], dialog=document.querySelector('#favorites'), panel=dialog.querySelector('div');
function show(message){
 dialog.querySelector("h2").textContent=message.startsWith("Aucun favori")?"Mes favoris":"Aperçu";
 panel.replaceChildren(message);
 dialog.showModal();
}
for(const button of all('[data-mode]'))button.onclick=()=>{
 all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 all('#collections [data-family]').forEach(a=>a.hidden=button.dataset.mode!=='all'&&a.dataset.family!==button.dataset.mode);
};
const menu=document.querySelector('.drawer'), mobile=matchMedia('(max-width:767.98px)');
const categories=all('.category');
function choose(active){
 for(const b of categories){
 const on=b===active;
 b.setAttribute('aria-expanded',String(on));
 const section=document.getElementById(b.getAttribute('aria-controls'));
 section.hidden=!on;
 if(on)section.scrollTop=0;
 }
}
const trigger=document.querySelector('.trigger');
let closeTimer;
function openMenu(){
 clearTimeout(closeTimer);
 if(menu.open)return;
 choose(mobile.matches?categories[0]:null);
 if(mobile.matches)menu.showModal();else menu.show();
 trigger.setAttribute('aria-expanded','true');
 menu.querySelector('.rail').scrollTop=0;
}
trigger.onclick=openMenu;
trigger.onpointerenter=e=>{if(!mobile.matches&&e.pointerType==='mouse')openMenu()};
menu.onpointerenter=()=>clearTimeout(closeTimer);
trigger.onpointerleave=menu.onpointerleave=e=>{
 if(!mobile.matches&&e.pointerType==='mouse')closeTimer=setTimeout(()=>menu.close(),240);
};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&menu.open&&!mobile.matches&&!dialog.open){
 menu.close();trigger.focus();
 }
});
document.addEventListener('pointerdown',e=>{
 if(!mobile.matches&&menu.open&&!menu.contains(e.target)&&!trigger.contains(e.target))menu.close();
});
menu.querySelector('.dismiss').onclick=()=>menu.close();
let leaveTimer;
const stay=()=>clearTimeout(leaveTimer);
function leave(e){
 if(!mobile.matches&&e.pointerType==='mouse'){
 stay();
 leaveTimer=setTimeout(()=>choose(null),180);
 }
}
mobile.addEventListener('change',()=>menu.close());
menu.addEventListener('close',()=>{clearTimeout(closeTimer);trigger.setAttribute('aria-expanded','false');stay();choose(null)});
categories.forEach(b=>{
 const section=document.getElementById(b.getAttribute('aria-controls'));
 b.onpointerenter=e=>{
 if(!mobile.matches&&e.pointerType==='mouse'){stay();choose(b)}
 };
 b.onpointerleave=section.onpointerleave=leave;
 section.onpointerenter=stay;
 b.onclick=e=>{
 if(!mobile.matches&&e.detail&&e.pointerType==='mouse')return;
 stay();
 choose(b.getAttribute('aria-expanded')==='true'?null:b);
 if(mobile.matches)b.scrollIntoView({block:'nearest'});
 };
});
menu.onclick=e=>{
 const a=e.target.closest('a');
 if(a){
 menu.close();
 const target=document.getElementById(a.hash.slice(1));
 if(target?.tagName==='DETAILS')target.open=true;
 }
 if(e.target===menu && e.clientX>menu.getBoundingClientRect().right)menu.close();
};
for(const b of all('.pending'))b.onclick=()=>{
 show('Cette collection est en préparation. Aucun article n’est encore disponible.');
 dialog.querySelector('h2').textContent=b.textContent;
};
let favorites={};
if(mccConsent().personal)try{favorites=JSON.parse(localStorage.getItem('mcc-fav'))||{}}catch{}
for(const b of all('[data-fav]')){
 const url=b.dataset.fav;
 const update=()=>{
 for(const button of all('[data-fav]').filter(x=>x.dataset.fav===url)){
 const label=favorites[url]?'Retirer des favoris':'Ajouter aux favoris';
 if(button.classList.contains('save-item')){
 button.setAttribute('aria-label',label+' · '+button.dataset.title);
 button.setAttribute('aria-pressed',String(!!favorites[url]));
 }else button.textContent=label;
 }
 };
 update();b.onclick=()=>{
 if(favorites[url])delete favorites[url];else favorites[url]=b.dataset.title;
 if(mccConsent().personal)try{localStorage.setItem('mcc-fav',JSON.stringify(favorites))}catch{}
 update();
 };
}
document.querySelector('[data-open]').onclick=()=>{
 show('Aucun favori pour le moment.');
 for(const [url,name] of Object.entries(favorites)){
 if(!url.startsWith(location.origin+'/')&&!/^produit-[0-9]{1,2}\.html$/.test(url))continue;
 if(!panel.children.length)panel.textContent='';
 const a=document.createElement('a');a.textContent=name;a.href=url;panel.append(a);
 }
};
all('.tiles a[href^="#guide-"]').forEach(a=>a.onclick=()=>document.querySelector(a.hash).open=true);
})();
document.querySelectorAll('.slider').forEach(section=>{
 let strip=section.querySelector('.strip');
 const buttons=section.querySelectorAll('.arrows button');
 const refresh=()=>{
 buttons[0].disabled=strip.scrollLeft<1;
 buttons[1].disabled=strip.scrollLeft+strip.clientWidth>=strip.scrollWidth-1;
 };
 buttons.forEach((b,i)=>b.onclick=()=>{
  if(section.id==='collections'){
   const positions=Array.from(strip.querySelectorAll('a:not([hidden])'),el=>el.getBoundingClientRect().left-strip.getBoundingClientRect().left);
   const delta=i?positions.find(x=>x>2):positions.reverse().find(x=>x< -2);
   if(delta!==undefined)strip.scrollBy({left:delta,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
   return;
  }
  const step=strip.querySelector(':scope > :not([hidden])')?.getBoundingClientRect().width;
  if(step)strip.scrollBy({left:(i?1:-1)*(step+parseFloat(getComputedStyle(strip).columnGap)),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 });
 if(section.id==='collections'){
  new MutationObserver(()=>{strip.scrollLeft=0;refresh()}).observe(strip,{subtree:true,attributes:true,attributeFilter:['hidden']});
 }
 strip.addEventListener('scroll',refresh,{passive:true});
 const observer=new ResizeObserver(refresh);
 observer.observe(strip);
 const tabs=[...section.querySelectorAll('.switcher button')];
 if(tabs.length){
  function select(tab){
   tabs.forEach(b=>b.setAttribute('aria-pressed',String(b===tab)));
   strip.hidden=true;
   strip=document.getElementById(tab.getAttribute('aria-controls'));
   strip.hidden=false;
   refresh();
  }
  for(const tab of tabs){
   const row=document.getElementById(tab.getAttribute('aria-controls'));
   if(row!==strip){row.addEventListener('scroll',refresh,{passive:true});observer.observe(row)}
   tab.onclick=()=>{
    select(tab);
    if(location.hash!=='#'+tab.id)history.replaceState(null,'','#'+tab.id);
   };
  }
  function followHash(){
   const tab=tabs.find(b=>location.hash==='#'+b.id);
   if(tab)select(tab);
  }
  window.addEventListener('hashchange',followHash);
  followHash();
 }
 refresh();
});
document.querySelectorAll('[data-tip]').forEach(b=>b.onclick=()=>{
 const pop=document.querySelector('#advice');
 pop.querySelector('h2').textContent=b.dataset.topic;
 pop.querySelector('p').textContent=b.dataset.tip;
 pop.showModal();
});
function revealGuide(hash){
 const guide=document.getElementById(hash.slice(1));
 if(guide?.matches('.articles details'))guide.open=true;
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a');
 if(a)revealGuide(a.hash);
});
revealGuide(location.hash);
(()=>{
 const grid=document.querySelector('.catalog-grid');
 if(grid){
  const cards=[...grid.querySelectorAll('[data-universe]')],promos=[...grid.querySelectorAll('.promo-tile')];
  const order=document.querySelector('.list-tools select');
  const nav=document.querySelector('.page-nav');
  const panel=document.querySelector('#mobile-filters');
  const tools=grid.parentElement.querySelector('.list-tools');
  const facets=grid.closest('.listing').querySelector('.facets');
  const mobile=matchMedia('(max-width:767.98px)');
  const apply=panel.querySelector('.apply-filters');
  tools.querySelector('.filter-open').onclick=()=>{
   panel.querySelector('label').append(order);
   panel.querySelector('.filter-body').append(facets);
   panel.showModal();
   panel.querySelector('.filter-body').scrollTop=0;
  };
  panel.querySelector('.clear-filters').onclick=()=>facets.querySelector('.reset-list').click();
  panel.querySelector('.filter-head button').onclick=apply.onclick=()=>panel.close();
  panel.onclose=()=>{
   grid.closest('.listing').prepend(facets);
   tools.append(order);
  };
  mobile.addEventListener('change',()=>{if(panel.open)panel.close()});
  const pageSize=30;
  function fromHash(){return Number(location.hash.match(/^#page-(\d+)$/)?.[1])||1}
  function renderPages(page,total){
   nav.replaceChildren();
   nav.hidden=total<2;
   if(nav.hidden)return;
   function link(n,label,aria){
    const a=document.createElement('a');
    a.href='#page-'+n;
    a.textContent=label;
    a.setAttribute('aria-label',aria||'Page '+n);
    if(n===page)a.setAttribute('aria-current','page');
    nav.append(a);
   }
   if(page>1)link(page-1,'‹','Page précédente');
   let last=0;
   for(let i=1;i<=total;i++){
    if(total>5&&i!==1&&i!==total&&Math.abs(i-page)>1&&!(page<=2&&i<=3)&&!(page>=total-1&&i>=total-2))continue;
    if(last&&i-last>1){
     const dots=document.createElement('span');
     dots.textContent='…';
     nav.append(dots);
    }
    link(i,String(i));
    last=i;
   }
   if(page<total)link(page+1,'›','Page suivante');
  }
  function filter(requested=1){
   const universe=document.querySelector('[name=universe]:checked')?.value||'0';
   const tones=Array.from(document.querySelectorAll('[name=tone]:checked'),el=>el.value);
   const sizes=Array.from(document.querySelectorAll('[name=size]:checked'),el=>el.value);
   const sorted=cards.slice();
   if(order.value==='relevance'){
    const rank=card=>card.querySelector('[data-fav][aria-pressed=true]')?1:0;
    sorted.sort((a,b)=>rank(b)-rank(a));
   }
   if(['az','za'].includes(order.value))sorted.sort((a,b)=>a.dataset.label.localeCompare(b.dataset.label,'fr')*(order.value==='az'?1:-1));
   for(const card of sorted){
    card.hidden=(sizes.length>0&&!sizes.some(size=>card.dataset.sizes.split(" ").includes(size)))||(universe!=='0'&&universe!==card.dataset.universe)||(tones.length>0&&!tones.includes(card.dataset.tone));
    grid.append(card);
   }
   const matches=sorted.filter(c=>!c.hidden);
   const total=Math.ceil(matches.length/pageSize);
   const page=Math.min(requested, total||1);
   const start=(page-1)*pageSize;
   matches.forEach((card,i)=>card.hidden=i<start||i>=start+pageSize);
   const visible=matches.slice(start,start+pageSize);
   renderPages(page,total);
   if(fromHash()!==page)history.replaceState(null,'','#page-'+page);
   document.querySelector('.empty-filter').hidden=visible.length>0;
   promos.forEach((promo,i)=>{
    const anchor=visible[6+i*6];
    promo.hidden=!anchor;
    if(anchor)grid.insertBefore(promo,anchor);
   });
   const count=matches.length+(matches.length===1?' produit':' produits');
   panel.querySelector('output').textContent=count;
   apply.textContent=matches.length?'Voir '+(matches.length===1?'le produit':'les '+count):'Aucun résultat';
   tools.querySelector('output').textContent=count;
   if(total>1){
    const indicator=document.createElement('span');
    indicator.textContent=' · Page '+page+' sur '+total;
    tools.querySelector('output').append(indicator);
   }
   document.querySelector('[name=sorting][value="'+order.value+'"]').checked=true;
  }
  order.onchange=()=>filter();
  document.querySelectorAll('.facets input').forEach(input=>input.onchange=()=>{if(input.name==='sorting')order.value=input.value;filter()});
  document.querySelector('.empty-filter button').onclick=document.querySelector('.reset-list').onclick=()=>{
   const all=document.querySelector('[name=universe]');
   if(all)all.checked=true;
   document.querySelectorAll('[name=tone],[name=size]').forEach(input=>input.checked=false);
   order.value='default';filter();
  };
  filter(fromHash());
  window.addEventListener('hashchange',()=>{
   if(location.hash&&!/^#page-\d+$/.test(location.hash))return;
   filter(fromHash());
   const top=document.querySelector('.list-tools');
   top.tabIndex=-1;
   top.focus({preventScroll:true});
   top.scrollIntoView({block:'start'});
  });
 }
 const box=document.querySelector('.lightbox');
 if(box){
  const img=box.querySelector('img');
  const first=document.querySelector('.mini-carousel .gallery-preview');
  const photos=[...first.querySelectorAll('[data-photo]')];
  const stage=first.parentElement;
  const mobile=matchMedia('(max-width:767.98px)');
  const controls=document.createElement('div');
  controls.className='mobile-photo-tools';
  controls.innerHTML=`
   <button class="expand-photo" aria-label="Agrandir la photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10V4h6M4 4l6 6M14 4h6v6M20 4l-6 6M20 14v6h-6M20 20l-6-6M10 20H4v-6M4 20l6-6"/></svg></button>
   <button class="back-photo" aria-label="Photo précédente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button>
   <button class="next-photo" aria-label="Photo suivante"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>
   <output aria-live="polite"></output>`;
  stage.append(controls);
  const [expand,back,next]=controls.querySelectorAll('button');
  const strip=document.createElement('div');
  strip.className='photo-thumbs';
  stage.after(strip);
  let current=0;
  function goTo(n){
   first.scrollTo({left:n*first.clientWidth,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  const thumbs=photos.map((photo,n)=>{
   const thumb=document.createElement('button');
   thumb.setAttribute('aria-label','Afficher la photo '+(n+1));
   thumb.append(photo.firstElementChild.cloneNode());
   thumb.onclick=()=>goTo(n);
   strip.append(thumb);
   return thumb;
  });
  function sync(){
   if(!mobile.matches||!first.clientWidth)return;
   current=Math.max(0,Math.min(photos.length-1,Math.round(first.scrollLeft/first.clientWidth)));
   controls.querySelector('output').textContent=(current+1)+'/'+photos.length;
   back.disabled=current===0;
   next.disabled=current===photos.length-1;
   thumbs.forEach((thumb,n)=>thumb.setAttribute('aria-pressed',String(n===current)));
   const active=thumbs[current];
   strip.scrollLeft=active.offsetLeft-(strip.clientWidth-active.offsetWidth)/2;
  }
  if(photos.length===1)strip.hidden=back.hidden=next.hidden=true;
  back.onclick=()=>goTo(current-1);
  next.onclick=()=>goTo(current+1);
  expand.onclick=()=>photos[current].click();
  first.addEventListener('scroll',sync,{passive:true});
  new ResizeObserver(sync).observe(first);
  sync();
  box.addEventListener('close',()=>{if(mobile.matches)goTo(index)});
  let index=0;
  function displayPhoto(n){
   index=(n+photos.length)%photos.length;
   const source=photos[index].firstElementChild;
   img.src=source.src;
   img.alt=source.alt;
   img.className=source.className;
   box.querySelector('output').textContent=(index+1)+' / '+photos.length;
  }
  document.querySelectorAll('[data-photo]').forEach(button=>button.onclick=()=>{
   displayPhoto(photos.findIndex(photo=>photo.dataset.photo===button.dataset.photo));
   box.showModal();
  });
  box.querySelectorAll('button').forEach(button=>button.onclick=()=>{
   if(button.dataset.step)displayPhoto(index+Number(button.dataset.step));
   else box.close();
  });
  box.onkeydown=e=>{
   if(e.key==='ArrowRight'||e.key==='ArrowLeft')displayPhoto(index+(e.key==='ArrowRight'?1:-1));
  };
  let touch;
  box.ontouchstart=e=>{touch=e.touches.length===1?e.touches[0]:null};
  box.ontouchend=e=>{
   if(!touch)return;
   const dx=e.changedTouches[0].clientX-touch.clientX;
   if(Math.abs(dx)>Math.max(45,Math.abs(e.changedTouches[0].clientY-touch.clientY)))displayPhoto(index+(dx<0?1:-1));
  };
  const [minus,amount,plus]=document.querySelector('.stepper').children;
  function setQty(value){
   amount.value=value;
   minus.disabled=value<=1;
   plus.disabled=value>=10;
  }
  minus.onclick=()=>setQty(Number(amount.value)-1);
  plus.onclick=()=>setQty(Number(amount.value)+1);
  document.querySelectorAll('.jump a,.delivery-link').forEach(a=>a.onclick=()=>{
   const target=document.querySelector(a.hash);
   if(target?.tagName==='DETAILS')target.open=true;
  });
 }
 const recent=document.querySelector('.recent');
 if(!recent||!mccConsent().personal)return;
 try{
  const key='mcc-recent-v1', data=JSON.parse(localStorage.getItem(key)||'[]');
  const current=document.querySelector('[data-current],body.single-product .product.type-product');
  const href=current?.dataset.current||location.href.split('#')[0];
  const others=data.filter(entry=>entry.href!==href);
  for(const entry of others.slice(0,4)){
   const link=new URL(entry.href,location.href),src=new URL(entry.image,location.href);
   if(link.origin!==location.origin||!['https:','http:','file:'].includes(link.protocol)||src.origin!==location.origin||src.protocol!==location.protocol)continue;
   const a=document.createElement('a'),img=document.createElement('img');
   img.src=src.href;img.alt='';a.href=link.href;a.append(img,entry.name);recent.querySelector('.recent-items').append(a);recent.hidden=false;
  }
  if(current){
   const image=current.querySelector('.gallery-preview img,.woocommerce-product-gallery img');
   const name=current.querySelector('h1');
   if(image&&name)localStorage.setItem(key,JSON.stringify([{href,image:image.src,name:name.textContent},...others].slice(0,5)));
  }
  recent.querySelector('button').onclick=()=>{localStorage.removeItem(key);recent.hidden=true};
 }catch{}
})();
// Preserve WooCommerce as the source of valid combinations.
for(const field of document.querySelectorAll('.single-product .variations select')){
 const options=Array.from(field.options).filter(opt=>opt.value);
 if(!options.length||options.length>10||field.required)continue;
 const wrap=document.createElement('div');
 wrap.className='mcc-options';wrap.setAttribute('role','group');
 wrap.setAttribute('aria-label',field.labels?.[0]?.textContent||field.name);
 for(const option of options){
  const button=document.createElement('button');
  button.type='button';button.textContent=option.text;button.dataset.value=option.value;
  button.onclick=()=>{
   field.value=option.value;
   field.dispatchEvent(new Event('change',{bubbles:true}));
  };
  wrap.append(button);
 }
 function sync(){
  for(const button of wrap.children){
   button.disabled=!Array.from(field.options).some(opt=>!opt.disabled&&opt.value===button.dataset.value);
   button.setAttribute('aria-pressed',String(field.value===button.dataset.value));
  }
 }
 field.after(wrap);field.hidden=true;field.addEventListener('change',sync);
 new MutationObserver(sync).observe(field,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled','selected']});
 if(window.jQuery)window.jQuery(field).on('change',sync);
 sync();
}

function revealDetail(){
 const el=document.getElementById(location.hash.slice(1));
 if(el?.matches('details'))el.open=true;
}
window.addEventListener('hashchange',revealDetail);
revealDetail();
(()=>{
 const items=[...document.querySelectorAll('.note .benefits>div')];
 let n=0;
 function display(step){
  n=(n+step+items.length)%items.length;
  items.forEach((el,i)=>el.hidden=i!==n);
 }
 display(0);
 document.querySelectorAll('.note button').forEach((el,i)=>el.onclick=()=>display(i?1:-1));
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(()=>{
  if(!document.querySelector('.note:is(:hover,:focus-within)'))display(1);
 },5500);
 const editor=document.querySelector('#gift-editor');
 if(editor){
  const [amount,person,message]=editor.elements;
  const gallery=document.querySelector('.gift-preview');
  const thumbs=[...document.querySelectorAll('.voucher-thumbs button')];
  let photo=0;
  function show(n){
   photo=(n+thumbs.length)%thumbs.length;
   thumbs.forEach((b,i)=>b.setAttribute('aria-pressed',i===photo));
   gallery.style.backgroundImage='url("'+thumbs[photo].querySelector('img').src+'")';
  }
  thumbs.forEach((b,i)=>b.onclick=()=>show(i));
  gallery.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>show(photo+(i?1:-1)));
  const values=document.querySelectorAll('[data-value].voucher-choice,.voucher-values button');
  const euros=new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'});
  values.forEach(b=>b.onclick=()=>{amount.value=b.dataset.value;editor.oninput()});
  editor.oninput=()=>{
   const value=amount.valueAsNumber, valid=amount.validity.valid;
   values.forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.value)===value));
   document.querySelector('.voucher-price').textContent=valid?euros.format(value):'—';
   const pack=document.querySelector('#pack-total');
   if(pack)pack.textContent=valid?euros.format(value+12.9):'—';
   document.querySelectorAll('[data-card-buy]').forEach(b=>b.disabled=!valid);
   document.querySelector('.gift-preview strong').textContent=amount.value+' €';
   document.querySelector('.gift-preview h2').textContent='Pour '+(person.value.trim()||'toi');
   document.querySelector('.gift-preview p').textContent=message.value.trim()||message.placeholder;
  };
  editor.oninput();
  editor.onsubmit=e=>{e.preventDefault();window.print()};
 }
})();

(()=>{
 const list=document.querySelector('.review-list');
 if(!list)return;
 const [all,pause,prev,next]=document.querySelectorAll('.review-controls button');
 let timer;
 function play(on){
  clearInterval(timer);
  timer=on?setInterval(()=>move(1),6000):null;
  pause.textContent=on?'Ⅱ Pause':'▷ Lecture';
 }
 function move(direction){
  const end=list.scrollWidth-list.clientWidth;
  const x=list.scrollLeft;
  list.scrollTo({left:direction===1&&x>=end-1?0:direction===-1&&x<1?end:x+direction*(list.firstElementChild.offsetWidth+10),behavior:'smooth'});
 }
 prev.onclick=()=>move(-1);
 next.onclick=()=>move(1);
 pause.onclick=()=>play(!timer);
 all.onclick=()=>{
  play(false);
  const full=list.classList.toggle('full');
  all.textContent=full?'Revenir au carrousel':'Lire tous les avis';
  for(const button of [pause,prev,next])button.hidden=full;
 };
 list.querySelectorAll('button').forEach(button=>button.onclick=()=>{
  play(false);
  button.textContent=button.parentElement.classList.toggle('expanded')?'Réduire':'Lire l’avis';
 });
 play(!matchMedia('(prefers-reduced-motion: reduce)').matches);
})();


(()=>{
 const widget=document.querySelector('#support');
 if(!widget)return;
 const {home,shop,contact,gift,demo}=widget.dataset;
 const panel=widget.querySelector('section'),open=widget.querySelector('.support-open');
 const form=panel.querySelector('form'),input=form.querySelector('input'),log=panel.querySelector('[role=log]');
 const faq=widget.dataset.faq, guides=home+'#guides';
 const products=[
 [/harna|traction/,'harnais','Harnais','Mesurez le tour de poitrine au point indiqué par le fabricant. Comparez au tableau du modèle, puis vérifiez que les sangles laissent les épaules libres.'],
 [/collier|medaille|gravure/,'colliers','Colliers','Mesurez le tour de cou où repose le collier et comparez la plage de réglage. Pour une médaille, vérifiez la place disponible pour la gravure.'],
 [/laisse|promenade|balade/,'laisses','Laisses','Pour la ville, choisissez une laisse courte. Sur un chemin dégagé, une longe laisse davantage de liberté.'],
 [/longe/,'longes','Longes','Adaptez la longueur au terrain et à la place disponible pour dérouler la longe.'],
 [/couchage|dormir|sommeil/,'couchages','Couchages','Observez votre chien endormi et comparez sa longueur à la surface intérieure du couchage.'],
 [/manteau|impermeable|vetement|bottine/,'manteaux','Manteaux','Mesurez le dos de la base du cou à la naissance de la queue et vérifiez le tour de poitrine.'],
 [/jouet|jouer|jeux|peluche|doudou|frisbee|balle|tapis de fouille/,'jouets','Jouets','Choisissez selon ses habitudes de jeu et la taille de sa gueule.'],
 [/sac|transport de chien|voyage/,'sac-transport','Sacs de transport','Comparez les dimensions intérieures à celles de votre chien et vérifiez les exigences de votre transporteur.'],
 [/gamelle|hydratation|repas|bol /,'gamelles','Gamelles','Comparez la capacité à la portion habituelle et privilégiez une base stable et facile à nettoyer.'],
 [/distributeur|croquette/,'distributeur-croquettes','Distributeurs','Comparez les portions et la capacité du réservoir. Prévoyez un accès pour le nettoyage.'],
 [/\bpanier(s)?\b|corbeille/,'paniers','Paniers','Mesurez la place disponible à l’intérieur des rebords.'],
 [/\blits?\b/,'lits','Lits','Prévoyez assez de place pour que votre chien puisse s’étendre.'],
 [/niche/,'niches','Niches','Vérifiez la hauteur de l’entrée et la place pour se retourner.'],
 [/coussin|tapis rafraichissant|tapis absorbant/,'coussins','Coussins','Mesurez la surface intérieure du panier pour que le coussin repose à plat.'],
 [/bross|toilettage|pelage/,'toilettage','Toilettage','Choisissez une brosse selon la longueur et la texture du poil.'],
 [/barriere/,'barrieres','Barrières','Mesurez la largeur au sol et au niveau des fixations.']
 ];
 const pages=JSON.parse(widget.dataset.pages);
 const preview=demo==='yes';
 const phone=widget.dataset.phone;
 const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/[^a-z0-9]+/g,' ').trim();
 const words=s=>new Set(normalize(s).split(' ').filter(w=>w.length>2&&!/^(les|des|une|mon|mes|est|sur|que|qui|quel|quelle|quels|quelles|comment|pour|puis|avec|sont|vous|votre|vos|dans|avoir|faire|peux|site|chez|bonjour|voudrais|plus|aux|par|pas|cette|ces|nous|elle|ils|combien|pourquoi|faut|dois|quand)$/.test(w)).map(w=>w.replace(/s$/,'')));
 const index=(window.mccHelp||[]).map(([page,title,text])=>({page,text,title:words(title),body:words(text)}));
 function lookup(q){
  const keys=words(q);
  if(!keys.size)return;
  let best,score=0;
  for(const entry of index){
   let hits=0,rank=0;
   for(const k of keys){
    const t=entry.title.has(k),b=entry.body.has(k);
    if(t||b)hits++;
    rank+=Number(t)*2+Number(b);
   }
   if(hits<Math.min(keys.size,2)||hits<keys.size*.55)continue;
   if(rank>score){best=entry;score=rank}
  }
  return best;
 }
 const returns='retours-remboursements',terms='conditions-generales-de-vente',privacy='politique-de-confidentialite';
 const topics=[
 [/supprim.*compte|clotur.*compte|effac.*compte/,'Pour demander la suppression de votre compte, adressez-vous au service client. Je ne peux pas modifier votre compte ni vérifier votre identité ici.','contact'],
 [/class.*avis|avis.*class/,'Le mode de classement des avis n’est pas précisé. Les avis de la version de démonstration sont fictifs.','conditions-generales-utilisation'],
 [/retour.*(personnalise|grave)|(?:personnalise|grave).*retour/,'Un article gravé ou fabriqué à votre demande peut être exclu de la rétractation. Si le produit est défectueux ou non conforme, contactez-nous.',returns],
 [/frais de livraison|franco de port|livraison gratuite|livraison offerte/,'La livraison standard avec suivi coûte 4,90 €. Elle est offerte dès 75 € après réductions.','livraison'],
 [/^(?:et )?(?:les )?delais$|combien de temps.*(?:arriv|recevoir)/,'Prévoyez 9 à 17 jours ouvrés au total, préparation comprise.','livraison'],
 [/colis.*(perdu|endommage|abime|manquant)|livre.*pas recu|defect|abime|non conforme|casse|erreur de produit/,'Contactez le service client avec le numéro de commande et les articles concernés. Des photos peuvent aider. Ne saisissez pas vos coordonnées ici.','contact'],
 [/plusieurs colis|partie de ma commande|incomplet|manque.*article/,'Les articles peuvent arriver séparément. Vérifiez les différents numéros de suivi dans vos e-mails d’expédition. Si le délai annoncé est dépassé, contactez-nous.','suivre-ma-commande'],
 [/annul|modifier.*commande|changer.*adresse|erreur.*adresse|retard|jamais recu|pas recu/,'Contactez-nous rapidement au '+phone+' avec votre numéro de commande. Une modification dépend de l’avancement de la préparation. Je ne peux pas intervenir sur votre commande.','contact'],
 [/suivi|suivre|tracking|\bou .*?(?:ma commande|mon colis)|numero de commande|statut.*commande/,'Le numéro de commande figure dans l’e-mail de confirmation. Le lien de suivi arrive à l’expédition. '+(preview?'Le suivi en ligne est désactivé dans cette démo.':'Sur la page de suivi, utilisez ce numéro et votre adresse e-mail d’achat.')+' Je n’ai pas accès aux dossiers clients.','suivre-ma-commande'],
 [/frais.*retour|qui.*paie.*retour|retour.*(gratuit|payant|cout)/,'En cas de changement d’avis, les frais de retour sont à votre charge. Pour une erreur ou un article non conforme, contactez-nous avant le renvoi.',returns],
 [/rembours/,'En cas de rétractation, le remboursement est prévu sous 14 jours après notification. Il peut être différé jusqu’à réception des biens ou d’une preuve d’expédition. Pour le retour commercial, comptez 14 jours après réception et vérification.',returns],
 [/echange|echanger/,'Indiquez au service client le modèle et la taille ou le coloris souhaité. L’échange dépend des disponibilités.',returns],
 [/retour|renvoy|renvoi|changer d avis|retract/,'Vous avez 14 jours après réception pour vous rétracter, puis 14 jours pour renvoyer les articles. La boutique propose aussi un retour commercial jusqu’à 30 jours sous conditions. Les articles personnalisés peuvent être exclus. Contactez-nous avant le renvoi.',returns],
 [/belgique|suisse|canada|outre mer|etranger|international|quels pays|livrez vous en|zone de livraison/,'La boutique livre actuellement en France métropolitaine. Vérifiez les destinations proposées avant de valider votre commande.','livraison'],
 [/livr|expedi|envoi|frais de port|delai de preparation/,'Préparation en 24 à 48 h ouvrées, puis 8 à 15 jours ouvrés de transport, soit 9 à 17 jours ouvrés au total. Livraison suivie à 4,90 €, offerte dès 75 € après réductions.','livraison'],
 [/garantie|vice cache/,'La garantie légale de conformité est de deux ans. La garantie des vices cachés est également prévue. Consultez les articles 21 et 22 des CGV.',terms],
 [/cadeau|offrir|imprim/,'Choisissez 25, 50, 100 ou 200 € ou un montant libre. Ouvrez « Personnaliser l’aperçu » pour ajouter un prénom, un message et imprimer la carte. C’est un spécimen sans valeur d’achat.',gift||shop,'Carte cadeau'],
 [/newsletter|club|abonn|lettre|inscri.*offre/,'Le Club des Compagnons annonce 10 % sur la première commande. Le formulaire se trouve en bas de page. Les inscriptions sont en démonstration.','home'],
 [/promo|reduc|apresnoel|remise|coupon|code avantage|pack|offre|soldes/,'Le code APRESNOEL15 annonce 15 % de remise. Dans le panier, ouvrez les réductions, saisissez ce code et vérifiez le total. La page Nos offres présente aussi les packs.','offres'],
 [/paiement|payer|klarna|paypal|bancaire|regler|plusieurs fois|apple pay|google pay/,preview?'Le paiement est simulé. Les moyens affichés sont envisagés et le paiement en trois fois avec Klarna reste à l’étude. Aucun débit réel.':'Les moyens disponibles sont affichés au paiement.',preview?'commander':terms],
 [/mon panier d achat|voir mon panier|ouvrir mon panier|mon panier$|au panier|du panier|vider.*panier|supprimer.*article|retirer.*article|quantite|commander|passer commande|valider.*commande/,'Sélectionnez un modèle, ajustez la quantité puis cliquez sur « Ajouter au panier ». Dans le panier, utilisez +, − ou « Retirer », puis « Commander » pour voir le récapitulatif.'+(preview?' Cette simulation ne passe aucune commande réelle.':''),shop,'Boutique'],
 [/favori|coeur|sauvegard.*article/,'Appuyez sur le cœur de la fiche. Retrouvez « Mes favoris » dans le pied de page. Appuyez à nouveau sur le cœur pour retirer le produit. Les favoris dépendent des préférences de ce navigateur.','preferences-cookies'],
 [/compte|connect|mot de passe|identifiant/,'Ouvrez « Mon compte » via l’icône de profil. Je ne peux pas accéder aux identifiants.'+(preview?' La connexion est désactivée sur cet aperçu.':''),'compte'],
 [/journal|blog|guide d achat|articles de conseil/,'Le Journal propose des guides pour choisir un harnais, une laisse, un collier ou un couchage.','blog'],
 [/historique|cookies?|traceur|consentement/,'Ouvrez « Préférences de cookies » en bas de page pour accepter, refuser ou personnaliser les catégories facultatives. Pour les articles récents, choisissez « Effacer mon historique » sur la fiche.','preferences-cookies'],
 [/confidentialite|rgpd|donnees personnelles|effacer mes donnees/,'La politique de confidentialité détaille les données utilisées, les durées de conservation et vos droits. Adressez toute demande personnelle au service client.',privacy],
 [/qui etes|qui sommes|ross group|fondateur|proprietaire|mentions legales|votre histoire/,'Mes Compagnons Chéris est une enseigne de ROSS GROUP exploitée par Renel Rosené EI, spécialisée dans les accessoires pour animaux.','mentions-legales'],
 [/\bcgv\b|conditions.*vente/,'Les CGV détaillent les commandes, les paiements, la rétractation et les garanties.',terms],
 [/\bcgu\b|conditions.*utilisation/,'Les CGU précisent les règles du compte, des avis et de l’utilisation du site.','conditions-generales-utilisation'],
 [/contact|telephone|appeler|mail|humain|conseiller|adresse|sav\b|service client|joindre/,'Vous pouvez appeler le '+phone+'. Le service client vise une réponse sous 48 heures ouvrées. Ne transmettez pas de données personnelles dans ce chat.','contact'],
 [/instagram|facebook|tiktok|youtube|pinterest|reseaux sociaux|partager/,'Les profils sont dans « Nous suivre » en bas de page. Sur une fiche produit, utilisez les icônes de partage ou « Copier le lien ».','home'],
 [/langue|anglais|espagnol|devise/,'Utilisez le sélecteur de langue du menu. Les prix sont affichés en euros.','home'],
 [/image|zoom|photo|carrousel|carousel|variante|coloris|couleur|modele/,'Sélectionnez une vignette pour changer de modèle. Cliquez sur une photo pour l’agrandir et utilisez les flèches ou balayez la galerie.',shop,'Boutique'],
 [/entretien|lavage|laver|netto|matiere|materiau|composition/,'Sous la galerie, ouvrez « Matériaux & finitions » ou « Entretien ». Si la composition n’est pas précisée, demandez confirmation avant achat. Respectez les instructions de l’étiquette.','contact'],
 [/\bavis\b|fictif|note\b|etoile/,'Les avis se trouvent en bas des fiches produits.'+(preview?' Les avis de démonstration sont fictifs.':''),'conditions-generales-utilisation'],
 [/faq|centre d aide/,'Dans la FAQ, tapez un mot comme « taille » ou « retour » pour filtrer les questions.','faq'],
 [/catalogue|collection|recherche|filtre|trier|tri\b|page suivante|compare/,'Ouvrez la loupe pour rechercher un produit. Dans la boutique, filtrez par taille, couleur ou univers, puis utilisez « En vedette » pour changer le tri. « Tout effacer » réinitialise les filtres.',shop,'Boutique']
 ];
 function bubble(text,mine=false,links=[]){
  const node=document.createElement('p');
  node.textContent=text;
  if(mine)node.className='mine';
  for(const [href,title] of links){
   const a=document.createElement('a');a.href=href;a.textContent=title+'';node.append(a);
   a.onclick=()=>toggle(false);
  }
  log.querySelector(".chat-welcome")?.remove();
  log.append(node);log.scrollTop=log.scrollHeight;
 }
 const menuLinks=[...document.querySelectorAll('.subgroups a')];
 const labels={home:'Accueil',faq:'FAQ',contact:'Nous contacter',livraison:'Livraison',offres:'Nos offres',blog:'Le Journal','retours-remboursements':'Retours et remboursements','suivre-ma-commande':'Suivre ma commande','preferences-cookies':'Préférences de cookies',compte:'Mon compte',commander:'Voir la commande'};
 const resolve=k=>k==='home'?home:pages[k]||k;
 const link=k=>[resolve(k),labels[k]||k.replaceAll('-',' ')];
 const catalog=[...document.querySelectorAll('#lookup>a[data-cents]')];
 const pageProduct=document.querySelector('[data-add-id]');
 const current=pageProduct&&catalog[Number(pageProduct.dataset.addId)];
 let lastProduct=current&&products.find(([,slug])=>slug===current.dataset.family);
 function ask(raw){
  const q=normalize(raw).replace(/\b(livraisonn|livrason|livraision|livreson)\b/g,'livraison').replace(/\b(cmd|comande)\b/g,'commande').replace(/\b(ou est mon paquet|ou en est mon colis)\b/g,'suivi').replace(/\b(pri|prixx)\b/g,'prix');
  if(!q)return;
  if(/@|(?:\d[ .-]?){8}/.test(raw))return bubble('Pour votre confidentialité, ne partagez pas de coordonnées ou de numéro personnel ici. Utilisez la page de contact.',false,[link('contact')]);
  bubble(raw,true);
  const hits=products.filter(([re])=>re.test(q));
  if(!/(prix|taille|combien|retour|garantie|choisir|echange|livr|commande|mesur|conseil|promo|offre)/.test(q)){
   const named=menuLinks.find(a=>{
    const term=normalize(a.textContent).replace(/ chien$/,'');
    return term.includes(' ')&&(' '+q+' ').includes(' '+term+' ');
   });
   if(named)return bubble('Voici la collection associée à « '+named.textContent+' ». Vérifiez les caractéristiques et la disponibilité sur chaque fiche.',false,[[named.href,named.textContent]]);
  }
  const price=/prix|tarif|cout|combien (?:vaut|pour|ca|est|le|la)|cher\b/.test(q);
  const size=/taille|mesur|dimension|format|choisir|longueur|tour de/.test(q);
  const stock=/stock|disponib/.test(q);
  if(/cookie.*(publicitaire|necessaire|mesure|audience)|duree de conservation|propriete intellectuelle|droit d acces|mediateur|mediation|force majeure/.test(q)){
   const result=lookup(q);
   if(result)return bubble(result.text,false,[link(result.page)]);
  }
  const match=topics.find(([re])=>re.test(q));
  if(match){
   const [,text,key,title]=match;
   const links=[title?[resolve(key),title]:link(key)];
   if(key==='suivre-ma-commande'&&/plusieurs colis|partie de ma commande/.test(q))links.push(link('livraison'));
   if(key==='contact')links.push(['tel:'+phone.replace(/ /g,''),'Appeler la boutique']);
   if(key==='suivre-ma-commande'||key===returns)links.push(link('contact'));
   return bubble(text,false,links);
  }
  if(hits.length)lastProduct=hits[0];
  else if(lastProduct&&(size||price||stock||/cet article|ce produit/.test(q)))hits.push(lastProduct);
  const answers=[],links=new Map();
  for(const [,slug,label,tip] of hits.slice(0,3)){
   const category=menuLinks.find(a=>a.href.endsWith('collection-'+slug+'.html')||a.href.includes('family='+slug));
   links.set(category?.href||shop,label);
   const item=current?.dataset.family===slug?current:catalog.find(a=>a.dataset.family===slug);
   if(price&&item)answers.push(item.textContent.trim()+' · '+(Number(item.dataset.cents)/100).toLocaleString('fr-FR',{style:'currency',currency:'EUR'})+' (prix de démonstration).');
   else if(!stock)answers.push(tip);
   if(pages['guide-'+slug])links.set(pages['guide-'+slug],'Lire le guide');
  }
  if(stock)answers.push('Je ne peux pas confirmer le stock en direct. Contactez la boutique pour vérifier une référence.');
  if(price&&!hits.length)answers.push('Quel produit souhaitez-vous consulter ? Le prix de chaque modèle apparaît sur sa fiche.');
  if(size&&!hits.length)answers.push('Pour quel accessoire ? Précisez par exemple « taille du harnais » ou « dimensions du couchage ».');
  if(answers.length){
   if(stock)links.set(pages.contact,'Nous contacter');
   if(!links.size)links.set(shop,'Boutique');
   return bubble(answers.join('\n\n'),false,[...links]);
  }
  const exact=menuLinks.find(a=>q.includes(normalize(a.textContent).replace(/ chien$/,''))&&a.textContent.length>4);
  if(exact)return bubble('Retrouvez cette catégorie dans la boutique. La collection peut regrouper plusieurs modèles.',false,[[exact.href,exact.textContent]]);
  const found=lookup(q);
  if(found)return bubble(found.text,false,[link(found.page)]);
  if(/merci|bonjour|salut|bonsoir/.test(q))return bubble('Bonjour ! Je peux vous aider à choisir un produit, retrouver une rubrique ou comprendre les conditions de commande.');
  bubble('Je n’ai pas trouvé de réponse précise. Pouvez-vous préciser votre question ou le nom du produit ?',false,[link('faq'),link('contact')]);
 }
 function toggle(show){
  panel.hidden=!show;open.setAttribute('aria-expanded',String(show));
  const focusTarget=matchMedia('(max-width:767.98px)').matches?panel.querySelector('.support-head button'):input;
  (show?focusTarget:open).focus({preventScroll:true});
 }
 open.onclick=()=>toggle(true);
 panel.querySelector('.support-head button').onclick=()=>toggle(false);
 panel.onkeydown=e=>{if(e.key==='Escape')toggle(false)};
 panel.querySelectorAll('.support-topics button').forEach(button=>button.onclick=()=>ask(button.textContent));
 form.onsubmit=e=>{e.preventDefault();ask(input.value);input.value='';input.focus()};
})();

(()=>{
 const normalize=value=>value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
 const faq=document.querySelector('.info-page input[type=search]');
 if(faq)faq.oninput=()=>{
  const words=normalize(faq.value).split(/\s+/);
  const groups=[...document.querySelectorAll('.info-page section')];
  groups.forEach(section=>{
   for(const row of section.querySelectorAll('details')){
    row.hidden=!words.every(word=>normalize(row.textContent).includes(word));
   }
   section.hidden=!section.querySelector('details:not([hidden])');
  });
  faq.nextElementSibling.hidden=groups.some(group=>!group.hidden);
 };
 document.querySelectorAll('.ask-support').forEach(button=>button.onclick=()=>document.querySelector('.support-open').click());
 const menu=document.querySelector('dialog.drawer');
 if(!menu)return;
 const search=menu.querySelector('input'),results=menu.querySelector('.mobile-results');
 const items=[...menu.querySelectorAll('.subgroups a,.pending,.nav-end a')];
 for(const heading of menu.querySelectorAll('.subgroups h3')){
  const toggle=document.createElement('button');
  toggle.className='sub-toggle';
  toggle.textContent=heading.textContent;
  toggle.setAttribute('aria-expanded','false');
  toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'));
  heading.after(toggle);
 }
 search.oninput=()=>{
  results.replaceChildren();
  const q=normalize(search.value);
  results.hidden=!q;
  if(!q)return;
  for(const item of items){
   if(!q.split(/\s+/).every(word=>normalize(item.textContent).includes(word)))continue;
   const copy=item.cloneNode(true);
   if(item.matches('button'))copy.onclick=()=>item.click();
   results.append(copy);
  }
  if(!results.children.length)results.textContent='Aucun résultat. Essayez « harnais » ou « laisse ».';
 };
 menu.addEventListener('close',()=>{
  search.value='';search.oninput();
  menu.querySelectorAll('.sub-toggle').forEach(b=>b.setAttribute('aria-expanded','false'));
 });
})();
if(document.querySelector('header.mcc .note')){
 const header=document.querySelector('header.mcc');
 const updateBar=()=>header.classList.toggle('scrolled',window.scrollY>4);
 updateBar();
 window.addEventListener('scroll',updateBar,{passive:true});
 const note=document.querySelector('header.mcc .note');
 new ResizeObserver(()=>document.documentElement.style.setProperty('--announcement',note.offsetHeight+'px')).observe(note);
}

;(()=>{
 const popup=document.querySelector('#welcome');
 if(!popup)return;
 const open=()=>{popup.showModal();try{sessionStorage.setItem('mcc-letter','seen')}catch{}};
 const entry=document.querySelector('#club-entry');
 entry.onsubmit=e=>{
  e.preventDefault();
  const email=popup.querySelector('input[type=email]');
  if(email){
   email.value=entry.querySelector('input').value;
   email.dispatchEvent(new Event('input',{bubbles:true}));
  }
  open();
 };
 popup.querySelector('.dismiss').onclick=()=>popup.close();
 popup.onclick=e=>{if(e.target===popup)popup.close()};
 const demo=popup.querySelector('form[method="dialog"]');
 if(demo){
  const phone=demo.querySelector('[type=tel]'), consent=demo.querySelectorAll('[type=checkbox]')[1];
  consent.onchange=()=>phone.required=consent.checked;
  demo.onsubmit=e=>{e.preventDefault();demo.querySelector('output').textContent='Test réussi. Aucune inscription effectuée.'};
  popup.addEventListener('close',()=>{demo.reset();phone.required=false;demo.querySelector('output').textContent=''});
 }
 if(document.querySelector('.landing'))setTimeout(()=>{
  if(entry.querySelector('input').value)return;
  try{if(sessionStorage.getItem('mcc-letter'))return}catch{}
  if(!document.hidden&&!document.querySelector('dialog[open],.support-open[aria-expanded=true],input:focus,textarea:focus'))open();
 },8000);
})();

;(()=>{
 const panel=document.querySelector('.detail .product-info,body.single-product .product .summary');
 const buy=panel?.querySelector('.basket-preview,.single_add_to_cart_button');
 if(!buy)return;
 const product=panel.closest('.detail,div.product');
 const options=panel.querySelector('.photo-options,.variations')||buy;
 const card=document.createElement('aside');
 card.className='quick-buy';
 card.hidden=true;
 card.setAttribute('aria-label','Achat rapide');
 card.innerHTML=`<button class="fold-buy" aria-label="Réduire le panneau" aria-expanded="true"><svg width="16" height="10" viewBox="0 0 16 10" aria-hidden="true"><path d="M2 2l6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.7"/></svg></button>
 <div class="quick-inner"><img alt=""><div><strong></strong><div class="quick-choice"><span></span><button>Changement</button></div><b></b></div>
 <button class="quick-action">Ajouter au panier</button></div>`;
 document.body.append(card);
 const fold=card.querySelector('.fold-buy'),action=card.querySelector('.quick-action');
 const image=card.querySelector('img');
 function refresh(){
  const variant=panel.querySelector('.photo-options [aria-current] img');
  const source=variant||product.querySelector('.woocommerce-product-gallery img');
  if(source && image.src!==source.src)image.src=source.src;
  const color=variant?.alt.split(' · ').pop();
  card.querySelector('strong').textContent=panel.querySelector('h1')?.textContent.trim();
  card.querySelector('span').textContent=color?'Couleur : '+color:Array.from(panel.querySelectorAll('.variations select')).filter(el=>el.value).map(el=>el.selectedOptions[0].textContent).join(' · ');
  card.querySelector('b').textContent=(panel.querySelector('.woocommerce-variation-price .price')||panel.querySelector('.price-note,.price'))?.innerText||'';
  action.disabled=buy.disabled||buy.classList.contains('disabled');
  action.title=buy.title;
 }
 refresh();
 new MutationObserver(refresh).observe(panel,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled','class']});
 panel.addEventListener('change',refresh);
 fold.onclick=()=>{
  const closed=card.classList.toggle('folded');
  fold.setAttribute('aria-expanded',String(!closed));
  fold.setAttribute('aria-label',closed?'Afficher le panneau':'Réduire le panneau');
 };
 card.querySelector('.quick-choice button').onclick=()=>{
  options.scrollIntoView({block:'center'});
  (options.querySelector('a,select')||options).focus({preventScroll:true});
 };
 action.onclick=()=>buy.click();
 function position(){
  const rect=buy.getBoundingClientRect();
  const past=rect.bottom<=Math.max(0,panel.getBoundingClientRect().top);
  if(past===card.hidden){
   card.hidden=!past;
   if(past)refresh();
  }
 }
 document.addEventListener('scroll',position,{capture:true,passive:true});
 window.addEventListener('resize',position);
 new ResizeObserver(position).observe(panel);
 position();
})();


;(()=>{
 const one=s=>document.querySelector(s),many=s=>[...document.querySelectorAll(s)];
 const search=one('#lookup'),language=one('#languages'),gift=one('#welcome-gift');
 if(!search)return;
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').trim();
 for(const modal of [search,language,gift,one('#bag')]){
  modal.querySelectorAll('[data-dismiss]').forEach(btn=>btn.onclick=()=>modal.close());
  modal.onclick=e=>{
   if(e.target!==modal)return;
   const box=modal.getBoundingClientRect();
   if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)modal.close();
  };
 }
 const trigger=one('.find-toggle'),field=one('#lookup input'),products=many('#lookup>a');
 trigger.onclick=()=>{search.showModal();trigger.setAttribute('aria-expanded','true');field.focus()};
 search.onclose=()=>trigger.setAttribute('aria-expanded','false');
 for(const [selector,modal] of [['.tools [aria-label="Panier"]',one('#bag')],['.gift-link',gift]]){
  one(selector).onclick=e=>{e.preventDefault();modal.showModal()};
 }
 one('#welcome-gift form')?.addEventListener('submit',e=>{
  e.preventDefault();e.target.reset();
  const code=document.createElement('strong');code.textContent='APRESNOEL15';code.setAttribute('role','status');e.target.replaceWith(code);
 });
 const title=one('#lookup>h3');
 search.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();search.close()}});
 field.oninput=()=>{
  const q=norm(field.value).replace(/\b(chien|pour|de|le|la|un|une)\b/g,'').trim();
  let n=0;
  products.forEach((a,i)=>{
   a.hidden=q?!q.split(/\s+/).every(word=>norm(a.textContent).includes(word.replace(/s$/,''))):i>=3;
   if(!a.hidden)n++;
  });
  title.textContent=q?(n?n+' résultat'+(n>1?'s':''):'Aucun résultat'):'Produits recommandés';
 };
 many('#lookup section button').forEach(btn=>btn.onclick=()=>{field.value=btn.textContent;field.oninput();field.focus()});
 if(document.body.hasAttribute('data-demo'))one('#lookup form').onsubmit=e=>{
  e.preventDefault();field.oninput();one('#lookup>a:not([hidden])')?.focus();
 };
 const query=new URLSearchParams(location.search).get('s');
 if(query&&document.body.hasAttribute('data-demo')){field.value=query;field.oninput();trigger.click()}
 const expand=one('.expand-chat');
 if(expand){
  for(const a of products.slice(0,2))one('.chat-products').append(a.cloneNode(true));
  expand.onclick=()=>{
   const large=one('#support-panel').classList.toggle('large');
   expand.setAttribute('aria-pressed',large);expand.setAttribute('aria-label',large?'Rétablir':'Agrandir');
  };
 }
 const langInput=language.querySelector('input'),choices=many('[data-locale]');
 many('.choose-language,.footer-market').forEach(btn=>btn.onclick=()=>{
  langInput.value='';langInput.oninput();language.showModal();
  const box=btn.getBoundingClientRect();
  language.style.margin='0';
  language.style.left=Math.max(8,Math.min(box.left,innerWidth-language.offsetWidth-8))+'px';
  language.style.top=Math.max(8,box.bottom+language.offsetHeight+10<innerHeight?box.bottom+8:box.top-language.offsetHeight-8)+'px';
  langInput.focus();
 });
 langInput.oninput=()=>{
  choices.forEach((b,i)=>b.hidden=!norm(b.textContent+[' français french fr',' anglais en',' espagnol spanish es'][i]).includes(norm(langInput.value)));
  language.querySelector('p').hidden=choices.some(b=>!b.hidden);
 };
 const labels={
 'Alphabétique, de A à Z':['Alphabetical, A to Z','Alfabético, de A a Z'],'Alphabétique, de Z à A':['Alphabetical, Z to A','Alfabético, de Z a A'],'Le plus pertinent':['Most relevant','Más relevante'],'Meilleures ventes':['Best sellers','Más vendidos'],'Prix: faible à élevé':['Price: low to high','Precio: menor a mayor'],'Prix: élevé à faible':['Price: high to low','Precio: mayor a menor'],'Date, de la plus ancienne à la plus récente':['Date, oldest first','Fecha, más antiguos primero'],'Date, de la plus récente à la plus ancienne':['Date, newest first','Fecha, más recientes primero'],
 'Boutique':['Shop','Tienda'],'Nos offres':['Our offers','Ofertas'],'Le Journal':['Journal','El diario'],
 'La vie est plus belle à leurs côtés.':['Life is better by their side.','La vida es más bonita a su lado.'],
 'Des accessoires pour leur confort, leurs aventures et tous vos moments ensemble.':['Accessories for their comfort, their adventures and all your moments together.','Accesorios para su comodidad, sus aventuras y todos vuestros momentos juntos.'],
 'Découvrir nos collections':['Explore our collections','Descubre nuestras colecciones'],
 'Recherche':['Search','Buscar'],'VOTRE PANIER':['YOUR CART','TU CESTA'],'Votre panier est vide':['Your cart is empty','Tu cesta está vacía'],'Continuer mes achats':['Continue shopping','Seguir comprando'],'Se connecter':['Sign in','Iniciar sesión'],'Suivre ma commande':['Track my order','Seguir mi pedido'],'Tendance':['Trending','Tendencias'],'Produits recommandés':['Recommended products','Productos recomendados'],'Filtrer et trier':['Filter and sort','Filtrar y ordenar'],'En vedette':['Featured','Destacados']
 };
 const nodes=[];
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
  const node=walker.currentNode,key=node.data.trim();
  if(Object.hasOwn(labels,key))nodes.push([node,key]);
 }
 function apply(code){
  const i=['fr','en','es'].indexOf(code);if(i<0)return;
  many('.choose-language').forEach(b=>b.textContent=['🇫🇷 FR','🇬🇧 EN','🇪🇸 ES'][i]);
  choices.forEach(b=>b.setAttribute('aria-pressed',b.dataset.locale===code));
  for(const [node,key] of nodes)node.data=i?labels[key][i-1]:key;
  field.placeholder=i?labels.Recherche[i-1]:'Recherche';
 }
 choices.forEach(b=>b.onclick=()=>{
  apply(b.dataset.locale);language.close();
  if(mccConsent().personal)try{localStorage.setItem('mcc-language',b.dataset.locale)}catch{}
 });
 try{apply((mccConsent().personal&&localStorage.getItem('mcc-language'))||'fr')}catch{}
})();

function mccConsent(){
 try{return JSON.parse(localStorage.getItem('mcc-consent-v1'))||{}}catch{return {}}
}
;(()=>{
 const form=document.querySelector('#cookie-settings');
 if(!form)return;
 const switches=[...form.querySelectorAll('input:not(:disabled)')];
 const status=form.querySelector('output');
 const save=form.querySelector('[type=submit]');
 function load(){
  const prefs=mccConsent();
  for(const field of switches)field.checked=prefs[field.name]===true;
  save.disabled=false;
 }
 load();
 window.addEventListener('pageshow',load);
 window.addEventListener('storage',e=>{if(e.key==='mcc-consent-v1')load()});
 form.onchange=()=>status.textContent='Modifications à enregistrer.';
 form.onsubmit=e=>{
  e.preventDefault();
  const prefs=Object.fromEntries(switches.map(field=>[field.name,field.checked]));
  try{
   localStorage.setItem('mcc-consent-v1',JSON.stringify(prefs));
   if(!prefs.personal){
    for(const key of ['mcc-language','mcc-fav','mcc-recent-v1'])localStorage.removeItem(key);
    document.querySelectorAll('[data-fav][aria-pressed=true]').forEach(b=>b.click());
   }
   status.textContent='Vos préférences ont été enregistrées sur ce navigateur.';
  }catch{status.textContent='Enregistrement impossible. Vérifiez les paramètres de stockage du navigateur.'}
 };
 form.querySelectorAll('[data-choice]').forEach(button=>button.onclick=()=>{
  switches.forEach(field=>field.checked=button.dataset.choice==='all');
  form.requestSubmit();
 });
})();

// Panier du catalogue de démonstration. WooCommerce gère la boutique réelle.
;(()=>{
 const bag=document.querySelector('#bag[data-checkout]');
 if(!bag)return;
 const checkout=document.querySelector('.checkout-demo'),form=document.querySelector('#order-form');
 const products=Array.from(document.querySelectorAll('#lookup>a[data-cents]'),a=>({
  name:a.textContent.trim(),image:a.querySelector('img').src,price:Number(a.dataset.cents),tone:a.dataset.tone
 }));
 // Les identifiants négatifs représentent le montant de la carte en euros.
 function giftItem(id){
  if(Number.isSafeInteger(id)&&id<0&&Number.isSafeInteger(id*100)){
   products[id]={name:'Carte cadeau numérique',tone:'Spécimen',price:-100*id,image:new URL('life-3.webp',products[0].image).href};
  }
  return products[id];
 }
 document.querySelectorAll('[data-card-buy]').forEach(btn=>btn.onclick=()=>{
  const id=-document.querySelector('#gift-editor input').valueAsNumber;
  if(!giftItem(id))return;
  change(id,1);
  if(btn.dataset.cardBuy==='pack')change(5,1);
  bag.showModal();
 });
 const key='mcc-preview-cart' ,cart=new Map();
 let promo=false;
 const local=location.protocol==='file:';
 const money=n=>(n/100).toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
 function load(){
  let data;
  try{
   data=local&&location.hash.startsWith('#panier=')?decodeURIComponent(location.hash.slice(8)):sessionStorage.getItem(key);
   const state=JSON.parse(data);
   cart.clear();promo=state?.promo===true;
   for(const [id,q] of state?.rows||[])if(Number.isInteger(id)&&giftItem(id)&&Number.isInteger(q)&&q>0&&q<=99)cart.set(id,q);
  }catch{}
 }
 function persist(){
  const data=JSON.stringify({rows:[...cart],promo});
  try{sessionStorage.setItem(key,data)}catch{}
  const fragment=local?'#panier='+encodeURIComponent(data):'';
  bag.querySelector('.bag-links a').href=bag.dataset.checkout+fragment;
  if(local&&checkout&&location.hash!==fragment)history.replaceState(null,'',fragment);
 }
 function node(tag,text,cls){
  const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;return el;
 }
 function change(id,delta){
  const q=Math.min(99,(cart.get(id)||0)+delta);
  if(q>0)cart.set(id,q);else cart.delete(id);
  if(!cart.size)promo=false;
  render();
 }
 function control(label,id,delta,aria){
  const btn=node('button',label);
  btn.type='button';btn.setAttribute('aria-label',aria+' · '+products[id].name);
  btn.onclick=()=>change(id,delta);return btn;
 }
 function row(id,q,mode){
  const item=products[id],line=node('div','','order-line'),img=new Image();
  img.src=item.image;img.alt='';
  const body=node('div','');
  body.append(node('b',item.name),node('small',item.tone+' · '+money(item.price)));
  line.append(img,body);
  if(mode==='extra'){body.append(control('Ajouter',id,1,'Ajouter'));return line}
  line.append(node('b',money(item.price*q)));
  if(mode==='bag'){
   const tools=node('div','','line-tools');
   const plus=control('+',id,1,'Augmenter'),minus=control('−',id,-1,'Diminuer');
   minus.disabled=q===1;plus.disabled=q===99;
   tools.append(minus,node('span',q),plus,control('Retirer',id,-q,'Retirer'));
   body.append(tools);
  }else body.append(node('small','Quantité · '+q));
  return line;
 }
 function render(){
  const rows=[...cart],count=rows.reduce((n,[,q])=>n+q,0);
  const subtotal=rows.reduce((n,[id,q])=>n+products[id].price*q,0);
  const discount=promo?Math.round(subtotal*.15):0,net=subtotal-discount;
  const shipping=rows.some(([id])=>id>=0)&&net&&net<7500?490:0,total=net+shipping;
  bag.querySelector('.bag-empty').hidden=!!count;
  bag.querySelector('#bag-full').hidden=!count;
  bag.querySelector('#bag-count').textContent=count||'';
  document.querySelector('.tools [aria-label="Panier"] small').textContent=count;
  bag.querySelector('progress').value=net;
  bag.querySelector('#delivery-hint').textContent=shipping?'Encore '+money(7500-net)+' pour profiter de la livraison offerte.':'Vous bénéficiez de la livraison offerte.';
  document.querySelectorAll('.order-lines').forEach(box=>{
   box.replaceChildren(...rows.map(([id,q])=>row(id,q,bag.contains(box)?'bag':'summary')));
   if(!count)box.textContent='Votre panier est vide.';
  });
  const extras=bag.querySelector('.extras div');
  extras.replaceChildren(...[0,2,7,5,1,8].filter(id=>!cart.has(id)).slice(0,4).map(id=>row(id,1,'extra')));
  extras.parentElement.hidden=!extras.childElementCount;
  document.querySelectorAll('.order-totals').forEach(box=>{
   box.replaceChildren();
   for(const [label,value] of [['Sous-total',money(subtotal)],['APRESNOEL15',discount?'− '+money(discount):''],['Livraison',shipping?money(shipping):count?'Offerte':'—'],['Total',money(total)]]){
    if(!value)continue;
    const line=node('div',label);line.append(node('b',value));box.append(line);
   }
  });
  document.querySelectorAll('.voucher').forEach(box=>{
   const input=node('input',''),apply=node('button',promo?'Retirer':'Valider'),msg=node('small','');
   input.placeholder='Code de réduction';input.setAttribute('aria-label',input.placeholder);
   if(promo){input.value='APRESNOEL15';input.disabled=true}
   msg.setAttribute('role','status');
   apply.onclick=()=>{
    if(!promo&&input.value.trim().toUpperCase()!=='APRESNOEL15'){msg.textContent='Code non reconnu.';return}
    promo=!promo;render();
   };
   input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();apply.click()}};
   box.replaceChildren(input,apply,msg);
  });
  if(form){
   form.querySelector('button').disabled=!count;
   form.querySelector('output').textContent='';
   bag.querySelector('.bag-links a').textContent='Retour à la commande';
   form.onsubmit=e=>{
    e.preventDefault();
    form.querySelector('output').textContent='Simulation vérifiée · '+count+' article(s) · '+money(total)+' · '+form.elements.method.value+'. Aucune commande transmise.';
   };
  }
  persist();
 }
 if(checkout)bag.querySelector('.bag-links a').onclick=e=>{e.preventDefault();bag.close()};
 document.querySelectorAll('[data-edit-cart]').forEach(btn=>btn.onclick=()=>bag.showModal());
 const add=document.querySelector('[data-add-id]');
 if(add)add.onclick=()=>{
  change(Number(add.dataset.addId),Number(document.querySelector('.stepper output').value));
  bag.showModal();bag.querySelector('.bag-scroll').scrollTop=0;
 };
 load();render();
 window.addEventListener('pageshow',e=>{if(e.persisted){load();render()}});
})();

;(()=>{
 const share=document.querySelector('[data-product-share]');
 if(!share)return;
 const page=new URL(document.querySelector('link[rel=canonical]')?.href||location.href);
 page.hash='';
 if(document.body.hasAttribute('data-demo'))page.search='';
 if(page.protocol==='file:')page.href='https://renyross.github.io/MES-COMPAGNONS-CHERIS/'+page.pathname.split('/').pop();
 const title=document.querySelector('h1')?.textContent.trim();
 const photo=document.querySelector('.photo-options [aria-current] img,.woocommerce-product-gallery img');
 const media=new URL(photo?.getAttribute('src')||'',page).href;
 const targets=[
  ['https://www.facebook.com/sharer/sharer.php',{u:page.href}],
  ['https://twitter.com/intent/tweet',{text:title,url:page.href}],
  ['https://www.pinterest.com/pin/create/button/',{url:page.href,media,description:title}]
 ];
 share.querySelectorAll('a').forEach((a,i)=>a.href=targets[i][0]+'?'+new URLSearchParams(targets[i][1]));
 share.querySelector('[data-instagram]').onclick=async()=>{
  if(navigator.share){
   try{await navigator.share({title,url:page.href});return;}
   catch(error){if(error.name==='AbortError')return;}
  }
  await share.querySelector('[data-copy-product]').onclick();
  if(share.querySelector('output').textContent==='Lien copié')share.querySelector('output').textContent='Lien copié à coller dans Instagram';
 };
 share.querySelector('[data-copy-product]').onclick=async()=>{
  const status=share.querySelector('output');
  try{await navigator.clipboard.writeText(page.href);status.textContent='Lien copié';}
  catch{status.textContent=page.href;}
 };
 share.hidden=false;
})();
