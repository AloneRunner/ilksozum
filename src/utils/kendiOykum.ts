// Kendi Öykünü Yap (Gökhan Hoca 2026-12-05: "Ebeveyn kendi fotoğrafını ekleyip cümle yazar."):
// fotoğraflar ve ses kayıtları localStorage'a sığmaz, IndexedDB'de durur. Yalnız bu cihazda; hiçbir yere gönderilmez.
export interface KendiSayfa { foto: Blob; yazi: string; ses?: Blob }
export interface KendiOyku { id: string; ad: string; emoji: string; sayfalar: KendiSayfa[]; t: number }

const DB = 'ilksozum-kendi-oyku', DEPO = 'oykuler';
const ac = () => new Promise<IDBDatabase>((res, rej) => {
  const r = indexedDB.open(DB, 1);
  r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains(DEPO)) r.result.createObjectStore(DEPO, { keyPath: 'id' }); };
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
const islem = async <T,>(tur: IDBTransactionMode, f: (d: IDBObjectStore) => IDBRequest<T>): Promise<T> => {
  const db = await ac();
  return new Promise<T>((res, rej) => {
    const t = db.transaction(DEPO, tur); const r = f(t.objectStore(DEPO));
    t.oncomplete = () => { res(r.result); db.close(); }; t.onerror = () => { rej(t.error); db.close(); };
  });
};
export const kendiOykuleriOku = async (): Promise<KendiOyku[]> => {
  try { return ((await islem('readonly', (d) => d.getAll())) as KendiOyku[]).sort((a, b) => b.t - a.t); } catch { return []; }
};
export const kendiOykuYaz = (o: KendiOyku) => islem('readwrite', (d) => d.put({ ...o, t: Date.now() }));
export const kendiOykuSil = (id: string) => islem('readwrite', (d) => d.delete(id));

/** Fotoğrafı en çok 1024 piksele küçültür (telefon fotoğrafı 4-8 MB; küçülünce ~150 KB) */
export const fotoKucult = (dosya: Blob, en = 1024): Promise<Blob> => new Promise((res) => {
  const url = URL.createObjectURL(dosya); const img = new Image();
  img.onload = () => {
    const o = Math.min(1, en / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * o); c.height = Math.round(img.height * o);
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
    c.toBlob((b) => res(b || dosya), 'image/jpeg', 0.85);
  };
  img.onerror = () => { URL.revokeObjectURL(url); res(dosya); };
  img.src = url;
});
