const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{alert("Sauvegarde impossible sur ce navigateur")}};
const pick=a=>a[Math.random()*a.length|0];

const CATS={'R&B':['Dadju','Alicia Keys','RnBoi','Beyoncé','Usher','Aaliyah','Tayc','SZA','Chris Brown','Mariah Carey'],
'Pop':['Michael Jackson','Ariana Grande','Rihanna','Adele','Bruno Mars','The Weeknd','Queen','Indila','Jason Derulo','Dua Lipa','Billie Eilish','Angèle','Taylor Swift'],
'Pop urbaine':['Aya Nakamura','Gims','Tiakola','Théodora','L2B','Mauvais Djo','Vitaa','Slimane','Amel Bent'],
'Zouk':['Cherry Pie','Kassav','Slaï','Perle Lama','Thierry Cham','Fanny J'],
'Rap':['Youssoupha','Ninho','Rohff','Booba','Niska','Jay-Z','Jul','SCH','Damso','Diam\'s'],
'Afro':['Burna Boy','Wizkid','Tyla','Rema','Fally Ipupa','Davido','Ayra Starr'],
'Soul':['Sade','Aretha Franklin','Marvin Gaye','Amy Winehouse','Stevie Wonder'],
'Funk':['James Brown','Prince','Kool & The Gang','Earth, Wind & Fire'],
'Disco':['Daft Punk','Donna Summer','Bee Gees','ABBA','Chic'],
'International':['Shakira','Stromae','Bad Bunny','BTS','Céline Dion','Angélique Kidjo']};
const ALL=[...new Set(Object.values(CATS).flat())];

let chars=load('msa_chars',null)||[
{n:'Lina',perso:'timide, sensible et romantique',skin:'#c98b66',hair:'#2b1b17',style:0,top:'#ffb3d1',cloth:0,expr:'timide'},
{n:'Sami',perso:'drôle, énergique et extraverti',skin:'#8d5a3b',hair:'#120d0b',style:1,top:'#ffb020',cloth:1,expr:'joie'},
{n:'Noé',perso:'mystérieux, calme et réservé',skin:'#f0c4a0',hair:'#3d3a55',style:2,top:'#27305f',cloth:2,expr:'neutre'},
{n:'Maya',perso:'ambitieux, indépendant et déterminé',skin:'#6e422c',hair:'#4a1f14',style:3,top:'#9b5cff',cloth:2,expr:'neutre'},
{n:'Alex',perso:'impulsif, jaloux et émotionnel',skin:'#e0a780',hair:'#a5431f',style:4,top:'#d63a55',cloth:0,expr:'colère'}];
let films=load('msa_films',[]),song=load('msa_song',null),cast=[0,1],universe='Romance',current=null,tempo=100;

function go(p,a){stopFilm();({home,library,artist,songPage,studio,cast:castPage,edit,player,gallery}[p])(a);scrollTo(0,0)}

function home(){app.innerHTML=`<h1>🎬 MUSIC STORY AI</h1><p class="s">UNE CHANSON, UNE HISTOIRE, UN FILM</p>
<input id="q" placeholder="🔍 Artiste ou titre"><div class="row"><button class="main" id="s">Rechercher</button><button onclick="go('library')">DÉCOUVRIR</button><button class="main" onclick="go('studio')">CRÉER MON FILM</button></div>
<h2>Artistes populaires</h2><div class="grid">${['Aya Nakamura','Dadju','Michael Jackson','Beyoncé','Tiakola','The Weeknd'].map(artBtn).join('')}</div>
<h2>Derniers mini-films</h2>${films.slice(0,3).map(filmCard).join('')||'<p class="s">Aucun film pour le moment.</p>'}
<h2>Ma bibliothèque</h2><button onclick="go('gallery')">Ouvrir (${films.length})</button>`;
$('#s').onclick=()=>$('#q').value.trim()&&go('artist',{term:$('#q').value.trim(),free:true});
$('#q').onkeydown=e=>e.key=='Enter'&&$('#s').click()}
const artBtn=n=>`<button class="art" data-a="${esc(n)}">🎤<br><b>${esc(n)}</b></button>`;
app.addEventListener('click',e=>{const a=e.target.closest('[data-a]');if(a)go('artist',{term:a.dataset.a});const f=e.target.closest('[data-f]');if(f){current=films.find(x=>x.id==f.dataset.f);go('player')}});

function library(cat){const list=cat?CATS[cat]:ALL;app.innerHTML=`<h2>Bibliothèque musicale</h2><input id="q" placeholder="Filtrer les artistes">
<div class="row">${['Tous',...Object.keys(CATS)].map(c=>`<button data-c="${c}" class="${(cat||'Tous')==c?'on':''}">${c}</button>`).join('')}</div><div class="grid" id="g">${list.map(artBtn).join('')}</div>`;
app.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>library(b.dataset.c=='Tous'?null:b.dataset.c));
$('#q').oninput=e=>$('#g').innerHTML=list.filter(n=>norm(n).includes(norm(e.target.value))).map(artBtn).join('')}

const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function itunes(term){return new Promise((ok,ko)=>{const cb='cb'+Date.now(),s=document.createElement('script');
const end=()=>{clearTimeout(t);s.remove();window[cb]=()=>{}};const t=setTimeout(()=>{end();ko()},12000);
window[cb]=d=>{end();ok(d.results||[])};s.onerror=()=>{end();ko()};
s.src=`https://itunes.apple.com/search?term=${encodeURIComponent(term)}&country=FR&media=music&entity=song&limit=100&callback=${cb}`;document.body.append(s)})}

async function artist({term,free}){app.innerHTML=`<h2>${esc(term)}</h2><p class="s" id="st">Recherche des titres…</p><div id="l"></div>`;
const box=$('#l');let r;try{r=await itunes(term)}catch{if(box.isConnected)$('#st').textContent='Catalogue inaccessible. Vérifie ta connexion puis réessaie.';return}
if(!box.isConnected)return;
const rx=new RegExp('(^|[^a-z0-9])'+norm(term).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'($|[^a-z0-9])'),seen=new Set;
r=r.filter(x=>(free||rx.test(norm(x.artistName)))&&!/karaoke|tribute|cover|instrumental|remix/i.test(x.trackName+x.artistName+x.collectionName)&&!seen.has(norm(x.trackName))&&seen.add(norm(x.trackName)));
if(!r.length){$('#st').textContent='Aucun titre trouvé. Essaie une autre orthographe dans la recherche.';return}
const songs=r.map(x=>({id:x.trackId,title:x.trackName,artist:x.artistName,img:(x.artworkUrl100||'').replace('100x100','400x400'),apple:x.trackViewUrl}));
const show=()=>{box.innerHTML=[...songs].sort(()=>Math.random()-.5).slice(0,12).map(s=>`<button class="song" data-i="${s.id}"><img src="${esc(s.img)}" alt=""><span><b>${esc(s.title)}</b><br><small>${esc(s.artist)}</small></span></button>`).join('');
box.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>choose(songs.find(s=>s.id==b.dataset.i)))};
$('#st').innerHTML='Titres et pochettes : catalogue Apple iTunes.<br><span class="row"><button id="ai" class="main">✨ Choisis pour moi</button><button id="re">🔄 Autre sélection</button></span>';
$('#ai').onclick=()=>choose(pick(songs));$('#re').onclick=show;show()}
function choose(s){song=s;save('msa_song',s);go('songPage')}

function songPage(){if(!song)return library();const links=load('msa_sp',{}),id=links[song.id];
app.innerHTML=`<img class="cover" src="${esc(song.img)}" alt="pochette"><h2 style="text-align:center">${esc(song.title)}<br><small>${esc(song.artist)}</small></h2>
<div class="card"><b>🎧 Écouter l'original</b><div class="row"><a class="btn main" target="_blank" rel="noopener" href="https://open.spotify.com/search/${encodeURIComponent(song.title+' '+song.artist)}">Ouvrir dans Spotify</a>${song.apple?`<a class="btn" target="_blank" rel="noopener" href="${esc(song.apple)}">Apple Music</a>`:''}</div>
${id?`<iframe src="https://open.spotify.com/embed/track/${id}" width="100%" height="152" style="border:0;border-radius:12px" allow="encrypted-media"></iframe>`:''}
<p class="s">Lecteur Spotify dans l'appli (facultatif) : dans Spotify, Partager → Copier le lien, puis colle-le ici.</p><input id="sp" placeholder="https://open.spotify.com/…/track/…"><button id="ok">Ajouter le lecteur</button></div>
<p class="s">⚠️ La chanson originale synchronisée dans le film n'est pas disponible : il faut une licence des ayants droit.</p><div class="row"><button class="main" onclick="go('studio')">🎬 Créer le film</button></div>`;
$('#ok').onclick=()=>{const m=$('#sp').value.match(/track[\/:]([A-Za-z0-9]{22})/);if(!m)return alert('Colle un lien Spotify complet contenant /track/');links[song.id]=m[1];save('msa_sp',links);songPage()}}

/* HISTOIRES : modèles écrits, assemblés au hasard. {A} {B} = personnages */
const U={
'Romance':['parc','love',1,["{A} croise le regard de {B}|{A} trouve un mot doux de {B}","{B} laisse tomber un carnet, {A} le ramasse|{A} et {B} s'abritent sous le même parapluie","Sur la dernière page : un portrait de {A}|{B} tend un écouteur à {A}","Le cœur battant, {A} avoue tout|Les mains se frôlent, puis se serrent","Et {B} souriait depuis le début|Demain, même heure, même banc"],["{A} écrit une lettre sans destinataire","Une fleur attend sur le banc","Un message : « Je pense à toi »","{A} ose enfin répondre","La réponse arrive : « Retourne-toi »"]],
'Amour compliqué':['café','triste',-1,["{A} attend {B} depuis une heure|{A} relit les messages de {B}","{B} arrive, distrait par son téléphone|{B} annonce un départ pour l'étranger","« Tu ne m'écoutes plus » dit {A}|{A} cache sa peine derrière un sourire","{B} retient la main de {A}|Personne n'ose dire « reste »","Un billet de train pour deux|Et si on essayait quand même ?"],["{A} hésite devant un message","Écrire, effacer, recommencer","Une vieille photo tombe du livre","{A} choisit enfin de penser à soi","Le téléphone sonne…"]],
'Rupture':['chambre','triste',-2,["{A} range les souvenirs de {B}|Un dernier rendez-vous entre {A} et {B}","Une photo glisse d'un carton|{B} rend les clés en silence","« C'est fini », murmure {B}|La dispute éclate","{A} fond en larmes|{B} se retourne une dernière fois","{A} ouvre la fenêtre : un nouveau jour|La photo reste, le cœur avance"],["{A} vide une boîte de souvenirs","Chaque objet raconte hier","Un dernier message à supprimer","Les larmes coulent enfin","Le soleil entre : on respire"]],
'Jalousie':['club','colère',-1,["{A} voit {B} rire avec quelqu'un|{A} découvre une story de {B}","L'imagination de {A} s'emballe|{A} suit {B} à travers la ville","« C'était qui ? » explose {A}|{A} confronte {B} devant tout le monde","{B} montre la vérité : une surprise préparée|{B} part, blessé par le doute","La surprise était pour {A}|Faire confiance, ça s'apprend"],["{A} fait défiler des photos","Une image fait mal","{A} écrit un message furieux","Puis s'arrête et respire","Message effacé. Victoire."]],
'Amitié':['parc','joie',2,["{A} retrouve {B} après les cours|{B} appelle {A} en urgence","{B} a un projet complètement fou|{A} avoue avoir le moral à zéro","Tout part de travers|{B} organise une journée spéciale","Fou rire impossible à arrêter|« Je serai toujours là »","Selfie ! La bande pour la vie|Une promesse : jamais sans toi"],["{A} retrouve un bracelet d'amitié","Les souvenirs reviennent","{A} appelle un vieil ami","« Tu m'as manqué »","On sonne à la porte : surprise !"]],
'Trahison':['ville','colère',-3,["{A} confie un secret à {B}|{A} et {B} préparent un grand projet","{B} parle trop|{B} signe seul de son côté","{A} entend le secret répété partout|{A} découvre la vérité","« Je te faisais confiance »|{B} baisse les yeux","Un mot d'excuse sous la porte|{A} avance, plus fort qu'avant"],["{A} reçoit une capture d'écran","Quelqu'un a menti","La preuve est là","{A} ferme la porte à ce mensonge","Un nouveau départ commence"]],
'Tristesse':['chambre','triste',1,["{A} regarde la pluie tomber|{B} remarque le silence de {A}","{A} ne répond plus à personne|{B} frappe à la porte","{B} s'assoit sans rien demander|{A} laisse enfin entrer {B}","Les mots sortent avec les larmes|{A} pleure sur l'épaule de {B}","Un premier sourire, tout petit|La pluie s'arrête"],["{A} reste sous la couette","La journée paraît immense","Une chanson sort de la radio","{A} laisse couler ses larmes","Et ouvre les rideaux"]],
'Nostalgie':['toit','neutre',1,["{A} retrouve une vieille cassette|{A} revient au quartier avec {B}","Les souvenirs d'enfance remontent|{B} sort une boîte cachée autrefois","Un film d'anniversaire oublié|Dedans : deux dessins et une promesse","{A} a les yeux qui brillent|« On avait juré de ne jamais changer »","Une nouvelle photo, même pose|La promesse tient toujours"],["{A} ouvre un album poussiéreux","Une odeur, une époque","Une voix d'autrefois sur un vieux message","L'émotion serre la gorge","{A} écrit à son futur"]],
'Fête':['club','joie',2,["{A} hésite sur sa tenue|{B} débarque chez {A}","{B} entraîne {A} vers la soirée|La salle est encore vide","Coupure de courant !|La piste s'enflamme","{A} ose danser au milieu|Tout le monde crie le nom de {A}","Le soleil se lève, on danse encore|Pizza à 6 h du matin"],["{A} monte le son","La chambre devient scène","Le miroir est son public","Saut sur le lit, lumières folles","Les voisins frappent… puis dansent"]],
'Mystère':['ville','surprise',1,["{A} reçoit une enveloppe sans nom|{A} et {B} voient une lumière étrange","Une clé et une adresse|Un symbole apparaît sur les murs","{B} reconnaît l'écriture|La clé ouvre une porte oubliée","Derrière : leurs propres portraits|Quelqu'un les observait","La signature : « à bientôt »|La dernière lettre porte le nom de {B}"],["{A} trouve une clé inconnue","Une porte au bout de la rue","Des bougies déjà allumées","Un miroir bouge tout seul","Sur la table : une photo de demain"]],
'Suspense':['ville','surprise',1,["{A} a 30 secondes pour agir|{A} perd la trace de {B}","Des pas résonnent derrière|Un dernier message : « Vite »","Les lumières s'éteignent|{A} court à travers la ville","{A} ouvre la porte en tremblant|Une ombre approche","« Joyeux anniversaire ! »|C'était {B}… avec un parapluie"],["{A} entend un bruit la nuit","Ça vient du couloir","Le bruit se rapproche","{A} allume d'un coup","C'était un chat affamé"]],
'Réussite personnelle':['studio','joie',2,["{A} s'entraîne tard le soir|{A} révèle un rêve à {B}","Premier refus, moral en baisse|{B} trouve un concours","{A} monte sur scène|Le trac paralyse {A}","{B} crie : « Tu peux le faire ! »|{A} donne tout","La salle se lève|Ce n'est que le début"],["{A} a un rêve immense","Les refus s'accumulent","Une dernière tentative","{A} donne tout","Le téléphone sonne : « C'est oui »"]]};
function makeStory(){const names=cast.map(i=>chars[i].n),[setting,mood,,group,solo]=U[universe];
const beats=(names.length>1?group:solo).map(b=>pick(b.split('|')).replace(/\{A\}/g,names[0]).replace(/\{B\}/g,names[1]));
if(names[2])beats[1]+=`. ${names[2]} observe de loin`;if(names[3])beats[3]+=`. ${names[3]} accourt`;
return{universe,setting,mood,beats}}

function studio(){const hint=song&&/love|amour|coeur|cœur/i.test(song.title)?'Romance':null;
app.innerHTML=`<h2>Créer mon film</h2><div class="card">🎵 ${song?`<b>${esc(song.title)}</b> · ${esc(song.artist)}`:'Aucune chanson choisie'}<div class="row"><button onclick="go('${song?'songPage':'library'}')">${song?'Voir la chanson':'Choisir une chanson'}</button></div></div>
<h2>Univers</h2><p class="s">Choisis celui qui correspond à la chanson.${hint?' Suggestion d’après le titre : '+hint:''}</p><div class="row">${Object.keys(U).map(u=>`<button data-u="${u}" class="${u==universe?'on':''}">${u}</button>`).join('')}<button id="rnd">✨ Au hasard</button></div>
<h2>Personnages (1 à 4)</h2><div class="row">${chars.map((c,i)=>`<button data-p="${i}" class="${cast.includes(i)?'on':''}">${esc(c.n)}</button>`).join('')}</div>
<p class="s">Le premier sélectionné a le rôle principal.</p><h2>Rythme de l'animation : <span id="tv">${tempo}</span></h2><input type="range" id="tp" min="60" max="180" value="${tempo}">
<div class="row"><button class="main" id="go">🎬 Générer l'histoire</button></div>`;
app.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{universe=b.dataset.u;studio()});
$('#rnd').onclick=()=>{universe=pick(Object.keys(U));studio()};
app.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const i=+b.dataset.p;if(cast.includes(i)){if(cast.length>1)cast=cast.filter(x=>x!=i)}else if(cast.length<4)cast.push(i);else alert('4 personnages maximum');studio()});
$('#tp').oninput=e=>{tempo=+e.target.value;$('#tv').textContent=tempo};
$('#go').onclick=()=>{if(!song)return alert('Choisis d’abord une chanson');current={id:Date.now(),song,tempo,cast:cast.map(i=>({...chars[i]})),...makeStory()};go('player')}}

/* PERSONNAGES */
const HAIR=['Longs','Afro','Court','Chignon','Mèches'],CLOTH=['Sweat','T-shirt','Veste'],EXPR=['neutre','joie','triste','colère','surprise','love','timide'];
function bonds(){const b={};films.forEach(f=>{const n=f.cast.map(c=>c.n),v=U[f.universe][2];for(let i=0;i<n.length;i++)for(let j=i+1;j<n.length;j++){const k=[n[i],n[j]].sort().join(' & ');b[k]=(b[k]||0)+v}});return Object.entries(b)}
function castPage(){app.innerHTML=`<h2>Mes personnages</h2><div class="grid">${chars.map((c,i)=>`<div class="card"><canvas width="200" height="220" id="c${i}"></canvas><b>${esc(c.n)}</b><p class="s">${esc(c.perso)}</p><button data-e="${i}">Modifier</button></div>`).join('')}</div><button class="main" id="new">+ Nouveau personnage</button>
<h2>Leurs relations</h2>${bonds().map(([k,v])=>`<div class="card">${esc(k)} : ${v>=4?'💞 inséparables':v>0?'😊 complices':v<0?'⚡ en froid':'🤝 réconciliés'}</div>`).join('')||'<p class="s">Elles évoluent avec les films sauvegardés.</p>'}`;
chars.forEach((c,i)=>{const x=$('#c'+i).getContext('2d');drawChar(x,c,100,330,1.3,c.expr,0,false)});
app.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>go('edit',+b.dataset.e));
$('#new').onclick=()=>{chars.push({n:'Perso '+(chars.length+1),perso:'curieux et rêveur',skin:'#b57a55',hair:'#221410',style:0,top:'#4ac6b7',cloth:0,expr:'joie'});save('msa_chars',chars);go('edit',chars.length-1)}}
function edit(i){const c={...chars[i]},sel=(k,a)=>`<select data-k="${k}">${a.map((v,j)=>`<option value="${k=='expr'?v:j}" ${c[k]==(k=='expr'?v:j)?'selected':''}>${v}</option>`).join('')}</select>`;
app.innerHTML=`<h2>Personnaliser</h2><canvas width="300" height="300" id="pv" style="max-width:260px;margin:auto"></canvas>
<label>Prénom<input data-k="n" maxlength="14" value="${esc(c.n)}"></label><label>Personnalité<input data-k="perso" maxlength="60" value="${esc(c.perso)}"></label>
<label>Coiffure${sel('style',HAIR)}</label><label>Vêtement${sel('cloth',CLOTH)}</label><label>Expression${sel('expr',EXPR)}</label>
<div class="row">Peau <input type="color" data-k="skin" value="${c.skin}">Cheveux <input type="color" data-k="hair" value="${c.hair}">Habit <input type="color" data-k="top" value="${c.top}"></div><button class="main" id="sv">Enregistrer</button>`;
const x=$('#pv').getContext('2d'),draw=()=>{x.clearRect(0,0,300,300);drawChar(x,c,150,450,1.8,c.expr,0,false)};
app.querySelectorAll('[data-k]').forEach(el=>el.oninput=()=>{const k=el.dataset.k;c[k]=k=='style'||k=='cloth'?+el.value:el.value;draw()});draw();
$('#sv').onclick=()=>{c.n=c.n.trim()||chars[i].n;chars[i]=c;save('msa_chars',chars);go('cast')}}

/* DESSIN 2D */
function el(x,a,b,rx,ry,c){x.fillStyle=c;x.beginPath();x.ellipse(a,b,rx,ry,0,0,7);x.fill()}
function rr(x,a,b,w,h,r,c){x.fillStyle=c;x.beginPath();x.roundRect(a,b,w,h,r);x.fill()}
function line(x,p,w,c){x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(p[0],p[1]);x.quadraticCurveTo(p[2],p[3],p[4],p[5]);x.stroke()}
function drawChar(x,c,px,py,s,expr,t,walk,talk){x.save();x.translate(px,py);x.scale(s,s);
const w=walk?Math.sin(t*9)*16:0,bob=Math.sin(t*tempoNow()/60*Math.PI*2)*2;
el(x,0,4,48,9,'#0006');line(x,[-12,-70,-14,-40,-14+w,-4],17,'#232946');line(x,[12,-70,14,-40,14-w,-4],17,'#232946');
el(x,-14+w,-3,14,8,'#eee');el(x,14-w,-3,14,8,'#eee');x.translate(0,bob);
if(c.style==0)rr(x,-48,-220,96,120,40,c.hair);if(c.style==4){el(x,-36,-170,20,48,c.hair);el(x,36,-170,20,48,c.hair)}
line(x,[-28,-128,-48,-100,-40-w/2,-72],14,c.top);line(x,[28,-128,48,-100,40+w/2,-72],14,c.top);el(x,-40-w/2,-70,8,8,c.skin);el(x,40+w/2,-70,8,8,c.skin);
rr(x,-31,-140,62,76,18,c.top);if(c.cloth==0){line(x,[-9,-130,-9,-115,-9,-105],3,'#fff');line(x,[9,-130,9,-115,9,-105],3,'#fff');rr(x,-20,-92,40,18,8,'#0002')}if(c.cloth==2){rr(x,-9,-138,18,72,4,'#f4f1ff');line(x,[-9,-138,-20,-120,-9,-105],4,'#0004')}
rr(x,-9,-154,18,20,5,c.skin);if(c.style==1)el(x,0,-204,60,56,c.hair);if(c.style==3)el(x,0,-240,22,20,c.hair);
el(x,0,-185,44,45,c.skin);
x.fillStyle=c.hair;x.beginPath();x.moveTo(-45,-185);x.bezierCurveTo(-52,-248,52,-248,45,-185);x.quadraticCurveTo(c.style==2?10:30,-222,-8,-214);x.quadraticCurveTo(-30,-208,-45,-185);x.fill();
line(x,[-25,-220,0,-236,24,-222],3,'#fff2');
const blink=(t%3.2)>3.05,happy=expr=='joie';
for(const d of[-1,1]){const ex=d*17,ey=-180;
if(blink||happy)line(x,[ex-9,ey,ex,ey+(happy?-10:4),ex+9,ey],3,'#1b1020');
else if(expr=='love'){x.fillStyle='#ff4f8b';x.font='24px sans-serif';x.textAlign='center';x.fillText('♥',ex,ey+8)}
else{const r=expr=='surprise'?13:11;el(x,ex,ey,10,r,'#fff');el(x,ex,ey+1,7,r-3,'#4b2a7a');el(x,ex,ey+1,3.5,5,'#10081c');el(x,ex+3,ey-4,3,3,'#fff');line(x,[ex-11,ey-8,ex,ey-16,ex+11,ey-8],3,'#1b1020')}
const tilt=expr=='colère'?7:expr=='triste'?-7:0;line(x,[ex-d*9,-199+tilt,ex,-202,ex+d*9,-199-tilt/2],3,c.hair);
if(expr=='timide'||expr=='love')el(x,d*28,-164,9,5,'#ff5c7a66');
if(expr=='triste'){const y=-168+(t*30%24);el(x,d*22,y,3,5,'#8fd3ff')}}
if(talk&&Math.sin(t*14)>0||expr=='surprise')el(x,0,-156,6,8,'#5b1a2a');
else line(x,[-10,-157,0,happy||expr=='love'?-145:expr=='triste'||expr=='colère'?-166:-153,10,-157],3,'#5b1a2a');
x.restore()}
function tempoNow(){return current?.tempo||tempo}
function background(x,set,t){const g=x.createLinearGradient(0,0,0,960),P={parc:['#ff9ac1','#5b3b8c','#1d4a3c'],ville:['#070b24','#3a1d63','#171526'],café:['#4a2838','#8a4f55','#2b1a1c'],chambre:['#101a3d','#35265f','#1d1430'],toit:['#1b1e55','#e07a8b','#2a2238'],club:['#12031f','#3b0a5c','#170a24'],studio:['#090914','#26204d','#3a2414']}[set];
g.addColorStop(0,P[0]);g.addColorStop(.75,P[1]);x.fillStyle=g;x.fillRect(-60,-60,660,1080);
if(set=='ville'||set=='toit'){el(x,430,140,48,48,'#fff3d6');for(let i=0;i<9;i++){const h=200+(i*97%260),a=i*64-30;rr(x,a,720-h,58,h,4,'#0d0c22');for(let k=0;k<h-40;k+=34)if((i+k)%3)rr(x,a+12,740-h+k,12,14,2,'#ffd27a')}}
if(set=='parc'){el(x,400,200,60,60,'#ffe2a8');for(const a of[50,480]){rr(x,a-12,500,24,230,6,'#4a2b25');el(x,a+Math.sin(t)*5,460,100,110,'#2f6b55')}rr(x,170,640,200,16,6,'#7a4a32');rr(x,185,656,12,60,3,'#333');rr(x,343,656,12,60,3,'#333')}
if(set=='chambre'||set=='café'){rr(x,150,180,240,250,12,'#e8ddff');rr(x,160,190,220,230,6,set=='café'?'#f0a070':'#1c2a5e');rr(x,265,190,8,230,0,'#e8ddff');for(let i=0;i<30;i++)rr(x,165+(i*53%205),190+((i*71+t*260)%215),2,13,1,'#bfe0ff88');
if(set=='café'){for(const a of[80,460]){line(x,[a,0,a,60,a,110],3,'#222');el(x,a,125,34,20,'#ffcf8a')}}else{rr(x,0,590,190,140,20,'#6b4a9c');rr(x,15,575,80,40,18,'#ffb3d1')}}
if(set=='club'||set=='studio'){for(let i=0;i<3;i++){x.fillStyle=['#ff3d9a33','#8f5cff44','#38d4ff33'][i];x.beginPath();x.moveTo(90+i*180,-20);const s=Math.sin(t*2+i*2)*160;x.lineTo(20+i*180+s,760);x.lineTo(190+i*180+s,760);x.fill()}el(x,270,110,40,40,'#ddd');for(let i=0;i<24;i++)el(x,(i*137%540),200+(i*89%400),3,3,'#fff'+(Math.sin(t*4+i)>0?'c':'2'))}
x.fillStyle=P[2];x.fillRect(-60,715,660,320)}

function wrap(x,text,y){const words=text.split(' '),L=[''];for(const w of words){if(x.measureText(L.at(-1)+w).width>440)L.push('');L[L.length-1]+=w+' '}
rr(x,28,y,484,L.length*36+28,20,'#07060ddd');x.fillStyle='#fff';x.textAlign='center';L.forEach((l,i)=>x.fillText(l.trim(),270,y+43+i*36))}
const TIMES=[0,5,12,20,27,30];
function frame(x,f,t){let i=TIMES.findIndex((v,k)=>t>=v&&t<TIMES[k+1]);if(i<0)i=4;const a=TIMES[i],p=(t-a)/(TIMES[i+1]-a);
x.save();const z=[1+.08*p,1.12,1+.15*p,1.22+.1*p,1.15-.15*p][i];x.translate(270,500);x.scale(z,z);x.translate(-270+[0,30*(.5-p),0,0,0][i],-500);
background(x,f.setting,t);const n=f.cast.length,gap=480/n;
const moods=['neutre',f.cast[0].expr,f.mood,f.mood=='joie'?'love':f.mood=='love'?'love':'triste',['Rupture','Trahison'].includes(f.universe)?'neutre':'joie'];
f.cast.forEach((c,k)=>{let px=30+gap*(k+.5);const walk=i==0&&p<.8||i==1&&k==1&&p<.5;if(i==0)px+=(k%2?1:-1)*(1-Math.min(p/.8,1))*350;if(i==3&&n>1&&k<2)px+=(k?-1:1)*Math.min(p*2,1)*gap*.12;
const e=k==0?moods[i]:i==4?moods[4]:i==2?'surprise':i==0?c.expr:'neutre';
drawChar(x,c,px,800,n>2?1.05:1.4,e,t+k*.7,walk,i>0&&i<4&&Math.floor(t/1.6)%n==k)});x.restore();
x.font='bold 27px system-ui';wrap(x,f.beats[i],800);
x.font='bold 22px system-ui';x.textAlign='center';x.fillStyle='#fff';x.shadowColor='#000';x.shadowBlur=8;x.fillText(`${f.song.title} · ${f.song.artist}`.slice(0,42),270,44);x.font='18px system-ui';x.fillText('MUSIC STORY AI · '+f.universe,270,74);x.shadowBlur=0;
const edge=Math.min(t-a,TIMES[i+1]-t);if(edge<.35){x.fillStyle=`rgba(5,3,12,${Math.max(0,1-edge/.35)})`;x.fillRect(0,0,540,960)}}

let raf=0,rec=null;
function stopFilm(){cancelAnimationFrame(raf);if(rec&&rec.state!='inactive'){rec.onstop=null;rec.stop()}rec=null}
function play(done){cancelAnimationFrame(raf);const cv=$('#film'),x=cv.getContext('2d');let start;
const loop=now=>{start??=now;const t=Math.min((now-start)/1000,29.99);frame(x,current,t);$('#bar').value=t;if(t<29.99)raf=requestAnimationFrame(loop);else done&&done()};raf=requestAnimationFrame(loop)}
function player(){const f=current;app.innerHTML=`<canvas id="film" width="540" height="960"></canvas><progress id="bar" max="30" value="0" style="width:100%"></progress>
<div class="row"><button class="main" id="pl">▶️ Lire (30 s)</button><button id="sv">💾 Sauvegarder</button><button id="dl">⬇️ Vidéo sur mon téléphone</button><button id="rg">🔄 Autre histoire</button><button onclick="go('songPage')">🎧 Chanson</button></div><p class="s" id="msg">Film sans son : la chanson s'écoute séparément sur Spotify ou Apple Music.</p>
<div class="card">${f.beats.map((b,i)=>`<p class="s"><b>${TIMES[i]}-${TIMES[i+1]} s</b> · ${esc(b)}</p>`).join('')}</div>`;
song=f.song;frame($('#film').getContext('2d'),f,6);
$('#pl').onclick=()=>{stopFilm();play()};
$('#sv').onclick=()=>{if(!films.some(x=>x.id==f.id)){films.unshift(f);save('msa_films',films)}$('#msg').textContent='✅ Dans ta galerie.'};
$('#rg').onclick=()=>{universe=f.universe;const names=f.cast.map(c=>c.n);cast=names.map(n=>chars.findIndex(c=>c.n==n)).filter(i=>i>=0);if(!cast.length)cast=[0];current={...f,id:Date.now(),cast:cast.map(i=>({...chars[i]})),...makeStory()};go('player')};
$('#dl').onclick=()=>{const cv=$('#film');if(!window.MediaRecorder||!cv.captureStream)return $('#msg').textContent='Ce navigateur ne sait pas enregistrer. Utilise Chrome.';
stopFilm();const type=['video/mp4;codecs=avc1','video/webm;codecs=vp9','video/webm'].find(m=>MediaRecorder.isTypeSupported(m)),parts=[];
rec=new MediaRecorder(cv.captureStream(30),{mimeType:type});rec.ondataavailable=e=>parts.push(e.data);
rec.onstop=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(parts,{type}));a.download='music-story-'+f.id+(type.includes('mp4')?'.mp4':'.webm');a.click();$('#msg').textContent='✅ Vidéo dans tes Téléchargements.'};
rec.start();$('#msg').textContent='⏺️ Enregistrement 30 s : reste sur cette page, écran allumé.';play(()=>rec.stop())}}
const filmCard=f=>`<div class="card"><b>${esc(f.universe)}</b> · ${esc(f.song.title)}<p class="s">${esc(f.song.artist)} · ${f.cast.map(c=>esc(c.n)).join(', ')}</p><button data-f="${f.id}">▶️ Voir</button></div>`;
function gallery(){app.innerHTML=`<h2>Ma galerie</h2>${films.map(f=>filmCard(f)+`<button data-d="${f.id}">🗑️ Supprimer</button>`).join('')||'<p class="s">Vide. Crée puis sauvegarde un film.</p>'}`;
app.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{if(confirm('Supprimer ce film ?')){films=films.filter(f=>f.id!=b.dataset.d);save('msa_films',films);gallery()}})}
go('home');
if('serviceWorker'in navigator&&location.protocol=='https:')navigator.serviceWorker.register('sw.js');
