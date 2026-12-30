// Las casetas. Cada juego se genera igual en todos los móviles a partir de una semilla; solo viajan las respuestas.
const F=(()=>{
const im=(n,w,c='')=>`<img src="${IMG[n]}" alt="" ${w?`width="${w}"`:''} class="${c}">`;
const $e=(e,s)=>e.querySelector(s), $a=(e,s)=>[...e.querySelectorAll(s)];
const ent=(r,a,b)=>a+Math.floor(r()*(b-a+1)), baraja=(r,a)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const TAB={1:[3],2:[3,1],3:[3,2,1],4:[3,2,1,0]};
// puntos por puesto: a cada uno, según cuántos lo han hecho mejor
const rango=v=>v.map(x=>x==null?0:TAB[v.length][v.filter(y=>y!=null&&y>x).length]);
const coma=(n,d=2)=>n.toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d});
const llano=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,'').replace(/^(un|una|el|la|los|las|unos|unas) /,'').trim();
// quién ha respondido ya en esta etapa: su acción, null si falta, undefined si se ha ido
const etapa=(x,e,b=100)=>x.pl.map((_,i)=>{const q=x.peer(i);return q?q.ac&&q.ac.q===x.r*b+e?q.ac:null:undefined});
const gente=(x,e,b,t)=>`${etapa(x,e,b).filter(Boolean).length} de ${x.pl.length} ${t}`;
// lienzo a pantalla completa para los juegos de acción
const spr={},sp=k=>spr[k]??=Object.assign(new Image(),{src:IMG[k]});
const dib=(c,k,X,Y,s,r=0)=>{const i=sp(k);if(!i.complete||!i.naturalWidth)return;c.save();c.translate(X,Y);if(r)c.rotate(r);c.drawImage(i,-s/2,-s/2,s,s);c.restore()};
function lienzo(x,cab){
  x.el.innerHTML=`<p class="cuenta">${cab}</p><div class="obra"><canvas></canvas><div class="vecinos">${x.pl.map((p,i)=>i===x.seat?'':`<span data-i="${i}">${im('p_'+p.a,30)}<b>0</b></span>`).join('')}</div></div>`;
  const cv=$e(x.el,'canvas'),R=cv.parentNode.getBoundingClientRect(),dp=Math.min(2,devicePixelRatio||1),W=R.width,H=R.height,c=cv.getContext('2d');cv.width=W*dp;cv.height=H*dp;c.scale(dp,dp);let fin=false;
  const pt=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.x)*W/r.width,y:(e.clientY-r.y)*H/r.height}};
  return{c,W,H,n:$e(x.el,'.cuenta b'),para:()=>fin=true,red:f=>x.pl.forEach((p,i)=>{const b=$e(x.el,`.vecinos [data-i="${i}"] b`);if(b){const v=+x.peer(i)?.l||0;b.textContent=typeof f==='function'?f(v):v}}),
    toca:h=>{if(x.seat<0)return;cv.onpointerdown=e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch{}h.ini(pt(e))};cv.onpointermove=e=>h.mue(pt(e));cv.onpointerup=cv.onpointercancel=()=>h.fin()},
    bucle:f=>{let p=performance.now();const g=t=>{if(fin||!x.vivo())return;const d=Math.max(0,Math.min(34,t-p));p=t;f(d,t);requestAnimationFrame(g)};requestAnimationFrame(g)}}}
// pizarra para dibujar con el dedo; el dibujo viaja como texto corto
function pizarra(h,w,al,cb,toast){
  const G=J.garabato;h.insertAdjacentHTML('beforeend',`<canvas class="lienzo libre" width="${w}" height="${al}" style="aspect-ratio:${w}/${al}" aria-label="Lienzo para dibujar"></canvas><div class="tintas">${G.COL.map((c,i)=>`<button data-c="${i}" aria-label="Color ${i+1}" aria-pressed="${!i}" style="--p:${c}"></button>`).join('')}<button data-c="u" class="tx">Deshacer</button><button data-c="x" class="tx">Borrar</button></div>`);
  const cv=$e(h,'canvas');let d='',col=0,ult='',on=false,tm=0,z,no=false;const pt=e=>{const r=cv.getBoundingClientRect();return G.ALF[Math.max(0,Math.min(84,Math.round((e.clientX-r.x)/r.width*84)))]+G.ALF[Math.max(0,Math.min(84,Math.round((e.clientY-r.y)/r.width*84)))]};
  const manda=()=>{clearTimeout(z);const n=Date.now();if(n-tm>500){tm=n;cb(d)}else z=setTimeout(()=>{tm=Date.now();cb(d)},500)};
  cv.onpointerdown=e=>{if(no)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch{}if(d.length>3600)return toast('Se acabó la tinta. Borra algo.');on=true;ult=pt(e);d+=(d?';':'')+col+ult;G.traza(cv,d);manda()};
  cv.onpointermove=e=>{if(!on||no||d.length>3700)return;const p=pt(e);if(p!==ult){ult=p;d+=p;G.traza(cv,d);manda()}};cv.onpointerup=cv.onpointercancel=()=>{on=false;manda()};
  $e(h,'.tintas').onclick=e=>{const b=e.target.closest('button');if(!b||no)return;const c=b.dataset.c;if(c==='x')d='';else if(c==='u')d=d.split(';').slice(0,-1).join(';');else{col=+c;$a(h,'.tintas [data-c]').forEach(o=>o.setAttribute('aria-pressed',o===b));return}G.traza(cv,d);manda()};
  return{para:()=>{no=true;clearTimeout(z);cb(d)}}}
// pinta en pantalla los dibujos de cada jugador: <canvas data-tr="asiento">
const trazos=x=>{const f=()=>document.querySelectorAll('canvas[data-tr]').forEach(c=>J.garabato.traza(c,x.peer(+c.dataset.tr)?.d));setTimeout(f,60);setTimeout(f,900)};
// acciones rápidas: se mandan las últimas, por si alguna se pierde por el camino
const manos=x=>{let n=x.r*1000,h='';return u=>{n++;h=(h+u).slice(-36);x.accion({q:n,to:0,m:h})}};
const lee=(x,mem,i,L)=>{const a=x.peer(i)?.ac;if(!a||!a.m||Math.floor(a.q/1000)!==x.r)return[];let u=mem['u'+i]??x.r*1000;if(a.q<u)u=x.r*1000;const k=Math.min(a.q-u,Math.floor(a.m.length/L));mem['u'+i]=a.q;return k>0?a.m.slice(-k*L).match(new RegExp(`.{${L}}`,'g')):[]};
const TONO=[392,494,587,784,988,1175];
// regla con el blanco en el centro y cada jugador donde cayó
const regla=(x,err,txt,tope)=>`<div class="rul dia"><div class="ln"></div><div class="blanco"></div>${err.map((e,i)=>[e,i]).filter(o=>o[0]!=null).sort((a,b)=>a[0]-b[0]).map(([e,i],j)=>`<div class="pin" style="left:${50+Math.max(-1,Math.min(1,e/tope))*42}%;animation-delay:${.3+j*.35}s"><i style="height:${[10,72,134,196][j%4]}px"></i><div style="bottom:${[7,69,131,193][j%4]}px">${im('p_'+x.pl[i].a)}<span>${txt[i]}</span></div></div>`).join('')}</div>`;

const J={
ojo:{n:'A ojo',lema:'Acierta el precio de cosas de verdad',c:['#e5281b','#fff','#ffd21c'],ic:'cart',min:1},

impostor:{n:'El impostor',lema:'Uno no sabe la palabra. ¿Quién es?',reglas:'Todos veis la misma palabra menos uno, el impostor, que solo sabe el tema. Por turnos, dad una pista de pocas palabras. Luego votáis. Si le pilláis, aún puede salvarse adivinando la palabra.',c:['#5b2a9d','#fff','#ffd21c'],ic:'masks',min:3,t:30,rondas:3,mus:'pensar',nuevo:1,etapas:1,siempre:true,
 T:{'Comida':'pizza,paella,sushi,tortilla,helado,hamburguesa,croqueta,sopa,chocolate,queso,sandía,churros','Animales':'elefante,pingüino,tiburón,gato,serpiente,caballo,araña,delfín,gallina,mono,tortuga,murciélago','Sitios':'playa,hospital,aeropuerto,cárcel,gimnasio,cine,colegio,desierto,iglesia,ascensor,discoteca,supermercado','Trabajos':'bombero,dentista,camarero,piloto,payaso,policía,profesor,peluquero,astronauta,espía,taxista,cocinero','Cosas de casa':'nevera,sofá,espejo,ducha,lavadora,almohada,tele,escoba,váter,microondas,persiana,mando','Deportes':'fútbol,boxeo,natación,golf,esquí,tenis,surf,ajedrez,ciclismo,yoga,baloncesto,escalada','De fiesta':'boda,karaoke,resaca,Nochevieja,Halloween,cumpleaños,verbena,concierto,disfraz,barbacoa,despedida,fuegos artificiales','Para moverse':'avión,patinete,tren,submarino,tractor,ambulancia,globo,moto,metro,barco,cohete,bicicleta','En el móvil':'WhatsApp,selfi,alarma,linterna,batería,contraseña,meme,wifi,cámara,llamada,mapa,nota de voz'},
 datos(x){const te=baraja(x.raiz(),Object.keys(this.T))[x.r%9],g=x.azar('i'),pa=baraja(g,this.T[te].split(',')),n=x.pl.length,imp=ent(g,0,n-1),s=(imp+1+ent(g,0,n-2))%n;return{te,w:pa[0],ops:baraja(g,pa.slice(0,6)),imp,orden:x.pl.map((_,i)=>(s+i)%n)}},
 pillado(v,imp){const c=v.map((_,i)=>v.filter(a=>a!=null&&a%10===i).length);return c.every((k,i)=>i===imp||k<c[imp])},
 inicio:S=>{S.b={h:0,q:S.r*100,t:[],v:[]}},
 host(x){const S=x.S,b=S.b,n=S.pl.length,d=this.datos(x),e=b.q%100,R=etapa(x,e),tarde=x.ms()<-1200;
  if(e<n){const a=R[d.orden[e]];if(a===null&&!tarde)return;S.b={...b,q:b.q+1,t:[...b.t,a?.m||'…']};return{pub:true,t:e+1<n?30:45}}
  if(e===n){if(R.includes(null)&&!tarde)return;const v=R.map((a,i)=>a&&a.to>=0&&a.to<n&&a.to!==i?a.to:9);if(!this.pillado(v,d.imp))return{vals:v};S.b={...b,q:b.q+1,v};return{pub:true,t:20}}
  const a=R[d.imp];if(a===null&&!tarde)return;return{vals:b.v.map((k,i)=>i===d.imp&&a?k+10*(a.to+1):k)}},
 play(x){const d=this.datos(x),n=x.pl.length,yo=x.seat,soy=yo===d.imp,N=i=>i===yo?'Tú':x.esc(x.pl[i].n);let et=-1,env=false;
  x.el.innerHTML=`${yo<0?'':`<button class="carta" aria-label="Mantén pulsado para ver tu carta"><span class="tapa">${im('eyes',44)}Mantén pulsado para ver tu carta</span><span class="cara ${soy?'imp':''}">${soy?`<small>Eres</small><b>El impostor</b><small>Tema: ${d.te}</small>`:`<small>${d.te}</small><b>${d.w}</b>`}</span></button>`}<div class="pistas"></div><div class="mesa"></div>`;
  const ca=$e(x.el,'.carta'),me=$e(x.el,'.mesa');if(ca){ca.onpointerdown=e=>{e.preventDefault();ca.classList.add('ve');x.snd.key()};ca.onpointerup=ca.onpointerleave=ca.onpointercancel=()=>ca.classList.remove('ve');ca.onkeydown=e=>{if(e.key===' '||e.key==='Enter')ca.classList.add('ve')};ca.onkeyup=()=>ca.classList.remove('ve');ca.oncontextmenu=e=>e.preventDefault()}
  const manda=a=>{if(env)return;env=true;x.snd.lock();x.accion({q:x.S.b.q,...a})};
  const pinta=()=>{const b=x.S.b;if(!b||x.S.r!==x.r||x.S.ph!=='jugar')return;const e=b.q%100;
   if(e!==et){et=e;env=false;$e(x.el,'.pistas').innerHTML=d.orden.map((i,k)=>`<div class="${k===e?'turno':''} ${k<e?'dicha':''}">${im('p_'+x.pl[i].a)}<p>${k<e?x.esc(b.t[k]||'…'):k===e?'<i class="pts"><s></s><s></s><s></s></i>':''}</p><small>${N(i)}</small></div>`).join('');
    if(e<n){const i=d.orden[e];if(i===yo){x.tone(660,.12);x.tone(990,.16,.1);navigator.vibrate?.(80);me.innerHTML=`<p class="toca">Te toca: da una pista</p><form class="resp"><input class="in" id="pis" maxlength="26" placeholder="Que no sea muy obvia" aria-label="Tu pista" autocomplete="off"><button class="btn b">Va</button></form>`;
      $e(me,'form').onsubmit=v=>{v.preventDefault();const t=$e(me,'input').value.trim();if(!t)return;if(!soy&&llano(t).includes(llano(d.w)))return x.toast('¡No digas la palabra!');me.innerHTML='<p class="toca">¡Dicho!</p>';manda({m:t})}}
     else me.innerHTML=`<p class="toca">Le toca a ${N(i)}</p>`}
    else if(e===n){x.snd.beep();ca?.classList.add('mini');me.innerHTML=yo<0?'<p class="toca">Están votando</p>':`<h2 class="gran">¿Quién es el impostor?</h2><div class="ops cua">${x.pl.map((p,i)=>i===yo?'':`<button data-i="${i}">${im('p_'+p.a)}<span>${x.esc(p.n)}</span></button>`).join('')}</div><p class="van"></p>`;
     const o=$e(me,'.ops');if(o)o.onclick=v=>{const t=v.target.closest('button');if(!t||env)return;t.classList.add('sel');manda({to:+t.dataset.i})}}
    else{x.tone(180,.4,0,'sawtooth',.1);ca?.classList.add('mini');me.innerHTML=soy?`<h2 class="gran">¡Te han pillado! ¿Cuál era la palabra?</h2><div class="ops txt">${d.ops.map((w,i)=>`<button data-i="${i}">${w}</button>`).join('')}</div>`:`<div class="caza">${im('p_'+x.pl[d.imp].a,110)}${im('siren',56)}</div><h2 class="gran">¡Era ${N(d.imp)}!</h2><p class="toca">Si adivina la palabra, se salva</p>`;
     const o=$e(me,'.ops');if(o)o.onclick=v=>{const t=v.target.closest('button');if(!t||env)return;t.classList.add('sel');manda({to:+t.dataset.i})}}}
   if(e===n){const k=$e(me,'.van');if(k)k.textContent=`${etapa(x,e).filter(Boolean).length} de ${n} han votado`}};
  pinta();return{red:pinta,tarde:()=>{const i=$e(me,'#pis');if(i?.value.trim()&&!env&&!(!soy&&llano(i.value).includes(llano(d.w))))manda({m:i.value.trim()})}}},
 puntos(v,x){const d=this.datos(x),pi=this.pillado(v,d.imp),ad=pi&&d.ops[Math.floor((v[d.imp]||0)/10)-1]===d.w;return v.map((a,i)=>i===d.imp?!pi?{p:3,t:'Era el impostor y ha colado'}:ad?{p:2,t:'Pillado, pero adivinó la palabra'}:{p:0,t:'Era el impostor. ¡Pillado!'}:a!=null&&a%10===d.imp?{p:2,t:'Le caló'}:{p:0,t:a==null||a%10>3?'No votó':`Sospechó de ${x.pl[a%10]?.n||'nadie'}`})},
 ver(x,v){const d=this.datos(x),t=x.S.b?.t||[];return`<div class="desen"><div class="caza">${im('p_'+x.pl[d.imp].a,120)}${im('masks',62)}</div><h2>El impostor era ${x.esc(x.pl[d.imp].n)}</h2><p>La palabra: <b>${d.w}</b></p></div><div class="pistas fin">${d.orden.map((i,k)=>`<div class="dicha">${im('p_'+x.pl[i].a)}<p>${x.esc(t[k]||'…')}</p></div>`).join('')}</div>`}},

trola:{n:'Trola',lema:'Cuela tu mentira y caza la verdad',reglas:'Sale un dato real y rarísimo con un hueco. Cada uno se inventa una respuesta. Después salen todas mezcladas con la verdadera: 2 puntos si la encuentras y 1 por cada amigo que pique con tu trola.',c:['#0a8f8f','#fff','#ffd21c'],ic:'liar',min:2,t:60,rondas:5,mus:'pensar',nuevo:1,etapas:1,siempre:true,
 Q:`En Suiza está prohibido tener una sola…|cobaya|gallina
El animal nacional de Escocia es…|el unicornio|el erizo
Las cacas del wombat tienen forma de…|cubo|estrella
Para no separarse mientras duermen, las nutrias marinas se cogen de…|la mano|la cola
En 1932, el ejército de Australia salió con ametralladoras a luchar contra…|los emús|los conejos
Cuando nació, en 1889, Nintendo vendía…|cartas|paraguas
Las primeras canastas de baloncesto eran cestas de…|melocotones|pescado
Parte de las cenizas del creador del bote de Pringles se enterró en…|un bote de Pringles|un campo de patatas
En Japón, por Navidad, es tradición cenar…|pollo frito de KFC|pizza de atún
En verano, con el calor, la torre Eiffel…|crece|cambia de color
Lo primero que se vendió en la web que hoy es eBay fue…|un puntero láser roto|una tostadora usada
Los koalas tienen casi idénticas a las nuestras…|las huellas dactilares|las orejas
En los años 1830, en Estados Unidos, el kétchup se vendía como…|medicina|tinte para el pelo
El país con más pirámides del mundo es…|Sudán|Perú
Las mariposas notan los sabores con…|las patas|las alas
Para un botánico, el plátano es…|una baya|una raíz
En la Luna, los astronautas dejaron bolsas llenas de…|caca|arena de playa
Una nube blanca de las normales pesa más o menos…|500 toneladas|2 kilos
En 1518, en Estrasburgo, cientos de personas no podían parar de…|bailar|reírse
Para blanquearse los dientes, los romanos usaban…|orina|leche de burra
En Londres, Mary Smith despertaba a los obreros disparando a sus ventanas…|guisantes secos|bolas de nieve
La Guardia Real de Noruega nombró caballero a…|un pingüino|un reno
En Islandia hay una app para no ligar sin querer con…|tus primos|tus vecinos
El agujero de la tapa del boli Bic sirve para…|no ahogarte si te la tragas|que no se seque
El algodón de azúcar lo inventaron un pastelero y…|un dentista|un payaso
Los tiburones existen desde antes que…|los árboles|las medusas
Por fechas, Cleopatra está más cerca de la llegada a la Luna que de…|la Gran Pirámide|Julio César
En Venus, un día dura más que…|un año|un siglo
El símbolo # también se llama…|octothorpe|cuadrinchi
En Finlandia hay campeonatos de saltos montando…|caballitos de palo|avestruces
En Finlandia se celebra el campeonato del mundo de cargar con…|la esposa|la suegra
En una colina de Gloucester, Inglaterra, la gente se tira rodando detrás de…|un queso|una sandía
En Lopburi, Tailandia, cada año preparan un banquete enorme para…|los monos|los fantasmas
En Talkeetna, Alaska, durante casi veinte años el alcalde honorífico fue…|un gato|un alce
A un perro se le puede identificar por la huella de…|la nariz|la lengua
El logotipo de Chupa Chups lo diseñó…|Salvador Dalí|Pablo Picasso
La primera webcam de la historia vigilaba…|una cafetera|un gallinero
Parte de la Gran Muralla china se pegó con una mezcla que lleva…|arroz|miel
La sangre del cangrejo herradura es…|azul|transparente
El ave lira es capaz de imitar el ruido de…|una motosierra|un helicóptero
La palabra «robot» viene de una palabra checa que significa…|trabajo forzado|hombre de lata
En 1919, una ola gigante inundó una calle de Boston. Era de…|melaza|mostaza
En 1814, una riada mató a varias personas en Londres. Era de…|cerveza|tinta
El plástico de burbujas se inventó para usarlo como…|papel pintado|colchón
La plastilina Play-Doh se vendía al principio para…|limpiar paredes|tapar goteras
Antes de llamarse Google, el buscador se llamaba…|BackRub|Searchy
Según una investigadora, las vacas se estresan si las separan de…|su mejor amiga|su prado
Los pulpos tienen tres…|corazones|cerebros`.split('\n').map(l=>l.split('|')),
 dato(x){return baraja(x.raiz(),this.Q)[x.r%this.Q.length]},
 opciones(x){const[,ve,ca]=this.dato(x),m=new Map,pon=(t,k)=>{const l=llano(t);if(!l)return;const o=m.get(l);o?o.m|=k:m.set(l,{t,m:k})};pon(ve,16);pon(ca,32);(x.S.b?.t||[]).forEach((t,i)=>pon(t,1<<i));return baraja(x.azar('o'),[...m.values()])},
 inicio:S=>{S.b={h:0,q:S.r*100,t:[],v:[]}},
 host(x){const S=x.S,b=S.b,e=b.q%100,R=etapa(x,e);if(R.includes(null)&&x.ms()>-1200)return;
  if(!e){S.b={...b,q:b.q+1,t:R.map(a=>a?.m||'')};return{pub:true,t:35}}
  const o=this.opciones(x);return{vals:R.map((a,i)=>{const k=a&&o[a.to]?.m||0;return k>>i&1?0:k})}},
 play(x){const[q,ve]=this.dato(x),n=x.pl.length,yo=x.seat;let et=-1,env=false;
  const manda=a=>{if(env)return;env=true;x.snd.lock();x.accion({q:x.S.b.q,...a})},cierra=()=>`<div class="sobre">${im('letter',84)}</div>`;
  const pinta=()=>{const b=x.S.b;if(!b||x.S.r!==x.r||x.S.ph!=='jugar')return;const e=b.q%100;
   if(e!==et){et=e;env=false;const fr=`<div class="dato">${im('bulb',46)}<h2>${q}</h2></div>`;
    if(!e){x.el.innerHTML=fr+(yo<0?'':`<form class="tro"><input class="in" id="men" maxlength="32" placeholder="Tu mentira" aria-label="Tu mentira" autocomplete="off"><button class="gordo">Colar mi trola</button></form>`)+'<p class="van"></p>';
     const f=$e(x.el,'form');if(f)f.onsubmit=v=>{v.preventDefault();const t=$e(f,'input').value.trim().replace(/[.…]+$/,'');if(!llano(t))return;if(this.verdad(t,ve)){x.snd.win();return x.toast('¡Esa es la verdad! Calla e invéntate otra.')}f.outerHTML=cierra();manda({m:t})}}
    else{x.snd.beep();const o=this.opciones(x);x.el.innerHTML=fr+`<div class="ops txt">${o.map((k,i)=>`<button data-i="${i}" style="animation-delay:${i*.12}s" ${yo>=0&&k.m>>yo&1?'disabled':''}>${x.esc(k.t)}${yo>=0&&k.m>>yo&1?'<small>La tuya</small>':''}</button>`).join('')}</div><p class="van"></p>`;
     $e(x.el,'.ops').onclick=v=>{const t=v.target.closest('button');if(!t||t.disabled||env||yo<0)return;t.classList.add('sel');manda({to:+t.dataset.i})}}}
   const k=$e(x.el,'.van');if(k)k.textContent=`${etapa(x,e).filter(Boolean).length} de ${n} ${e?'han elegido':'han escrito'}`};
  pinta();return{red:pinta,tarde:()=>{const i=$e(x.el,'#men'),t=i?.value.trim();if(t&&!env&&!this.verdad(t,ve))manda({m:t})}}},
 verdad:(t,ve)=>{const a=llano(t),b=llano(ve);return!!a&&(a===b||a.length>3&&(a.includes(b)||b.split(' ').includes(a)))},
 puntos:v=>v.map((a,i)=>{const c=v.filter((b,j)=>j!==i&&b>>i&1).length,s=a&16;return{p:(s?2:0)+c,t:(s?'Dio con la verdad':a&32?'Picó con la de la casa':a?'Picó con una trola':'No eligió')+(c?` y coló la suya a ${c}`:'')}}),
 ver(x,v){const[q,ve]=this.dato(x);return`<div class="dato">${im('bulb',46)}<h2>${q}</h2></div><div class="verdad">${ve}</div><div class="trolas">${this.opciones(x).filter(o=>!(o.m&16)).map((o,k)=>`<div style="animation-delay:${1+k*.18}s"><b>${x.esc(o.t)}</b><span>${x.pl.map((p,i)=>o.m>>i&1?im('p_'+p.a,28):'').join('')||'de la casa'}</span><em>${x.pl.map((p,i)=>v[i]===o.m?im('p_'+p.a,28):'').join('')||'nadie picó'}</em></div>`).join('')}</div>`}},

atraco:{n:'Atraco al banco',lema:'¿Robas, vigilas o te chivas?',reglas:'Primero dices a los demás qué vas a hacer. Luego eliges en secreto lo que haces de verdad. Los que roban se reparten el botín, pero si alguien se chiva se quedan sin nada. Si robáis todos, salta la alarma.',c:['#22303c','#fff','#ffd21c'],ic:'bank',min:2,t:40,rondas:6,mus:'feria',nuevo:1,siempre:true,
 A:[['moneybag','Robar','Te llevas tu parte del botín'],['eyes','Vigilar','1 punto seguro'],['megaf','Chivarte','3 puntos si alguien roba']],
 golpe(v){const r=v.filter(a=>a?.[0]===0).length,c=v.filter(a=>a?.[0]===2).length;return!r?'nada':c?'chivato':r===v.length&&r>1?'alarma':'exito'},
 bote(x){let b=6;for(let k=0;k<x.r;k++)b=this.golpe(x.S.hist[k].map(o=>o.v))==='exito'?6:b+2;return b},
 play(x){const yo=x.seat,b=this.bote(x);let di=-1,ha=-1;
  x.el.innerHTML=`<div class="boveda"><div class="puerta"><i></i></div><p>Botín<b>${b}</b></p></div><div class="corro dicen">${x.pl.map((p,i)=>`<div class="tiene"><span class="glo" data-g="${i}"></span>${im('p_'+p.a)}<span>${i===yo?'Tú':x.esc(p.n)}</span></div>`).join('')}</div><div class="mesa"></div>`;
  const me=$e(x.el,'.mesa'),carta=t=>`<h2 class="gran">${t}</h2><div class="plan">${this.A.map(([ic,n,s],i)=>`<button data-i="${i}" style="animation-delay:${i*.07}s">${im(ic)}<b>${n}</b><small>${s}</small></button>`).join('')}</div>`;
  const uno=()=>{me.innerHTML=carta('¿Qué les dices que harás?');$e(me,'.plan').onclick=e=>{const t=e.target.closest('button');if(!t)return;di=+t.dataset.i;x.snd.key();x.accion({q:x.r*100+50,to:di});red();dos()}},
   dos=()=>{me.classList.add('secreto');me.innerHTML=carta('¿Y qué haces de verdad?')+'<p class="van">Nadie lo verá hasta el final</p>';$e(me,'.plan').onclick=e=>{const t=e.target.closest('button');if(!t||ha>=0)return;ha=+t.dataset.i;t.classList.add('sel');setTimeout(()=>{if(!x.vivo())return;me.classList.remove('secreto');me.innerHTML=`<p class="toca">${im('lock',44)}Decidido. A ver los demás…</p>`;x.fin([ha,di])},380)}};
  const red=()=>x.pl.forEach((p,i)=>{const a=x.peer(i)?.ac,g=$e(x.el,`[data-g="${i}"]`);if(a&&a.q===x.r*100+50&&this.A[a.to]&&g&&g.dataset.v!==String(a.to)){g.dataset.v=a.to;g.innerHTML=im(this.A[a.to][0]);g.classList.add('si');if(i!==yo)x.tone(520,.07)}});
  if(yo>=0)uno();else me.innerHTML='<p class="toca">Están planeando el golpe</p>';red();return{red,fuera:()=>ha>=0?[ha,di]:di>=0?[1,di]:null}},
 puntos(v,x){const g=this.golpe(v),n=v.filter(a=>a?.[0]===0).length,b=this.bote(x),D=['robaba','vigilaba','se chivaba'];return v.map(a=>{if(!a)return{p:0,t:'Se quedó en casa'};const[c,d]=a,m=d>=0&&d!==c?`. ¡Y dijo que ${D[d]}!`:'';return c===0?g==='exito'?{p:Math.max(1,Math.floor(b/n)),t:'Robó y escapó'+m}:{p:0,t:(g==='alarma'?'Robó y saltó la alarma':'Robó y le delataron')+m}:c===1?{p:1,t:'Vigiló'+m}:g==='chivato'?{p:3,t:'Se chivó y acertó'+m}:{p:0,t:'Se chivó de nadie'+m}})},
 ver(x,v){const g=this.golpe(v);if(g==='alarma'||g==='chivato')for(let i=0;i<4;i++){x.tone(740,.22,i*.5,'square',.04);x.tone(520,.22,i*.5+.25,'square',.04)}
  return`<div class="escena ${g}"><div class="boveda ${g==='exito'?'abre':''}"><div class="puerta"><i></i></div>${g==='exito'?Array.from({length:12},(_,i)=>`<img class="mon" src="${IMG.coin}" alt="" style="--x:${(i*53%240)-120}px;--y:${-60-(i*37%90)}px;animation-delay:${.7+i*.05}s">`).join(''):''}${g==='alarma'||g==='chivato'?im('siren',70,'sir'):''}</div><h2>${{exito:'¡Golpe perfecto!',alarma:'¡Salta la alarma!',chivato:'¡Os han delatado!',nada:'Nadie se atrevió'}[g]}</h2><p>${g==='exito'?`Botín de ${this.bote(x)}`:'El botín crece para la próxima'}</p></div><div class="corro dicen">${x.pl.map((p,i)=>`<div class="tiene"><span class="glo si real" style="animation-delay:${.4+i*.2}s">${v[i]?im(this.A[v[i][0]][0]):''}</span>${im('p_'+p.a)}<span>${x.esc(p.n)}</span></div>`).join('')}</div>`}},

subasta:{n:'Subasta de trasteros',lema:'Diez segundos para mirar. Y a pujar',reglas:'Se abre un trastero lleno de trastos y tesoros escondidos. Tenéis diez segundos para mirarlo; con el dedo sale la lupa. Luego se cierra y pujáis en directo. Quien se lo queda gana lo que valga todo, menos lo que ha pagado.',c:['#8a1f4b','#fff','#ffd21c'],ic:'mazo2',min:2,t:5,rondas:4,mus:'feria',nuevo:1,etapas:1,siempre:true,uni:'€',DINERO:2000,
 tras(x,r=x.r){const T=baraja(x.raiz(),TRAS)[r%TRAS.length],s=x.azar0('b'+r),b=[0,10,40,150,400,900][ent(s,0,5)];return{f:T.f,o:T.o.map(o=>o[0]==='Baúl cerrado'?[b>99?'Baúl con joyas dentro':b?'Baúl con ropa vieja':'Baúl vacío',b,...o.slice(2)]:o[1]>=450&&s()<.28?[o[0]+'… ¡falso!',10,...o.slice(2)]:[o[0],Math.max(5,Math.round(o[1]*(.65+s()*.8)/5)*5),...o.slice(2)]).sort((a,b)=>a[1]-b[1])}},
 vale(x,r){return this.tras(x,r).o.reduce((a,o)=>a+o[1],0)},
 saldos(x,h=x.r){return x.pl.map((_,i)=>{let s=this.DINERO;for(let k=0;k<h;k++){const v=x.S.hist[k]?.[i]?.v;if(v>0)s+=this.vale(x,k)-v}return Math.max(0,s)})},
 // b.v = [etapa, precio, ¿hay alguien arriba?, quién pasa (bits)]
 inicio:S=>{S.b={h:0,q:S.r*1000,t:[],v:[0,0,0,0]}},
 host(x){const S=x.S,b=S.b,[e,pr,li,no]=b.v,ms=x.ms(),n=S.pl.length;
  if(e<2){if(ms>0)return;S.b={...b,q:b.q+1,v:[e+1,0,0,0]};return{pub:true,t:e?12:10}}
  const s=this.saldos(x);let me=pr,qu=-1,pa=no;
  for(let i=0;i<n;i++){const a=x.peer(i)?.ac;if(!a||Math.floor(a.q/1000)!==x.r)continue;if(a.to===-1){if(!(li&&b.h===i))pa|=1<<i}else if(a.to>me&&a.to<=s[i]&&!(li&&b.h===i)&&!(pa>>i&1)){me=a.to;qu=i}}
  const fuera=(h,k)=>S.pl.every((_,i)=>k>>i&1||h===i||!x.peer(i));
  if(qu>=0){S.b={...b,h:qu,q:b.q+1,v:[2,me,1,pa]};return{pub:true,t:fuera(qu,pa)?2:7}}
  if(pa!==no){S.b={...b,q:b.q+1,v:[2,pr,li,pa]};return fuera(li?b.h:-1,pa)?{pub:true,t:2}:{pub:true}}
  if(ms<-350)return{vals:S.pl.map((_,i)=>li&&i===b.h?pr:0)}},
 gente(x,q,t){return`<div class="pres habla${q}">${im('lola','','p1')}<p class="bocata" role="status">${t}</p>${im('mazo','','p2')}</div>`},
 persiana:(n,c='')=>`<div class="persi ${c}"><b>${n}</b><i></i></div>`,
 play(x){const T=this.tras(x),yo=x.seat,s=this.saldos(x),mi=s[yo]||0,src='img/'+T.f+'.webp';new Image().src=src;let et=-1,q=-1,dicho='',pas=false,env=0;
  const di=(quien,t,v)=>{if(dicho===t)return;dicho=t;const p=$e(x.el,'.pres');if(!p)return;p.className='pres habla'+quien;const b=$e(p,'.bocata');b.textContent=t;b.style.animation='none';void b.offsetWidth;b.style.animation='';if(v)x.voz(v)};
  const golpe=()=>{x.tone(110,.18,0,'square',.16);x.tone(70,.25,.02,'sawtooth',.14)};
  const pinta=()=>{const b=x.S.b;if(!b||x.S.r!==x.r||x.S.ph!=='jugar')return;const[e,pr,li,no]=b.v;
   if(e!==et){et=e;q=b.q;
    if(e===0){x.el.innerHTML=`${this.gente(x,1,'')}<div class="foto">${this.persiana(x.r+1,'cerrada')}</div>`;di(1,x.r?'¡Vamos con otro trastero!':'¡Bienvenidos a la subasta!',x.r?'s_otro':'s_hola')}
    else if(e===1){x.el.innerHTML=`${this.gente(x,2,'')}<div class="foto" id="foto"><img src="${src}" alt="Trastero lleno de objetos" draggable="false">${this.persiana(x.r+1,'sube')}<div class="lente"></div></div>`;di(2,'Diez segundos. ¡Mirad bien!','s_mirad');for(let i=0;i<9;i++)x.tone(160+i*22,.07,i*.07,'square',.05);
     const f=$e(x.el,'#foto'),l=$e(f,'.lente'),mu=v=>{const r=f.getBoundingClientRect(),X=v.clientX-r.x,Y=v.clientY-r.y,Z=2.3,D=74;l.style.cssText=`display:block;left:${Math.max(-20,Math.min(r.width-128,X-D))}px;top:${Math.max(-20,Y-D*2-26)}px;background-image:url(${src});background-size:${r.width*Z}px ${r.height*Z}px;background-position:${D-X*Z}px ${D-Y*Z}px`};
     f.onpointerdown=v=>{v.preventDefault();try{f.setPointerCapture(v.pointerId)}catch{}mu(v)};f.onpointermove=v=>{if(v.buttons||v.pointerType==='mouse')mu(v)};f.onpointerup=f.onpointercancel=()=>l.style.display='none'}
    else{golpe();navigator.vibrate?.(60);x.el.innerHTML=`${this.gente(x,1,'')}<div class="ring">${x.pl.map((p,i)=>`<div class="postor" data-i="${i}">${im('p_'+p.a)}<span class="pal"></span><small>${i===yo?'Tú':x.esc(p.n)}</small><em>${s[i]} €</em></div>`).join('')}</div><div class="precio"><small>Precio</small><b>0 €</b></div>${yo<0?'':`<div class="pujar">${[10,50,100,300].map(k=>`<button data-k="${k}">+${k}</button>`).join('')}</div><button class="btn w paso2">Yo paso</button>`}`;di(1,'¡Se cierra! ¿Quién da más?','s_puja');
     const ofrece=to=>{if(Date.now()-env<250)return;env=Date.now();x.snd.key();x.accion({q:x.S.b.q,to})};
     const p=$e(x.el,'.pujar');if(p)p.onclick=v=>{const t=v.target.closest('button');if(t&&!t.disabled)ofrece(x.S.b.v[1]+ +t.dataset.k)};const y=$e(x.el,'.paso2');if(y)y.onclick=()=>{pas=true;y.disabled=true;y.textContent='Has pasado';ofrece(-1);botones()};q=-1}}
   if(e===2&&b.q!==q){const nueva=q>=0||li;q=b.q;const c=$e(x.el,'.precio b');if(c&&c.textContent!==pr+' €'){c.textContent=pr+' €';c.parentNode.classList.remove('bota');void c.offsetWidth;c.parentNode.classList.add('bota');if(li){x.tone(520+Math.min(pr,1500)*.5,.1,0,'triangle',.16);const o=$e(x.el,`[data-i="${b.h}"] .pal`);o.textContent=pr;o.classList.remove('alza');void o.offsetWidth;o.classList.add('alza');dicho='';di(b.h%2?2:1,`${b.h===yo?'¡Tú, con':'¡'+x.pl[b.h].n+' da'} ${pr}!`)}}
    x.pl.forEach((_,i)=>{const o=$e(x.el,`.postor[data-i="${i}"]`);o.classList.toggle('lider',!!li&&i===b.h);o.classList.toggle('pasa',!!(no>>i&1))});botones()}};
  const botones=()=>{const[,pr,li,no]=x.S.b.v,soy=li&&x.S.b.h===yo;$a(x.el,'.pujar button').forEach(t=>t.disabled=soy||pas||no>>yo&1||pr+ +t.dataset.k>mi);const y=$e(x.el,'.paso2');if(y){y.hidden=!!soy}};
  const reloj=setInterval(()=>{if(!x.vivo())return clearInterval(reloj);const m=x.ms(),b=x.S.b;if(!b)return;if(et===2){const li=b.v[2];if(m<800&&li)di(2,'¡Y a las tres!');else if(m<2400&&li)di(2,'¡A las dos!','s_dos');else if(m<4200&&li)di(2,'¡A la una!','s_una');else if(m<4000&&!li)di(1,'¿Nadie se anima?')}},120);
  pinta();return{red:pinta,fin:()=>clearInterval(reloj)}},
 puntos(v,x){const t=this.vale(x);return v.map((a,i)=>a>0?{p:t-a,t:`Pagó ${a} € y valía ${t} €`}:{p:0,t:'No se lo quedó'})},
 demora(x,v){return 1500+this.tras(x).o.length*620+900},
 ver(x,v){const T=this.tras(x),src='img/'+T.f+'.webp',g=v.findIndex(a=>a>0),pa=g<0?0:v[g],tot=this.vale(x);x.tone(110,.18,0,'square',.16);x.voz(g<0?'s_nadie':'s_vendido');
  setTimeout(()=>{const f=document.querySelector('.foto.rep');if(!f)return;const ci=f.querySelector('.cifra2'),fi=document.querySelector('.ficha2');let s=0;T.o.forEach(([n,va,a,b,c,d],k)=>setTimeout(()=>{if(!f.isConnected)return;s+=va;ci.textContent=s+' €';ci.classList.toggle('sup',s>=pa&&pa>0);x.tone(va>299?1175:va>99?784:va?523:240,.12,0,'triangle',.17);if(va>299)x.tone(1568,.2,.09,'triangle',.14);
    f.querySelector('.aro')?.classList.add('v');f.querySelectorAll('.aro').forEach(o=>o.classList.add('v'));const o=document.createElement('i');o.className='aro '+(va>299?'top':'');const w=Math.max(.07,c-a+.03),h=Math.max(.06,d-b+.025);o.style.cssText=`left:${((a+c)/2-w/2)*100}%;top:${((b+d)/2-h/2)*100}%;width:${w*100}%;height:${h*100}%`;f.append(o);
    const W=Math.max(c-a,(d-b)*.8,.09)*1.25,z=1/W;fi.innerHTML=`<span style="background-image:url(${src});background-size:${z*100}% auto;background-position:${Math.max(0,Math.min(100,((a+c)/2-W/2)/(1-W)*100))}% ${Math.max(0,Math.min(100,((b+d)/2-W*.4)/(1-W*.8)*100))}%"></span><b>${n}</b><em>${va?va+' €':'Nada'}</em>`;fi.classList.remove('ya');void fi.offsetWidth;fi.classList.add('ya')},k*620));
   setTimeout(()=>{if(!f.isConnected||g<0)return;const d=tot-pa,e=document.createElement('strong');e.className='sello2 '+(d>=0?'':'mal');e.textContent=(d>=0?'+':'−')+Math.abs(d)+' €';f.append(e);d>=0?x.tone(880,.2,0,'triangle',.2):x.snd.bad();x.voz(d>=0?'s_chollo':'s_ruina')},T.o.length*620+500)},1500);
  return`<div class="pres habla2 ver2">${im('lola','','p1')}<p class="bocata">${g<0?'¿Nadie? Pues me lo quedo yo.':`¡Vendido a ${x.esc(x.pl[g].n)} por ${pa} €!`}</p>${im('mazo2','','p2 maza')}</div><div class="foto rep"><img src="${src}" alt="El trastero por dentro">${this.persiana(x.r+1,'sube')}<div class="cuenta2"><small>Vale</small><b class="cifra2">0 €</b>${pa?`<small>Pagó ${pa} €</small>`:''}</div></div><div class="ficha2"></div>`}},

pesa:{n:'¿Qué pesa más?',lema:'Dos cosas, una balanza y mucho morro',reglas:'Salen dos cosas y tocas la que más pesa. Acertar vale 2 puntos, el más rápido se lleva 1 más y, a partir de tres aciertos seguidos, otro por la racha.',c:['#0e6f5c','#fff','#ffd21c'],ic:'balanza',min:1,t:12,rondas:7,mus:'pensar',nuevo:1,siempre:true,
 // nombre;dibujo;kilos | nombre;dibujo;kilos (pesos habituales, con margen de sobra entre los dos)
 Q:`Un millón de euros en billetes de 50;billete;18|Una bola de bolos de las gordas;bolos;7.2
El aire que cabe en un salón;aire;90|Un labrador;perro;32
Una nube de buen tiempo;nube;500000|Un avión jumbo vacío;avion;180000
La Estatua de la Libertad;liber;204000|La Estación Espacial Internacional;satel;420000
Un rinoceronte blanco;rino;2300|Un coche pequeño;coche;1100
Un piano de cola de concierto;piano;480|Un león;leon;190
Un oso polar macho;polar;450|Un gorila macho;gorila;160
La Copa del Mundo de fútbol;trophy;6.2|Un gato;cat;4.2
Un traje de paseo espacial;astro;127|Una oveja;oveja;70
El corazón de una ballena azul;ballena;180|Una Vespa;vespa;100
Un huevo de avestruz;egg;1.4|Un balón de baloncesto;baske;0.6
Tu cerebro;cerebro;1.4|Un vaso de leche;leche;0.45
Cien gallinas;gallina;200|Un caballo;caballo;500
Un tiranosaurio;trex;8000|Un autobús urbano vacío;bus;12000
Una ballena azul;ballena;140000|Quince elefantes africanos;eleph;90000
Un millón de abejas;bee;100|Un cerdo adulto;cerdo;250
Mil monedas de un euro;coin;7.5|Un recién nacido;bebe;3.3
Una sandía grande;sandia;8|Una guitarra eléctrica;guitar;3.5
Una tortuga gigante de Galápagos;tortuga;220|Un corredor de maratón;corre;62
La campana del Big Ben;campana;13700|Un elefante africano;eleph;6000
Un cocodrilo marino macho;coco;450|Un león;leon;190
Un Fórmula 1 con su piloto;racing;800|Un piano de cola de concierto;piano;480
Un cohete Saturno V lleno;rocket;2900000|La torre Eiffel;eiffel;10100000
El Titanic;ship;52000000|La torre Eiffel;eiffel;10100000
El agua de una piscina olímpica;nada;2500000|La Estación Espacial Internacional;satel;420000
Un camello;camello;500|Una cebra;cebra;300
Un cisne;cisne;11|Un águila real;aguila;4.5
Un pingüino emperador;peng;30|Un cisne;cisne;11
Un ratón;raton;0.02|Una pelota de tenis;tenis;0.058
Un murciélago común;murci;0.005|Una moneda de un euro;coin;0.0075
Un erizo;erizo;0.8|Un balón de fútbol;futbol;0.43
Una ardilla roja;ardilla;0.3|Un plátano;platano;0.15
Una espada medieval;espada;1.2|Un violín;violin;0.45
Un premio Óscar;cine;3.85|Un ordenador portátil;laptop;1.5
La corona del rey de Inglaterra;crown;2.2|Un balón de baloncesto;baske;0.6
Una bañera llena de agua;banera;200|Un oso panda;panda;105
Trescientos huevos de gallina;egg;18|Un perro salchicha;dog;8
Cien móviles;phone;19|Una bola de bolos de las gordas;bolos;7.2
Un tiburón blanco;tibu;1000|Un caballo;caballo;500
Un hipopótamo;hipo;1500|Un toro de lidia;toro;520
Un tractor de los grandes;tractor;7000|Dos coches pequeños;coche;2200
Un elefante recién nacido;eleph;100|Un corredor de maratón;corre;62
Una jirafa recién nacida;jirafa;65|Un labrador;perro;32
Los huesos de una persona;hueso;10|Un gato;cat;4.2
Un canguro recién nacido;cangu;0.001|Una moneda de un euro;coin;0.0075
Un koala;koala;9|Un perezoso;pereza;4.5
Un rinoceronte blanco;rino;2300|Un hipopótamo;hipo;1500
Mil pelotas de ping-pong;pingp;2.7|Un balón de fútbol;futbol;0.43
Un rinoceronte blanco;rino;2300|Un Fórmula 1 con su piloto;racing;800`.split('\n').map(l=>l.split('|').map(o=>{const[n,i,k]=o.split(';');return{n,i,k:+k}})),
 par(x,r=x.r){const p=baraja(x.raiz(),this.Q)[r%this.Q.length];return x.azar0('f'+r)()<.5?p:[p[1],p[0]]},
 kg:k=>k<1?`${coma(k*1000,k<.01?k*1000%1?1:0:0)} gramos`:k>=1000?`${(k/1000).toLocaleString('es-ES',{maximumFractionDigits:1})} toneladas`:`${k.toLocaleString('es-ES',{maximumFractionDigits:1})} kilos`,
 // al cruzar por la balanza, el lado que pesa baja
 balanza(p,fin,pie){const g=p[0].k>p[1].k?0:1;return`<div class="bal ${fin?'cae'+g:''}"><div class="pie"></div><div class="viga"></div>${p.map((o,i)=>`<div class="lado l${i}"><i class="hilo"></i><${fin?'div':'button'} class="plato ${fin?i===g?'gana':'pierde':''}" data-i="${i}" ${fin?'':`aria-label="${o.n}"`}>${im(o.i)}</${fin?'div':'button'}><b>${o.n}</b>${fin?`<em>${this.kg(o.k)}</em>`:''}<span class="quien">${pie?pie(i):''}</span></div>`).join('')}</div>`},
 play(x){const p=this.par(x),t0=performance.now();let s=-1;x.el.innerHTML=`<h2 class="gran">¿Qué pesa más?</h2>${this.balanza(p)}`;
  if(x.seat>=0)$a(x.el,'.lado').forEach((l,i)=>l.onclick=()=>{if(s>=0)return;s=i;l.classList.add('sel');$e(x.el,'.bal').classList.add('ya');x.snd.lock();x.fin([i,Math.round(performance.now()-t0)])});
  return{fuera:()=>null}},
 ok(x,a,r){const p=this.par(x,r);return!!a&&p[a[0]]?.k===Math.max(p[0].k,p[1].k)},
 puntos(v,x){const t=v.filter(a=>this.ok(x,a,x.r)).map(a=>a[1]),mi=Math.min(...t);return v.map((a,i)=>{if(!this.ok(x,a,x.r))return{p:0,t:a?'Se fue al otro plato':'No eligió'};let ra=1;for(let k=x.r-1;k>=0&&this.ok(x,x.S.hist[k][i].v,k);k--)ra++;const f=v.length>1&&a[1]===mi;return{p:2+(f?1:0)+(ra>2?1:0),t:`${coma(a[1]/1000,1)} s${f?', el más rápido':''}${ra>2?`. Racha de ${ra}`:''}`}})},
 ver(x,v){[0,1,2].forEach(i=>x.tone(300-i*70,.12,.5+i*.12,'triangle',.18));return this.balanza(this.par(x),true,i=>v.map((a,k)=>a&&a[0]===i?im('p_'+x.pl[k].a,34):'').join(''))}},

crono:{n:'Reloj ciego',lema:'Páralo justo a tiempo, sin verlo',reglas:'El reloj arranca y a los dos segundos se tapa. Páralo cuando creas que ha llegado al tiempo que pide.',c:['#ffd21c','#1b1210','#fffdf6'],ic:'clock',min:1,t:15,rondas:5,mus:'',
 play(x){const obj=(8+ent(x.rng,0,10))*500;let t0=0,fin=false,raf;
  x.el.innerHTML=`<p class="pide">Páralo en <b>${coma(obj/1000)}</b> segundos</p><div class="esfera"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="94" fill="#1b1210"/><circle cx="100" cy="100" r="82" fill="#fffdf6"/>${Array.from({length:60},(_,i)=>`<rect x="98.500" y="21" width="3" height="${i%5?5:12}" fill="#1b1210" transform="rotate(${i*6} 100 100)"/>`).join('')}<g class="aguja"><path d="M97 116h6l-1-86h-4z" fill="#e5281b"/></g><circle cx="100" cy="100" r="8" fill="#1b1210"/></svg><b class="cifra">0,00</b><div class="telon"><i></i><i></i></div></div><button class="gordo" disabled>Parar</button>`;
  const ag=$e(x.el,'.aguja'),ci=$e(x.el,'.cifra'),bt=$e(x.el,'.gordo'),tl=$e(x.el,'.telon');
  const arr=setTimeout(()=>{t0=performance.now();bt.disabled=false;x.tone(880,.15);let ul=0;const f=()=>{if(fin||!x.vivo())return;const d=performance.now()-t0;ag.style.transform=`rotate(${d/1000*36}deg)`;ci.textContent=coma(d/1000);if(d>2000)tl.classList.add('si');const s=Math.floor(d/1000);if(s!==ul&&d<2200){ul=s;x.tone(700,.05)}raf=requestAnimationFrame(f)};f()},900);
  bt.onpointerdown=()=>{if(fin||!t0)return;fin=true;const d=Math.round(performance.now()-t0);x.snd.lock();x.fin(d-obj)};
  return{fuera:()=>null,fin:()=>{clearTimeout(arr);cancelAnimationFrame(raf)}}},
 puntos:v=>{const r=rango(v.map(a=>a==null?null:-Math.abs(a)));return v.map((a,i)=>({p:r[i]+(a!=null&&Math.abs(a)<=100?2:0),t:a==null?'No lo paró':`${a>=0?'+':'−'}${coma(Math.abs(a)/1000)} s${Math.abs(a)<=100?'. ¡Casi exacto!':''}`}))},
 ver:(x,v)=>regla(x,v,v.map(a=>a==null?'':(a>=0?'+':'−')+coma(Math.abs(a)/1000)),2500)},

camaleon:{n:'Camaleón',lema:'Copia el color de memoria',reglas:'Tienes tres segundos para memorizar un color. Luego, mueve las barras hasta que el camaleón sea igual.',c:['#1a8f43','#fff','#ffd21c'],ic:'p_frog',min:1,t:26,rondas:4,mus:'pensar',
 meta:x=>[ent(x.rng,0,359),ent(x.rng,45,92),ent(x.rng,34,68)],
 bicho:c=>`<svg class="cama" viewBox="0 0 300 210" aria-hidden="true"><path d="M0 176q80-16 150-8t150-10v14q-80 4-150 14T0 190z" fill="#5d3a1a"/><path d="M78 126c-34-4-66 10-62 40 3 24 38 26 42 4 2-14-16-18-20-6" fill="none" stroke="${c}" stroke-width="17" stroke-linecap="round"/><path d="M66 134c4-50 52-86 104-82 26 2 42 12 54 8 12-20 26-26 38-22-4 12-4 18 4 26 18 6 26 16 24 26-4 16-34 18-54 24-12 26-50 44-96 42-36-2-66-8-74-22z" fill="${c}"/><path d="M92 74q10-14 20-10 8-12 20-6 10-10 22-2 12-8 22 2" fill="none" stroke="${c}" stroke-width="12" stroke-linejoin="round"/><path d="M112 146l-8 24M130 150l8 20M186 142l-4 24M202 134l12 28" stroke="${c}" stroke-width="13" stroke-linecap="round"/><path d="M72 132c20 14 90 24 146-10-14 24-50 38-90 36-32-2-50-10-56-26z" fill="#0003"/><circle cx="246" cy="74" r="16" fill="#fffdf6"/><circle cx="251" cy="74" r="7" fill="#1b1210"/><path d="M262 98q16 2 26-6" stroke="#1b1210" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`,
 play(x){const m=this.meta(x),c=[180,50,50];let fase=0;const hsl=a=>`hsl(${a[0]} ${a[1]}% ${a[2]}%)`;
  x.el.innerHTML=`<div class="muestra" style="background:${hsl(m)}"><b>3</b><p>Memorízalo</p></div>`;const n=$e(x.el,'b');
  const ts=[1,2].map(i=>setTimeout(()=>{n.textContent=3-i;x.snd.tick()},i*1000));
  ts.push(setTimeout(()=>{fase=1;x.el.innerHTML=`${this.bicho('var(--c)')}<div class="barras">${[['Color',359],['Viveza',100],['Luz',100]].map(([t,mx],i)=>`<label><span>${t}</span><input type="range" id="cm${i}" min="0" max="${mx}" value="${c[i]}"></label>`).join('')}</div><button class="gordo">Es este</button>`;
   const pon=()=>{x.el.style.setProperty('--c',hsl(c));const p=$a(x.el,'input');p[0].style.background=`linear-gradient(90deg,${[0,60,120,180,240,300,359].map(h=>hsl([h,c[1],c[2]]))})`;p[1].style.background=`linear-gradient(90deg,${hsl([c[0],0,c[2]])},${hsl([c[0],100,c[2]])})`;p[2].style.background=`linear-gradient(90deg,#000,${hsl([c[0],c[1],50])},#fff)`};
   $a(x.el,'input').forEach((p,i)=>p.oninput=()=>{c[i]=+p.value;pon()});pon();$e(x.el,'.gordo').onclick=()=>x.fin([...c])},3000));
  return{fuera:()=>fase?[...c]:null,fin:()=>ts.forEach(clearTimeout)}},
 lab([h,s,l]){s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>{const v=l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1));return v>.04045?((v+.055)/1.055)**2.4:v/12.92},[r,g,b]=[f(0),f(8),f(4)],q=t=>t>.008856?Math.cbrt(t):7.787*t+16/116,X=q((.4124*r+.3576*g+.1805*b)/.95047),Y=q(.2126*r+.7152*g+.0722*b),Z=q((.0193*r+.1192*g+.9505*b)/1.08883);return[116*Y-16,500*(X-Y),200*(Y-Z)]},
 puntos(v,x){const m=this.lab(this.meta(x)),s=v.map(c=>c?100-1.3*Math.hypot(...this.lab(c).map((n,i)=>n-m[i])):null),r=rango(s);return v.map((_,i)=>({p:r[i]+(s[i]>=92?2:0),t:s[i]==null?'Sin color':`Se parece un ${Math.max(0,Math.round(s[i]))} %${s[i]>=92?'. ¡Clavado!':''}`}))},
 ver(x,v){const h=a=>`hsl(${a[0]} ${a[1]}% ${a[2]}%)`,m=this.meta(x);return`<div class="tiras" style="background:${h(m)}"><b>El color era este</b><div>${v.map((c,i)=>c?`<div style="background:${h(c)};animation-delay:${.5+i*.25}s">${im('p_'+x.pl[i].a)}</div>`:'').join('')}</div></div>`}},

intruso:{n:'El intruso',lema:'Uno no es como los demás',reglas:'En cada cuadro hay uno distinto. Tócalo y pasa al siguiente. Si fallas, pierdes un segundo.',c:['#0f86c9','#fff','#ffd21c'],ic:'lens',min:1,t:25,rondas:3,mus:'feria',
 play(x){const AS=['scooter','guitar','duck','bike','shoe','cat','dog','key','chili','bird','eleph','trex','pen','knife','fish','rocket'],PA=[['tomato','ball'],['cat','dog'],['croissant','cheese'],['p_fox','p_tiger'],['guitar','pen'],['burger','pizza'],['candy','cake'],['p_frog','p_alien'],['potato','egg'],['bee','bird'],['wine','beer'],['book','letter']];let k=0,ok=0,lock=false;
  const pinta=()=>{const n=Math.min(6,3+Math.floor(k/2)),tot=n*n,q=ent(x.rng,0,tot-1),tipo=k<2?0:ent(x.rng,0,3),par=PA[ent(x.rng,0,PA.length-1)],a=tipo?AS[ent(x.rng,0,AS.length-1)]:par[0],raro=[`src="${IMG[par[1]]}"`,`src="${IMG[a]}" style="transform:scaleX(-1)"`,`src="${IMG[a]}" style="filter:hue-rotate(${ent(x.rng,0,1)?70:-70}deg)"`,`src="${IMG[a]}" style="transform:scale(.72)"`][tipo];k++;
   x.el.innerHTML=`<p class="cuenta"><b>${ok}</b> encontrados</p><div class="rej" style="grid-template-columns:repeat(${n},1fr)">${Array.from({length:tot},(_,i)=>`<button aria-label="Figura ${i+1}" data-i="${i}" style="animation-delay:${(i%n+Math.floor(i/n))*.02}s"><img ${i===q?raro:`src="${IMG[a]}"`} alt=""></button>`).join('')}</div>`;
   $e(x.el,'.rej').onclick=e=>{const b=e.target.closest('button');if(!b||lock)return;if(+b.dataset.i===q){ok++;lock=true;b.classList.add('bien');x.tone(700+ok*40,.09);x.tone(1050+ok*40,.12,.07);x.live(ok);setTimeout(()=>{lock=false;if(x.vivo())pinta()},230)}else{lock=true;$e(x.el,'.rej').classList.add('mal');x.snd.bad();setTimeout(()=>{lock=false;$e(x.el,'.rej')?.classList.remove('mal')},1000)}}};pinta();
  return{fuera:()=>ok}},
 puntos:v=>{const r=rango(v);return v.map((a,i)=>({p:a?r[i]:0,t:a==null?'Ninguno':a===1?'1 intruso':a+' intrusos'}))}},

estampida:{n:'Estampida',lema:'¿Cuántos han pasado?',reglas:'Los animales cruzan una sola vez, todos mezclados. Al final te preguntamos por uno. Cuenta bien.',c:['#ff8a00','#1b1210','#fffdf6'],ic:'duck',min:1,t:24,rondas:4,mus:'feria',
 NOM:{duck:['patos','ninguno'],cat:['gatos'],dog:['perros'],bird:['pájaros'],eleph:['elefantes'],peng:['pingüinos'],bee:['abejas'],trex:['dinosaurios']},
 datos(x){const e=baraja(x.rng,Object.keys(this.NOM)).slice(0,3),n=[ent(x.rng,5,9+x.r*2),ent(x.rng,3,8),ent(x.rng,3,8)];return{e,n}},
 play(x){const{e,n}=this.datos(x);let v=5;const L=baraja(x.rng,e.flatMap((a,i)=>Array(n[i]).fill(a)));
  x.el.innerHTML=`<div class="prado"><div class="sol"></div><i class="nu" style="top:5%;animation-duration:19s"></i><i class="nu" style="top:16%;animation-duration:27s;scale:.7"></i><div class="col1"></div><div class="col2"></div></div>`;const p=$e(x.el,'.prado'),W=p.clientWidth,D=5200;
  L.forEach((a,i)=>{const y=ent(x.rng,20,80),iz=x.rng()<.5,re=i/L.length*(D-1700)+x.rng()*300,du=1500+x.rng()*900,s=54+(y-20)*.55,g=document.createElement('div');g.className='bicho';g.style.cssText=`top:${y}%;width:${s}px;margin-top:${-s/2}px;z-index:${y}`;g.innerHTML=im(a,'',iz===(a!=='eleph'&&a!=='bird')?'':'');if(!iz)g.firstChild.style.transform='scaleX(-1)';p.append(g);
   const[A,B]=iz?[W+20,-s-20]:[-s-20,W+20];g.animate([{transform:`translateX(${A}px)`},{transform:`translateX(${B}px)`}],{duration:du,delay:re,fill:'both'});setTimeout(()=>x.vivo()&&x.tone(130+x.rng.length*0+(i%4)*22,.05,0,'triangle',.12),re+du/2)});
  const t=setTimeout(()=>{x.snd.beep();x.el.innerHTML=`<div class="pregunta">${im(e[0],130)}<h2>¿Cuántos ${this.NOM[e[0]][0]} han pasado?</h2><div class="paso"><button aria-label="Uno menos">−</button><b>${v}</b><button aria-label="Uno más">+</button></div><button class="gordo">Han sido estos</button></div>`;const[a,b]=$a(x.el,'.paso button'),c=$e(x.el,'.paso b'),pon=d=>{v=Math.max(0,Math.min(40,v+d));c.textContent=v;x.snd.key()};a.onclick=()=>pon(-1);b.onclick=()=>pon(1);$e(x.el,'.gordo').onclick=()=>x.fin(v)},D+900);
  return{fuera:()=>null,fin:()=>clearTimeout(t)}},
 puntos(v,x){const o=this.datos(x).n[0],r=rango(v.map(a=>a==null?null:-Math.abs(a-o)));return v.map((a,i)=>({p:r[i]+(a===o?2:0),t:a==null?'Sin respuesta':a===o?`${a}. ¡Exacto!`:`Dijo ${a}`}))},
 ver(x){const{e,n}=this.datos(x);return`<div class="recuento">${e.map((a,i)=>`<div class="${i?'':'este'}">${Array.from({length:n[i]},(_,k)=>`<img src="${IMG[a]}" alt="" style="animation-delay:${.2+k*.09}s">`).join('')}<b>${n[i]}</b></div>`).join('')}</div>`}},

eco:{n:'Eco',lema:'Repite la melodía',reglas:'Escucha la secuencia y repítela en el mismo orden. Cada vez que aciertas, crece una nota. Al primer fallo, se acabó.',c:['#ff7fb0','#1b1210','#ffd21c'],ic:'guitar',min:1,t:60,rondas:2,mus:'',
 play(x){const P=['guitar','piano','mic','violin'],C=['#e5281b','#ffd21c','#1546d6','#26b955'],sec=[];let pos=0,mejor=2,puede=false,fin=false;const ts=[];const mas=()=>{let n;do n=ent(x.rng,0,3);while(sec.length>1&&n===sec.at(-1)&&n===sec.at(-2));sec.push(n)};mas();mas();mas();
  x.el.innerHTML=`<p class="cuenta"><b>3</b> notas</p><div class="pads">${P.map((p,i)=>`<button aria-label="Nota ${i+1}" style="--p:${C[i]}">${im(p)}</button>`).join('')}</div><p class="turno" role="status">Escucha</p>`;
  const B=$a(x.el,'.pads button'),tu=$e(x.el,'.turno'),da=i=>{B[i].classList.remove('on');void B[i].offsetWidth;B[i].classList.add('on');x.tone(TONO[i],.32,0,['triangle','sine','square','sawtooth'][i],i>1?.05:.16)};
  const toca=()=>{puede=false;tu.textContent='Escucha';$e(x.el,'.cuenta b').textContent=sec.length;const v=Math.max(260,560-sec.length*24);sec.forEach((n,i)=>ts.push(setTimeout(()=>x.vivo()&&da(n),600+i*v)));ts.push(setTimeout(()=>{puede=true;pos=0;tu.textContent='Te toca'},600+sec.length*v))};
  B.forEach((b,i)=>b.onpointerdown=()=>{if(!puede||fin)return;da(i);if(sec[pos]!==i){fin=true;puede=false;b.classList.add('mal');tu.textContent='¡Fallo!';x.snd.bad();ts.push(setTimeout(()=>x.fin(mejor),900));return}if(++pos===sec.length){mejor=sec.length;x.live(mejor);puede=false;tu.textContent='¡Bien!';mas();ts.push(setTimeout(toca,500))}});toca();
  return{fuera:()=>mejor,fin:()=>ts.forEach(clearTimeout)}},
 puntos:v=>{const r=rango(v);return v.map((a,i)=>({p:a>2?r[i]:0,t:a==null||a<3?'No llegó a tres':`${a} notas seguidas`}))}},

telepatia:{n:'Telepatía',lema:'Elige lo mismo que los demás',reglas:'No hay respuesta buena: gana quien coincide. Un punto por cada amigo que elija lo mismo que tú, y uno extra si coincidís todos.',c:['#1546d6','#fff','#ffd21c'],ic:'crystal',min:2,t:18,rondas:6,mus:'pensar',
 Q:[['¿Qué salvas de un incendio?','cat,guitar,laptop,meat,teddy,trophy'],['¿Qué te llevas a una isla desierta?','knife,book,wine,tent,phone,dog'],['¿Cuál es el mejor desayuno?','croissant,egg,coffee,choc,beer,cheese'],['¿Qué regalarías a tu suegra?','cactus,socks,bouquet,toilet,candle,tooth'],['¿Con qué te defiendes de un zombi?','guitar,knife,skate,pot,umbrella,cucumber'],['¿Qué da más miedo?','toilet,vampire,skull,clock,tooth,trex'],['¿Qué hay en la cartera de un presidente?','coin,candy,phone,key,bill,joker'],['¿Qué te pides a las cuatro de la mañana?','pizza,burger,taco,ramen,sushi,cake'],['¿Qué se rompe primero en una mudanza?','tv,wine,vase,chair,guitar,crystal'],['¿Qué mascota le pondrías al grupo?','duck,eleph,peng,trex,cat,bee'],['¿Qué huele mejor?','bread,coffee,tulip,meat,candle,book'],['¿Qué se le olvida a todo el mundo?','key,umbrella,phone,tooth,socks,glasses'],['¿Qué invento es el mejor?','bulb,toilet,bike,tv,printer,pizza'],['¿Cómo llegas a tu boda?','scooter,racing,bike,skate,rocket,ship'],['¿Qué animal sería buen jefe?','cat,eleph,bee,trex,duck,peng'],['¿Qué no puede faltar en una fiesta?','champ,mic,cake,pizza,hat,guitar'],['¿Qué harías con un millón?','castle,car,ship,suitcase,gem,joy'],['¿Qué hay debajo de tu cama?','socks,teddy,ball,book,cat,suitcase']],
 A:['¿Quién sobreviviría a un apocalipsis zombi?','¿Quién llega siempre tarde?','¿Quién acabaría en la cárcel por accidente?','¿Quién se perdería con el GPS puesto?','¿Quién ganaría un concurso de comer?','¿Quién canta peor?','¿Quién sería buen presidente?','¿Quién se duerme en el cine?','¿Quién gasta más dinero en tonterías?','¿Quién se haría famoso?'],
 datos(x){const g=x.raiz();const q=baraja(g,this.Q),a=baraja(g,this.A),per=x.pl.length>2&&x.r%3===2;if(per)return{q:a[Math.floor(x.r/3)%a.length],o:x.pl.map(p=>'p_'+p.a),per};const z=q[(x.r-Math.floor((x.r+(x.pl.length>2?0:9e9*0))/3)*(x.pl.length>2?1:0))%q.length];return{q:z[0],o:z[1].split(',')}},
 play(x){const d=this.datos(x);let s=null;x.el.innerHTML=`<h2 class="gran">${d.q}</h2><div class="ops">${d.o.map((o,i)=>`<button data-i="${i}" aria-label="${d.per?x.esc(x.pl[i].n):'Opción '+(i+1)}" style="animation-delay:${i*.06}s">${im(o)}${d.per?`<span>${x.esc(x.pl[i].n)}</span>`:''}</button>`).join('')}</div>`;
  $e(x.el,'.ops').onclick=e=>{const b=e.target.closest('button');if(!b||s!=null)return;s=+b.dataset.i;b.classList.add('sel');x.snd.lock();setTimeout(()=>x.fin(s),450)};return{fuera:()=>s}},
 puntos:v=>v.map((a,i)=>{const c=a==null?0:v.filter((b,j)=>j!==i&&b===a).length,t=c&&c===v.length-1;return{p:c+(t?1:0),t:a==null?'No eligió':t?'¡Conexión total!':c?`Coincide con ${c}`:'Nadie piensa así'}}),
 ver(x,v){const d=this.datos(x);return`<h2 class="gran">${d.q}</h2><div class="ops vis">${d.o.map((o,i)=>`<div class="${v.includes(i)?'':'na'}">${im(o)}${d.per?`<span>${x.esc(x.pl[i].n)}</span>`:''}<p>${v.map((a,k)=>a===i?im('p_'+x.pl[k].a,34):'').join('')}</p></div>`).join('')}</div>`}},

patata:{n:'Patata caliente',lema:'Pásala antes de que explote',reglas:'Quien tiene la patata toca tres veces el dibujo que se pide y se la pasa a otro. Nadie sabe cuándo va a explotar.',c:['#c9211a','#fff','#ffd21c'],ic:'potato',min:2,t:45,rondas:5,mus:'feria',oculta:true,
 inicio:(S,n)=>{S.b={h:Math.floor(Math.random()*n),q:S.r*1000+1}},
 host(x,mem){const S=x.S;mem.fin??=Date.now()+11000+Math.random()*17000;const n=S.pl.length,h=S.b.h,a=x.peer(h)?.ac;
  if(Date.now()>mem.fin)return{vals:S.pl.map((_,i)=>i===h?1:0)};
  if(!x.peer(h)){S.b={h:(h+1)%n,q:S.b.q+1};return{pub:true}}
  if(a&&a.q===S.b.q&&Number.isInteger(a.to)&&a.to>=0&&a.to<n&&a.to!==h){S.b={h:a.to,q:S.b.q+1};return{pub:true}}},
 play(x){let q=0,ti,due=-1;const t0=Date.now(),IC=['fish','key','sushi','ball','gem','cactus','bee','tomato','rocket','hat','candy','egg'];
  const pinta=()=>{const b=x.S.b;if(!b||b.q===q)return;const antes=q,de=due;q=b.q;due=b.h;const yo=b.h===x.seat;if(antes)x.tone(yo?300:600,.16,0,'triangle',.2);if(yo)navigator.vibrate?.(80);
   x.el.innerHTML=`<div class="corro">${x.pl.map((p,i)=>`<div class="${i===b.h?'tiene':''}">${im('p_'+p.a)}<span>${i===x.seat?'Tú':x.esc(p.n)}</span>${i===b.h?im('potato','','pat'):''}</div>`).join('')}</div><div class="zona ${yo?'mia':''}">${yo?'':`<div class="calma">${im('potato',150,'pat')}<p>La tiene ${x.esc(x.pl[b.h].n)}</p></div>`}</div>`;
   const C=$a(x.el,'.corro>div'),pt=$e(x.el,'.corro .pat');if(antes&&de>=0&&de!==b.h&&pt){const dx=C[de].offsetLeft-C[b.h].offsetLeft;pt.animate([{transform:`translate(${dx}px,0) scale(1)`},{transform:`translate(${dx/2}px,-46px) scale(1.7) rotate(200deg)`},{transform:'none'}],{duration:420,easing:'ease-in-out'})}
   if(yo&&antes){const m=document.createElement('div');m.className='toma';m.textContent='¡Te la pasan!';x.el.append(m);setTimeout(()=>m.remove(),900)}
   if(yo){let k=0;const z=$e(x.el,'.zona'),reto=()=>{const g=baraja(Math.random,IC).slice(0,9),m=g[Math.floor(Math.random()*9)];z.innerHTML=`<p class="toca">Toca ${im(m,46)}<b>${k} de 3</b></p><div class="rej" style="grid-template-columns:repeat(3,1fr)">${g.map(i=>`<button data-n="${i}" aria-label="${i}">${im(i)}</button>`).join('')}</div>`;$e(z,'.rej').onclick=e=>{const bt=e.target.closest('button');if(!bt)return;if(bt.dataset.n===m){x.tone(800+k*150,.08);++k<3?reto():pasa()}else{x.snd.bad();navigator.vibrate?.(50);bt.classList.add('no')}}};
    const pasa=()=>{const ot=x.pl.map((p,i)=>i).filter(i=>i!==x.seat);if(ot.length===1){z.innerHTML='<p class="toca">¡Ahí va!</p>';return x.accion({q:b.q,to:ot[0]})}z.innerHTML=`<p class="toca">¿A quién se la pasas?</p><div class="ops">${ot.map(i=>`<button data-i="${i}">${im('p_'+x.pl[i].a)}<span>${x.esc(x.pl[i].n)}</span></button>`).join('')}</div>`;$e(z,'.ops').onclick=e=>{const bt=e.target.closest('button');if(bt){z.innerHTML='<p class="toca">¡Ahí va!</p>';x.accion({q:b.q,to:+bt.dataset.i})}}};reto()}};
  pinta();const tic=()=>{if(!x.vivo())return;x.tone(1300,.03,0,'square',.05);ti=setTimeout(tic,Math.max(130,620-(Date.now()-t0)/45))};tic();
  return{fuera:()=>null,red:pinta,fin:()=>clearTimeout(ti)}},
 puntos:v=>v.map(a=>a===1?{p:0,t:'¡Le explotó en la mano!'}:{p:2,t:'A salvo'}),
 ver(x,v){const i=v.indexOf(1);x.bum();return`<div class="bum"><svg viewBox="0 0 300 220" aria-hidden="true"><polygon points="${Array.from({length:28},(_,k)=>{const a=k*Math.PI/14,r=k%2?58:104+(k*37%30);return(150+r*1.25*Math.cos(a)).toFixed(0)+','+(110+r*.85*Math.sin(a)).toFixed(0)}).join(' ')}" fill="#ffd21c"/><polygon points="${Array.from({length:24},(_,k)=>{const a=k*Math.PI/12+.1,r=k%2?40:74;return(150+r*1.2*Math.cos(a)).toFixed(0)+','+(110+r*.85*Math.sin(a)).toFixed(0)}).join(' ')}" fill="#ff8a00"/></svg><div>${i>=0?im('p_'+x.pl[i].a,96):''}</div></div>`}},

garabato:{n:'Garabato',lema:'Uno dibuja, el resto adivina',reglas:'Por turnos, uno dibuja la palabra secreta y los demás la escriben. Cuanto antes la aciertes, más puntos. Quien dibuja también gana si lo adivinan.',c:['#fffdf6','#1b1210','#ffd21c'],ic:'rpalette',min:2,t:75,rondas:0,mus:'pensar',
 P:'casa,gato,sol,árbol,barco,pizza,guitarra,elefante,bicicleta,paraguas,castillo,robot,pirata,fantasma,helado,avión,tortuga,zapato,reloj,tren,cactus,pingüino,corona,volcán,cohete,serpiente,sombrero,araña,isla,semáforo,jirafa,tijeras,dragón,puente,luna,cangrejo,piano,mariposa,hamburguesa,ballena,escalera,sirena,ancla,plátano,cohete,caracol,vela,molino,zanahoria,bombilla,esqueleto,submarino,nariz,cepillo,flamenco,trompeta,huevo frito,muñeco de nieve,torre Eiffel,perro salchicha'.split(','),
 pal(x){return baraja(x.raiz(),this.P)[x.r%this.P.length]},quien:x=>x.r%x.pl.length,libre(x,i){return i===this.quien(x)},vueltas:n=>n===2?4:n,
 ALF:(()=>{let s='';for(let i=40;i<127;i++)if(i!==92&&i!==59)s+=String.fromCharCode(i);return s})(),COL:['#1b1210','#e5281b','#1546d6','#26b955','#ff8a00'],
 traza(cv,d){const c=cv.getContext('2d'),W=cv.width,k=W/84;c.clearRect(0,0,W,W);c.lineCap=c.lineJoin='round';c.lineWidth=W/52;for(const t of(d||'').split(';')){if(t.length<3)continue;c.strokeStyle=this.COL[+t[0]]||'#1b1210';const p=[];for(let i=1;i+1<t.length;i+=2)p.push([this.ALF.indexOf(t[i])*k,this.ALF.indexOf(t[i+1])*k]);c.beginPath();c.moveTo(...p[0]);if(p.length===1)c.lineTo(p[0][0]+.1,p[0][1]);for(let i=1;i<p.length-1;i++)c.quadraticCurveTo(...p[i],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);if(p.length>1)c.lineTo(...p.at(-1));c.stroke()}},
 norma:s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^(un|una|el|la|los|las|unos|unas) /,'').replace(/[^a-z ]/g,'').trim(),
 play(x){const w=this.pal(x),q=this.quien(x),yo=q===x.seat;let d='',col=0,ult='',nq=0;const vist={};
  if(yo){x.el.innerHTML=`<p class="pide">Dibuja: <b>${w}</b></p><canvas class="lienzo" width="640" height="640" aria-label="Lienzo para dibujar"></canvas><div class="tintas">${this.COL.map((c,i)=>`<button data-c="${i}" aria-label="Color ${i+1}" aria-pressed="${!i}" style="--p:${c}"></button>`).join('')}<button data-c="u" class="tx">Deshacer</button><button data-c="x" class="tx">Borrar</button></div><div class="dichos"></div>`;
   const cv=$e(x.el,'canvas'),pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.x)/r.width,(e.clientY-r.y)/r.height].map(v=>this.ALF[Math.max(0,Math.min(84,Math.round(v*84)))]).join('')};let abre=false,tm=0;
   const manda=()=>{const n=Date.now();if(n-tm>420){tm=n;x.dibujo(d)}else{clearTimeout(manda.t);manda.t=setTimeout(()=>{tm=Date.now();x.dibujo(d)},430)}};
   cv.onpointerdown=e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch{}if(d.length>3600)return x.toast('Se acabó la tinta. Borra algo.');abre=true;ult=pt(e);d+=(d?';':'')+col+ult;this.traza(cv,d);manda()};
   cv.onpointermove=e=>{if(!abre||d.length>3700)return;const p=pt(e);if(p!==ult){ult=p;d+=p;this.traza(cv,d);manda()}};cv.onpointerup=cv.onpointercancel=()=>{abre=false;manda()};
   $e(x.el,'.tintas').onclick=e=>{const b=e.target.closest('button');if(!b)return;const c=b.dataset.c;if(c==='x')d='';else if(c==='u')d=d.split(';').slice(0,-1).join(';');else{col=+c;$a(x.el,'.tintas [data-c]').forEach(o=>o.setAttribute('aria-pressed',o===b));return}this.traza(cv,d);manda()};x.dibujo('')}
  else{x.el.innerHTML=`<p class="pide">Dibuja ${x.esc(x.pl[q].n)}: <b class="hue">${w.replace(/[^ ]/g,'_ ').replace(/  +/g,'\u2003')}</b></p><canvas class="lienzo" width="640" height="640" aria-label="Dibujo de ${x.esc(x.pl[q].n)}"></canvas>${x.seat<0?'':'<form class="resp"><input class="in" id="adv" maxlength="30" placeholder="¿Qué es?" aria-label="Tu respuesta" autocomplete="off" autocapitalize="off"><button class="btn b">Va</button></form>'}<div class="dichos"></div>`;
   const f=$e(x.el,'form');if(f)f.onsubmit=e=>{e.preventDefault();const i=$e(f,'input'),t=i.value.trim();i.value='';if(!t)return;if(this.norma(t)===this.norma(w)){x.fin(Math.max(1,Math.round(x.ms()/1000)));return}x.snd.bad();x.accion({q:++nq,m:t.slice(0,24)});dice(x.seat,t)}}
  const dice=(i,t)=>{const c=$e(x.el,'.dichos');if(!c)return;const e=document.createElement('p');e.innerHTML=im('p_'+x.pl[i].a,26);e.append(t);c.append(e);while(c.children.length>4)c.firstChild.remove()};
  const red=()=>{const cv=$e(x.el,'canvas');if(!yo&&cv){const n=x.peer(q)?.d||'';if(n!==d){d=n;this.traza(cv,d)}}x.pl.forEach((p,i)=>{const a=x.peer(i)?.ac;if(i!==x.seat&&a?.m&&vist[i]!==a.q){vist[i]=a.q;dice(i,a.m)}});this.ult=d};
  return{fuera:()=>yo?0:null,red,siempre:true}},
 puntos(v,x){const q=this.quien(x),o=v.map((a,i)=>i!==q&&a>0?a:null),n=o.filter(a=>a!=null).length;return v.map((a,i)=>i===q?{p:n?(n===v.length-1&&n>1?3:2):0,t:n?`Lo adivinaron ${n}`:'Nadie lo pilló'}:{p:a>0?(o.filter(b=>b>a).length?2:3):0,t:a>0?`Lo sacó en ${Math.max(1,75-a)} s`:'No lo adivinó'})},
 ver(x){setTimeout(()=>{const c=document.querySelector('.lienzo.fin');if(c)this.traza(c,x.quienD||this.ult)});return`<p class="pide">Era: <b>${this.pal(x)}</b></p><canvas class="lienzo fin" width="640" height="640"></canvas>`}},

luz:{n:'Luz roja',lema:'Corre, y con el rojo, quieto',reglas:'Pulsa los dos pies, uno y otro, para avanzar. Si te mueves con el semáforo en rojo, retrocedes. El ámbar avisa.',c:['#1a8f43','#fff','#ffd21c'],ic:'shoe',min:1,t:40,rondas:3,mus:'feria',META:46,
 play(x){let p=0,pie=-1,fin=false,rojo=false,cam=0,t0=0,to;x.el.innerHTML=`<div class="sema"><i class="r"></i><i class="a"></i><i class="v"></i></div><div class="pista">${x.pl.map((q,i)=>`<div class="calle ${i===x.seat?'yo':''}"><span data-i="${i}">${im('p_'+q.a)}</span></div>`).join('')}</div><div class="pies"><button aria-label="Pie izquierdo">${im('shoe')}</button><button aria-label="Pie derecho">${im('shoe')}</button></div>`;
  const s=$e(x.el,'.sema'),B=$a(x.el,'.pies button'),pon=()=>x.pl.forEach((q,i)=>{const v=i===x.seat?p:Math.max(0,Math.min(this.META,+x.peer(i)?.l||0));$e(x.el,`[data-i="${i}"]`).style.left=`calc((100% - 52px)*${v/this.META})`});
  const pone=c=>s.className='sema '+c,luz=r=>{rojo=r;cam=performance.now();pone(r?'R':'V');x.tone(r?190:660,.18,0,r?'square':'triangle',r?.07:.15);to=setTimeout(()=>{if(!x.vivo())return;r?luz(false):ambar()},r?ent(x.rng,900,2200):ent(x.rng,1100,3000))},
   ambar=()=>{pone('A');x.tone(420,.08,0,'triangle',.14);to=setTimeout(()=>{if(x.vivo())luz(true)},550)};const ini=setTimeout(()=>{t0=performance.now();luz(false)},900);
  const pisa=i=>{if(fin||!t0)return;if(rojo){if(performance.now()-cam<260)return;p=Math.max(0,p-6);pie=-1;x.snd.bad();navigator.vibrate?.(60);x.el.classList.remove('pillado');void x.el.offsetWidth;x.el.classList.add('pillado')}else if(i!==pie){pie=i;p++;x.tone(i?240:200,.04,0,'triangle',.12);const o=$e(x.el,`[data-i="${x.seat}"] img`);if(o)o.style.transform=`translateY(${p%2?-7:0}px) rotate(${p%2?-8:8}deg)`}x.live(p);pon();if(p>=this.META){fin=true;x.fin(Math.round(performance.now()-t0))}};
  B.forEach((b,i)=>b.onpointerdown=e=>{e.preventDefault();pisa(i)});const k=e=>{const i={ArrowLeft:0,ArrowRight:1}[e.key];if(i!=null&&!e.repeat){e.preventDefault();pisa(i)}};addEventListener('keydown',k);pon();
  return{fuera:()=>p-1000,red:pon,siempre:true,fin:()=>{clearTimeout(ini);clearTimeout(to);removeEventListener('keydown',k)}}},
 puntos(v){const r=rango(v.map(a=>a==null?null:a>=0?1e6-a:a));return v.map((a,i)=>({p:r[i],t:a==null?'No salió':a>=0?`Llegó en ${coma(a/1000,1)} s`:`Se quedó al ${Math.round(Math.max(0,a+1000)/this.META*100)} %`}))}},

torre:{n:'La torre',lema:'Apila sin que se caiga',reglas:'Toca para soltar cada piso. Lo que sobresale se cae, así que afina. Gana la tarta más alta.',c:['#ff7fb0','#1b1210','#ffd21c'],ic:'cake',min:1,t:60,rondas:2,mus:'feria',
 play(x){x.el.innerHTML=`<p class="cuenta"><b>0</b> pisos</p><div class="obra"><canvas aria-label="Toca para soltar el piso"></canvas><div class="vecinos">${x.pl.map((p,i)=>i===x.seat?'':`<span data-i="${i}">${im('p_'+p.a,30)}<b>0</b></span>`).join('')}</div></div>`;
  const cv=$e(x.el,'canvas'),R=cv.parentNode.getBoundingClientRect(),dp=Math.min(2,devicePixelRatio||1),W=R.width,H=R.height,c=cv.getContext('2d');cv.width=W*dp;cv.height=H*dp;c.scale(dp,dp);
  const A=34,CO=['#fffdf6','#e5281b','#ffd21c','#7b3f1d','#26b955','#1546d6','#ff8a00'];let to=[{x:W/2-W*.29,w:W*.58,c:3}],cae=[],m,fin=false,cy=0,raf,n=0,ch=[],prev=performance.now(),racha=0;
  const nuevo=()=>{const w=to.at(-1).w,iz=n%2;m={x:iz?-w:W,w,v:(iz?1:-1)*(W*.0006+n*W*.000021),c:n%CO.length}};nuevo();
  const cap=(b,y,f)=>{c.fillStyle=CO[b.c];c.beginPath();c.roundRect(b.x,y,b.w,A-2,7);c.fill();c.fillStyle='#0002';c.fillRect(b.x+3,y+A-11,Math.max(0,b.w-6),6);c.fillStyle=CO[(b.c+1)%CO.length];const g=Math.floor(b.w/17);c.beginPath();c.moveTo(b.x+4,y);for(let i=0;i<g;i++){const X=b.x+4+i*(b.w-8)/g,p=(b.w-8)/g;c.quadraticCurveTo(X+p/2,y+(i%2?24:15),X+p,y)}c.fill()};
  const suelta=()=>{if(fin||!m)return;const u=to.at(-1),a=Math.max(u.x,m.x),b=Math.min(u.x+u.w,m.x+m.w),d=Math.abs(m.x-u.x),y=to.length;
   if(b-a<=3){cae.push({...m,h:y,vy:0,r:0,vr:m.v*.4});fin=true;m=null;x.snd.bad();setTimeout(()=>x.fin(n),900);return}
   if(d<Math.max(4,u.w*.05)){racha++;const g=racha>2?Math.min(14,W*.58-u.w):0;to.push({x:u.x-g/2,w:u.w+g,c:m.c});x.tone(660+Math.min(racha,8)*110,.14,0,'triangle',.16);for(let i=0;i<12;i++)ch.push({x:u.x+Math.random()*u.w,h:y,vx:(Math.random()-.5)*.25,vy:-.25-Math.random()*.25,t:0,c:CO[i%7]})}
   else{racha=0;to.push({x:a,w:b-a,c:m.c});const iz=m.x<u.x;cae.push({x:iz?m.x:b,w:m.w-(b-a),c:m.c,h:y,vy:0,r:0,vr:iz?-.004:.004});x.tone(230,.08,0,'triangle',.2)}
   n++;x.live(n);$e(x.el,'.cuenta b').textContent=n;nuevo()};
  const f=t=>{if(!x.vivo())return;const dt=Math.min(34,t-prev);prev=t;c.clearRect(0,0,W,H);cy+=((Math.max(0,to.length*A-H*.52))-cy)*.12;const Y=h=>H-26-(h+1)*A+cy;c.fillStyle='#fffdf6';c.beginPath();c.ellipse(W/2,H-22+cy,W*.4,13,0,0,7);c.fill();c.fillStyle='#0002';c.fillRect(W/2-14,H-14+cy,28,60);
   to.forEach((b,i)=>{const y=Y(i);if(y<H)cap(b,y)});cae=cae.filter(b=>{b.vy+=dt*.0016;b.dy=(b.dy||0)+b.vy*dt;b.r+=b.vr*dt*.4;c.save();c.translate(b.x+b.w/2,Y(b.h)+b.dy+A/2);c.rotate(b.r);cap({x:-b.w/2,w:b.w,c:b.c},-A/2);c.restore();return b.dy<H});ch=ch.filter(q=>{q.t+=dt;q.x+=q.vx*dt;q.y=(q.y||0)+q.vy*dt;q.vy+=dt*.0012;c.fillStyle=q.c;c.fillRect(q.x,Y(q.h)+q.y,6,6);return q.t<900});
   if(m){m.x+=m.v*dt;if(m.v>0&&m.x>W-m.w*.35||m.v<0&&m.x<-m.w*.65)m.v*=-1;cap(m,Y(to.length)-6)}raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f);
  cv.onpointerdown=e=>{e.preventDefault();suelta()};const k=e=>{if(e.code==='Space'&&!e.repeat){e.preventDefault();suelta()}};addEventListener('keydown',k);
  return{fuera:()=>n,red:()=>x.pl.forEach((p,i)=>{const b=$e(x.el,`[data-i="${i}"] b`);if(b)b.textContent=+x.peer(i)?.l||0}),siempre:true,fin:()=>{cancelAnimationFrame(raf);removeEventListener('keydown',k)},_:()=>({m,u:to.at(-1),suelta})}},
 puntos:v=>{const r=rango(v);return v.map((a,i)=>({p:a?r[i]:0,t:a?a===1?'1 piso':`${a} pisos`:'Ni un piso'}))},
 ver:(x,v)=>`<div class="torres">${x.pl.map((p,i)=>`<div>${im('p_'+p.a,44)}<i style="height:${8+(v[i]||0)/Math.max(8,...v)*150}px;animation-delay:${.3+i*.2}s"></i><b>${v[i]||0}</b></div>`).join('')}</div>`}
};
const CAT0={ojo:'coco',impostor:'risa',trola:'risa',atraco:'farol',subasta:'farol',pesa:'coco',crono:'reflejos',camaleon:'coco',intruso:'reflejos',estampida:'coco',eco:'coco',telepatia:'risa',patata:'reflejos',garabato:'risa',luz:'reflejos',torre:'reflejos'};for(const k in CAT0){J[k].cat=CAT0[k];delete J[k].nuevo}
return{u:{$e,$a,ent,baraja,rango,coma,llano,etapa,gente,regla,lienzo,dib,pizarra,trazos,manos,lee},J,ORDEN:['ojo','impostor','trola','atraco','subasta','pesa','crono','camaleon','intruso','estampida','eco','telepatia','patata','garabato','luz','torre'],im};
})();
