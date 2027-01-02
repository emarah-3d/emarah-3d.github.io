// Serves the project from the copy saved on the device. The page itself saves the files (see app.js).
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const db=()=>new Promise((ok,no)=>{const r=indexedDB.open('qsab-phase1',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const get=(d,k)=>new Promise((ok,no)=>{const q=d.transaction('f').objectStore('f').get(k);q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
async function saved(path,v){try{const d=await db(),live=await get(d,'live');if(!live||(v&&v!==live)){d.close();return}const f=await get(d,live+'|'+path);d.close();if(f)return new Response(f.b,{headers:{'content-type':f.t}})}catch{}}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),root=self.registration.scope;if(e.request.method!=='GET'||!u.href.startsWith(root))return;
  if(e.request.mode==='navigate'){      // newest page when online, saved page otherwise
    e.respondWith((async()=>{const old=await saved('');try{const c=new AbortController(),t=setTimeout(()=>c.abort(),old&&!u.searchParams.has('u')?3500:30000),r=await fetch(u.href,{signal:c.signal,cache:'no-cache'});clearTimeout(t);if(r.ok||!old)return r}catch{}return old||Response.error()})());return}
  e.respondWith((async()=>await saved(u.href.split(/[?#]/)[0].slice(root.length),u.searchParams.get('v'))||fetch(e.request))());
});
