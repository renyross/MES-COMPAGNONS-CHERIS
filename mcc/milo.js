(()=>{
 const host=document.getElementById('milo');
 if(!host||host.shadowRoot)return;
 const base=document.currentScript.src;
 const files=JSON.parse(host.dataset.files||'{}');
 const asset=name=>new URL(files[name]||name,base).href;
 host.style.position='fixed';
 const {shop,home,phone,demo}=host.dataset, pages=JSON.parse(host.dataset.pages);
 const root=host.attachShadow({mode:'open'});
 const avatar='<img width="72" height="72" src="'+asset('assets/milo.jpeg')+'" alt="" decoding="async">';
 const welcome="Moi, c'est Milo, votre assistant virtuel chez Mes Compagnons Chéris. Comment puis-je vous aider aujourd'hui ?";
 const actions=[
  ['Suivre ma commande','M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 5 9-5M12 12v9M8 5l9 5'],
  ['Choisir la bonne taille','M2 16L16 2l6 6L8 22z M6 12l3 3m1-7 3 3m1-7 3 3'],
  ['Trouver un accessoire','M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6'],
  ['Livraison et retours','M2 17V5h12v12H7m7-9h4l4 5v4h-2M7 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0m13 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0'],
  ['Recevoir mon guide gratuit','M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14'],
  ['Contacter le service client','M3 13v-2a9 9 0 0 1 18 0v6q0 4-8 4M3 11h4v7H5a2 2 0 0 1-2-2zM21 11h-4v7h4z']
 ];
 const labels=['Suivi de commande','Guide des tailles','Accessoires','Livraison et retours','Guide gratuit','Service client'];
 root.innerHTML=`<link rel="stylesheet" href="${files['milo.css']||asset('milo.css?v=2')}">
 <div class="hint">Besoin d'une patte ?<button aria-label="Masquer la bulle">×</button></div>
 <button class="launch" aria-label="Discuter avec Milo" aria-controls="chat" aria-expanded="false">${avatar}</button>
 <section id="chat" role="dialog" aria-label="Milo, votre assistant virtuel" inert>
 <header><a class="account">Se connecter</a><button class="expand" aria-label="Agrandir" aria-pressed="false">⤢</button><button aria-label="Réduire">−</button><button aria-label="Fermer et effacer la conversation">×</button></header>
 <main><div class="intro"><div><b>Bonjour !</b>${welcome}</div><div class="mascot">${avatar}</div></div><div class="choices">${actions.map(([name,d],i)=>`<button title="${name}" ${i>=3?"hidden":""}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${d}"/></svg>${labels[i]}</button>`).join('')}<button class="more" aria-label="Plus de questions">••• Plus</button></div>
 <div role="log" aria-live="polite"></div><div class="dots" hidden role="status" aria-label="Milo prépare sa réponse"><i></i><i></i><i></i></div></main>
 <footer><small>Ne partagez aucune donnée personnelle. <a>Confidentialité</a></small>
 <form><input aria-label="Votre question" maxlength="500" required placeholder="Posez votre question…" autocomplete="off"><button aria-label="Envoyer">↑</button></form></footer></section>`;
 const $=s=>root.querySelector(s),launch=$('.launch'),panel=$('section'),log=$('[role=log]'),main=$('main'),input=$('input'),dots=$('.dots');
 $('small a').href=pages['politique-de-confidentialite'];
 $('.account').href=pages.compte;
 $('.expand').onclick=e=>{
  const wide=panel.classList.toggle('wide');
  showOptions(false);
  main.scrollTop=0;
  e.currentTarget.setAttribute('aria-pressed',String(wide));
  e.currentTarget.setAttribute('aria-label',wide?'Rétablir':'Agrandir');
 };
 function track(name){
  if((host.analyticsAllowed?.()??window.mccConsent?.().analytics)!==true)return;
  if(typeof window.gtag==='function')window.gtag('event','chatbot_'+name);
  else if(Array.isArray(window.dataLayer))window.dataLayer.push({event:'chatbot_'+name});
 }
 host.addEventListener('milo:conversion',()=>track('conversion'));
 let generation=0,controller,ready,ask;
 function toggle(on,reset=false){
  host.toggleAttribute('data-open',on);
  launch.setAttribute('aria-expanded',String(on));
  panel.inert=!on;
  if(reset){
   showOptions(false);
   generation++;controller?.abort();log.replaceChildren();dots.hidden=true;
   ask=null;input.value='';main.scrollTop=0;
  }
  (on?$('header [aria-label=Réduire]'):launch).focus({preventScroll:true});
  track(on?'open':'close');
  place();
 }
 host.openChat=()=>toggle(true);
 launch.onclick=()=>toggle(panel.inert);
 $('.hint button').onclick=()=>{$('.hint').hidden=true;launch.focus({preventScroll:true})};
 $('header [aria-label=Réduire]').onclick=()=>toggle(false);
 $('header button:last-child').onclick=()=>toggle(false,true);
 root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.inert){e.stopPropagation();toggle(false)}});
 const eventFor=url=>url===pages['suivre-ma-commande']?'order_tracking':url===pages.contact||url.startsWith('tel:')?'contact_support':url===shop||/collection-|produit-|family=/.test(url)?'product_click':null;
 function say(text,mine=false,links=[]){
  const node=document.createElement('p');node.textContent=text;
  if(mine)node.className='mine';
  for(const [url,label] of links){
   if(!url||!(/^(https?:|tel:)/.test(new URL(url,location.href).protocol)||location.protocol==='file:'&&new URL(url,location.href).protocol==='file:'))continue;
   const a=document.createElement('a');a.href=url;a.textContent=label;
   a.onclick=()=>{const name=eventFor(url);if(name)track(name);toggle(false)};
   node.append(a);
  }
  log.append(node);
  main.scrollTop=Math.min(main.scrollHeight-main.clientHeight,node.offsetTop-12);
 }
 const contact=[pages.contact,'Nous contacter'],guides=[pages.guides||home+'#guides','Consulter les guides gratuits'];
 function quick(i){
  const ebook=host.dataset.ebook;
  const replies=[
   [demo==='yes'?'Le suivi en ligne est indisponible sur cette version. Utilisez le lien reçu par e-mail ou contactez la boutique.':'Ouvrez la page de suivi pour vérifier votre commande. Ne saisissez aucun identifiant dans ce chat.',[[pages['suivre-ma-commande'],'Suivre ma commande'],contact]],
   ['Quel accessoire souhaitez-vous ajuster ? Consultez le guide puis comparez les mesures au tableau du modèle.',[[pages['guide-harnais'],'Harnais'],[pages['guide-colliers'],'Colliers'],[pages['guide-couchages'],'Couchages']]],
   ['Indiquez le type d’accessoire recherché dans le chat ou parcourez la boutique.',[[shop,'Voir les accessoires'],[pages.collections||home+'#collections','Explorer les collections']]],
   ['Consultez les délais indicatifs et les démarches pour retourner un article.',[[pages.livraison,'Expédition et livraison'],[pages['retours-remboursements'],'Retours et remboursements']]],
   [ebook?'Voici votre guide gratuit.':'Le livre numérique n’est pas encore disponible au téléchargement. Nos guides gratuits sont consultables en ligne.',[ebook?[ebook,'Télécharger le guide']:guides]],
   ['Pour échanger avec notre équipe, choisissez un moyen de contact.',[contact,['tel:'+phone.replace(/ /g,''),phone]]]
  ];
  if(i===4)track('ebook_click');
  say(replies[i][0],false,replies[i][1]);
 }
 function load(name){
  return new Promise((resolve,reject)=>{
   const s=document.createElement('script');s.src=asset(name);s.onload=resolve;s.onerror=reject;document.head.append(s);
  });
 }
 async function respond(raw,id,signal){
  const q=raw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  if(/intoxic|poison|medec|plaie|fractur|fievre|touss|diarr|puces|\btiques?\b|convuls|vaccin|saigne|gratte|veterin|malad|vom|diarr|toxiqu|aval[eé]|empoison|bless|douleur|souffr|sang|medicam|vaccin|boite\b|sante|demange|respir|symptom|a mal|traitement|urgence|mange plus/.test(q))return say('Pour une question de santé, consultez un vétérinaire. En cas d’urgence, contactez immédiatement un service vétérinaire de garde.');
  if(/ebook|e-book|guide gratuit/.test(q))return quick(4);
  if(/suiv.*commande|statut.*commande|mon colis/.test(q))return quick(0);
  if(/livraison et retours/.test(q))return quick(3);
  if(/service client|contacter/.test(q))return quick(5);
  if(q.length>=4&&!/prix|stock|disponib/.test(q)){
   const items=[...document.querySelectorAll('#lookup>a[data-cents]')].filter(a=>a.textContent.toLowerCase().includes(raw.toLowerCase())).slice(0,3);
   if(items.length)return say('Voici les fiches correspondantes.',false,items.map(a=>[a.href,a.textContent.trim()]));
  }
  if(typeof host.answer==='function'){
   const reply=await host.answer(raw,{signal});
   if(id!==generation)return;
   if(reply?.text&&Object.hasOwn(pages,reply.source))return say(reply.text,false,[[pages[reply.source],'Consulter la source']]);
  }
  ready??=Promise.all([window.mccHelp||load('help-data.js'),window.mccAnswers||load('milo-answers.js')]);
  await ready;
  if(id!==generation)return;
  ask??=window.mccAnswers(host,say);
  ask(raw);
 }
 async function send(raw,i){
  if(!raw||!dots.hidden)return;
  track('message_sent');
  if(/@|(?:\d[ .-]?){6}|mot de passe|commande\s*#?\d/i.test(raw))return say('Gardez vos informations personnelles confidentielles. Utilisez le formulaire dédié.',false,[contact,[pages['suivre-ma-commande'],'Suivi']]);
  say(raw,true);dots.hidden=false;main.scrollTop=main.scrollHeight;
  const id=generation;
  controller=new AbortController();
  try{
   await new Promise(resolve=>setTimeout(resolve,300));
   if(id!==generation)return;
   if(i!==undefined)quick(i);else await respond(raw,id,controller.signal);
  }catch{
   ready=null;
   if(id===generation)say('Je ne peux pas répondre pour le moment. Voici où trouver de l’aide.',false,[[pages.faq,'Questions fréquentes'],contact]);
  }finally{if(id===generation)dots.hidden=true}
 }
 const options=[...root.querySelectorAll('.choices button:not(.more)')];
 const more=$('.more');
 function showOptions(second){
  const wide=panel.classList.contains('wide');
  more.hidden=wide;
  options.forEach((b,i)=>{
   b.hidden=!wide&&(i>=3)!==second;
   b.lastChild.textContent=wide?actions[i][0]:labels[i];
  });
  more.textContent=second?'← Retour':'••• Plus';
  more.setAttribute('aria-label',second?'Questions principales':'Plus de questions');
 }
 more.onclick=()=>showOptions(!options[0].hidden);
 options.forEach((b,i)=>b.onclick=()=>send(actions[i][0],i));
 $('form').onsubmit=e=>{e.preventDefault();if(!dots.hidden)return;send(input.value.trim());input.value='';input.focus()};
 const viewport=window.visualViewport;
 const blockers='.quick-buy,.basket-preview,.single_add_to_cart_button,.voucher-add,[data-cookie-banner],#cookie-banner,.cookie-banner,.fixed-menu';
 let frame;
 function place(){
  if(frame)return;
  frame=requestAnimationFrame(()=>{
   frame=0;
   const height=viewport?.height||innerHeight;
   const keyboard=Math.max(0,innerHeight-height-(viewport?.offsetTop||0));
   host.style.setProperty('--vh',height+'px');
   host.style.setProperty('--keyboard',keyboard+'px');
   let lift=0;
   const r=launch.getBoundingClientRect();
   const left=$('.hint').getBoundingClientRect().left||r.left;
   for(const el of document.querySelectorAll(blockers)){
    const b=el.getBoundingClientRect();
    if(b.right>left&&b.left<r.right&&b.bottom>innerHeight-Math.max(100,lift+100)&&b.top<innerHeight-8)lift=Math.max(lift,innerHeight-b.top+10);
   }

   host.style.setProperty('--lift',Math.min(lift,height-76)+'px');
  });
 }
 for(const evt of ['resize','scroll']){
  window.addEventListener(evt,place,{passive:true});viewport?.addEventListener(evt,place);
 }
 const observer=new ResizeObserver(place);
 observer.observe(launch);
 document.querySelectorAll(blockers).forEach(el=>observer.observe(el));
 const additions=new MutationObserver(records=>{
  for(const record of records)for(const el of record.addedNodes){
   if(el.matches?.(blockers)){observer.observe(el);place()}
  }
 });
 additions.observe(document.body,{childList:true});
 try{if(!sessionStorage.getItem('milo-seen')){host.setAttribute('first','');sessionStorage.setItem('milo-seen','1')}}catch{}
 place();
})();
