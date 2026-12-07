import React from 'react';

// Ana menünün altı ve Ayarlar'ın sonu. Kaan 2026-12-07: iki satır eşit ağırlıkta, geliştiren önde
// (önceden Hoca'ya teşekkür kalın ana satır, geliştiren silik dipnottu). Soyadını Hoca doğruladı: Laçin.
export const ImzaSatirlari: React.FC = () => (
  <>
    <span className="block"><b className="font-black text-slate-700">Geliştiren: Kaan Özarık</b> · Dikili Anadolu İmam Hatip Lisesi Fen Bilimleri öğretmeni</span>
    <span className="block"><b className="font-black text-slate-700">Özel eğitim katkısı: Gökhan Laçin</b> · Tuğ Ortaokulu özel eğitim öğretmeni 🙏</span>
  </>
);
