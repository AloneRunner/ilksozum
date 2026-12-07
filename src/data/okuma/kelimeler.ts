// Okuma yöntemleri kelime bankası (bizim seçtiğimiz sık, somut kelimeler; kitaplardan kopya değil).
// Her ders, bankadan "yalnız bilinen harflerle yazılmış ve yeni harfi içeren" kelimeleri alır.
// Anlamsız kelime ya da hece yok (Gökhan Hoca, 2026-12-07).

const liste = (s: string) => s.trim().split(/\s+/);

export const KELIMELER = liste(`
el ele elle elek al ala lale kale kek ekle akla kalk iki ile kil ilk kalkan anne ana ne nane nine nal
ekin inek kalan ilan kene akan kanal kekik elli kale kalkan
on ol ok kol kola olan koala alo kilo kolon onlu
elma kalem mama mum ama mal mil kum mola limon mini emek mekik ekmek kim anlam mimik
un kum mum kulak kule kukla lokum konuk okul umut unlu oku okumak kalemlik kuku
at ata et ot tak tek tok tat tut kat kot kit kutu tuna tatlı tamam anten otel etiket toka
tilki tane tekme mutlu limonata matematik kutla tokmak mutluluk taklit tel ton okutmak
ütü tünel kütük ün kül tül küme ülke ünlü ütüle mümkün tüm
ay ayak ayna kaya kayak koyun yemek yol yok yine yeni yumak yatak yaka yay yaya kuyu koy uyku uyumak
yün tüy tüylü mayo kolay yalan yelek yemlik yaymak ayakta oyun oynamak oyuncak yumuşak
ön önlük önemli öyle kötü köy kök öykü
ar er arı ayran armut erik kar kara kurt yer nar mor kır rakam renk ırmak orman orta ara kemer
kumru tarla lira tren kirli yürü yürümek turna termos yurt arka ekran kral kartal karton
ılık kırk altı kırmızı tırnak ayı atkı kalın yıl yılan kılık tırtıl kırık anı
dede dal dam dana dayı dere deri dil dolu duman dün adam ad kedi ördek odun oda dondurma yıldız dudak
dolma dokuz damla dünya dört ilkokul kadın kurdele daire dakika dinle durak demir
su sarı saat sakal sandal simit ses sen sis sos süt sürü sıra sol sokak masa kese kasa asker aslan
salata selam sepet sinek somun susam süs kasım sakız ısı musluk serin soru seni silgi sene
baba bal balık balon bebek biber bir boya bulut burun bisiklet bardak bayrak abla abi araba kabak
tabak kibrit ayakkabı bilet bıyık bina bol beyaz boru tabure ambulans sabun sabah bilmece kirli
az buz deniz kız kaz tuz yaz yüz zil zar zeytin zebra zor uzun üzüm kuzu biz siz otuz sekiz kazak kazan zaman
zarf azim dizi diz bez rüzgar
çay çiçek çanta çatal çatı çilek çocuk çorba çorap çam çit aç üç kaç saç uçak uçurtma küçük bıçak
çekiç çadır ilaç çizme çene içecek açık sıçan çember çarşı
göz göl gemi gece gel git gök güneş gül gülmek güzel gitar sevgi bilgi dergi üzgün yorgun gazete
gözlük örgü yeşil gömlek görmek gibi
şeker şapka şişe şemsiye şimdi şarkı beş baş taş kuş iş diş kış aş ateş kaşık kardeş arkadaş
kuşlar şerit şehir
cam ceket ceviz cep cetvel civciv cadı acı ocak böcek inci incir cadde ceylan bacak gece
pasta pamuk patates pul pil pide pembe top kitap kapı sepet kirpi tepe kalp ip kapak pilot tepsi
pencere parmak para portakal pijama peynir pırasa
hala hamur hasta hava hediye hırka horoz hindi kahve bahçe sabah bahar ahtapot ahır kahvaltı
hemşire hikaye haber hız helikopter
ev av vazo vapur ver var tavuk tavşan dev evet kova yuva ova duvar havuç mavi avuç vişne
ağaç dağ yağ bağ doğa soğan yağmur kağıt öğretmen değil oğlan ağız soğuk yoğurt sağ öğle
fil fare fener fırça fırın fındık futbol kafa kafes defter sofra fasulye fıstık fincan harf
fotoğraf
jöle garaj plaj masaj pijama jeton müjde mesaj bagaj jilet jandarma
`);

export const ISIMLER = liste(`
Ela Lale Ali Nil Ekin Kenan Nalan Lina
Kemal Melek Mine Emel Ümit Tolga Kaan Tuna Oya Ayla Ayten Emine Yunus Öykü Ömer
Emre Murat Merve Mert Eren Mete Arda Deniz Dilek Selin Sena Sude Sinan Esra Selim Burak Berk Buse Beren
Zeynep Zehra Zeki Beyza Çınar Gül Gizem Gökçe Şule Ayşe Cem Can Ceren Ece Pınar Pelin Hakan Hale
Hasan Ahmet Mehmet Volkan Veli Evren Elvan Tuğba Doğan Çağla Fatma Fatih Furkan Feyza Jale
`);
