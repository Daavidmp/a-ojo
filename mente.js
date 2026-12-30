// Casetas de pensar, de reírse y de farolear
(()=>{const{J,ORDEN,im,u:{$e,$a,ent,baraja,rango,coma,llano,etapa,gente}}=F;
const mas=(o,cat)=>{for(const k in o){J[k]={...o[k],nuevo:1,cat};ORDEN.push(k)}};
const eur=n=>n.toLocaleString('es-ES',{style:'currency',currency:'EUR',minimumFractionDigits:n%1?2:0});
const fot=p=>`<img class="ft" src="${foto(p[3])}" data-i="${p[3]}" alt="" referrerpolicy="no-referrer">`,cae=ps=>ps.forEach(p=>{new Image().src=foto(p[3])});
// botones de respuesta: una sola elección y a esperar
const elige=(x,sel,cb)=>{let h=false;const e=$e(x.el,sel);e.onclick=v=>{const b=v.target.closest('button');if(!b||h||x.seat<0)return;h=true;b.classList.add('sel');x.snd.lock();cb(+b.dataset.i,b)}};
// texto corto por etapas: formulario común
const forma=(ph,max,bt)=>`<form class="tro"><input class="in" id="men" maxlength="${max}" placeholder="${ph}" aria-label="${ph}" autocomplete="off"><button class="gordo">${bt}</button></form>`;
mas({
caro:{n:'¿Cuál cuesta más?',lema:'Dos fotos reales. Elige la más cara',reglas:'Salen dos productos de verdad. Toca el que creas que cuesta más. Acertar vale 2 puntos y el más rápido se lleva 1 más.',c:['#e5281b','#fff','#ffd21c'],ic:'billete',min:1,t:14,rondas:7,mus:'pensar',siempre:true,
 par(x,r=x.r){const g=x.azar0('c'+r),L=baraja(g,CAT.filter(p=>r%3===2?p[2]>25:p[2]<25));const a=L[0],b=L.find(p=>p!==a&&Math.max(p[2],a[2])/Math.min(p[2],a[2])>1.18&&Math.max(p[2],a[2])/Math.min(p[2],a[2])<(r%3===2?6:3.2))||L[1];return[a,b]},
 play(x){const p=this.par(x),t0=performance.now();if(x.r+1<x.S.deck.length)cae(this.par(x,x.r+1));x.el.innerHTML=`<h2 class="gran">¿Cuál cuesta más?</h2><div class="duo">${p.map((q,i)=>`<button data-i="${i}">${fot(q)}<b>${x.esc(q[0])}</b><small>${x.esc(q[1])}</small></button>`).join('<i>o</i>')}</div>`;elige(x,'.duo',i=>x.fin([i,Math.round(performance.now()-t0)]));return{fuera:()=>null}},
 puntos(v,x){const p=this.par(x),b=p[0][2]>p[1][2]?0:1,t=v.filter(a=>a&&a[0]===b).map(a=>a[1]),m=Math.min(...t);return v.map(a=>!a?{p:0,t:'No eligió'}:a[0]!==b?{p:0,t:'Picó con el barato'}:{p:2+(v.length>1&&a[1]===m?1:0),t:`${coma(a[1]/1000,1)} s${v.length>1&&a[1]===m?', el más rápido':''}`})},
 ver(x,v){const p=this.par(x),b=p[0][2]>p[1][2]?0:1;return`<div class="duo vis">${p.map((q,i)=>`<div class="${i===b?'gana':'na'}">${fot(q)}<b>${x.esc(q[0])}</b><em>${eur(q[2])}</em><p>${v.map((a,k)=>a&&a[0]===i?im('p_'+x.pl[k].a,32):'').join('')}</p></div>`).join('')}</div>`}},

cesta:{n:'Ordena la cesta',lema:'Del más barato al más caro',reglas:'Salen cuatro productos reales. Tócalos en orden, del más barato al más caro. Cada pareja bien ordenada suma y, si los clavas los cuatro, hay premio.',c:['#ff8a00','#1b1210','#fffdf6'],ic:'cesta_',min:1,t:32,rondas:4,mus:'pensar',siempre:true,
 lote(x,r=x.r){const g=x.azar0('l'+r),o=[];for(const p of baraja(g,CAT.filter(p=>p[2]<(r%2?1e6:30)&&(r%2?p[2]>8:1))))if(o.every(q=>Math.abs(q[2]-p[2])/Math.max(q[2],p[2])>.13)&&o.push(p)===4)break;return o},
 play(x){const L=this.lote(x),o=[];let h=false;if(x.r+1<x.S.deck.length)cae(this.lote(x,x.r+1));x.el.innerHTML=`<h2 class="gran">Del más barato al más caro</h2><div class="lote">${L.map((p,i)=>`<button data-i="${i}">${fot(p)}<b>${x.esc(p[0])}</b><small>${x.esc(p[1])}</small><i></i></button>`).join('')}</div><button class="gordo" disabled>Así queda</button>`;
  const B=$a(x.el,'.lote button'),g=$e(x.el,'.gordo'),pon=()=>{B.forEach((b,i)=>{const k=o.indexOf(i);b.lastChild.textContent=k<0?'':k+1;b.classList.toggle('sel',k>=0)});g.disabled=o.length<4||h};$e(x.el,'.lote').onclick=e=>{const b=e.target.closest('button');if(!b||h||x.seat<0)return;const i=+b.dataset.i,k=o.indexOf(i);k<0?o.push(i):o.splice(k);x.snd.key();pon()};g.onclick=()=>{h=true;pon();x.fin([...o])};return{fuera:()=>o.length===4?o:null}},
 bien(x,a){const L=this.lote(x);let n=0;if(a)for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)n+=L[a[i]]?.[2]<L[a[j]]?.[2];return n},
 puntos(v,x){return v.map(a=>{const n=this.bien(x,a);return{p:!a?0:n===6?5:Math.floor(n/2),t:!a?'No la ordenó':n===6?'¡Orden perfecto!':`${n} de 6 parejas bien`}})},
 ver(x){return`<div class="lote vis">${[...this.lote(x)].sort((a,b)=>a[2]-b[2]).map((p,i)=>`<div style="animation-delay:${.3+i*.35}s">${fot(p)}<b>${x.esc(p[0])}</b><em>${eur(p[2])}</em></div>`).join('')}</div>`}},

busca:{n:'Busca en el trastero',lema:'¿Dónde demonios está?',reglas:'Te piden un objeto y está en la foto, medio escondido. Tócalo y pasa al siguiente. Si fallas, pierdes un segundo.',c:['#2b2320','#fff','#ffd21c'],ic:'lens',min:1,t:42,rondas:2,mus:'feria',siempre:true,
 play(x){const T=baraja(x.raiz(),TRAS)[x.r%TRAS.length],L=baraja(x.rng,T.o.filter(o=>o[0]!=='Baúl cerrado'&&(o[4]-o[2])>.03));let k=0,n=0,blo=0;x.el.innerHTML=`<p class="pide">Busca: <b></b></p><div class="foto" id="foto"><img src="img/${T.f}.webp" alt="Trastero lleno de objetos" draggable="false"></div>`;
  const b=$e(x.el,'.pide b'),f=$e(x.el,'#foto'),pon=()=>{b.textContent=L[k]?.[0]||'¡Todo encontrado!';b.style.animation='none';void b.offsetWidth;b.style.animation='pop .3s both'};pon();
  f.onpointerdown=e=>{if(!L[k]||Date.now()<blo||x.seat<0||!x.ms())return;e.preventDefault();const r=f.getBoundingClientRect(),X=(e.clientX-r.x)/r.width,Y=(e.clientY-r.y)/r.height,[,,a,c,d,g]=L[k],m=.022,o=document.createElement('i');if(X>a-m&&X<d+m&&Y>c-m&&Y<g+m){n++;x.live(n);x.tone(784,.1,0,'triangle',.16);x.tone(1175,.14,.08,'triangle',.16);o.className='aro top';o.style.cssText=`left:${(a-.015)*100}%;top:${(c-.012)*100}%;width:${(d-a+.03)*100}%;height:${(g-c+.024)*100}%`;f.append(o);setTimeout(()=>o.remove(),500);k++;pon();if(!L[k])setTimeout(()=>x.fin(n+x.ms()/1e5),600)}else{blo=Date.now()+1000;x.snd.bad();o.className='cruz';o.textContent='✕';o.style.cssText=`left:${X*100}%;top:${Y*100}%`;f.append(o);setTimeout(()=>o.remove(),900)}};
  return{fuera:()=>n}},
 puntos:v=>{const r=rango(v);return v.map((a,i)=>({p:a?r[i]:0,t:`Encontró ${Math.floor(a||0)}`}))}},

pixel:{n:'Sin gafas',lema:'Adivina qué es antes de verlo claro',reglas:'Una imagen borrosa se va aclarando. Elige qué es cuanto antes. Si fallas, no puntúas.',c:['#1546d6','#fff','#ffd21c'],ic:'glasses',min:1,t:14,rondas:8,mus:'pensar',siempre:true,
 N:{cat:'Un gato',guitar:'Una guitarra',burger:'Una hamburguesa',cactus:'Un cactus',croissant:'Un cruasán',duck:'Un pato',eleph:'Un elefante',peng:'Un pingüino',pizza:'Una pizza',rocket:'Un cohete',teddy:'Un osito',trophy:'Un trofeo',umbrella:'Un paraguas',scooter:'Un patinete',taco:'Un taco',sushi:'Sushi',toilet:'Un váter',tv:'Una tele',violin:'Un violín',piano:'Un piano',castle:'Un castillo',ship:'Un barco',crown:'Una corona',cake:'Una tarta',shoe:'Una zapatilla',bike:'Una bici',beer:'Una cerveza',coffee:'Un café',cheese:'Un queso',tomato:'Un tomate',bee:'Una abeja',trex:'Un dinosaurio',vampire:'Un vampiro',skull:'Una calavera',key:'Una llave',clock:'Un despertador',bulb:'Una bombilla',candle:'Una vela',socks:'Unos calcetines',tent:'Una tienda de campaña',leon:'Un león',panda:'Un panda',koala:'Un koala',tortuga:'Una tortuga',jirafa:'Una jirafa',cebra:'Una cebra',platano:'Un plátano',sandia:'Una sandía',tibu:'Un tiburón',erizo:'Un erizo',murci:'Un murciélago',tractor:'Un tractor',cebra2:0},
 caso(x){const K=Object.keys(this.N).filter(k=>this.N[k]),k=baraja(x.raiz(),K)[x.r%K.length],g=x.azar('p');return{k,o:baraja(g,[k,...baraja(g,K.filter(q=>q!==k)).slice(0,3)])}},
 play(x){const{k,o}=this.caso(x),t0=performance.now();x.el.innerHTML=`<canvas class="borro" width="256" height="256" aria-label="Imagen borrosa"></canvas><div class="ops txt">${o.map((q,i)=>`<button data-i="${i}">${this.N[q]}</button>`).join('')}</div>`;const cv=$e(x.el,'canvas'),c=cv.getContext('2d'),i=new Image,m=document.createElement('canvas'),d=m.getContext('2d');i.src=IMG[k];let u=0;
  const f=()=>{if(!x.vivo())return;const s=(performance.now()-t0)/1000,n=Math.round(Math.min(72,4+s*s*.62));if(n!==u&&i.complete&&i.naturalWidth){u=n;m.width=m.height=n;d.drawImage(i,0,0,n,n);c.imageSmoothingEnabled=false;c.clearRect(0,0,256,256);c.drawImage(m,0,0,256,256)}requestAnimationFrame(f)};f();
  elige(x,'.ops',j=>x.fin([o[j]===k?1:0,Math.round(performance.now()-t0)]));return{fuera:()=>null}},
 puntos:v=>{const t=v.map(a=>a?.[0]?-a[1]:null),r=rango(t);return v.map((a,i)=>({p:a?.[0]?Math.max(1,r[i]):0,t:!a?'No lo vio':a[0]?`Lo vio en ${coma(a[1]/1000,1)} s`:'Necesita gafas'}))},
 ver(x){const{k}=this.caso(x);return`<div class="desen" style="padding:0">${im(k,170)}<h2>${this.N[k]}</h2></div>`}},

parejas:{n:'Parejas',lema:'Las cartas no se mueven. Tu memoria, sí',reglas:'Levanta las cartas de dos en dos y encuentra las ocho parejas. Gana quien acabe antes.',c:['#c9211a','#fff','#ffd21c'],ic:'joker',min:1,t:50,rondas:2,mus:'pensar',siempre:true,
 play(x){const C=['cat','pizza','rocket','guitar','duck','cactus','teddy','crown','trex','sushi','umbrella','peng','burger','bike','gem','toilet'],k=baraja(x.rng,C).slice(0,8),M=baraja(x.rng,[...k,...k]);let a=-1,b=-1,n=0,blo=false;x.el.innerHTML=`<p class="cuenta"><b>0</b> de 8</p><div class="cartas">${M.map((q,i)=>`<button data-i="${i}" aria-label="Carta ${i+1}"><span class="dor"></span><span class="fre">${im(q)}</span></button>`).join('')}</div>`;const B=$a(x.el,'.cartas button');
  $e(x.el,'.cartas').onclick=e=>{const t=e.target.closest('button');if(!t||blo||x.seat<0)return;const i=+t.dataset.i;if(i===a||t.classList.contains('ok'))return;t.classList.add('ve');x.snd.key();if(a<0){a=i;return}b=i;if(M[a]===M[b]){n++;x.live(n);$e(x.el,'.cuenta b').textContent=n;[a,b].forEach(q=>B[q].classList.add('ok'));x.tone(660+n*50,.1,0,'triangle',.16);x.tone(990+n*50,.12,.08,'triangle',.16);a=b=-1;if(n===8)setTimeout(()=>x.fin(1000+Math.round(x.ms()/100)),500)}else{blo=true;setTimeout(()=>{[a,b].forEach(q=>B[q]?.classList.remove('ve'));a=b=-1;blo=false},720)}};return{fuera:()=>n}},
 puntos:v=>{const r=rango(v);return v.map((a,i)=>({p:a?r[i]:0,t:a>=1000?`Las ocho en ${coma(50-(a-1000)/10,1)} s`:`${a||0} parejas`}))}},

color:{n:'Color traidor',lema:'No leas. Mira el color',reglas:'Sale el nombre de un color pintado con otro. Toca el color de la tinta, no lo que dice la palabra. Cada fallo resta uno.',c:['#fffdf6','#1b1210','#1546d6'],ic:'rpalette',min:1,t:24,rondas:2,mus:'feria',siempre:true,
 play(x){const N=['ROJO','AZUL','VERDE','AMARILLO'],C=['#e5281b','#1546d6','#1a8f43','#f0b400'];let n=0,k=-1;x.el.innerHTML=`<p class="cuenta"><b>0</b> aciertos</p><div class="palabra"></div><div class="tinta">${C.map((c,i)=>`<button data-i="${i}" style="--p:${c}" aria-label="${N[i]}"></button>`).join('')}</div>`;const w=$e(x.el,'.palabra'),sig=()=>{let q;do q=ent(x.rng,0,3);while(q===k);k=q;let l=ent(x.rng,0,3);if(l===k&&x.rng()<.75)l=(l+1)%4;w.textContent=N[l];w.style.color=C[k];w.style.animation='none';void w.offsetWidth;w.style.animation='pop .18s both'};sig();
  $e(x.el,'.tinta').onpointerdown=e=>{const b=e.target.closest('button');if(!b||x.seat<0||!x.ms())return;e.preventDefault();if(+b.dataset.i===k){n++;x.tone(600+n*12,.05,0,'triangle',.14)}else{n=Math.max(0,n-1);x.snd.bad();w.parentNode.classList.remove('pillado');void w.offsetWidth;w.parentNode.classList.add('pillado')}$e(x.el,'.cuenta b').textContent=n;x.live(n);sig()};return{fuera:()=>n}},
 puntos:v=>{const r=rango(v);return v.map((a,i)=>({p:a?r[i]:0,t:`${a||0} aciertos`}))}},

letras:{n:'Letras revueltas',lema:'Descubre la palabra antes que nadie',reglas:'Las letras están desordenadas. Tócalas en orden para formar la palabra. Cuantas más resuelvas, mejor.',c:['#0a8f8f','#fff','#ffd21c'],ic:'abc_',min:1,t:48,rondas:2,mus:'pensar',siempre:true,
 W:'verano,camisa,fresco,ventana,naranja,plancha,mochila,tortuga,castillo,guitarra,pimiento,sandalia,elefante,bombilla,payaso,tomate,cuchara,pirata,zapato,helado,croqueta,semáforo,aceituna,mariposa,pijama,trompeta,chorizo,lechuga,bandera,maleta,sombrero,tijeras,cangrejo,galleta,abanico,calcetín,paraguas,espinaca,murciélago,caracol'.split(','),
 play(x){const L=baraja(x.rng,this.W);let k=0,n=0,o=[],M=[];x.el.innerHTML='<p class="cuenta"><b>0</b> palabras</p><div class="hueco2"></div><div class="fichas"></div><button class="btn w sal2">Saltar esta</button>';const h=$e(x.el,'.hueco2'),f=$e(x.el,'.fichas');
  const pon=()=>{h.innerHTML=M.map((_,i)=>`<i>${o[i]!=null?M[o[i]]:''}</i>`).join('');$a(f,'button').forEach((b,i)=>b.disabled=o.includes(i))},sig=()=>{const w=L[k%L.length].toUpperCase();do M=baraja(x.rng,[...w]);while(M.join('')===w);o=[];f.innerHTML=M.map((l,i)=>`<button data-i="${i}">${l}</button>`).join('');h.className='hueco2';pon()};sig();
  f.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled||x.seat<0)return;o.push(+b.dataset.i);x.snd.key();pon();if(o.length===M.length){const w=L[k%L.length].toUpperCase();if(o.map(i=>M[i]).join('')===w){n++;x.live(n);$e(x.el,'.cuenta b').textContent=n;h.classList.add('bien');x.snd.win();k++;setTimeout(()=>x.vivo()&&sig(),500)}else{h.classList.add('mal');x.snd.bad();setTimeout(()=>{if(!x.vivo())return;o=[];h.classList.remove('mal');pon()},450)}}};
  h.onclick=()=>{if(o.length&&o.length<M.length){o.pop();pon()}};$e(x.el,'.sal2').onclick=()=>{k++;x.snd.key();sig()};return{fuera:()=>n}},
 puntos:v=>{const r=rango(v);return v.map((a,i)=>({p:a?r[i]:0,t:a===1?'1 palabra':`${a||0} palabras`}))}},

fecha:{n:'¿En qué año fue?',lema:'Clava el año, o quédate cerca',reglas:'Sale algo que pasó de verdad. Mueve la barra hasta el año que creas. Gana el más cercano y, si lo clavas, 2 puntos más.',c:['#8a5a2b','#fff','#ffd21c'],ic:'calen',min:1,t:26,rondas:5,mus:'pensar',siempre:true,
 Q:`1969|El primer ser humano pisa la Luna
1989|Cae el Muro de Berlín
1912|Se hunde el Titanic
1889|Se inaugura la torre Eiffel
1876|Bell patenta el teléfono
1896|Primeros Juegos Olímpicos modernos
1903|Los hermanos Wright vuelan por primera vez
1928|Fleming descubre la penicilina
1930|Se juega el primer Mundial de fútbol
1937|Picasso pinta el Guernica
1945|Acaba la Segunda Guerra Mundial
1953|Alguien llega por primera vez a la cima del Everest
1957|Se lanza el Sputnik, el primer satélite
1967|Primer trasplante de corazón
1978|Se aprueba la Constitución española
1981|Intento de golpe de Estado del 23-F
1982|España organiza el Mundial de Naranjito
1986|Explota la central de Chernóbil
1992|Juegos Olímpicos de Barcelona
1994|Sale la primera PlayStation en Japón
1996|Nace la oveja Dolly
1998|Se funda Google
2001|Nace la Wikipedia
2002|Llegan los billetes y monedas de euro
2004|Se crea Facebook
2005|Se sube el primer vídeo a YouTube
2007|Sale a la venta el primer iPhone
2010|España gana el Mundial de fútbol
2016|Todo el mundo sale a cazar con Pokémon GO
1895|Los Lumière hacen la primera proyección de cine con público
1886|Se inventa la Coca-Cola
1972|Sale el videojuego Pong
1980|Aparece Pac-Man
1984|Se crea el Tetris
1955|Abre Disneyland
1819|Abre el Museo del Prado
1882|Se pone la primera piedra de la Sagrada Familia
1997|Abre el Guggenheim de Bilbao
1929|Se entregan los primeros Óscar
1891|Se inventa el baloncesto
1931|Se inaugura el Empire State
1956|Empieza a emitir Televisión Española
1974|Rubik inventa su cubo
1958|Se funda Chupa Chups
2009|Echa a andar el bitcoin
1971|Se envía el primer correo electrónico
1865|Asesinan a Abraham Lincoln
1914|Empieza la Primera Guerra Mundial`.split('\n').map(l=>l.split('|')),
 caso(x){return baraja(x.raiz(),this.Q)[x.r%this.Q.length]},
 play(x){const[,q]=this.caso(x);let v=1920;x.el.innerHTML=`<div class="dato">${im('calen',64)}<h2>${q}</h2></div><div class="puja"><button aria-label="Un año menos">−1</button><b>1920</b><button aria-label="Un año más">+1</button></div><input type="range" id="pu" min="1800" max="2026" value="1920" aria-label="Año"><button class="gordo">Este año</button>`;const r=$e(x.el,'#pu'),b=$e(x.el,'.puja b'),[m,n]=$a(x.el,'.puja button'),pon=k=>{v=Math.max(1800,Math.min(2026,k));r.value=v;b.textContent=v};r.oninput=()=>pon(+r.value);m.onclick=()=>pon(v-1);n.onclick=()=>pon(v+1);$e(x.el,'.gordo').onclick=e=>{if(x.seat<0)return;e.target.disabled=r.disabled=true;x.fin(v)};return{fuera:()=>v}},
 puntos(v,x){const o=+this.caso(x)[0],r=rango(v.map(a=>a==null?null:-Math.abs(a-o)));return v.map((a,i)=>({p:r[i]+(a===o?2:0),t:a==null?'Sin respuesta':a===o?`${a}. ¡Clavado!`:`Dijo ${a}: ${Math.abs(a-o)} ${Math.abs(a-o)===1?'año':'años'} de error`}))},
 ver(x,v){const[o,q]=this.caso(x),e=v.map(a=>a==null?null:a-o);return`<div class="dato"><h2>${q}</h2></div><div class="verdad">${o}</div>${F.u.regla(x,e,v.map(a=>a??''),60)}`}},

jero:{n:'Jeroglífico',lema:'¿Qué refrán o frase hecha es?',reglas:'Unos dibujos esconden un refrán o una frase hecha. Elige cuál es. Acertar vale 2 puntos y el más rápido se lleva 1 más.',c:['#c98a00','#1b1210','#fffdf6'],ic:'esfinge',min:1,t:22,rondas:7,mus:'pensar',siempre:true,
 Q:`🐦✋ > 💯🐦✈️|Más vale pájaro en mano que ciento volando
🙈 ➡️ ❤️🚫😢|Ojos que no ven, corazón que no siente
🐕🔊 ➡️ 🦷🤏|Perro ladrador, poco mordedor
🐒 + 👗 = 🐒|Aunque la mona se vista de seda, mona se queda
⛈️ ➡️ 😌|Después de la tormenta viene la calma
🏠⚒️ 🔪🪵|En casa del herrero, cuchillo de palo
🐴🎁 🚫👀🦷|A caballo regalado no le mires el diente
🌅⏰ ➡️ 🙏🤝|A quien madruga, Dios le ayuda
🌙 🐈🐈🐈 = ⬛|De noche todos los gatos son pardos
🐟👄 ➡️ 💀|Por la boca muere el pez
🏺⛲🏺⛲ ➡️ 💥|Tanto va el cántaro a la fuente que al final se rompe
🌊🌀 ➡️ 🎣🤑|A río revuelto, ganancia de pescadores
⏳ = 🥇|El tiempo es oro
🏞️🔊 ➡️ 💧|Cuando el río suena, agua lleva
🦁🎨 < 😱|No es tan fiero el león como lo pintan
🤲🎃 ➡️ 💔|Dar calabazas
🐦🐦 🧠|Tener pájaros en la cabeza
🧍 = 🐐|Estar como una cabra
🏠 ➡️ 🪟|Tirar la casa por la ventana
🔋🔋 ➡️ 🧍|Ponerse las pilas
🔍🪡 🌾🌾🌾|Buscar una aguja en un pajar
🍞😋 = ✅|Ser pan comido
💸 = 👁️|Costar un ojo de la cara
😴 = 🪵|Dormir como un tronco
🌧️ 🏺🏺🏺|Llover a cántaros
🧠 = 🐟|Tener memoria de pez
👀🐂 🚧|Ver los toros desde la barrera
🐦🐦 ⬅️ 1️⃣🎯|Matar dos pájaros de un tiro
🥚🥚🥚 🚫 1️⃣🧺|No poner todos los huevos en la misma cesta
🐘 ➡️ 🏺🛒|Ser como un elefante en una cacharrería
🧊💔|Romper el hielo
🍐🍐🍐 🧍|Estar hecho un pera
🐑⚫ 👨‍👩‍👧|Ser la oveja negra de la familia
🐊😭|Llorar lágrimas de cocodrilo
🥛🐈 ➡️ 5️⃣🦶|Buscarle tres pies al gato
🌕🧍|Estar en la luna`.split('\n').map(l=>l.split('|')).filter(q=>!/pera$|tres pies/.test(q[1])),
 caso(x){const L=baraja(x.raiz(),this.Q),q=L[x.r%L.length],g=x.azar('j');return{q,o:baraja(g,[q[1],...baraja(g,L.filter(a=>a!==q)).slice(0,3).map(a=>a[1])])}},
 play(x){const{q,o}=this.caso(x),t0=performance.now();x.el.innerHTML=`<div class="jero">${q[0]}</div><div class="ops txt una">${o.map((t,i)=>`<button data-i="${i}" style="animation-delay:${i*.08}s">${t}</button>`).join('')}</div>`;elige(x,'.ops',i=>x.fin([o[i]===q[1]?1:0,Math.round(performance.now()-t0)]));return{fuera:()=>null}},
 puntos:v=>{const m=Math.min(...v.filter(a=>a?.[0]).map(a=>a[1]));return v.map(a=>({p:a?.[0]?2+(v.length>1&&a[1]===m?1:0):0,t:!a?'Se quedó a cuadros':a[0]?`Acertó en ${coma(a[1]/1000,1)} s`:'Otro refrán será'}))},
 ver(x){const{q}=this.caso(x);return`<div class="jero">${q[0]}</div><div class="verdad" style="font-size:22px;text-transform:none">${q[1]}</div>`}},

vf:{n:'¿Verdad o mentira?',lema:'Datos rarísimos a toda velocidad',reglas:'Lee el dato y decide si es verdad o mentira. Tienes 35 segundos para hacer los que puedas. Cada fallo resta uno.',c:['#26b955','#1b1210','#fffdf6'],ic:'mago',min:1,t:37,rondas:2,mus:'feria',siempre:true,
 play(x){const L=baraja(x.rng,J.trola.Q);let k=0,n=0,v=0;x.el.innerHTML='<p class="cuenta"><b>0</b> puntos</p><div class="tarj"></div><div class="vfb"><button data-i="1" class="si">Verdad</button><button data-i="0" class="no">Mentira</button></div>';const t=$e(x.el,'.tarj'),sig=()=>{const[q,a,b]=L[k++%L.length];v=x.rng()<.5?1:0;t.textContent=q.replace('…',' ')+(v?a:b)+'.';t.className='tarj';void t.offsetWidth;t.classList.add('ent')};sig();
  let blo=false;$e(x.el,'.vfb').onclick=e=>{const b=e.target.closest('button');if(!b||blo||x.seat<0)return;blo=true;const ok=+b.dataset.i===v;n=Math.max(0,n+(ok?1:-1));$e(x.el,'.cuenta b').textContent=n;x.live(n);t.classList.add(ok?'bien':'mal');ok?x.tone(880,.1,0,'triangle',.16):x.snd.bad();setTimeout(()=>{blo=false;x.vivo()&&sig()},ok?260:650)};return{fuera:()=>n}},
 puntos:v=>{const r=rango(v);return v.map((a,i)=>({p:a?r[i]:0,t:`${a||0} puntos`}))}}
},'coco');

mas({
quien:{n:'¿Quién lo ha dicho?',lema:'¿Cuánto os conocéis de verdad?',reglas:'Contestáis en secreto a la misma pregunta. Luego salen las respuestas una a una y hay que adivinar de quién es cada una.',c:['#c2185b','#fff','#ffd21c'],ic:'habla',min:3,t:55,rondas:3,mus:'pensar',etapas:1,siempre:true,
 Q:['¿Qué harías el primer día si te tocara la lotería?','¿Cuál es tu peor manía?','¿Qué comida no soportas?','¿Qué te llevarías a una isla desierta?','¿De qué tienes miedo aunque dé vergüenza?','¿Qué superpoder querrías?','¿Cuál es tu excusa favorita para no salir?','¿Qué canción cantas en la ducha?','¿Qué prohibirías si fueras presidente?','¿A qué famoso invitarías a cenar?','¿Qué es lo más raro que has comido?','¿En qué te gastas el dinero sin pensar?','¿Qué animal serías?','¿Qué trabajo no harías jamás?','¿Qué dirías si te llamara tu ex ahora mismo?','¿Qué es lo primero que miras al despertarte?','¿Cuál es tu talento inútil?','¿Qué título tendría la película de tu vida?','¿Qué te pone de mal humor al momento?','¿Qué harías si fueras invisible un día?','¿Qué mentira dices más a menudo?','¿Cuál es tu plan perfecto de domingo?','¿Qué guardas y deberías tirar?','¿A qué hora te acostarías si nadie te dijera nada?'],
 orden(x){return baraja(x.azar('o'),x.pl.map((_,i)=>i))},
 inicio:S=>{S.b={h:0,q:S.r*1000,t:[],v:Array(8).fill(0)}},
 host(x){const S=x.S,b=S.b,e=b.q%100,R=etapa(x,e,1000),n=S.pl.length;if(R.includes(null)&&x.ms()>-1200)return;if(!e){S.b={...b,q:b.q+1,t:R.map(a=>a?.m||'')};return{pub:true,t:20}}
  const au=this.orden(x)[e-1],v=[...b.v];R.forEach((a,i)=>{if(a&&a.to===au&&i!==au)v[i]++;if(a&&a.to!==au&&i!==au&&b.t[au])v[4+au]++});let k=e+1;while(k<=n&&!b.t[this.orden(x)[k-1]])k++;if(k>n)return{vals:S.pl.map((_,i)=>[v[i],v[4+i]])};S.b={...b,q:S.r*1000+k,v};return{pub:true,t:20}},
 play(x){const q=baraja(x.raiz(),this.Q)[x.r%this.Q.length],o=this.orden(x),yo=x.seat;let et=-1,env=false;const manda=a=>{if(env)return;env=true;x.snd.lock();x.accion({q:x.S.b.q,...a})};
  const pinta=()=>{const b=x.S.b;if(!b||x.S.r!==x.r||x.S.ph!=='jugar')return;const e=b.q%100;if(e!==et){et=e;env=false;const c=`<div class="dato">${im('habla',56)}<h2>${q}</h2></div>`;
    if(!e){x.el.innerHTML=c+(yo<0?'':forma('Tu respuesta',38,'Enviar'))+'<p class="van"></p>';const f=$e(x.el,'form');if(f)f.onsubmit=v=>{v.preventDefault();const t=$e(f,'input').value.trim();if(!t)return;f.outerHTML='<p class="toca">Guardada. A ver los demás…</p>';manda({m:t})}}
    else{const au=o[e-1],mia=au===yo;x.snd.beep();x.el.innerHTML=c+`<div class="cita">«${x.esc(b.t[au])}»</div>${yo<0?'':mia?'<p class="toca">Es la tuya. Disimula…</p>':`<div class="ops cua">${x.pl.map((p,i)=>i===yo?'':`<button data-i="${i}">${im('p_'+p.a)}<span>${x.esc(p.n)}</span></button>`).join('')}</div>`}<p class="van"></p>`;if(mia)setTimeout(()=>x.vivo()&&x.S.b.q===b.q&&manda({to:9}),1500);const w=$e(x.el,'.ops');if(w)w.onclick=v=>{const t=v.target.closest('button');if(!t||env)return;t.classList.add('sel');manda({to:+t.dataset.i})}}}
   const k=$e(x.el,'.van');if(k)k.textContent=gente(x,e,1000,e?'han elegido':'han contestado')};pinta();return{red:pinta,tarde:()=>{const i=$e(x.el,'#men');if(i?.value.trim())manda({m:i.value.trim()})}}},
 puntos:v=>v.map(a=>({p:a?a[0]+(a[1]?0:0):0,t:a?`Caló a ${a[0]}${a[1]?` y despistó ${a[1]===1?'una vez':a[1]+' veces'}`:''}`:'No jugó'})),
 ver(x){const b=x.S.b,o=this.orden(x);return`<div class="trolas">${o.map((i,k)=>b?.t?.[i]?`<div style="animation-delay:${k*.25}s"><b style="text-transform:none">${x.esc(b.t[i])}</b><span></span><em>${im('p_'+x.pl[i].a,30)}${x.esc(x.pl[i].n)}</em></div>`:'').join('')}</div>`}},

pies:{n:'Ponle título',lema:'Una foto absurda y vuestra mala leche',reglas:'Sale una escena sin sentido. Cada uno le pone un título. Después votáis el mejor: cada voto son 2 puntos.',c:['#e84393','#fff','#ffd21c'],ic:'marco',min:3,t:55,rondas:4,mus:'feria',etapas:1,siempre:true,
 K:['cat','eleph','trex','duck','peng','vampire','teddy','p_alien','p_octo','leon','koala','tibu','toro','gallina','cerdo','mona_'],O:['toilet','piano','burger','wine','rocket','umbrella','guitar','laptop','bike','crown','cake','tv','cactus','banera','tractor','coffin'],P:['castle','luna_','volcan','tent','ship','bus','nube','eiffel'],
 esc(x){const g=x.azar('e'),[a,b]=baraja(g,this.K);return{a,b,o:this.O[ent(g,0,14)],p:this.P[ent(g,0,7)],h:ent(g,0,5)}},
 foto(x){const e=this.esc(x);return`<div class="absurda f${e.h}"><i class="sue"></i>${im(e.p,'','fon')}${im(e.o,'','obj')}${im(e.a,'','pa')}${im(e.b,'','pb')}</div>`},
 inicio:S=>{S.b={h:0,q:S.r*1000,t:[],v:[]}},
 host(x){const S=x.S,b=S.b,e=b.q%100,R=etapa(x,e,1000);if(R.includes(null)&&x.ms()>-1200)return;if(!e){S.b={...b,q:b.q+1,t:R.map(a=>a?.m||'')};return{pub:true,t:35}}return{vals:R.map((a,i)=>a&&a.to!==i&&b.t[a.to]?a.to:9)}},
 play(x){const yo=x.seat;let et=-1,env=false;const manda=a=>{if(env)return;env=true;x.snd.lock();x.accion({q:x.S.b.q,...a})};const pinta=()=>{const b=x.S.b;if(!b||x.S.r!==x.r||x.S.ph!=='jugar')return;const e=b.q%100;if(e!==et){et=e;env=false;const f=this.foto(x);
    if(!e){x.el.innerHTML=f+(yo<0?'':forma('Título de la obra',38,'Colgar mi título'))+'<p class="van"></p>';const w=$e(x.el,'form');if(w)w.onsubmit=v=>{v.preventDefault();const t=$e(w,'input').value.trim();if(!t)return;w.outerHTML='<p class="toca">Colgado</p>';manda({m:t})}}
    else{x.snd.beep();const o=baraja(x.azar('v'),x.pl.map((_,i)=>i)).filter(i=>b.t[i]);x.el.innerHTML=f+`<div class="ops txt una">${o.map((i,k)=>`<button data-i="${i}" style="animation-delay:${k*.12}s;text-transform:none" ${i===yo?'disabled':''}>${x.esc(b.t[i])}${i===yo?'<small>El tuyo</small>':''}</button>`).join('')}</div><p class="van"></p>`;$e(x.el,'.ops').onclick=v=>{const t=v.target.closest('button');if(!t||t.disabled||env||yo<0)return;t.classList.add('sel');manda({to:+t.dataset.i})}}}
   const k=$e(x.el,'.van');if(k)k.textContent=gente(x,e,1000,e?'han votado':'han escrito')};pinta();return{red:pinta,tarde:()=>{const i=$e(x.el,'#men');if(i?.value.trim())manda({m:i.value.trim()})}}},
 puntos:v=>v.map((_,i)=>{const c=v.filter(a=>a===i).length;return{p:c*2,t:c?c===1?'Un voto':`${c} votos`:'Incomprendido'}}),
 ver(x,v){const t=x.S.b?.t||[],m=x.pl.map((_,i)=>v.filter(a=>a===i).length),g=m.indexOf(Math.max(...m));return this.foto(x)+(t[g]?`<div class="cita">«${x.esc(t[g])}»</div>`:'')+`<div class="trolas">${x.pl.map((p,i)=>i!==g&&t[i]?`<div><b style="text-transform:none">${x.esc(t[i])}</b><span></span><em>${im('p_'+p.a,28)}</em></div>`:'').join('')}</div>`}},

juicio:{n:'El juicio',lema:'Te acusan de algo ridículo. Defiéndete',reglas:'A uno le acusan de un disparate y tiene 40 segundos para defenderse en voz alta. Los demás votan. Si le declaran inocente, gana 3 puntos.',c:['#4a2c17','#fff','#ffd21c'],ic:'mazo2',min:3,t:42,rondas:0,mus:'pensar',etapas:1,siempre:true,vueltas:n=>n,
 Q:['robar todos los calcetines izquierdos del barrio','enseñar a un loro a insultar a los vecinos','comerse la tarta de una boda antes de la boda','hacerse pasar por fantasma para no pagar el alquiler','criar palomas en el ascensor','vender aire de playa en tuppers','colarse en un zoo para dormir con los osos','poner reguetón en un funeral','teñir de rosa el agua de la fuente del pueblo','casarse con una planta por la herencia','fingir un secuestro para no ir a clase','organizar carreras de abuelas con apuestas','rellenar la piscina municipal de gelatina','entrenar a un gato para robar jamones','cambiar el azúcar por sal en una pastelería','decir «ya estoy llegando» desde la cama','montar una secta dedicada al pan','spoilear el final de una serie por megafonía','robar la Torre Eiffel y esconderla en su garaje','hacer trampas al parchís con un imán','ponerle bigote a todas las estatuas de la ciudad','alquilar a su hermano pequeño por horas','declarar la independencia de su habitación','sustituir al rey con un muñeco durante una semana'],
 reo:x=>x.r%x.pl.length,
 inicio:S=>{S.b={h:0,q:S.r*1000,t:[],v:[]}},
 host(x){const S=x.S,b=S.b,e=b.q%100,R=etapa(x,e,1000),a=this.reo(x);if(!e){if(R[a]===null&&x.ms()>-300)return;S.b={...b,q:b.q+1};return{pub:true,t:18}}if(R.some((k,i)=>k===null&&i!==a)&&x.ms()>-1200)return;return{vals:R.map((k,i)=>i===a||!k?9:k.to?1:0)}},
 play(x){const a=this.reo(x),yo=x.seat,q=baraja(x.raiz(),this.Q)[x.r%this.Q.length];let et=-1,env=false;const manda=k=>{if(env)return;env=true;x.snd.lock();x.accion({q:x.S.b.q,...k})};const pinta=()=>{const b=x.S.b;if(!b||x.S.r!==x.r||x.S.ph!=='jugar')return;const e=b.q%100;if(e!==et){et=e;env=false;const c=`<div class="tribunal">${im('mazo2',92)}<div class="reo">${im('p_'+x.pl[a].a,100)}<i></i></div></div><h2 class="gran">${a===yo?'Se te acusa':`Se acusa a ${x.esc(x.pl[a].n)}`} de ${q}</h2>`;
    if(!e){x.tone(110,.15,0,'square',.15);x.tone(110,.15,.25,'square',.15);x.el.innerHTML=c+(a===yo?'<p class="toca">¡Defiéndete en voz alta!</p><button class="gordo">He terminado</button>':'<p class="toca">Escucha su defensa y prepárate para votar</p>');const g=$e(x.el,'.gordo');if(g)g.onclick=()=>{g.disabled=true;manda({to:1})}}
    else{x.snd.beep();x.el.innerHTML=c+(a===yo||yo<0?'<p class="toca">El jurado está deliberando…</p>':'<div class="vfb"><button data-i="1" class="si">Inocente</button><button data-i="0" class="no">Culpable</button></div>')+'<p class="van"></p>';const o=$e(x.el,'.vfb');if(o)o.onclick=v=>{const t=v.target.closest('button');if(!t||env)return;t.classList.add('sel');manda({to:+t.dataset.i})}}}};pinta();return{red:pinta}},
 libreA:v=>v.filter(a=>a===1).length>=v.filter(a=>a===0).length,
 puntos(v,x){const a=this.reo(x),l=this.libreA(v);return v.map((k,i)=>i===a?{p:l?3:0,t:l?'¡Libre!':'A la cárcel'}:{p:k!==9&&(k===1)===l?1:0,t:k===9?'No votó':k?'Votó inocente':'Votó culpable'})},
 ver(x,v){const a=this.reo(x),l=this.libreA(v);x.tone(110,.15,0,'square',.18);x.tone(90,.2,.22,'square',.18);return`<div class="tribunal">${im('mazo2',100,'maza')}<div class="reo ${l?'libre':'preso'}">${im('p_'+x.pl[a].a,110)}<i></i></div></div><div class="sello2 ${l?'':'mal'}" style="position:static;justify-self:center">${l?'INOCENTE':'CULPABLE'}</div>`}}
},'risa');

mas({
menos:{n:'Quién da menos',lema:'El número más bajo que nadie repita',reglas:'Elegid en secreto un número del 1 al 9. Gana 3 puntos el más bajo que no haya elegido nadie más.',c:['#6c3fc5','#fff','#ffd21c'],ic:'num1',min:2,t:18,rondas:6,mus:'pensar',siempre:true,
 play(x){x.el.innerHTML=`<h2 class="gran">El más bajo que nadie repita</h2><div class="nums">${Array.from({length:9},(_,i)=>`<button data-i="${i+1}" style="animation-delay:${i*.03}s">${i+1}</button>`).join('')}</div>`;elige(x,'.nums',i=>x.fin(i));return{fuera:()=>null}},
 puntos:v=>{const u=v.filter(a=>a!=null&&v.filter(b=>b===a).length===1),m=Math.min(...u);return v.map(a=>({p:a!=null&&a===m&&u.length?3:0,t:a==null?'No eligió':a===m&&u.length?`Con el ${a}, y nadie más`:v.filter(b=>b===a).length>1?`El ${a}, repetido`:`El ${a}, demasiado alto`}))},
 ver(x,v){const u=v.filter(a=>a!=null&&v.filter(b=>b===a).length===1),m=Math.min(...u);return`<div class="nums vis">${Array.from({length:9},(_,i)=>`<div class="${u.length&&m===i+1?'gana':v.filter(a=>a===i+1).length>1?'rep':''}" style="animation-delay:${i*.13}s">${i+1}<span>${v.map((a,k)=>a===i+1?im('p_'+x.pl[k].a,30):'').join('')}</span></div>`).join('')}</div>`}},

reparto:{n:'El reparto pirata',lema:'Diez monedas y muchas narices',reglas:'El capitán reparte diez monedas como quiera y los demás votan. Si la mitad o más acepta, se cumple. Si no, el capitán se queda sin nada y los demás ganan 2 cada uno.',c:['#1d3a5f','#fff','#ffd21c'],ic:'moneybag',min:2,t:35,rondas:0,mus:'feria',etapas:1,siempre:true,vueltas:n=>n===2?4:n,
 cap:x=>x.r%x.pl.length,
 inicio:S=>{S.b={h:0,q:S.r*1000,t:[],v:[]}},
 host(x){const S=x.S,b=S.b,e=b.q%100,R=etapa(x,e,1000),a=this.cap(x),n=S.pl.length;if(!e){const k=R[a];if(k===null&&x.ms()>-1200)return;let v=k?.m?k.m.split(',').map(Number):[];if(v.length!==n||v.some(q=>!(q>=0))||v.reduce((s,q)=>s+q,0)!==10){v=Array(n).fill(0);for(let i=0;i<10;i++)v[(a+i)%n]++}S.b={...b,q:b.q+1,v};return{pub:true,t:25}}
  if(R.some((k,i)=>k===null&&i!==a)&&x.ms()>-1200)return;return{vals:b.v.slice(0,n).map((m,i)=>[m,i===a?2:R[i]?.to===1?1:0])}},
 play(x){const a=this.cap(x),yo=x.seat,n=x.pl.length;let et=-1,env=false,v=Array(n).fill(0);const manda=k=>{if(env)return;env=true;x.snd.lock();x.accion({q:x.S.b.q,...k})};const pinta=()=>{const b=x.S.b;if(!b||x.S.r!==x.r||x.S.ph!=='jugar')return;const e=b.q%100;if(e===et){return}et=e;env=false;
    if(!e){if(a!==yo){x.el.innerHTML=`<div class="capi">${im('p_'+x.pl[a].a,120)}${im('pirata',70)}</div><h2 class="gran">${x.esc(x.pl[a].n)} está repartiendo el botín</h2><p class="toca">Regatea, amenaza o hazle la pelota</p>`;return}
     x.el.innerHTML=`<h2 class="gran">Eres el capitán. Reparte</h2><p class="cuenta"><b>10</b> por repartir</p><div class="rep">${x.pl.map((p,i)=>`<div>${im('p_'+p.a,44)}<b>${i===yo?'Para mí':x.esc(p.n)}</b><button data-i="${i}" data-d="-1" aria-label="Quitar">−</button><em>0</em><button data-i="${i}" data-d="1" aria-label="Dar">+</button></div>`).join('')}</div><button class="gordo" disabled>Proponer</button>`;const g=$e(x.el,'.gordo');$e(x.el,'.rep').onclick=q=>{const t=q.target.closest('button');if(!t)return;const i=+t.dataset.i,d=+t.dataset.d,s=v.reduce((m,k)=>m+k,0);if(d>0&&s>=10||d<0&&!v[i])return;v[i]+=d;x.tone(700+v[i]*40,.05,0,'triangle',.12);$a(x.el,'.rep em')[i].textContent=v[i];$e(x.el,'.cuenta b').textContent=10-s-d;g.disabled=s+d!==10};g.onclick=()=>{g.disabled=true;manda({m:v.join(',')})}}
    else{x.snd.beep();x.el.innerHTML=`<h2 class="gran">${a===yo?'Tu propuesta':`${x.esc(x.pl[a].n)} propone`}</h2><div class="rep ve">${x.pl.map((p,i)=>`<div class="${i===yo?'yo':''}">${im('p_'+p.a,44)}<b>${i===yo?'Tú':x.esc(p.n)}</b><span>${im('coin',24).repeat(b.v[i])}</span><em>${b.v[i]}</em></div>`).join('')}</div>${a===yo||yo<0?'<p class="toca">A ver qué votan…</p>':'<div class="vfb"><button data-i="1" class="si">Acepto</button><button data-i="0" class="no">Ni hablar</button></div>'}`;const o=$e(x.el,'.vfb');if(o)o.onclick=q=>{const t=q.target.closest('button');if(!t||env)return;t.classList.add('sel');manda({to:+t.dataset.i})}}};pinta();return{red:pinta}},
 ok:v=>{const o=v.filter(a=>a[1]!==2);return o.filter(a=>a[1]===1).length*2>=o.length},
 puntos(v,x){const a=this.cap(x),k=this.ok(v);return v.map((q,i)=>i===a?{p:k?q[0]:0,t:k?`Se queda ${q[0]}`:'¡Motín! Se queda sin nada'}:{p:k?q[0]:2,t:q[1]===1?'Aceptó':'Dijo que ni hablar'})},
 ver(x,v){const k=this.ok(v);return`<div class="sello2 ${k?'':'mal'}" style="position:static;justify-self:center;font-size:40px">${k?'¡Trato hecho!':'¡Motín!'}</div>`}},

minas:{n:'Campo de minas',lema:'Esconde tus minas y no pises las demás',reglas:'Cada uno esconde dos minas en el mismo campo. Luego, por turnos, vais destapando casillas. Si pisas una, estás fuera. Gana el último en pie y quien puso la mina suma 1.',c:['#4b6b2a','#fff','#ffd21c'],ic:'bomb',min:2,t:22,rondas:3,mus:'pensar',etapas:1,siempre:true,
 // v: 25 casillas (bits de dueño, +16 destapada), [25] vivos en bits, [26..29] puesto al caer, [30..33] víctimas
 inicio:(S,n)=>{S.b={h:S.r%n,q:S.r*1000,t:[],v:[...Array(25).fill(0),(1<<n)-1,0,0,0,0,0,0,0,0]}},
 host(x){const S=x.S,b=S.b,e=b.q%1000,n=S.pl.length;if(!e){const R=etapa(x,0,1000);if(R.includes(null)&&x.ms()>-1200)return;const v=[...b.v];R.forEach((a,i)=>{let m=a?.m?a.m.split(',').map(Number).filter(k=>k>=0&&k<25):[];while(m.length<2)m.push(Math.floor(Math.random()*25));m.slice(0,2).forEach(k=>v[k]|=1<<i)});S.b={...b,q:b.q+1,v};return{pub:true,t:12}}
  const v=[...b.v],viv=i=>v[25]>>i&1&&x.peer(i),a=x.peer(b.h)?.ac;let k=-1;if(!viv(b.h)){k=-2}else if(a&&a.q===b.q&&a.to>=0&&a.to<25&&!(v[a.to]&16))k=a.to;else if(x.ms()<-600){const l=[...Array(25).keys()].filter(i=>!(v[i]&16));k=l[Math.floor(Math.random()*l.length)]}else return;
  if(k===-2)v[25]&=~(1<<b.h);else{const m=v[k]&15;v[k]|=16;if(m){v[25]&=~(1<<b.h);v[26+b.h]=e;for(let i=0;i<n;i++)if(m>>i&1&&i!==b.h)v[30+i]++}}
  const q=[...Array(n).keys()].filter(i=>v[25]>>i&1&&x.peer(i)),tap=v.slice(0,25).filter(c=>c&16).length;if(q.length<=1||tap===25){S.b={...b,q:b.q+1,v};return{vals:v.slice(26,26+n).map((p,i)=>[v[25]>>i&1?999:p,v[30+i]])}}let h=b.h;do h=(h+1)%n;while(!q.includes(h));S.b={h,q:b.q+1,t:[],v};return{pub:true,t:12}},
 cel:(x,v,yo,todo)=>`<div class="campo">${v.slice(0,25).map((c,i)=>{const m=c&15,ab=c&16;return`<button data-i="${i}" class="${ab?m?'pum':'lib':''} ${m>>yo&1&&!ab?'mia':''} ${todo&&m&&!ab?'mia':''}" aria-label="Casilla ${i+1}">${ab&&m?im('boom'):todo&&m?im('bomb'):m>>yo&1&&!ab?im('bomb'):''}</button>`}).join('')}</div>`,
 play(x){const yo=x.seat;let q=-1,mi=[],env=-1;const pinta=()=>{const b=x.S.b;if(!b||x.S.r!==x.r||x.S.ph!=='jugar'||b.q===q)return;const an=q;q=b.q;const e=b.q%1000,v=b.v;
   if(!e){x.el.innerHTML=`<h2 class="gran">Esconde tus dos minas</h2>${this.cel(x,v,9)}<button class="gordo" disabled>Listo</button>`;const g=$e(x.el,'.gordo');$e(x.el,'.campo').onclick=k=>{const t=k.target.closest('button');if(!t||yo<0||env===q)return;const i=+t.dataset.i,p=mi.indexOf(i);p>=0?mi.splice(p,1):mi.length<2&&mi.push(i);x.snd.key();$a(x.el,'.campo button').forEach((c,j)=>{const s=mi.includes(j);c.classList.toggle('mia',s);c.innerHTML=s?im('bomb'):''});g.disabled=mi.length!==2};g.onclick=()=>{env=q;g.disabled=true;g.textContent='Escondidas';x.accion({q,m:mi.join(',')})};return}
   const mio=b.h===yo;x.el.innerHTML=`<div class="corro">${x.pl.map((p,i)=>`<div class="${i===b.h?'tiene':''} ${v[25]>>i&1?'':'muerto'}">${im('p_'+p.a)}<span>${i===yo?'Tú':x.esc(p.n)}</span></div>`).join('')}</div><p class="toca">${mio?'Te toca: destapa una casilla':`Le toca a ${x.esc(x.pl[b.h].n)}`}</p>${this.cel(x,v,yo<0?9:yo)}`;if(mio){x.tone(660,.1);navigator.vibrate?.(60)}if(an>=0&&e>1){const u=v.slice(0,25).filter(c=>c&16&&c&15).length;if(u>(this.u||0)){x.tone(80,.5,0,'sawtooth',.22);x.tone(50,.6,.05,'square',.15);navigator.vibrate?.(150);x.el.classList.remove('pillado');void x.el.offsetWidth;x.el.classList.add('pillado')}else x.tone(420,.05,0,'triangle',.12);this.u=u}else this.u=0;
   $e(x.el,'.campo').onclick=k=>{const t=k.target.closest('button');if(!t||!mio||env===q||v[+t.dataset.i]&16)return;env=q;t.classList.add('sel');x.accion({q,to:+t.dataset.i})}};
  pinta();return{red:pinta,tarde:()=>{}}},
 puntos:v=>{const r=rango(v.map(a=>a?a[0]:null));return v.map((a,i)=>({p:r[i]+(a?a[1]:0),t:!a?'No jugó':(a[0]===999?'Sobrevivió':'Pisó una mina')+(a[1]?`. Su mina cazó a ${a[1]}`:'')}))},
 ver(x){const b=x.S.b;return b?.v?.length?this.cel(x,b.v,9,true):''}},

caracoles:{n:'Carrera de caracoles',lema:'Apuesta, da lechuga y haz trampas',reglas:'Apuesta por un caracol. Luego dale lechuga a uno para que corra más y échale sal a otro para frenarlo. Si gana el tuyo, 3 puntos; si queda segundo, 1.',c:['#7cc84a','#1b1210','#fffdf6'],ic:'caracol',min:1,t:32,rondas:4,mus:'feria',siempre:true,
 N:['Turbo','Babas','Rayo','Lola'],F:[0,110,200,300],
 car(i,w=''){return`<img src="${IMG.caracol}" alt="" class="${w}" style="filter:hue-rotate(${this.F[i]}deg) saturate(1.3)">`},
 play(x){const P=['¿Por quién apuestas?','¿A quién le das lechuga?','¿A quién le echas sal?'],K=['coin','lechuga','sal_'];let e=0;const r=[];const pin=()=>{x.el.innerHTML=`<div class="pasosc">${K.map((k,i)=>`<span class="${i===e?'act':i<e?'he':''}">${im(k,40)}</span>`).join('')}</div><h2 class="gran">${P[e]}</h2><div class="ops cua">${this.N.map((n,i)=>`<button data-i="${i}" style="animation-delay:${i*.06}s">${this.car(i)}<span>${n}</span></button>`).join('')}</div>`;elige(x,'.ops',i=>setTimeout(()=>{r.push(i);if(++e<3)pin();else x.fin([...r])},300))};pin();return{fuera:()=>r.length?[r[0],r[1]??9,r[2]??9]:null}},
 tiempos(x,v){const g=x.azar('c');return this.N.map((_,i)=>{let t=6.2+g()*1.5;v.forEach(a=>{if(a){if(a[1]===i)t-=.55;if(a[2]===i)t+=.7}});return Math.max(3.8,t)+i*.003})},
 puntos(v,x){const t=this.tiempos(x,v),o=[0,1,2,3].sort((a,b)=>t[a]-t[b]);return v.map(a=>!a?{p:0,t:'No apostó'}:{p:a[0]===o[0]?3:a[0]===o[1]?1:0,t:`Apostó por ${this.N[a[0]]}, que quedó ${['primero','segundo','tercero','último'][o.indexOf(a[0])]}`})},
 demora(x,v){return Math.max(...this.tiempos(x,v))*1000+900},
 ver(x,v){const t=this.tiempos(x,v),g=x.azar('m'),w=t.indexOf(Math.min(...t));for(let i=0;i<14;i++)x.tone(200+i%3*60,.05,i*.4,'triangle',.08);setTimeout(()=>{const L=document.querySelectorAll('.cara .co');L.forEach((e,i)=>{let p=0;const k=[{left:'0%'}],n=7;for(let j=1;j<n;j++){p=Math.min(.97,Math.max(p+.02,j/n+(g()-.5)*.2));k.push({left:`calc((100% - 58px)*${p.toFixed(3)})`,offset:j/n})}k.push({left:'calc(100% - 58px)'});e.animate(k,{duration:t[i]*1000,delay:500,fill:'both'}).onfinish=()=>{if(i===w&&e.isConnected){e.parentNode.classList.add('gana');x.snd.win()}}})},30);
  return`<div class="cara">${this.N.map((n,i)=>`<div><small>${n} ${v.map((a,k)=>a&&a[0]===i?im('p_'+x.pl[k].a,22):'').join('')}</small><span class="efe">${v.map(a=>a?(a[1]===i?im('lechuga',22):'')+(a[2]===i?im('sal_',22):''):'').join('')}</span><div class="co">${this.car(i)}</div></div>`).join('')}</div>`}},

avaro:{n:'El avaricioso',lema:'Una tirada más… ¿o te plantas?',reglas:'Tira el dado y suma. Si sale un 1, lo pierdes todo. Plántate cuando quieras. Gana quien se plante con más.',c:['#b71c1c','#fff','#ffd21c'],ic:'dado',min:1,t:32,rondas:5,mus:'feria',siempre:true,
 cara:n=>`<svg viewBox="0 0 60 60" aria-hidden="true"><rect x="2" y="2" width="56" height="56" rx="13" fill="#fffdf6"/><rect x="2" y="46" width="56" height="12" rx="6" fill="#0001"/>${{1:[[30,30]],2:[[17,17],[43,43]],3:[[16,16],[30,30],[44,44]],4:[[17,17],[43,17],[17,43],[43,43]],5:[[16,16],[44,16],[30,30],[16,44],[44,44]],6:[[17,15],[43,15],[17,30],[43,30],[17,45],[43,45]]}[n].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="${n===1?8:5.500}" fill="${n===1?'#e5281b':'#1b1210'}"/>`).join('')}</svg>`,
 play(x){let s=0,fin=false,ro=false;x.el.innerHTML=`<div class="montonm"><b>0</b><small>puntos en juego</small></div><div class="dado">${this.cara(6)}</div><div class="histd"></div><button class="gordo tira">Tirar</button><button class="btn w pla" disabled>Me planto</button>`;const d=$e(x.el,'.dado'),b=$e(x.el,'.montonm b'),t=$e(x.el,'.tira'),p=$e(x.el,'.pla');
  t.onclick=()=>{if(fin||ro||x.seat<0)return;ro=true;t.disabled=p.disabled=true;d.className='dado rueda';let k=0;const z=setInterval(()=>{d.innerHTML=this.cara(1+Math.floor(Math.random()*6));x.tone(200+Math.random()*200,.03,0,'square',.05);if(++k>7){clearInterval(z);if(!x.vivo())return;const n=ent(x.rng,1,6);d.innerHTML=this.cara(n);d.className='dado '+(n===1?'uno':'cae2');ro=false;if(n===1){fin=true;s=0;b.textContent=0;x.snd.bad();navigator.vibrate?.(120);setTimeout(()=>x.fin(0),1000)}else{s+=n;b.textContent=s;x.live(s);x.tone(400+s*12,.1,0,'triangle',.16);const h=document.createElement('i');h.innerHTML=this.cara(n);$e(x.el,'.histd').append(h);t.disabled=p.disabled=false;t.textContent='Una más'}}},70)};p.onclick=()=>{if(fin)return;fin=true;t.disabled=p.disabled=true;x.snd.cash();p.textContent=`Plantado con ${s}`;setTimeout(()=>x.fin(s),500)};return{fuera:()=>s}},
 puntos:v=>{const r=rango(v.map(a=>a||null));return v.map((a,i)=>({p:a?r[i]:0,t:a?`Se plantó con ${a}`:a===0?'La avaricia rompe el saco':'No tiró'}))}}
},'farol');
})();
