window.mccAnswers=(widget,bubble)=>{
 const {home,shop,contact,gift,demo}=widget.dataset;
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
 [/^(?:et )?(?:les )?delais$|combien de temps.*(?:arriv|recevoir)/,'Expédition sous 24 à 48 h (hors week-ends et jours fériés), puis livraison en 8 à 15 jours ouvrés. Ces délais sont donnés à titre indicatif et peuvent varier en fonction des transporteurs ou de circonstances exceptionnelles (périodes de fêtes, grèves, crises sanitaires…).','livraison'],
 [/colis.*(perdu|endommage|abime|manquant)|livre.*pas recu|defect|abime|non conforme|casse|erreur de produit/,'Contactez le service client avec le numéro de commande et les articles concernés. Des photos peuvent aider. Ne saisissez pas vos coordonnées ici.','contact'],
 [/plusieurs colis|partie de ma commande|incomplet|manque.*article/,'Les articles peuvent arriver séparément. Vérifiez les différents numéros de suivi dans vos e-mails d’expédition. Si le délai annoncé est dépassé, contactez-nous.','suivre-ma-commande'],
 [/annul|modifier.*commande|changer.*adresse|erreur.*adresse|retard|jamais recu|pas recu/,'Contactez-nous rapidement au '+phone+' avec votre numéro de commande. Une modification dépend de l’avancement de la préparation. Je ne peux pas intervenir sur votre commande.','contact'],
 [/suivi|suivre|tracking|\bou .*?(?:ma commande|mon colis)|numero de commande|statut.*commande/,'Le numéro de commande figure dans l’e-mail de confirmation. Le lien de suivi arrive à l’expédition. '+(preview?'Le suivi en ligne est désactivé dans cette démo.':'Sur la page de suivi, utilisez ce numéro et votre adresse e-mail d’achat.')+' Je n’ai pas accès aux dossiers clients.','suivre-ma-commande'],
 [/frais.*retour|qui.*paie.*retour|retour.*(gratuit|payant|cout)/,'En cas de changement d’avis, les frais de retour sont à votre charge. Pour une erreur ou un article non conforme, contactez-nous avant le renvoi.',returns],
 [/rembours/,'En cas de rétractation, le remboursement est prévu sous 14 jours après notification. Il peut être différé jusqu’à réception des biens ou d’une preuve d’expédition. Pour le retour commercial, comptez 14 jours après réception et vérification.',returns],
 [/echange|echanger/,'Indiquez au service client le modèle et la taille ou le coloris souhaité. L’échange dépend des disponibilités.',returns],
 [/retour|renvoy|renvoi|changer d avis|retract/,'Vous avez 14 jours après réception pour vous rétracter, puis 14 jours pour renvoyer les articles. La boutique propose aussi un retour commercial jusqu’à 30 jours sous conditions. Les articles personnalisés peuvent être exclus. Contactez-nous avant le renvoi.',returns],
 [/belgique|suisse|canada|outre mer|etranger|international|quels pays|livrez vous en|zone de livraison/,'La boutique livre actuellement en France métropolitaine. Vérifiez les destinations proposées avant de valider votre commande.','livraison'],
 [/livr|expedi|envoi|frais de port|delai de preparation/,'Expédition sous 24 à 48 h (hors week-ends et jours fériés), puis livraison en 8 à 15 jours ouvrés. Livraison suivie à 4,90 €, offerte dès 75 € après réductions.','livraison'],
 [/garantie|vice cache/,'La garantie légale de conformité est de deux ans. La garantie des vices cachés est également prévue. Consultez les articles 21 et 22 des CGV.',terms],
 [/cadeau|offrir|imprim/,'Choisissez 25, 50, 100 ou 200 € ou un montant libre. Ouvrez « Personnaliser l’aperçu » pour ajouter un prénom, un message et imprimer la carte. C’est un spécimen sans valeur d’achat.',gift||shop,'Carte cadeau'],
 [/newsletter|club|abonn|lettre|inscri.*offre/,'Consultez les avantages du Club des Compagnons. Le formulaire se trouve en bas de page. Les inscriptions sont en démonstration.','home'],
 [/promo|reduc|apresnoel|remise|coupon|code avantage|pack|offre|soldes/,'Consultez les conditions et les dates des offres en cours sur la page Nos offres.','offres'],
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
 [/contact|telephone|appeler|mail|humain|conseiller|adresse|sav\b|service client|joindre/,'Vous pouvez appeler le '+phone+'. Le service client vise une réponse sous 24 heures ouvrées. Ne transmettez pas de données personnelles dans ce chat.','contact'],
 [/instagram|facebook|tiktok|youtube|pinterest|reseaux sociaux|partager/,'Les profils sont dans « Nous suivre » en bas de page. Sur une fiche produit, utilisez les icônes de partage ou « Copier le lien ».','home'],
 [/langue|anglais|espagnol|devise/,'Utilisez le sélecteur de langue du menu. Les prix sont affichés en euros.','home'],
 [/image|zoom|photo|carrousel|carousel|variante|coloris|couleur|modele/,'Sélectionnez une vignette pour changer de modèle. Cliquez sur une photo pour l’agrandir et utilisez les flèches ou balayez la galerie.',shop,'Boutique'],
 [/entretien|lavage|laver|netto|matiere|materiau|composition/,'Sous la galerie, ouvrez « Matériaux & finitions » ou « Entretien ». Si la composition n’est pas précisée, demandez confirmation avant achat. Respectez les instructions de l’étiquette.','contact'],
 [/\bavis\b|fictif|note\b|etoile/,'Les avis se trouvent en bas des fiches produits.'+(preview?' Les avis de démonstration sont fictifs.':''),'conditions-generales-utilisation'],
 [/faq|centre d aide/,'Dans la FAQ, tapez un mot comme « taille » ou « retour » pour filtrer les questions.','faq'],
 [/catalogue|collection|recherche|filtre|trier|tri\b|page suivante|compare/,'Ouvrez la loupe pour rechercher un produit. Dans la boutique, filtrez par taille, couleur ou univers, puis utilisez « En vedette » pour changer le tri. « Tout effacer » réinitialise les filtres.',shop,'Boutique']
 ];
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
  if(!q)return bubble('Pouvez-vous préciser votre question ?');
  if(/@|(?:\d[ .-]?){8}/.test(raw))return bubble('Pour votre confidentialité, ne partagez pas de coordonnées ou de numéro personnel ici. Utilisez la page de contact.',false,[link('contact')]);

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
   if(price&&item&&preview)answers.push(item.textContent.trim()+' · '+(Number(item.dataset.cents)/100).toLocaleString('fr-FR',{style:'currency',currency:'EUR'})+' (prix de démonstration).');
   else if(!stock)answers.push(tip);
   if(pages['guide-'+slug])links.set(pages['guide-'+slug],'Lire le guide');
  }
  if(stock)answers.push('Je ne peux pas confirmer le stock en direct. Contactez la boutique pour vérifier une référence.');
  if(price&&!preview&&hits.length)answers.push('Consultez la fiche pour vérifier le prix actuel.');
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
 return ask;
};
