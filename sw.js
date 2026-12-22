// Service worker : l'appli s'ouvre sans connexion et se met à jour toute seule dès qu'une nouvelle version est publiée
const CACHE = "bf-v2.8.10";
const IMG = "bf-img";   // photos des recettes (Wikimedia Commons), gardées d'une version à l'autre pour l'usage hors ligne
const LIB = "bf-lib";   // v1.28 : bibliothèque Firebase (versionnée, ne change jamais) ; v1.39 : polices
const STYLE286 = "interface-2.8.10.css";
const RELEVES = "releves-2.8.10.js";   // 2.8.10 : écran des relevés, chargé à la demande mais gardé pour le hors connexion
const SHELL = [STYLE286, RELEVES, "./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png","icon-maskable-512.png","icon-b-192.png","icon-b-512.png","icon-b-maskable-512.png","400Regular.woff","700Bold.woff","lac.webp"];
const PART = "bf-partage";   // v1.96 : ticket reçu par « Partager » → Budget, en attente d'être lu par l'appli
const DELAI = 2500;     // v1.39 : au-delà, on ouvre l'appli avec la copie du téléphone (réseau faible, train)


// Uniquement les fichiers du catalogue au sein du répertoire d'installation.
// Le téléchargement démarre sur message du client, après son premier affichage.
const LOTS28={"animations/2.8.10/cochon.bin":"5882ef9b6ee434d157b44890414b43f613869804a0fde1e40846c43d73dcc6de","animations/2.8.10/barbu.bin":"47a85f4ff7fed9efa24ca36af990450b61e964b1bfe0405415781808956f1d03","animations/2.8.10/coffre.bin":"ab41ba9aca67d4269cf6fb4f66b7b3f13c071ee14a781f44186f1b4280ea315a","animations/2.8.10/voiture.bin":"e23cc2be2cb3d8f2d382e9abfc0e1840c68ae782f7765b2ec4291ec781e3f0e1","animations/2.8.10/macbook.bin":"b17551e55bd7cda7ebbecb0ac87364541a3ca469dc46e6bbd4a92cd9d84417af","animations/2.8.10/poele.bin":"8234974bb8daee9e3eaab9593e88d6cc327f2795104ccdad8b05966dbfe5ddc5","animations/2.8.10/panier.bin":"3813955943ebcbc9a795476844c5853f2383cb5b5ceb0b644bdfb5d1d21e11a7","animations/2.8.10/plante.bin":"8011462684182e29f26b1238cc79d3216438d2544b792a6873ca8e2f82644623","animations/2.8.10/pompe.bin":"5f31872b88a7f34c7e5de27a95a5c134dc4aba90500b6e619bdada4f31b0fc64","animations/2.8.10/poubelle.bin":"52cb40d12cd62d806dc84d9455ab621aa8154cef88c2810f0f56da3c59502f1c"};
const CACHE28="bf-anim-2.8.10";
const lots28=new Map(Object.entries(LOTS28).map(([p,h])=>[new URL(p,self.registration.scope).href,h]));
const actifs28=new Map();
async function lire28(url) {
  const cache=await caches.open(CACHE28);
  const copie=await cache.match(url);
  if(copie)return copie;
  if(!actifs28.has(url)){
    actifs28.set(url,(async()=>{
      const rep=await fetch(url,{mode:"same-origin",credentials:"omit",redirect:"error",referrerPolicy:"no-referrer",cache:"no-cache"});
      if(!rep.ok||rep.redirected)throw Error("Animation absente");
      const bytes=await rep.clone().arrayBuffer();
      const sig=await crypto.subtle.digest("SHA-256",bytes);
      const hex=Array.from(new Uint8Array(sig),n=>n.toString(16).padStart(2,"0")).join("");
      if(hex!==lots28.get(url))throw Error("Animation invalide");
      try{await cache.put(url,rep.clone());}catch{} // espace insuffisant, la lecture reste possible
      return rep;
    })().finally(()=>actifs28.delete(url)));
  }
  return (await actifs28.get(url)).clone();
}
let enCours28;
self.addEventListener("message",e=>{
  if(e.data?.type!=="mb-animations"||e.data.version!=="2.8.10")return;
  if(!enCours28){
    const file=Array.from(lots28.keys());
    async function remplir(){
      while(file.length){
        try{await lire28(file.shift());}catch{} // retenter au retour en ligne
      }
    }
    enCours28=Promise.all([remplir(),remplir()]).finally(()=>{enCours28=null});
  }
  e.waitUntil(enCours28);
});

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(p=>new Request(new URL(p,self.registration.scope).href,{cache:"reload"})))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== CACHE28 && /^bf-(?:v|anim-)\d/.test(k)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// v1.39 : fichiers de l'appli. Réseau d'abord (toujours la dernière version quand le réseau répond), mais :
//  - la réponse doit arriver EN ENTIER en moins de DELAI, sinon on sert la copie du téléphone et le téléchargement finit en arrière-plan
//    (la nouvelle version, s'il y en a une, sera là à l'ouverture suivante) ;
//  - une réponse en erreur (GitHub en panne) ne remplace jamais la copie du téléphone.
async function appli(e) {
  const req = e.request, cache = await caches.open(CACHE);
  const copie = (await cache.match(req)) || (req.mode === "navigate" ? await cache.match("index.html") : undefined);
  const reseau = (async () => {
    const res = await fetch(req);
    // la copie n'est rangée (et la réponse rendue) qu'une fois le fichier reçu en entier
    if (res.ok) { try { await cache.put(req, res.clone()); } catch (x) {} }
    return res;
  })();
  if (!copie) return reseau;
  let minuteur;
  const trop = new Promise(ok => { minuteur = setTimeout(() => ok(null), DELAI); });
  try {
    const res = await Promise.race([reseau, trop]);
    if (res && (res.ok || res.type === "opaqueredirect")) return res;   // une redirection passe telle quelle, comme avant
    if (!res) e.waitUntil(reseau.catch(() => {}));   // trop lent : on laisse finir, pour la prochaine ouverture
  } catch (x) { /* hors connexion */ }
  finally { clearTimeout(minuteur); }
  return copie;
}

self.addEventListener("fetch", e => {
  const req = e.request;
  const url = new URL(req.url);
  // v1.96 : « Partager » → Budget (share_target) : le fichier est gardé, puis l'appli s'ouvre et le lit
  if (req.method === "POST" && url.origin === location.origin && url.searchParams.has("partage")) {
    e.respondWith((async () => {
      try {
        const fd = await req.formData();
        const f = fd.getAll("ticket").find(x => x && typeof x === "object" && x.size > 0);
        if (f) {
          const c = await caches.open(PART);
          await c.put("partage-ticket", new Response(f, { headers: { "Content-Type": f.type || "application/octet-stream", "X-Nom": encodeURIComponent(f.name || "ticket") } }));
        }
      } catch (x) {}
      return Response.redirect(new URL("./?partage=1", location.href).href, 303);
    })());
    return;
  }
  if (req.method !== "GET") return;
  if(url.href===new URL(STYLE286,self.registration.scope).href||url.href===new URL(RELEVES,self.registration.scope).href){
    e.respondWith(caches.open(CACHE).then(async c=>(await c.match(req))||fetch(req)));
    return;
  }
  if(lots28.has(url.href)){
    e.respondWith(lire28(url.href).catch(()=>Response.error()));return;
  }
  if(url.href.startsWith(new URL("animations/",self.registration.scope).href))return;
  if (url.hostname === "upload.wikimedia.org" || url.hostname === "thumb.wikimedia.org" || /(^|\.)staticflickr\.com$/.test(url.hostname) || (url.hostname === "api.openverse.org" && url.pathname.includes("/thumb"))) {        // photos : cache d'abord, réseau sinon (v1.96 : Flickr, Openverse)
    e.respondWith(caches.open(IMG).then(c => c.match(req).then(r => r || fetch(req).then(res => { if (res.ok || res.type === "opaque") c.put(req, res.clone()); return res; }))));
    return;
  }
  if (url.hostname === "www.gstatic.com" && url.pathname.startsWith("/firebasejs/")) {        // Firebase : cache d'abord
    e.respondWith(caches.open(LIB).then(c => c.match(req).then(r => r || fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }))));
    return;
  }
  // v1.39 : polices. Fichiers (gstatic) : cache d'abord, ils ne changent jamais. Feuille de style (googleapis) : copie du téléphone tout de suite,
  // rafraîchie en arrière-plan. L'appli s'affiche donc sans attendre Google, et garde ses polices sans réseau.
  if (url.hostname === "fonts.gstatic.com") {
    e.respondWith(caches.open(LIB).then(c => c.match(req).then(r => r || fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }))));
    return;
  }
  if (url.hostname === "fonts.googleapis.com") {
    e.respondWith(caches.open(LIB).then(c => c.match(req).then(r => {
      const frais = fetch(req).then(res => { if (res.ok || res.type === "opaque") c.put(req, res.clone()); return res; });
      if (r) { e.waitUntil(frais.catch(() => {})); return r; }
      return frais;
    })));
    return;
  }
  if (url.origin !== location.origin) return;           // les appels vers le Sheet ne passent jamais par le cache
  e.respondWith(appli(e));
});
