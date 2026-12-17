const DB_NAME='tees-lab-pro-local';
let database;
function openDB(){
  if(database)return database;
  database=new Promise((resolve,reject)=>{
    const request=indexedDB.open(DB_NAME,1);
    request.onupgradeneeded=()=>{
      const db=request.result;
      if(!db.objectStoreNames.contains('photos'))db.createObjectStore('photos',{keyPath:'id'});
      if(!db.objectStoreNames.contains('pending'))db.createObjectStore('pending',{keyPath:'id'});
    };
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error||new Error('Local photo storage is unavailable'));
  });
  return database;
}
async function run(store,mode,action){
  const db=await openDB();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(store,mode), objectStore=tx.objectStore(store);
    let request;
    try{request=action(objectStore);}catch(error){reject(error);return;}
    tx.oncomplete=()=>resolve(request?.result);
    tx.onerror=()=>reject(tx.error||request?.error||new Error('Could not update local storage'));
    tx.onabort=()=>reject(tx.error||new Error('Local storage update cancelled'));
  });
}
export async function addPhoto(photo){return run('photos','readwrite',s=>s.put(photo));}
export async function getPhotos(){
  const rows=await run('photos','readonly',s=>s.getAll());
  return (rows||[]).sort((a,b)=>b.createdAt-a.createdAt);
}
export async function getPhoto(id){return run('photos','readonly',s=>s.get(id));}
export async function removePhoto(id){return run('photos','readwrite',s=>s.delete(id));}
export async function clearPhotos(){return run('photos','readwrite',s=>s.clear());}
export async function savePendingHalf(photo){return run('pending','readwrite',s=>s.put({id:'half-frame',...photo}));}
export async function getPendingHalf(){return run('pending','readonly',s=>s.get('half-frame'));}
export async function clearPendingHalf(){return run('pending','readwrite',s=>s.delete('half-frame'));}
export function readPreferences(){try{return JSON.parse(localStorage.getItem('tees-lab-pro-prefs')||'{}');}catch{return {};}}
export function writePreferences(value){localStorage.setItem('tees-lab-pro-prefs',JSON.stringify(value));}

export async function updatePhoto(photo){return run('photos','readwrite',s=>s.put(photo));}
