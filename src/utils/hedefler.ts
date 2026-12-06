// Öğrenci hedefleri (Gökhan Hoca, 2026-12-05: "hedef belirleme olabilir"). Öğrenci başına, yalnız bu cihazda.
// Hedef bir ya da birkaç menü öğesine bağlanır; ilerleme oturum kayıtlarından hesaplanır, ulaşınca öğretmen onaylar.
// Etkinliksiz (serbest metinli) hedef de olur: öğretmen elle "ulaştı" der.
import { oturumlariOku, type Oturum } from './raporKayit.ts';
import { kimliktenOge } from '../data/beceriMenu.ts';

export interface Hedef {
  id: string;
  metin: string;
  ogeler: string[]; // menü öğesi anahtarları (beceriMenu ogeAnahtari)
  olcut: { yuzde: number; oturum: number; bagimsiz?: boolean }; // art arda `oturum` kez en az %`yuzde`; bagimsiz: yardım düzeyi 0
  baslangic: number;
  bitis?: number;
  durum: 'suruyor' | 'ulasti' | 'birakildi';
}

export const EN_COK_ETKIN = 5;
const anahtar = (p: string) => `hedefler_v1_${p}`;
export const hedefleriOku = (p: string): Hedef[] => { try { return JSON.parse(localStorage.getItem(anahtar(p)) || '[]'); } catch { return []; } };
export const hedefleriYaz = (p: string, l: Hedef[]) => { try { localStorage.setItem(anahtar(p), JSON.stringify(l)); } catch { /* yok say */ } };
export const etkinHedefler = (p: string) => hedefleriOku(p).filter((h) => h.durum === 'suruyor');

export interface HedefIlerleme { seri: number; gerekli: number; oran: number; sonOturumlar: Oturum[]; ulasti: boolean }

/** Hedefe bağlı öğelerin, hedef başladıktan sonraki oturumları; en yenisinden geriye art arda ölçütü tutanlar sayılır */
export const hedefIlerleme = (p: string, h: Hedef, oturumlar: Oturum[] = oturumlariOku(p)): HedefIlerleme => {
  const ilgili = oturumlar
    .filter((o) => o.t >= h.baslangic && h.ogeler.includes(o.oge || kimliktenOge(o.id) || ''))
    .sort((a, b) => a.t - b.t);
  const tutar = (o: Oturum) => {
    if (h.olcut.bagimsiz && o.yardim !== undefined && o.yardim > 0) return false;
    if (h.olcut.bagimsiz && o.yardim === undefined) return false;
    if (o.sayisiz || o.toplam === 0) return o.bitti !== false; // oyunlar: bitirmek yeter
    return (o.dogru / o.toplam) * 100 >= h.olcut.yuzde;
  };
  let seri = 0;
  for (let i = ilgili.length - 1; i >= 0 && tutar(ilgili[i]); i--) seri++;
  const gerekli = Math.max(1, h.olcut.oturum);
  return { seri, gerekli, oran: Math.min(1, seri / gerekli), sonOturumlar: ilgili.slice(-8), ulasti: h.ogeler.length > 0 && seri >= gerekli };
};

/** Önerilen hedef cümlesi: "Ali, Rakam Eşleştirme etkinliğinde art arda 3 oturum %80 başarı gösterir." */
export const hedefCumlesi = (ad: string, ogeAdlari: string[], olcut: Hedef['olcut']) => {
  if (!ogeAdlari.length) return '';
  const adlar = ogeAdlari.length === 1 ? ogeAdlari[0] : `${ogeAdlari.slice(0, -1).join(', ')} ve ${ogeAdlari[ogeAdlari.length - 1]}`;
  return `${ad}, ${adlar} ${ogeAdlari.length > 1 ? 'etkinliklerinde' : 'etkinliğinde'} art arda ${olcut.oturum} oturum %${olcut.yuzde} başarı gösterir${olcut.bagimsiz ? ' (yardımsız)' : ''}.`;
};

/** Menüde 🎯 işareti için: etkin hedeflere bağlı öğe anahtarları */
export const hedefliOgeler = (p: string): Set<string> => new Set(etkinHedefler(p).flatMap((h) => h.ogeler));
