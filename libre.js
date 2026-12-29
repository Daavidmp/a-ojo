// Salas entre móviles sin cuentas. Dos vías a la vez: mensajes por servidores MQTT públicos (funciona en
// cualquier red) y conexión directa con PeerJS (más rápida cuando la red deja). Basta con que una funcione.
{
const app=/androidplatform\.net$/.test(location.hostname);
const MAX=8,opts=self.AOJO_PEER||{},MQ=self.AOJO_MQTT||['wss://public:public@public.cloud.shiftr.io','wss://mqtt.eclipseprojects.io/mqtt','wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
/* cliente MQTT 3.1.1 mínimo: conectar, suscribirse a un tema y publicar */
function mqtt(dir,tema,llega,listo){
  const [,cred,resto]=/^wss?:\/\/(?:([^@\/]+)@)?(.*)$/.exec(dir),url=dir.slice(0,dir.indexOf('//')+2)+resto,[usu,cla]=(cred||'').split(':');
  const E=new TextEncoder,D=new TextDecoder;let ws,ok=false,fin=false,buf=new Uint8Array(0),ping,espera=600,oido=0,cita;
  const str=s=>{const b=E.encode(s);return[b.length>>8,b.length&255,...b]};
  const paq=(t,c)=>{let n=c.length;const l=[];do{let x=n%128;n=Math.floor(n/128);if(n)x|=128;l.push(x)}while(n);if(ws.readyState===1)ws.send(new Uint8Array([t,...l,...c]))};
  const abre=()=>{if(fin)return;clearTimeout(cita);oido=Date.now();try{ws=new WebSocket(url,'mqtt')}catch{return}ws.binaryType='arraybuffer';buf=new Uint8Array(0);
    ws.onopen=()=>paq(0x10,[...str('MQTT'),4,cred?0xC2:2,0,60,...str('aojo'+Math.random().toString(36).slice(2,14)),...(cred?[...str(usu),...str(cla)]:[])]);
    ws.onmessage=e=>{oido=Date.now();const n=new Uint8Array(e.data),u=new Uint8Array(buf.length+n.length);u.set(buf);u.set(n,buf.length);buf=u;
      for(;;){if(buf.length<2)return;let i=1,m=1,l=0,x;do{if(i>=buf.length)return;x=buf[i++];l+=(x&127)*m;m*=128}while(x&128);if(buf.length<i+l)return;
        const t=buf[0]>>4,c=buf.slice(i,i+l);buf=buf.slice(i+l);
        if(t===2){if(c[1])return ws.close();paq(0x82,[0,1,...str(tema),0])}
        else if(t===9){ok=true;espera=600;clearInterval(ping);ping=setInterval(()=>paq(0xC0,[]),4000);listo()}
        else if(t===3){const k=(c[0]<<8|c[1])+2;try{llega(JSON.parse(D.decode(c.slice(k))))}catch{}}}};
    ws.onclose=()=>{ok=false;clearInterval(ping);if(!fin){clearTimeout(cita);cita=setTimeout(abre,espera);espera=Math.min(8000,espera*2)}}};
  // el móvil duerme la página al cambiar de app y la conexión puede quedar muerta sin avisar: si calla, se rehace
  const rehaz=()=>{if(fin)return;try{ws.onclose=ws.onmessage=ws.onopen=null;ws.close()}catch{}ok=false;clearInterval(ping);espera=600;abre()};
  const guarda=setInterval(()=>{const c=Date.now()-oido;if(ok?c>10000:ws?.readyState<2&&c>9000)rehaz()},1000);
  abre();
  return{manda:m=>{if(ok)paq(0x30,[...str(tema),...E.encode(JSON.stringify(m))])},despierta:()=>{if(!ok||Date.now()-oido>4500)rehaz()},cierra:()=>{fin=true;clearInterval(guarda);clearTimeout(cita);setTimeout(()=>ws?.close(),200)}};
}
function join(name){
  const sala=name.replace(/[^a-z0-9]/g,''),pre='aojo26-'+sala+'-',yo=Math.random().toString(36).slice(2)+Date.now().toString(36);
  let mine={},peer,slot=-1,dead=false,tick,seq=0,ini=Date.now();const hs=[],gente=new Map(),con=new Map(),vistos=new Set(),idos=new Map(),mq=[];
  const lista=()=>[{peer:yo,sameTab:true,isMe:true,presence:mine,updatedAt:Date.now()},...[...gente].map(([id,p])=>({peer:id,sameTab:false,isMe:false,presence:p.d,updatedAt:p.up}))];
  const avisa=()=>{if(!dead){const peers=lista();hs.forEach(h=>h({peers}))}};
  const yoSoy=()=>({p:yo,q:++seq,d:mine});
  const manda=m=>{for(const x of con.keys())if(x.open)try{x.send(m)}catch{}mq.forEach(x=>x.manda(m))};
  const llega=m=>{if(dead||!m||typeof m.p!=='string'||m.p===yo||m.p.length>40)return;const n=Date.now();
    if(m.bye){idos.set(m.p,n);if(gente.delete(m.p))avisa();return}
    if(!m.d||typeof m.d!=='object'||n-(idos.get(m.p)||0)<1500)return;const a=gente.get(m.p),q=+m.q||0;if(a&&q<=a.q)return;
    const s=JSON.stringify(m.d);if(s.length>14000||!a&&gente.size>=MAX)return;if(a&&a.s===s){a.t=n;a.q=q;return}
    gente.set(m.p,{d:m.d,s,q,t:n,up:n});if(!a)manda(yoSoy());avisa()};
  const cable=c=>{con.set(c,1);c.on('open',()=>{vistos.add(c.peer);try{c.send(yoSoy())}catch{}});c.on('data',llega);const f=()=>con.delete(c);c.on('close',f);c.on('error',f)};
  const llama=j=>{const id=pre+j;if(j===slot||!peer||peer.destroyed||peer.disconnected||[...con.keys()].some(c=>c.peer===id&&(c.open||Date.now()-c.t0<9000)))return;const c=peer.connect(id,{reliable:true,serialization:'json'});if(c){c.t0=Date.now();cable(c)}};
  const pide=i=>new Promise((ok,no)=>{const p=new Peer(pre+i,{debug:0,...opts});let abierto=false;const t=setTimeout(()=>{p.destroy();no(new Error('red'))},12000);
    p.on('open',()=>{clearTimeout(t);abierto=true;ok(p)});
    p.on('error',e=>{if(abierto)return;clearTimeout(t);p.destroy();e.type==='unavailable-id'?ok(null):no(e)})});
  const directa=async()=>{
    for(let i=0;i<MAX&&!peer&&!dead;i++){peer=await pide(i);if(peer)slot=i}
    if(!peer||dead){peer?.destroy();return}
    peer.on('connection',c=>{c.t0=Date.now();cable(c)});
    peer.on('disconnected',()=>{if(!dead)setTimeout(()=>{if(!dead&&peer.disconnected&&!peer.destroyed)try{peer.reconnect()}catch{}},1000)});
    for(let j=0;j<MAX;j++)llama(j);
  };
  return new Promise((ok,no)=>{
    let hecho=false,fallo=0;
    const DES=['pageshow','online','focus'];let visto=Date.now();
    const arriba=()=>{if(dead||document.hidden)return;const n=Date.now();if(n-visto>4000)for(const p of gente.values())p.t=n;visto=n;mq.forEach(x=>x.despierta());if(peer?.disconnected&&!peer.destroyed)try{peer.reconnect()}catch{}manda(yoSoy())};
    DES.forEach(e=>addEventListener(e,arriba));document.addEventListener('visibilitychange',arriba);
    const adios=()=>manda({p:yo,bye:1}),cierra=()=>{adios();dead=true;clearInterval(tick);removeEventListener('pagehide',adios);DES.forEach(e=>removeEventListener(e,arriba));document.removeEventListener('visibilitychange',arriba);mq.forEach(x=>x.cierra());setTimeout(()=>peer?.destroy(),300)};
    const listo=()=>{if(dead)return;manda(yoSoy());if(hecho)return;hecho=true;clearTimeout(tope);addEventListener('pagehide',adios);
      let n=0;tick=setInterval(()=>{const now=Date.now();if(now-visto>7000)arriba();visto=now;manda(yoSoy());let q=false;for(const[id,p]of gente)if(now-p.t>9000){gente.delete(id);q=true}if(q)avisa();
        if(++n%3===0)for(let j=0;j<MAX;j++)if(!gente.size&&now-ini<120000||vistos.has(pre+j))llama(j)},2000);
      ok({name,presence:async x=>{mine={...mine,...x};for(const k in mine)if(mine[k]===null)delete mine[k];mine=JSON.parse(JSON.stringify(mine));manda(yoSoy());avisa()},
        onPeers:h=>{hs.push(h);setTimeout(avisa);return()=>hs.splice(hs.indexOf(h),1)},peers:lista,leave:async()=>cierra()})};
    const tope=setTimeout(()=>{if(!hecho){cierra();no(new Error('red'))}},14000);
    for(const u of MQ)mq.push(mqtt(u,'aojo26/'+sala,llega,listo));
    if(self.Peer)directa().then(()=>peer&&listo()).catch(()=>{});
  });
}
self.claude={use:async n=>n==='room'?{join}:null};

/* cámara en directo para leer el QR */
async function scan(listo,plan){
  let s;try{s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}})}catch{return plan()}
  const d=document.createElement('div');d.id='cam';d.innerHTML='<video playsinline muted></video><b>Apunta al QR de la sala</b><button class="btn">Cancelar</button>';document.body.append(d);
  const v=d.querySelector('video');v.srcObject=s;v.play();let vivo=true;const fin=()=>{vivo=false;s.getTracks().forEach(t=>t.stop());d.remove()};d.querySelector('button').onclick=fin;
  if(!self.jsQR)await new Promise(r=>{const e=document.createElement('script');e.src='lib/jsQR.js';e.onload=e.onerror=r;document.head.append(e)});
  if(!self.jsQR){fin();return plan()}
  const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});
  const mira=()=>{if(!vivo)return;if(v.videoWidth){const k=Math.min(1,640/Math.max(v.videoWidth,v.videoHeight));c.width=v.videoWidth*k;c.height=v.videoHeight*k;x.drawImage(v,0,0,c.width,c.height);const r=jsQR(x.getImageData(0,0,c.width,c.height).data,c.width,c.height);if(r&&/sala-[a-z]{4}/i.test(r.data)){fin();return listo(r.data)}}setTimeout(mira,120)};mira();
}
self.AOJO={app,link:app?'https://daavidmp.github.io/a-ojo/':location.origin+location.pathname.replace(/index\.html$/,''),scan,mqtt,mq:MQ};

/* instalar desde el navegador */
if(!app){
  if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();const b=document.createElement('button');b.id='inst';b.className='btn';b.textContent='Instalar';b.onclick=()=>{e.prompt();b.remove()};document.body.append(b)});
}
}
