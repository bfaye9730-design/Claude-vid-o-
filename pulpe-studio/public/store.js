// Projets, images et vidéos : gardés dans le navigateur (IndexedDB).
let open;
const db = () => (open ??= new Promise((ok, no) => {
  const r = indexedDB.open('pulpe', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('projets', { keyPath: 'id' }); r.result.createObjectStore('fichiers'); };
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
}));
const run = async (store, mode, fn) => {
  const t = (await db()).transaction(store, mode), r = fn(t.objectStore(store));
  return new Promise((ok, no) => { t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); });
};
export const allProjects = () => run('projets', 'readonly', (s) => s.getAll());
export const getProject = (id) => run('projets', 'readonly', (s) => s.get(id));
export const putProject = (p) => run('projets', 'readwrite', (s) => s.put(p));
const span = (id) => IDBKeyRange.bound(`${id}/`, `${id}/\uffff`);
export const putFile = (id, key, blob) => run('fichiers', 'readwrite', (s) => s.put(blob, `${id}/${key}`));
export const getFile = (id, key) => run('fichiers', 'readonly', (s) => s.get(`${id}/${key}`));
export const fileKeys = async (id) => (await run('fichiers', 'readonly', (s) => s.getAllKeys(span(id)))).map((k) => k.slice(id.length + 1));
export const delProject = async (id) => { await run('fichiers', 'readwrite', (s) => s.delete(span(id))); await run('projets', 'readwrite', (s) => s.delete(id)); };
