const C='aojo-13',B=['./','index.html','juego.js','catalogo.js','dibujos.js','voz.js','feria.js','trasteros.js','accion.js','mente.js','equipo.js','libre.js','lib/peerjs.min.js','lib/qrcode.js','lib/confetti.js','lib/jsQR.js','lib/bowlby.woff2','lib/rubik.woff2','video/intro.mp4','video/final.mp4','video/clavado.mp4','audio/menu.mp3','audio/pensar.mp3','audio/feria.mp3','audio/vozf.mp3'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(B)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// primero la red, para que los cambios lleguen; sin conexión, lo guardado
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||e.request.headers.has('range'))return;
  const media=/\.(mp3|mp4|woff2)$/.test(u.pathname),red=()=>fetch(e.request).then(r=>{if(r.status===200){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r});
  e.respondWith(media?caches.match(e.request).then(r=>r||red()):red().catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||Response.error())))});
