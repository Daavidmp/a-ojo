{
const LIBRE=self.AOJO;                      // versión suelta (web o app), sin Claude
const PAGE=LIBRE?LIBRE.link:'https://claude.ai/artifact/2UUdCSwVRtbXkRwKdSpZf3';                       // enlace de esta página, para el QR
const AV=['fox','frog','panda','octo','uni','tiger','alien','chick'], AVN=['Zorro','Rana','Panda','Pulpo','Unicornio','Tigre','Marciano','Pollito'];
const RX=['lol','fire','shock','clown','clap'];
const GEN=['gift','phone','laptop','tv','shoe','bag','teddy','book','robot','bed','pot','coat','cat','dog','rocket','cake','ring','tooth','skate','suitcase','piano','hat','lipstick','pizza','toilet','tool'];
const ICON=[...new Set(CAT.map(p=>p[3])),...GEN];
const FLY=[['#e5281b','#fff','#ffd21c'],['#1546d6','#fff','#ffd21c'],['#ffd21c','#1b1210','#fffdf6'],['#ff7fb0','#1b1210','#ffd21c'],['#ff8a00','#1b1210','#fffdf6']];
const $=s=>document.querySelector(s), app=$('#app');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const im=(n,w)=>`<img src="${IMG[n]}" alt=""${w?` width="${w}"`:''}>`;
const eur=v=>v.toLocaleString('es-ES',{minimumFractionDigits:v%1?2:0,maximumFractionDigits:2,useGrouping:'always'})+' €';
const rid=n=>Array.from({length:n},()=>'ABCDEFGHJKMNPQRSTUVWXYZ'[Math.random()*23|0]).join('');
const store=(s,k,v)=>{try{if(v===undefined)return JSON.parse(s().getItem(k));s().setItem(k,JSON.stringify(v))}catch{return null}};
const LS=()=>localStorage, SS=()=>sessionStorage;
const BP=Array.from({length:32},(_,i)=>{const a=i*Math.PI/16,r=i%2?82:99;return(100+r*Math.cos(a)).toFixed(1)+','+(100+r*Math.sin(a)).toFixed(1)}).join(' ');
const burst=(cls,h)=>`<div class="burst ${cls}"><svg viewBox="0 0 200 200" aria-hidden="true"><polygon points="${BP}" fill="var(--st)"/></svg>${h}</div>`;
document.querySelector('.bp').setAttribute('points',BP);
const homeHTML=$('#home').outerHTML;
const theme=i=>{const f=FLY[i%FLY.length],r=document.documentElement.style;r.setProperty('--bg',f[0]);r.setProperty('--on',f[1]);r.setProperty('--st',f[2])};
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),3200)};

/* ---------- sonido ---------- */
let ac,gM,gV,gE;const son={m:null,v:null,e:null,...(store(LS,'aojo-son')||{})};   // música, voz y efectos; null = automático
// En automático, música y voz solo salen del móvil que lleva la sala, para que no suenen tres a la vez.
const on=k=>son[k]??(k==='e'||mode!=='net'||host);
addEventListener('pointerdown',()=>{try{if(!ac){ac=new AudioContext();gM=ac.createGain();gV=ac.createGain();gE=ac.createGain();for(const x of[gM,gV,gE])x.connect(ac.destination);gM.gain.value=0;gV.gain.value=1.1;ambiente()}if(ac.state!=='running')ac.resume()}catch{}},true);
const FILE={},BUF={};                      // descargas y audio ya decodificado
const baja=n=>FILE[n]??=fetch(`audio/${n}.mp3`).then(r=>r.ok?r.arrayBuffer():Promise.reject()).catch(()=>{delete FILE[n];return null});
const trozo=async(n,i,l)=>{const k=n+i;if(BUF[k])return BUF[k];const f=await baja(n);if(!f||!ac)return null;return BUF[k]=await ac.decodeAudioData(i==null?f.slice(0):f.slice(i,i+l)).catch(()=>null)};
/* música: bucle con margen a los dos lados para que no se note el corte */
let suena='',nodo=null;const LOOP={menu:30.4761875,pensar:17.14284375};
async function ambiente(){
  const q=document.querySelector('.vid')||!on('m')?'':S?.ph==='guess'?'pensar':['count','intro'].includes(S?.ph)?'':'menu';
  if(!ac||q===suena)return;suena=q;const t=ac.currentTime;
  if(nodo){const v=nodo;nodo=null;v.g.gain.setTargetAtTime(0,t,.12);v.s.stop(t+.8)}
  if(!q)return;const b=await trozo(q);if(!b||suena!==q||nodo)return;
  const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;s.loopStart=.25;s.loopEnd=.25+LOOP[q];g.gain.value=0;g.gain.setTargetAtTime(1,ac.currentTime,.25);s.connect(g).connect(gM);s.start(0,.25);nodo={s,g};volumen();
}
const volumen=()=>{if(gM)gM.gain.setTargetAtTime(!on('m')?0:habla?.11:.3,ac.currentTime,.12)};
/* voz: una frase detrás de otra, y se calla al cambiar de pantalla */
let habla=null,turnoVoz=0;
const callar=()=>{turnoVoz++;if(habla){try{habla.stop()}catch{}habla=null;volumen()}};
async function voz(...q){                  // cada frase: 'clave' de VOZ.f, o [número de producto, 'n' | 'p']
  if(!ac||!on('v')||typeof VOZ==='undefined')return;callar();const yo=turnoVoz;
  for(const x of q){
    let b=null;if(Array.isArray(x)){const v=VOZ.p[x[0]];if(v)b=await trozo('voz'+Math.floor(x[0]/VOZ.tam),x[1]==='n'?v[0]:v[0]+v[1],x[1]==='n'?v[1]:v[2])}else if(VOZ.f[x])b=await trozo('vozf',...VOZ.f[x]);
    if(yo!==turnoVoz)return;if(!b)continue;
    await new Promise(r=>{const s=ac.createBufferSource();s.buffer=b;s.connect(gV);s.onended=r;s.start();habla=s;volumen()});
    if(yo!==turnoVoz)return;
  }
  habla=null;volumen();
}
const prepara=()=>{if(!on('v')||!S?.deck)return;baja('vozf');for(const d of S.deck)if(!Array.isArray(d))baja('voz'+Math.floor(d/VOZ.tam))};
const tone=(f,d=.1,t=0,w='square',g=.06)=>{if(!ac||!on('e'))return;const o=ac.createOscillator(),v=ac.createGain(),s=ac.currentTime+t;o.type=w;o.frequency.value=f;v.gain.setValueAtTime(g,s);v.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(v).connect(gE);o.start(s);o.stop(s+d)};
const snd={key:()=>tone(620,.05),beep:()=>tone(1850,.13),tick:()=>tone(900,.05,0,'triangle',.12),lock:()=>{tone(660,.08);tone(990,.14,.08)},pin:i=>tone(300+i*90,.12,0,'triangle',.15),
 roll:()=>{for(let i=0;i<14;i++)tone(180+i*22,.07,i*.05,'sawtooth',.03)},cash:()=>{tone(1318,.1);tone(1760,.35,.1)},win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.25,i*.11)),bad:()=>{tone(220,.2);tone(165,.35,.18)}};
const sbtn=$('#snd'),drawMute=()=>{$('#wv').style.display=on('m')||on('v')||on('e')?'':'none'};
sbtn.onclick=()=>{const p=$('#mez');if(p)return p.remove();const d=document.createElement('div');d.id='mez';d.setAttribute('role','group');d.setAttribute('aria-label','Sonido');
  const pinta=()=>{d.innerHTML=[['m','Música'],['v','Presentadores'],['e','Efectos']].map(([k,t])=>`<button data-k="${k}" role="switch" aria-checked="${!!on(k)}"><span>${t}</span><i></i></button>`).join('')};pinta();
  d.onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;son[k]=!on(k);store(LS,'aojo-son',son);pinta();drawMute();if(k==='v'&&!son.v)callar();if(k==='v'&&son.v)prepara();if(k==='m')ambiente().then(volumen);snd.key()};document.body.append(d)};
addEventListener('pointerdown',e=>{const p=$('#mez');if(p&&!p.contains(e.target)&&!sbtn.contains(e.target))p.remove()});
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const party=(o={})=>{if(!still&&self.confetti)confetti({particleCount:110,spread:80,origin:{y:.6},colors:['#ffd21c','#e5281b','#1546d6','#fffdf6','#ff7fb0'],...o})};

/* ---------- vídeo ---------- */
const V={},VL={intro:8.4,clavado:2.4,final:5};let voff=()=>{};
const loadV=async n=>{if(V[n]||still)return;try{const r=await fetch(`video/${n}.mp4`);if(r.ok)V[n]=URL.createObjectURL(new Blob([await r.arrayBuffer()],{type:'video/mp4'}))}catch{}};
addEventListener('load',()=>loadV('intro').then(()=>loadV('final')).then(()=>loadV('clavado')));
function video(n,{html='',skip='',onend=()=>{}}={}){      // si el vídeo no puede sonar o no arranca, la partida sigue
  voff();if(!V[n]||still){onend();return false}
  const d=document.createElement('div');d.className='vid';d.innerHTML=`<div class="fr9"><video playsinline preload="auto"></video><div class="ov"></div>${skip?`<button class="skip">${skip}</button>`:''}</div>`;
  const v=d.querySelector('video');let done=0,t;const fin=run=>{if(done)return;done=1;clearTimeout(t);v.pause();v.removeAttribute('src');v.load();d.remove();voff=()=>{};ambiente();if(run)onend()};
  voff=()=>fin(false);t=setTimeout(()=>fin(true),2500);
  v.onplaying=()=>{clearTimeout(t);t=setTimeout(()=>fin(true),(VL[n]+1)*1000);const o=d.querySelector('.ov');if(!o.innerHTML)o.innerHTML=html};
  v.onended=v.onerror=()=>fin(true);const b=d.querySelector('.skip');if(b)b.onclick=()=>fin(true);
  document.body.append(d);v.src=V[n];v.muted=!(on('m')||on('v'));callar();ambiente();v.play().catch(()=>{v.muted=true;v.play().catch(()=>fin(true))});return true;
}
function cortina(t){if(still)return;const d=document.createElement('div');d.className='cort';d.innerHTML=FLY.map((f,i)=>`<i style="background:${i?f[0]:'#fffdf6'};animation-delay:${i*.035}s"></i>`).join('')+`<b>${esc(t)}</b>`;document.body.append(d);tone(300,.1);tone(500,.1,.12);tone(800,.14,.24);setTimeout(()=>d.remove(),1250)}
function coins(from,to,n){if(still||!from||!to)return;const a=from.getBoundingClientRect(),b=to.getBoundingClientRect(),X=a.x+a.width/2-15,Y=a.y+a.height/2-15;
  for(let i=0;i<n;i++){const c=new Image;c.src=IMG.coin;c.alt='';c.className='coin';c.style.cssText=`left:${X}px;top:${Y}px;opacity:0`;document.body.append(c);const dx=b.x+b.width/2-15-X,dy=b.y+b.height/2-15-Y,q=(Math.random()-.5)*190;
    c.animate([{transform:'scale(.4)',opacity:1},{transform:`translate(${dx*.4+q}px,${dy*.35-70}px) rotateY(400deg)`,opacity:1,offset:.5},{transform:`translate(${dx}px,${dy}px) rotateY(900deg) scale(.8)`,opacity:1}],{duration:750,delay:i*90,easing:'ease-in'}).onfinish=()=>{c.remove();tone(1500+i*90,.07,0,'sine',.09)}}}
const MOVE={scooter:'vr',car:'vr',bike:'vr',ball:'bt',sushi:'bt',potato:'bt',tomato:'bt',dice:'bt',guitar:'sw',umbrella:'sw',socks:'sw',bird:'sw',ship:'sw',fish:'sw',champ:'sk',watch:'sk',joy:'sk',printer:'sk',candy:'sk',phone:'sk'};

/* ---------- estado ---------- */
const saved=store(LS,'aojo-yo')||{};
const me={id:store(SS,'aojo-id')||rid(10),n:saved.n||'',a:AV.includes(saved.a)?saved.a:AV[Math.random()*8|0]};
store(SS,'aojo-id',me.id);
let S=null,mode='',host=false,code='',R=null,P=new Map(),hostId='',hostSeen=0,joined=0;
let conf={n:5,t:30,c:'mix',q:''},custom=null,searching=false;
let dl=0,key='',typed='',dbl=false,sent='',L=null,lastTick=0,seenRx=new Map(),wantCode='',off=()=>{};
const save=()=>store(LS,'aojo-yo',{n:me.n,a:me.a});

/* ---------- reglas ---------- */
const prod=d=>Array.isArray(d)?{n:d[0],d:d[1],p:d[2],i:d[3],s:d[4],u:''}:(c=>({n:c[0],d:c[1],p:c[2],i:c[3],s:c[4],u:c[5]}))(CAT[d]);
function points(price,g){                    // g: [{v,x}] en orden de asiento
  const d=g.map(o=>o.v==null?Infinity:Math.abs(o.v-price)), u=[...new Set(d.filter(isFinite))].sort((a,b)=>a-b), many=d.filter(isFinite).length>2;
  return g.map((o,i)=>{if(!isFinite(d[i]))return{p:0,w:0,z:0};
    const w=d[i]===u[0]?1:0, z=d[i]<=price*.01+.001?2:d[i]<=price*.1+.001?1:0;
    return{p:((w?3:many&&d[i]===u[1]?1:0)+[0,2,4][z])*(o.x?2:1),w,z}});
}
function pick(){
  if(conf.c==='ia'&&custom)return custom.slice(0,8);
  const ok=CAT.map((p,i)=>i).filter(i=>conf.c==='mix'||(TEMAS[conf.c]?TEMAS[conf.c](CAT[i]):conf.c==='low'?CAT[i][2]<=65:CAT[i][2]>=140));
  let seen=store(LS,'aojo-vistos')||[];const mix=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  let pool=mix(ok.filter(i=>!seen.includes(i)));
  if(pool.length<conf.n){seen=seen.filter(i=>!ok.includes(i));pool=[...pool,...mix(ok.filter(i=>!pool.includes(i)))]}
  // variado: sin repetir dibujo, con pocos LEGO y mitad barato, mitad caro cuando toca de todo
  const d=[],n=conf.n,hi=i=>CAT[i][2]>=140,mx=conf.c==='mix';
  const pasa=(i,f)=>!d.includes(i)&&(f>1||!d.some(k=>CAT[k][3]===CAT[i][3]))&&(f>0||!mx||(d.filter(k=>hi(k)===hi(i)).length<Math.ceil(n/2)))&&(f>1||conf.c==='lego'||!TEMAS.lego(CAT[i])||d.filter(k=>TEMAS.lego(CAT[k])).length<Math.ceil(n/5));
  for(const f of[0,1,2])for(const i of pool)if(d.length<n&&pasa(i,f))d.push(i);
  d.splice(0,n,...mix(d));
  store(LS,'aojo-vistos',[...seen,...d]);return d;
}
function clean(s){                           // lo que llega de otro móvil no es de fiar
  try{
    if(!s||!['lobby','intro','count','guess','reveal','end'].includes(s.ph))return null;
    const num=(v,a,b)=>Math.min(b,Math.max(a,Number(v)||0));
    const pl=(s.pl||[]).slice(0,4).map(p=>({id:String(p.id).slice(0,20),n:String(p.n).slice(0,12)||'?',a:AV.includes(p.a)?p.a:'fox'}));
    const deck=(s.deck||[]).slice(0,10).map(d=>Array.isArray(d)?[String(d[0]).slice(0,60),String(d[1]).slice(0,80),num(d[2],.01,1e7),ICON.includes(d[3])?d[3]:'gift',String(d[4]).slice(0,40)]:CAT[d]?d:0);
    const hist=(s.hist||[]).slice(0,10).map(h=>pl.map((_,i)=>({v:h[i]?.[0]==null?null:num(h[i][0],0,1e8),x:h[i]?.[1]?1:0})));
    const r=num(s.r,0,Math.max(0,deck.length-1))|0;
    if(s.ph!=='lobby'&&!deck.length||['reveal','end'].includes(s.ph)&&!hist[r])return null;
    return{e:num(s.e,0,1e6),ph:s.ph,gid:String(s.gid||'').slice(0,8),r,left:num(s.left,0,99),t:num(s.t,5,90),pl,deck,hist,info:String(s.info||'').slice(0,80)};
  }catch{return null}
}
const wire=s=>({...s,hist:s.hist.map(h=>h.map(o=>[o.v,o.x]))});
const totals=()=>{const t=S.pl.map(()=>0);S.hist.forEach((h,r)=>points(prod(S.deck[r]).p,h).forEach((o,i)=>t[i]+=o.p));return t};
const usedX=i=>S.hist.some(h=>h[i]?.x);
const gk=()=>S.gid+'-'+S.r;
const seat=()=>S?S.pl.findIndex(p=>p.id===me.id):-1;
const nameOf=id=>S?.pl.find(p=>p.id===id)?.n||P.get(id)?.n||'el anfitrión';

/* ---------- anfitrión ---------- */
function pub(){if(mode==='net'){R?.presence({s:wire(S)}).catch(()=>{});store(SS,'aojo-host',{code,s:wire(S)})}view()}
function phase(ph,left){S.ph=ph;S.left=left||0;dl=Date.now()+left*1000;pub()}
let vista=false;
function start(){
  S={...S,gid:rid(4),r:0,hist:[],deck:pick(),t:conf.t};
  if(mode==='local')L={turn:0,g:[],ready:false};
  vista||!V.intro?phase('count',3):phase('intro',VL.intro+.4);vista=true;
}
function reveal(g){S.hist[S.r]=g;phase('reveal',0)}
function next(){if(S.r+1>=S.deck.length)phase('end',0);else{S.r++;if(mode==='local')L={turn:0,g:[],ready:false};phase('guess',S.t)}}
function hostTick(){
  const now=Date.now();
  if(S.ph==='intro'&&now>=dl)return phase('count',3);
  if(S.ph==='count'&&now>=dl)return phase('guess',S.t);
  if(mode==='local')return;
  if(S.ph==='lobby'){
    const keep=S.pl.filter(p=>P.has(p.id)).map(p=>{const q=P.get(p.id);return{id:p.id,n:q.n,a:q.a}});
    for(const[id,q]of P)if(keep.length<4&&!keep.some(p=>p.id===id))keep.push({id,n:q.n,a:q.a});
    const us=new Set;for(const p of keep){if(us.has(p.a))p.a=AV.find(a=>!us.has(a)&&!keep.some(q=>q.a===a));us.add(p.a)}
    if(JSON.stringify(keep)!==JSON.stringify(S.pl)){if(keep.length>S.pl.length){snd.lock();if(keep.length===4)voz('cuatro')}S.pl=keep;pub()}
  }
  if(S.ph==='guess'){
    const g=S.pl.map((p,i)=>{const q=p.id===me.id?{g:mine}:P.get(p.id),o=q?.g;return o&&o.k===gk()?{v:o.v,x:o.x&&!usedX(i)?1:0}:q?null:{v:null,x:0}});
    if(g.every(Boolean)||now>dl+1300)return reveal(g.map(o=>o||{v:null,x:0}));
    const l=Math.max(0,Math.ceil((dl-now)/1000));if(l!==S.left){S.left=l;pub()}
  }
}
/* ---------- red ---------- */
let mine=null;
const RT=claude=>claude?.use?Promise.race([claude.use('room').catch(()=>null),new Promise(r=>setTimeout(r,12000,null))]):Promise.resolve(null);
const roomP=RT(self.claude);
async function enter(c,asHost,old){
  if(!checkName())return;
  code=c;mode='net';wait('Abriendo la sala '+c+'…');
  const lob=await roomP;
  if(!lob)return noNet();
  try{R=await lob.join('aojo-'+c.toLowerCase())}
  catch(e){return e?.code==='not_permitted'||e?.code==='not_granted'?noNet():(toast('No se ha podido entrar. Prueba otra vez.'),home())}
  host=asHost;P=new Map();hostId='';joined=Date.now();hostSeen=Date.now();mine=null;sent='';
  if(asHost){S=old||{e:1,ph:'lobby',gid:'',r:0,left:0,t:30,pl:[{...me}],deck:[],hist:[],info:''};if(old){S.e++;dl=Date.now()+S.left*1000}hostId=me.id}else S=null;
  R.presence({id:me.id,n:me.n,a:me.a,g:null,rx:null,s:asHost?wire(S):null}).catch(()=>{});
  const u=R.onPeers(c=>sync(c.peers),()=>{toast('Se ha cortado la conexión con la sala.');home()});
  off=()=>{u();R?.leave().catch(()=>{});R=null};
  if(asHost)pub();else store(SS,'aojo-sala',c),view();
}
function sync(peers){
  const m=new Map();let best=null;
  for(const p of peers){const q=p.presence;if(!q||typeof q.id!=='string'||!q.id)continue;
    const o={id:q.id.slice(0,20),n:String(q.n||'?').slice(0,12),a:AV.includes(q.a)?q.a:'fox',up:p.updatedAt,rx:q.rx,g:q.g&&typeof q.g==='object'?{k:String(q.g.k),v:q.g.v==null||!isFinite(q.g.v)?null:Math.min(1e8,Math.max(0,+q.g.v)),x:q.g.x?1:0}:null};
    if(!m.has(o.id)||m.get(o.id).up<=o.up)m.set(o.id,o);
    if(q.s&&!p.sameTab){const s=clean(q.s);if(s&&(!best||s.e>best.s.e||s.e===best.s.e&&o.id<best.id))best={s,id:o.id}}
  }
  P=m;
  for(const[id,q]of m)if(q.rx?.t&&seenRx.get(id)!==q.rx.t){if(seenRx.has(id)&&id!==me.id)fly(q.rx.e);seenRx.set(id,q.rx.t)}else if(!seenRx.has(id))seenRx.set(id,0);
  if(best&&host&&(best.s.e>S.e||best.s.e===S.e&&best.id<me.id)){host=false;R.presence({s:null}).catch(()=>{})}
  if(!host&&best){
    const nk=!S||S.ph!==best.s.ph||S.r!==best.s.r||S.gid!==best.s.gid,nd=Date.now()+best.s.left*1000;
    if(nk||Math.abs(nd-dl)>1400)dl=nd;
    S=best.s;hostId=best.id;hostSeen=Date.now();
  }
  if(host)hostTick();
  view();
}
function heir(){                             // si el anfitrión se cae, hereda el siguiente
  if(host||!S||P.has(hostId)){if(P.has(hostId))hostSeen=Date.now();return}
  if(Date.now()-hostSeen<6000)return;
  if(S.pl.find(p=>p.id!==hostId&&P.has(p.id))?.id!==me.id)return;
  host=true;hostId=me.id;S.e++;if(['intro','count','guess'].includes(S.ph))dl=Math.max(dl,Date.now()+4000);toast('Ahora llevas tú la sala.');pub();key='';view();
}
const fly=e=>{if(!RX.includes(e))return;const i=new Image;i.src=IMG['r_'+e];i.className='fly';i.alt='';i.style.left=12+Math.random()*66+'vw';document.body.append(i);setTimeout(()=>i.remove(),2200)};
const react=e=>{fly(e);snd.key();if(mode==='net')R?.presence({rx:{e,t:Date.now()}}).catch(()=>{})};

/* ---------- pantallas ---------- */
const act=h=>{for(const[k,f]of Object.entries(h)){const e=document.getElementById(k);if(e)e.onclick=f}};
function checkName(){me.n=me.n.trim().slice(0,12);if(me.n)return true;home();toast('Primero, ponte un nombre.');$('#nick').focus();return false}
function quit(){voff();vista=false;off();off=()=>{};S=null;mode='';host=false;L=null;code='';store(SS,'aojo-host',null);store(SS,'aojo-sala',null);home()}
function home(){
  callar();ambiente();setTimeout(drawMute);
  key='home';theme(0);app.innerHTML=homeHTML;$('#home').classList.add('again');
  drawAv();const nk=$('#nick');nk.value=me.n;nk.oninput=()=>{me.n=nk.value;save()};
  act({mk:()=>enter(rid(4),true),jc:()=>askCode(),sc:()=>LIBRE?LIBRE.scan(leido,()=>$('#qrf').click()):$('#qrf').click(),lo:localForm,tr:()=>video('intro',{skip:'Cerrar'})||loadV('intro').then(()=>toast(V.intro?'Ya está: dale otra vez.':'Aquí no se puede ver el vídeo.'))});
  if(wantCode){$('#mk').textContent='Entrar en la sala '+wantCode;act({mk:()=>enter(wantCode,false)});const j=$('#jc');j.textContent='Crear otra sala';j.onclick=()=>{wantCode='';enter(rid(4),true)}}
}
function drawAv(){$('#av').innerHTML=AV.map((a,i)=>`<button data-a="${a}" aria-label="${AVN[i]}" aria-pressed="${a===me.a}">${im('p_'+a)}</button>`).join('');
  $('#av').onclick=e=>{const b=e.target.closest('button');if(!b)return;me.a=b.dataset.a;save();snd.key();drawAv()}}
function askCode(){if(!checkName())return;key='code';app.innerHTML=`<section class="full"><h2 style="font-size:32px">¿Qué código pone?</h2><input class="in" id="cod" maxlength="4" autocapitalize="characters" autocomplete="off" aria-label="Código de sala" style="font:400 44px var(--big);text-align:center;letter-spacing:.15em;max-width:280px;text-transform:uppercase"><button class="btn" id="go">Entrar</button><button class="txt" id="bk">Volver</button></section>`;
  const c=$('#cod');c.focus();const go=()=>{const v=c.value.toUpperCase().replace(/[^A-Z]/g,'');v.length===4?enter(v,false):toast('Son cuatro letras.')};c.onkeydown=e=>e.key==='Enter'&&go();act({go,bk:home})}
function wait(t){key='wait';app.innerHTML=`<section class="full">${burst('cnt" style="animation:spin 6s linear infinite','<span>€</span>')}<h2>${esc(t)}</h2><button class="txt" id="bk">Volver</button></section>`;act({bk:quit})}
function noNet(){key='nonet';app.innerHTML=`<section class="full" style="max-width:520px;margin:auto">${im('phone',110)}<h2 style="font-size:28px">Desde aquí no puedo conectar los móviles</h2><p>${LIBRE?'Comprueba que tienes internet y vuelve a intentarlo.':'Para jugar cada uno con el suyo, todos tenéis que abrir el juego con la sesión de Claude iniciada, y los invitados deben estar añadidos por su correo desde Compartir. Con un enlace público no se conecta.'}</p><button class="btn" id="a">Jugar en un solo móvil</button><button class="txt" id="b">Volver</button></section>`;act({a:localForm,b:quit})}
function localForm(){
  key='lf';mode='local';theme(3);const L0=store(LS,'aojo-trio')||[me.n,'',''];
  app.innerHTML=`<section class="lob"><header><h2 style="font-size:30px">Un móvil para todos</h2><button class="txt" id="bk">Volver</button></header><p>Os lo vais pasando. Nadie ve la apuesta de los demás hasta el final.</p><div class="set">${[0,1,2,3].map(i=>`<div style="display:flex;gap:12px;align-items:center">${im('p_'+AV[i],50)}<input class="in" id="j${i}" maxlength="12" placeholder="Jugador ${i+1}${i===3?' (si sois 4)':''}" aria-label="Jugador ${i+1}" value="${esc(L0[i]||'')}"></div>`).join('')}</div>${settings()}<button class="btn k" id="st">Empezar</button></section>`;
  bindSet();act({bk:quit,st:()=>{const n=[0,1,2,3].map(i=>$('#j'+i).value.trim());store(LS,'aojo-trio',n);host=true;
    if(conf.c==='ia'&&!custom)return toast('Primero, dale a Buscar.');
    S={e:1,ph:'lobby',gid:'',r:0,left:0,t:30,pl:n.filter((x,i)=>i<3||x).map((x,i)=>({id:'L'+i,n:x||'Jugador '+(i+1),a:AV[i]})),deck:[],hist:[],info:''};start()}});
}
const seg=(k,o)=>`<div class="seg ${o.length>3?'f':''}" data-k="${k}">${o.map(([v,t])=>`<button data-v="${v}" aria-pressed="${String(conf[k])===String(v)}">${t}</button>`).join('')}</div>`;
let sample=null;
self.claude?.use?.('sample').then(async s=>{if(s&&(await s.limits()).webSearch){sample=s;if($('.set [data-k=c]')){const b=$('#setb');if(b){b.outerHTML=settings();bindSet()}}}}).catch(()=>{});
const cuantos=()=>CAT.filter(p=>conf.c==='mix'||(TEMAS[conf.c]?TEMAS[conf.c](p):conf.c==='low'?p[2]<=65:p[2]>=140)).length;
const settings=()=>`<div class="set" id="setb"><div><b>Productos</b>${seg('c',[['mix','De todo'],['low','Baratijas'],['high','Caprichos'],['cocina','Cocina'],['mascota','Gatos y perros'],['lego','LEGO'],...(sample?[['ia','Tema libre']]:[])])}</div>
 <p style="font-size:14px;margin:-6px 0 0">${conf.c==='ia'?'Productos nuevos en cada búsqueda':cuantos()+' productos para adivinar'}</p>${conf.c==='ia'?`<div><b>¿De qué los busco?</b><div style="display:grid;grid-template-columns:1fr auto;gap:8px"><input class="in" id="tema" maxlength="60" placeholder="Cosas para gatos" value="${esc(conf.q)}" aria-label="Tema"><button class="btn b" id="bus" style="width:auto" ${searching?'disabled':''}>Buscar</button></div><p id="bst" style="font-size:15px;margin-top:8px" role="status">${searching?'Mirando tiendas en internet. Puede tardar un minuto…':custom?`Listo: ${custom.length} productos con su precio. Sin spoilers.`:'Claude busca en internet productos reales con su precio.'}</p></div>`:
 `<div><b>Rondas</b>${seg('n',[[5,'5'],[7,'7'],[10,'10']])}</div>`}
 <div><b>Tiempo para pensar</b>${seg('t',[[20,'20 s'],[30,'30 s'],[45,'45 s']])}</div></div>`;
function bindSet(){const b=$('#setb');if(!b)return;b.onclick=e=>{const x=e.target.closest('.seg button');if(!x)return;const k=x.parentNode.dataset.k;conf[k]=k==='c'?x.dataset.v:+x.dataset.v;snd.key();redrawSet()};
  const t=$('#tema');if(t)t.oninput=()=>conf.q=t.value;act({bus:search})}
const redrawSet=()=>{const b=$('#setb');if(b){b.outerHTML=settings();bindSet()}};
async function search(){
  if(searching||!sample)return;const q=conf.q.trim()||'cosas para gatos';searching=true;custom=null;redrawSet();
  try{
    const r=await sample.json(`Busca en internet 8 productos reales y a la venta para un juego de adivinar precios en España. Tema: ${JSON.stringify(q)}. Que sean variados y sorprendentes, con precios muy distintos entre sí, y con el precio en euros que muestre una página de tienda o prensa. No inventes ninguno: descarta los que no tengan precio visible. Responde solo con un array JSON de objetos {"n": nombre corto en español (máx. 40 caracteres), "d": descripción de una línea sin decir el precio (máx. 60), "p": precio en euros como número, "i": el dibujo más parecido de esta lista: ${ICON.join(', ')}, "s": dominio de la página donde viste el precio}.`,{webSearch:true});
    const a=(Array.isArray(r)?r:r?.productos||r?.products||[]).filter(o=>o&&o.n&&+o.p>0&&+o.p<1e7).slice(0,8).map(o=>[String(o.n).slice(0,44),String(o.d||'').slice(0,64),Math.round(o.p*100)/100,ICON.includes(o.i)?o.i:'gift',String(o.s||'internet').replace(/^https?:\/\/(www\.)?/,'').split('/')[0].slice(0,30)]);
    if(a.length<3)throw 0;custom=a;snd.cash();
  }catch(e){toast(e?.code==='rate_limited'?'Has llegado al límite por ahora. Prueba más tarde.':'No he encontrado bastantes productos. Prueba otro tema.')}
  searching=false;redrawSet();
}
function qr(t){const q=qrcode(0,'M');q.addData(t);q.make();const n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x} ${y}h1v1h-1z`;return`<svg viewBox="-2 -2 ${n+4} ${n+4}" role="img" aria-label="QR para entrar en la sala"><rect x="-2" y="-2" width="${n+4}" height="${n+4}" fill="#fff"/><path d="${d}" fill="#1b1210" shape-rendering="crispEdges"/></svg>`}
const seatsH=()=>[0,1,2,3].map(i=>{const p=S.pl[i];return p?`<div class="seat on">${im('p_'+p.a)}<span>${esc(p.n)}${p.id===me.id?' (tú)':''}</span></div>`:'<div class="seat"><i></i><span>Libre</span></div>'}).join('');
function lobby(){
  if(host)voz('qr');
  theme(host?0:1);const link=PAGE+'#sala-'+code;let q='';if(host)try{q=qr(link)}catch{}
  app.innerHTML=`<section class="lob ${host?'g':''}"><header><h2 style="font-size:30px">${host?'Escanea y entra':'Ya estás dentro'}</h2><button class="txt" id="bk">Salir</button></header>
  <div class="tag">${q}<div class="code">${esc(code)}</div>${host?'<button class="txt" id="cp">'+'Copiar enlace'+'</button>':'<p style="margin-top:10px">Código de la sala</p>'}</div>
  <div style="display:grid;gap:16px"><div class="seats">${seatsH()}</div>${host?settings()+'<button class="btn" id="st">Empezar</button><p style="font-size:14px;text-align:center" id="tip"></p>':`<p style="text-align:center;font-weight:700">${seat()<0?'La sala está llena: verás la partida de público.':'Empieza cuando lo diga '+esc(nameOf(hostId))+'.'}</p>${rxH()}`}</div></section>`;
  bindSet();bindRx();act({bk:quit,cp:()=>navigator.clipboard.writeText(link).then(()=>toast('Copiado.'),()=>toast(link)),st:()=>{if(conf.c==='ia'&&!custom)return toast('Primero, dale a Buscar.');start()}});
}
const rxH=()=>`<div class="rx" aria-label="Reacciones">${RX.map((e,i)=>`<button data-e="${e}" aria-label="${['Risa','Fuego','Susto','Payaso','Aplauso'][i]}">${im('r_'+e)}</button>`).join('')}</div>`;
const bindRx=()=>{const r=$('.rx');if(r)r.onclick=e=>{const b=e.target.closest('button');if(b)react(b.dataset.e)}};
function intro(){prepara();theme(0);app.innerHTML=`<section class="full">${burst('cnt" style="font-size:64px','<span>A ojo</span>')}<h2>Empezamos ya</h2></section>`;
  video('intro',{skip:host?'Saltar':'',onend:()=>{if(host&&S?.ph==='intro')phase('count',3)}})}
function count(){prepara();voz('listos');theme(0);app.innerHTML=`<section class="full"><h2 style="font-size:28px">${S.deck.length} productos. Tú pones el precio.</h2>${burst('cnt','<span id="cn">3</span>')}<p style="font-weight:700;max-width:320px">El más cercano gana 3 puntos. Si caes en la franja del 10 %, 2 más. Si lo clavas, 4 más.</p></section>`;
  [3,2,1].forEach((n,i)=>setTimeout(()=>{const c=$('#cn');if(c&&S?.ph==='count'){c.outerHTML=`<span id="cn">${n}</span>`;tone(n===1?880:520,.18)}},i*1000))}
function guess(){
  const i=mode==='local'?L.turn:seat(),p=prod(S.deck[S.r]);theme(S.r+1);typed='';dbl=false;
  if(mode==='local'&&!L.ready){const q=S.pl[i];app.innerHTML=`<section class="full">${im('p_'+q.a,150)}<h2 style="font-size:32px">Pásale el móvil a ${esc(q.n)}</h2><p>Producto ${S.r+1} de ${S.deck.length}</p><button class="btn k" id="ok">Soy ${esc(q.n)}</button></section>`;
    if(i>0)voz('pasa');act({ok:()=>{L.ready=true;dl=Date.now()+S.t*1000;key='';view()}});return}
  if(mode==='net'&&S.left>S.t-3||mode==='local'&&i===0)cortina(S.r+1===S.deck.length?'Último producto':'Producto '+(S.r+1));
  app.innerHTML=`<section class="rnd"><div class="top"><span>${S.r+1} de ${S.deck.length}</span><div class="bar"><i></i></div><span id="sec"></span></div>
  <div class="stage"><div class="belt"></div><div class="prod"><div class="mv ${MOVE[p.i]||''}">${im(p.i)}</div></div><div class="laser"></div>${burst('q','<span>?</span>')}</div>
  <div class="what"><h2>${esc(p.n)}</h2><p>${esc(p.d)}</p></div><div class="reg" id="reg"></div></section>`;
  const kg=key,dk=S.deck[S.r];if(mode==='net'||i===0)setTimeout(()=>key===kg&&voz(...(S.r+1===S.deck.length?['ultimo']:[]),Array.isArray(dk)?'nuevo':[dk,'n']),1000);
  setTimeout(()=>key===kg&&snd.beep(),1700);
  if(i<0)return waiting(true);
  $('#reg').innerHTML=`<div class="disp" id="ds" aria-live="polite"></div><div class="keys">${['7','8','9','del','4','5','6','x2','1','2','3','ok','00','0',','].map(k=>k==='ok'?'<button class="ok" data-k="ok">Ya</button>':k==='x2'?`<button class="x2" data-k="x2" aria-pressed="false" aria-label="Doblar puntos, una vez por partida" ${usedX(i)?'disabled':''}>×2</button>`:k==='del'?'<button data-k="del" aria-label="Borrar"><svg width="26" height="20" viewBox="0 0 26 20" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"><path d="M9 2h14v16H9l-7-8zM13 7l6 6M19 7l-6 6"/></svg></button>':`<button data-k="${k}">${k}</button>`).join('')}</div>`;
  $('.keys').onclick=e=>{const b=e.target.closest('button');if(b)press(b.dataset.k)};disp();
}
const val=()=>typed?parseFloat(typed.replace(',','.')):NaN;
function disp(){const d=$('#ds');if(!d)return;const[a,b]=typed.split(',');d.innerHTML=`<small>${dbl?'Puntos dobles':typed?'Tu precio':'¿Cuánto cuesta?'}</small><span>${typed?Number(a||0).toLocaleString('es-ES',{useGrouping:'always'})+(b!==undefined?','+b:''):'0'} €</span>`}
function press(k){
  if(!$('.keys'))return;
  if(k==='ok'){if(!(val()>0)){$('#ds').classList.remove('sh');void $('#ds').offsetWidth;$('#ds').classList.add('sh');return snd.bad()}return submit(val())}
  if(k==='x2'){const b=$('.x2');if(b.disabled)return;dbl=!dbl;b.setAttribute('aria-pressed',dbl);snd.lock();toast(dbl?'Esta ronda te vale doble. Solo hay una por partida.':'Doble guardado para luego.')}
  else{snd.key();if(k==='del')typed=typed.slice(0,-1);else if(k===','){if(!typed.includes(','))typed=(typed||'0')+','}
    else{const t=(typed==='0'?'':typed)+k,[a,b='']=t.split(',');if(a.length<=7&&b.length<=2)typed=/^0+$/.test(t)?'0':t}}
  disp();
}
addEventListener('keydown',e=>{if(e.target.matches?.('input')||!$('.keys'))return;const k=/^\d$/.test(e.key)?e.key:{Backspace:'del',Enter:'ok',',':',','.':','}[e.key];if(k){e.preventDefault();press(k)}});
function submit(v){
  const g={v:v>0?v:null,x:dbl?1:0};snd.lock();navigator.vibrate?.(30);
  if(mode==='local'){L.g.push(g);L.turn++;L.ready=false;if(L.turn>=S.pl.length)return reveal(L.g);return view()}
  if(sent===gk())return;sent=gk();mine={k:sent,...g};R.presence({g:mine}).catch(()=>{});waiting();if(host)hostTick();
}
function waiting(pub){const r=$('#reg');if(!r)return;r.innerHTML=`<div class="wait">${pub?'<p>Estás de público</p>':`<p>Tu precio${mine?.x?', con puntos dobles':''}</p><div class="mine">${mine?.v==null?'Sin precio':eur(mine.v)}</div>`}<div class="rdy" id="rdy">${S.pl.map(p=>`<div data-p="${esc(p.id)}">${im('p_'+p.a)}${esc(p.n)}</div>`).join('')}</div>${rxH()}</div>`;bindRx();ready()}
const ready=()=>document.querySelectorAll('#rdy [data-p]').forEach(e=>{const id=e.dataset.p;e.classList.toggle('ok',(id===me.id?mine:P.get(id)?.g)?.k===gk())});
function result(){
  theme(S.r+1);const p=prod(S.deck[S.r]),g=S.hist[S.r],pt=points(p.p,g),tot=totals(),last=S.r+1>=S.deck.length;
  const vs=[p.p,...g.map(o=>o.v).filter(v=>v>0)],lo=Math.log(Math.min(...vs,p.p*.7)/1.12),hi=Math.log(Math.max(...vs,p.p*1.4)*1.12),x=v=>v>0?(Math.log(v)-lo)/(hi-lo)*84+8:8;
  const ord=S.pl.map((_,i)=>i).sort((a,b)=>pt[b].p-pt[a].p||Math.abs((g[a].v??1e9)-p.p)-Math.abs((g[b].v??1e9)-p.p));
  const lane=S.pl.map((_,i)=>i).filter(i=>g[i].v!=null).sort((a,b)=>g[a].v-g[b].v);
  app.innerHTML=`<section class="rev"><div class="hd">${im(p.i)}<div><h2>${esc(p.n)}</h2><p>${esc(p.d)}</p></div></div>
  <div class="rul"><div class="ln"></div><div class="fr" style="left:${x(p.p*.9)}%;width:${x(p.p*1.1)-x(p.p*.9)}%"></div><div class="frl" style="left:${p.p>=1000?50:Math.min(72,Math.max(28,x(p.p)))}%">Franja: de ${eur(p.p>=1000?Math.round(p.p*.9):Math.round(p.p*90)/100)} a ${eur(p.p>=1000?Math.round(p.p*1.1):Math.round(p.p*110)/100)}</div>
  ${lane.map((i,j)=>{const h=[10,72,134,196][j%4];return`<div class="pin" style="left:${x(g[i].v)}%;animation-delay:${.3+j*.4}s"><i style="height:${h}px"></i><div style="bottom:${h-3}px">${im('p_'+S.pl[i].a)}<span>${eur(g[i].v)}</span></div></div>`}).join('')}</div>
  ${burst('price','<div style="text-align:center"><small>Cuesta</small><b id="cnp">0 €</b></div>')}
  <div class="rows">${ord.map((i,j)=>{const d=g[i].v==null?null:g[i].v-p.p,o=pt[i];return`<div class="row ${o.w?'win':d==null||Math.abs(d)>p.p?'far':''}" style="animation-delay:${3+j*.15}s">${im('p_'+S.pl[i].a)}<div><b>${esc(S.pl[i].n)}</b><p>${d==null?'Se quedó sin tiempo':Math.abs(d)<.005?'Precio exacto':'Se pasó por '.replace('Se pasó',d>0?'Se pasó':'Se quedó corto')+eur(Math.round(Math.abs(d)*100)/100)}${o.z===2?'. ¡Clavado!':o.z?'. En la franja':''}${g[i].x?'. Puntos dobles':''}</p></div><div class="pt">${o.p?'+'+o.p:0}<small>${tot[i]} en total</small></div></div>`}).join('')}</div>
  <p class="src">Precio visto en ${/^https:/.test(p.u)?`<a href="${esc(p.u)}" target="_blank" rel="noopener">${esc(p.s)}</a>`:esc(p.s)}</p>
  ${mode==='net'?rxH():''}<div id="nx"></div></section>`;
  bindRx();const kk=key;lane.forEach((_,j)=>setTimeout(()=>key===kk&&snd.pin(j),450+j*400));setTimeout(()=>key===kk&&snd.roll(),1500);
  const t0=performance.now()+(still?0:1800),el=$('#cnp'),fin=eur(p.p);if(fin.length>9)el.style.fontSize=fin.length>10?'24px':'28px';
  const step=t=>{if(!el.isConnected)return;const k=still?1:Math.min(1,Math.max(0,(t-t0)/900));el.textContent=k<1?eur(Math.round(p.p*(1-(1-k)**3))):fin;k<1?requestAnimationFrame(step):done()};
  const done=()=>{const w=mode==='local'||seat()<0?pt.some(o=>o.z):pt[seat()]?.w;w?(snd.win(),party()):snd.cash();const kk=key,dk=S.deck[S.r],ds=g.filter(o=>o.v!=null).map(o=>o.v-p.p),z=pt.findIndex(o=>o.z===2);setTimeout(()=>{if(key!==kk)return;document.querySelectorAll('.row').forEach((e,j)=>coins($('.price'),e.querySelector('.pt'),Math.min(8,pt[ord[j]].p)))},900);if(z>=0)setTimeout(()=>key===kk&&video('clavado',{html:`<div class="nm">${esc(S.pl[z].n)}</div>`}),on('v')&&!Array.isArray(dk)?3600:2300);
    voz(...(Array.isArray(dk)?[]:[[dk,'p']]),...(z>=0||!ds.length?[]:[pt.some(o=>o.z)?'franja':ds.length>1&&ds.every(d=>d<0)?'cortos':ds.length>1&&ds.every(d=>d>0)?'pasados':Math.min(...ds.map(Math.abs))>p.p*.6?'lejos':'ojo']))};requestAnimationFrame(step);
  nextBtn(last);
}
function nextBtn(last=S.r+1>=S.deck.length){const n=$('#nx');if(!n)return;n.innerHTML=host?`<button class="btn k" id="go">${last?'Ver quién gana':'Siguiente producto'}</button>`:`<p style="text-align:center;font-weight:700">${esc(nameOf(hostId))} pasa al siguiente</p>`;act({go:next})}
function end(){
  const t0=totals(),bi=t0.indexOf(Math.max(...t0)),k0=key,tie=t0.filter(v=>v===t0[bi]).length>1;theme(1);app.innerHTML='';
  video('final',{skip:'Saltar',html:`<div class="who">${tie?'<span>¡Empate!</span>':im('p_'+S.pl[bi].a)+`<span>${esc(S.pl[bi].n)}</span>`}</div>`,onend:()=>key===k0&&podium()});
}
function podium(){
  voz('fin');
  theme(1);const t=totals(),o=S.pl.map((_,i)=>i).sort((a,b)=>t[b]-t[a]),pos=i=>t.filter(v=>v>t[i]).length,ties=o.filter(i=>t[i]===t[o[0]]);
  let ojo=null;S.hist.forEach((h,r)=>h.forEach((g,i)=>{const p=prod(S.deck[r]);if(g.v!=null){const e=Math.abs(g.v-p.p)/p.p;if(!ojo||e<ojo.e)ojo={e,i,p}}}));
  const H=['170px','120px','84px','56px'],slots=o.length>3?[2,0,1,3]:o.length>2?[1,0,2]:o.map((_,i)=>i);
  app.innerHTML=`<section class="end"><h2 style="text-align:center;font-size:clamp(30px,9vw,52px)">${ties.length>1?'¡Empate!':esc(S.pl[o[0]].n)+' tiene buen ojo'}</h2>
  <div class="pod" style="grid-template-columns:repeat(${o.length},1fr)">${slots.map(j=>{const i=o[j],k=pos(i);return`<div class="p${k}">${k?'':`<div class="cr">${im('crown')}</div>`}<img class="a" src="${IMG['p_'+S.pl[i].a]}" alt=""><div>${esc(S.pl[i].n)}</div><div class="bl" style="height:${H[k]};animation-delay:${.9-k*.3}s">${t[i]}<small>puntos</small></div></div>`}).join('')}</div>
  <div class="tk"><h2>Ticket de la partida</h2><ul>${S.deck.map((d,r)=>{const p=prod(d),h=S.hist[r];if(!h)return'';const w=points(p.p,h).findIndex(x=>x.w);return`<li><span>${esc(p.n)}</span><b>${eur(p.p)}</b>${w<0?'<span></span>':`<img src="${IMG['p_'+S.pl[w].a]}" alt="Ganó ${esc(S.pl[w].n)}">`}</li>`}).join('')}</ul>
  <p style="display:flex;justify-content:space-between;font-weight:800;font-size:18px"><span>Todo el carrito</span><span>${eur(Math.round(S.deck.reduce((a,d)=>a+prod(d).p,0)*100)/100)}</span></p>${ojo?`<p style="margin-top:12px">La apuesta más fina: <b>${esc(S.pl[ojo.i].n)}</b> con ${esc(ojo.p.n)}, a un ${(ojo.e*100).toLocaleString('es-ES',{maximumFractionDigits:1})} % del precio.</p>`:''}</div>
  ${mode==='net'?rxH():''}<div class="acts">${host?'<button class="btn" id="re">Otra partida</button>':`<p style="text-align:center;font-weight:700">${esc(nameOf(hostId))} puede empezar otra</p>`}<button class="txt" id="bk">Salir</button></div></section>`;
  bindRx();act({re:()=>{if(conf.c==='ia'){custom=null}if(mode==='local')return localForm();S.pl=S.pl.filter(p=>P.has(p.id));phase('lobby',0)},bk:quit});
  snd.win();setTimeout(()=>key.startsWith('end')&&[0,1,2].forEach(i=>setTimeout(party,i*450,{origin:{x:.2+i*.3,y:.45}})),1300);
}
/* ---------- pintar ---------- */
function view(){
  if(!mode)return;
  if(!S){if(key!=='noS')wait('Buscando la sala '+code+'…'),key='noS';return}
  const k=[S.ph,S.gid,S.r,L?L.turn+'-'+L.ready:'',S.ph==='lobby'?host+'-'+(seat()<0):''].join(':');
  if(k!==key){voff();callar();key=k;ambiente();drawMute();scrollTo(0,0);({lobby,intro,count,guess,reveal:result,end})[S.ph]();if(S.ph==='guess'&&mode==='net'&&seat()>=0&&(sent===gk()||(P.get(me.id)?.g?.k===gk()&&(mine=P.get(me.id).g,sent=gk(),true))))waiting()}
  if(S.ph==='lobby'){const h=seatsH(),e=$('.seats');if(e&&e.dataset.h!==h){const n=e.children.length;if(e.dataset.h||e.innerHTML!==h){const t=document.createElement('div');t.innerHTML=h;[...t.children].forEach((c,i)=>{if(e.children[i].outerHTML!==c.outerHTML)e.children[i].replaceWith(c)})}e.dataset.h=h}
    if(host){const s=$('#st'),n=S.pl.length;s.disabled=n<2;s.textContent=n<2?'Esperando jugadores':'Empezar con '+['','','dos','tres','cuatro'][n];$('#tip').textContent=n<4?'Entran con la cámara del móvil o escribiendo el código.'+(LIBRE?'':' Cada uno, con su cuenta de Claude.'):''}}
  if(S.ph==='guess')ready();
  if(S.ph==='reveal'&&!!$('#go')!==host)nextBtn();
}
setInterval(()=>{
  if(!S){if(mode==='net'&&key==='noS'&&Date.now()-joined>9000){const h=$('h2');if(h)h.textContent='No hay nadie en la sala '+code+'. ¿Está abierta en el otro móvil?'}return}
  if(host)hostTick();else if(mode==='net')heir();
  if(S?.ph==='guess'&&(mode==='net'||L?.ready)){
    const l=Math.max(0,dl-Date.now()),b=$('.bar');if(!b)return;const s=Math.ceil(l/1000);
    b.firstChild.style.transform=`scaleX(${Math.min(1,l/(S.t*1000))})`;$('#sec').textContent=s;b.classList.toggle('hot',s<=5);
    if(s===10&&S.t>20&&lastTick!==10&&$('.keys')){lastTick=10;if(!habla)voz('diez')}
    if(s<=5&&s>0&&s!==lastTick&&$('.keys')){lastTick=s;snd.tick()}
    if(!l&&$('.keys')){submit(val())}
  }
},200);

/* ---------- escanear un QR con una foto ---------- */
function leido(t){const m=/sala-([A-Z]{4})/i.exec(t||'');if(!m)return false;wantCode=m[1].toUpperCase();if(me.n.trim())enter(wantCode,false);else{home();toast('Ponte un nombre y entra.')}return true}
$('#qrf').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;toast('Leyendo el QR…');
  try{
    if(!self.jsQR)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/jsQR.js';s.onload=ok;s.onerror=no;document.head.append(s)});
    const b=await createImageBitmap(f);let r=null;
    for(const m of[900,1500,500]){const k=Math.min(1,m/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;const x=c.getContext('2d');x.drawImage(b,0,0,c.width,c.height);r=jsQR(x.getImageData(0,0,c.width,c.height).data,c.width,c.height);if(r)break}
    if(!leido(r?.data))throw 0
  }catch{toast('No veo el QR de la sala. Acércate y repite la foto.')}
};
/* ---------- arranque ---------- */
const fromHash=()=>/^#sala-([A-Z]{4})$/i.exec(location.hash)?.[1].toUpperCase()||'';
addEventListener('hashchange',()=>{const c=fromHash();if(c&&c!==code){wantCode=c;if(!mode)home()}});
wantCode=fromHash();home();
const oh=store(SS,'aojo-host'),os=store(SS,'aojo-sala');
if(oh?.code&&me.n){const s=clean(oh.s);if(s)enter(oh.code,true,s)}else if(os&&me.n&&(!wantCode||wantCode===os))enter(os,false);
}
