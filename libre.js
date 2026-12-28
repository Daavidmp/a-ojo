// Salas entre móviles sin cuentas: conexión directa (WebRTC) con PeerJS como punto de encuentro.
{
const app=/androidplatform\.net$/.test(location.hostname);
const MAX=8,opts=self.AOJO_PEER||{};
function join(name){
  const pre='aojo26-'+name.replace(/[^a-z0-9]/g,'')+'-',yo=Math.random().toString(36).slice(2)+Date.now().toString(36);
  let mine={},peer,slot=-1,dead=false,tick,ini=Date.now();const hs=[],gente=new Map(),con=new Map(),vistos=new Set();
  const lista=()=>[{peer:yo,sameTab:true,isMe:true,presence:mine,updatedAt:Date.now()},...[...gente].map(([id,p])=>({peer:id,sameTab:false,isMe:false,presence:p.d,updatedAt:p.up}))];
  const avisa=()=>{if(!dead){const peers=lista();hs.forEach(h=>h({peers}))}};
  const manda=(m,c)=>{for(const x of c?[c]:con.keys())if(x.open)try{x.send(m)}catch{}};
  const llega=(c,m)=>{if(!m||typeof m.p!=='string'||m.p===yo)return;con.set(c,m.p);if(m.bye){gente.delete(m.p);return avisa()}
    if(!m.d||typeof m.d!=='object')return;const s=JSON.stringify(m.d);if(s.length>6000)return;const a=gente.get(m.p),n=Date.now();if(a&&a.s===s){a.t=n;return}gente.set(m.p,{d:m.d,s,t:n,up:n});avisa()};
  const cable=c=>{con.set(c,con.get(c)||'');c.on('open',()=>{vistos.add(c.peer);manda({p:yo,d:mine},c)});c.on('data',m=>llega(c,m));const f=()=>con.delete(c);c.on('close',f);c.on('error',f)};
  const llama=j=>{const id=pre+j;if(j===slot||!peer||peer.disconnected||[...con.keys()].some(c=>c.peer===id&&(c.open||Date.now()-c.t0<9000)))return;const c=peer.connect(id,{reliable:true,serialization:'json'});if(c){c.t0=Date.now();cable(c)}};
  const pide=i=>new Promise((ok,no)=>{const p=new Peer(pre+i,{debug:0,...opts});let abierto=false;const t=setTimeout(()=>{p.destroy();no(new Error('red'))},12000);
    p.on('open',()=>{clearTimeout(t);abierto=true;ok(p)});
    p.on('error',e=>{if(abierto)return;clearTimeout(t);p.destroy();e.type==='unavailable-id'?ok(null):no(e)})});
  return(async()=>{
    for(let i=0;i<MAX&&!peer;i++){peer=await pide(i);if(peer)slot=i}
    if(!peer)throw new Error('llena');
    peer.on('connection',c=>{c.t0=Date.now();cable(c)});
    peer.on('disconnected',()=>{if(!dead)setTimeout(()=>{if(!dead&&peer.disconnected&&!peer.destroyed)try{peer.reconnect()}catch{}},1000)});
    for(let j=0;j<MAX;j++)llama(j);
    let n=0;tick=setInterval(()=>{const now=Date.now();manda({p:yo,d:mine});let q=false;for(const[id,p]of gente){const viva=[...con].some(([c,x])=>x===id&&c.open);if(now-p.t>9000||!viva&&now-p.t>3000){gente.delete(id);q=true}}if(q)avisa();
      if(++n%3===0)for(let j=0;j<MAX;j++)if(!gente.size&&now-ini<120000||vistos.has(pre+j))llama(j)},1500);
    const adios=()=>manda({p:yo,bye:1});addEventListener('pagehide',adios);
    return{name,presence:async x=>{mine={...mine,...x};for(const k in mine)if(mine[k]===null)delete mine[k];mine=JSON.parse(JSON.stringify(mine));manda({p:yo,d:mine});avisa()},
      onPeers:h=>{hs.push(h);setTimeout(avisa);return()=>hs.splice(hs.indexOf(h),1)},peers:lista,
      leave:async()=>{adios();dead=true;clearInterval(tick);removeEventListener('pagehide',adios);setTimeout(()=>peer.destroy(),300)}};
  })();
}
self.claude={use:async n=>n==='room'&&self.Peer?{join}:null};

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
self.AOJO={app,link:app?'https://daavidmp.github.io/a-ojo/':location.origin+location.pathname.replace(/index\.html$/,''),scan};

/* instalar desde el navegador */
if(!app){
  if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();const b=document.createElement('button');b.id='inst';b.className='btn';b.textContent='Instalar';b.onclick=()=>{e.prompt();b.remove()};document.body.append(b)});
}
}
