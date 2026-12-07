// Okuma yöntemleri cümleleri ve metinleri (bizim yazdığımız; kitaplardan kopya değil).
// Her cümle yalnız o derse kadar öğretilen harflerle yazılmıştır: tools/okuma/kontrol.mjs denetler.

/** ELAKİN: anahtar = dersin yeni harfi ('el' ilk ders). */
export const ELAKIN_CUMLE: Record<string, string[]> = {
  el: ['El ele.'],
  a: ['Ela, al.', 'Lale, al.', 'Ela, lale al.'],
  k: ['Ela, kek al.', 'Lale, kalk.', 'Ela kalk, Lale kalk.', 'Kek ekle.'],
  i: ['Ali, kalk.', 'Ela ile Ali.', 'İki kek al.', 'Ali, ilk keki al.'],
  n: ['Anne, kek al.', 'Nine, nane al.', 'Nil, Ali ile kal.', 'Ekin, Lale ile Nil, kalkan.'],
  o: ['Alo, anne!', 'Ali, on kek al.', 'Nil, kola ile kek al.'],
  m: ['Mine, elma al.', 'Emel, kalemini al.', 'Anne, ekmek ile limon al.', 'Kemal, mini kalem al.'],
  u: ['Kemal, lokum al.', 'Anne, un al.', 'Mine, kukla al.', 'Kum ile kale!'],
  t: ['Ali mutlu.', 'Mine, etek al.', 'Anne, iki tane limon al.', 'Umut, kutu tut.'],
  ü: ['Ümit, ütü al.', 'Kemal, kütük tut.', 'Ümit, tüm keki al.'],
  y: ['Oya, oyna.', 'Ayla, ayna al.', 'Ayten yatakta uyu.', 'Oya, yemek ye.', 'Mine, yeni kalemini al.'],
  ö: ['Öykü, önlük al.', 'Kemal, öykü oku.', 'Ümit, öyle tut.'],
  r: ['Emre, erik al.', 'Ömer, ayran al.', 'Murat, armut ye.', 'Ömer, kemer tak.', 'Tren erken kalkar.'],
  ı: ['Altı arı.', 'Ayı yatakta uyuyor.', 'Ali, ılık ayran al.', 'Kırk tane elma.'],
  d: ['Dede dal kırdı.', 'Kedi ördek ile oynadı.', 'Dede, kedi nerede?', 'Ördek dereye daldı.'],
  s: ['Selin, su ister misin?', 'Masada simit duruyor.', 'Sena süt aldı.', 'Kedi süt istedi.'],
  b: ['Babam balık tuttu.', 'Bebek balon istedi.', 'Burak bisiklete bindi.', 'Bir bulut, iki bulut.', 'Abla, bardak nerede?'],
  z: ['Zeki kazak aldı.', 'Kuzu otları yedi.', 'Deniz kenarında oynadık.', 'Zil sesini duydun mu?'],
  ç: ['Çınar annesine çiçek aldı.', 'Çilek çok tatlı.', 'Uçak bulutların üstünden uçtu.', 'Saçını tara.'],
  g: ['Gül güzel kokar.', 'Gökte yıldızlar çıktı.', 'Gizem gemiye bindi.', 'Gel, oyun oynayalım.'],
  ş: ['Güneş çıktı.', 'Ayşe ile arkadaşı okula koştu.', 'Kışın kar çok olur.', 'Beş taş buldum.'],
  c: ['Cem ceketini giydi.', 'Ece gece erken uyudu.', 'Böcek dalda duruyor.', 'Can incir yedi.', 'Ece acıktı, yemek istedi.'],
  p: ['Pınar pasta yaptı.', 'Topu bana at.', 'Pelin kitap okudu.', 'Kapıyı kapat.'],
  h: ['Hale bahçede oynadı.', 'Horoz sabah öttü.', 'Hakan sabah erken kalktı.', 'Hemşire hastaya baktı.'],
  ğ: ['Yağmur yağdı.', 'Dağda çok ağaç büyür.', 'Öğretmenimiz bize hikaye okudu.', 'Doğan soğuk su içti.'],
  v: ['Evde kedi var.', 'Veli tavuklara yem verdi.', 'Mavi vazoyu masaya koy.', 'Havuç tavşanın en sevdiği yemek.'],
  f: ['Fil hortumunu kaldırdı.', 'Fatma defterine yazı yazdı.', 'Fare fındık yedi.', 'Furkan futbol oynadı.'],
  j: ['Jale jöle yedi.', 'Babam arabayı garaja koydu.', 'Plajda kumdan kale yaptık.', 'Telefona mesaj geldi.'],
};

/** Grup sonu tekrarları: grup no (1–5) → içerik. ANETİL de harfleri uyan parçaları kullanır. */
export interface GrupTekrar { piramit: string[]; merdiven: string[][]; farkli: string[][]; metin: string[] }

export const ELAKIN_TEKRAR: Record<number, GrupTekrar> = {
  1: {
    piramit: ['Al.', 'Kek al.', 'İki kek al.', 'Anne, iki kek al.', 'Anne, Ali ile iki kek al.'],
    merdiven: [['el', 'ele', 'elek', 'elekle'], ['a', 'an', 'ana', 'anne']],
    farkli: [['kale', 'lale'], ['nane', 'nine'], ['kek', 'kel'], ['ana', 'anne']],
    metin: ['Ali ile Ela.', 'Anne, kek al.', 'Nine, nane al.', 'Ela, Ali ile kalk.'],
  },
  2: {
    piramit: ['Al.', 'Elma al.', 'İki elma al.', 'Umut, iki elma al.', 'Umut, annene iki elma al.'],
    merdiven: [['ok', 'oku', 'okul', 'okulum'], ['ay', 'aya', 'ayak', 'ayakta']],
    farkli: [['at', 'et', 'ot'], ['kum', 'mum'], ['kale', 'kule'], ['tuna', 'tane']],
    metin: ['Ayla, yeni kukla al.', 'Umut, kukla ile oyna.', 'Annen mutlu, Ayla mutlu.'],
  },
  3: {
    piramit: ['Uyudu.', 'Kedi uyudu.', 'Sarı kedi uyudu.', 'Sarı kedi minderde uyudu.', 'Sarı kedi dün yine minderde uyudu.'],
    merdiven: [['ar', 'arı', 'arılar'], ['de', 'dede', 'dedem'], ['ba', 'bal', 'balık', 'balıklar']],
    farkli: [['bal', 'dal', 'sal'], ['kar', 'nar', 'dar'], ['arı', 'ayı'], ['kedi', 'dedi']],
    metin: ['Burak ile Selin okuldan döndü.', 'Anneleri masaya simit koydu.', 'Burak süt istedi, Selin ayran istedi.', 'İkisi de mutlu oldu.'],
  },
  4: {
    piramit: ['Uçtu.', 'Kuş uçtu.', 'Küçük kuş uçtu.', 'Küçük kuş dala uçtu.', 'Küçük sarı kuş dala uçtu.'],
    merdiven: [['göz', 'gözü', 'gözlük'], ['çi', 'çiçek', 'çiçekçi'], ['taş', 'taşı', 'taşıt']],
    farkli: [['taş', 'kaş', 'baş'], ['çam', 'cam'], ['göz', 'söz'], ['kaz', 'kız']],
    metin: ['Pınar ile Cem parka gitti.', 'Cem salıncakta sallandı.', 'Pınar kum ile kale yaptı.', 'Akşam olunca ikisi de yoruldu.'],
  },
  5: {
    piramit: ['Yağdı.', 'Yağmur yağdı.', 'Bugün yağmur yağdı.', 'Bugün sabah yağmur yağdı.', 'Bugün sabah çok yağmur yağdı.'],
    merdiven: [['ev', 'evde', 'evdeki'], ['fa', 'fare', 'fareler'], ['ağ', 'ağa', 'ağaç', 'ağaçlar']],
    farkli: [['dağ', 'bağ', 'yağ'], ['fil', 'dil', 'zil'], ['ev', 'av'], ['fare', 'kare']],
    metin: ['Hafta sonu ailece plaja gittik.', 'Babam arabayı park etti.', 'Ben fıstık yedim, kardeşim jöle yedi.', 'Akşam yağmur yağdı, eve döndük.'],
  },
};

/** ANETİL'e özel (kitapta yalnız hece var; Hoca: ELAKİN kadar cümle ve metin ekle). Grup no → içerik. */
export const ANETIL_EK: Record<number, { cumle: string[]; piramit: string[]; metin: string[] }> = {
  1: {
    cumle: ['Anne, nane al.', 'Nil, tel al.', 'Tane tane anlat.', 'Lale, net anlat.', 'Nalan, Nil ile Ela.'],
    piramit: ['Al.', 'Nane al.', 'Anne, nane al.', 'Anne, Nil ile nane al.'],
    metin: ['Nil ile Lale.', 'Nil, tel al.', 'Lale, nane al.', 'Anne, tane tane anlat.'],
  },
  2: {
    cumle: ['Murat, armut al.', 'Anne, kırk tane limon al.', 'Mine okulu tanır.', 'Tren erken kalkar.', 'Mert, kalemini al.'],
    piramit: ['Alır.', 'Limon alır.', 'Mert limon alır.', 'Mert kırk limon alır.', 'Mert kırk tane limon alır.'],
    metin: ['Mert erken kalkar.', 'Annem limonata alır.', 'Mert, limonata ile mutlu olur.'],
  },
  3: {
    cumle: ['Deniz kenarında oynadık.', 'Kedi ördek ile oynadı.', 'Sena simit aldı.', 'Ömer, Selin ile yürüdü.', 'Dede, kedi nerede?'],
    piramit: ELAKIN_TEKRAR[3].piramit,
    metin: ['Sude ile Deniz deniz kenarında oynadı.', 'Sude kumdan kale kurdu.', 'Deniz kaleyi süsledi.', 'Sonra ikisi de yoruldu.'],
  },
  4: {
    cumle: ['Gece gökte yıldızlar çıktı.', 'Burak bisiklete bindi.', 'Ayşe çiçek aldı.', 'Cem ceketini giydi.', 'Güneş çıktı.'],
    piramit: ELAKIN_TEKRAR[4].piramit.slice(0, 4).concat('Küçük sarı kuş dala uçtu.'),
    metin: ['Cem ile Ayşe bugün çok mutlu.', 'Anneleri onlara bisiklet aldı.', 'Cem kırmızı bisikleti seçti.', 'Ayşe mor bisikleti istedi.', 'İkisi bisikletle okula gitti.'],
  },
  5: {
    cumle: ['Pınar pasta yaptı.', 'Hale bahçede oynadı.', 'Evde kedi var.', 'Fare fındık yedi.', 'Jale jöle yedi.', 'Yağmur yağdı.'],
    piramit: ELAKIN_TEKRAR[5].piramit,
    metin: ELAKIN_TEKRAR[5].metin,
  },
};
