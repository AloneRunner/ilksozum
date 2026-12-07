// Etkinlik zorluk düzeyleri (Gökhan Hoca 2026-12-05, D5). Öğe başlığına göre: aynı öğe birden çok menüde aynı düzeyde.
// Hoca onayı bekleniyor (tablo: HOCA-DUZEY-TABLOSU.md). Onaydan önce menü sırası değişmez, yalnız rozet ve süzgeç.
import type { BeceriOge } from './beceriMenu.ts';

export type Duzey = 1 | 2 | 3;
export const DUZEY_ADLARI: Record<Duzey, string> = { 1: 'Başlangıç', 2: 'Orta', 3: 'İleri' };

const B = 1, O = 2, I = 3;
export const DUZEYLER: Record<string, Duzey> = {
  // Harfler ve Okuma
  'Harf Tablosu': B, 'Harf Bulma': B, 'Seste Harf Var mı?': B, 'Sesin Yeri': O, 'Görselde Sesi Bul': O, 'Harf Baloncukları': B,
  'Hece Okuma': O, 'Hece Okuma 2 (Klasik)': O, 'Heceleme': O, 'Hece Treni': O, 'Kelime Kutusu': O, 'İşlevsel Okuma': B,
  'Cümleyi Oku, Resmi Bul': I, 'Hikâye Zamanı': I, 'Okudum, Anladım': I, 'Harf Çizgisi': B,
  // Matematik
  'Az / Çok': B, 'Bütün / Yarım': O, 'Kaç Tane Var?': B, 'Sayı Sayma': B, 'Rakam Eşleştirme': B, 'Sayı Eşleştirme': O,
  'Sayı ve Nesne': O, 'Bitki Büyüt': B, 'Nesneleri Taşı': O, 'Sayı Sırala': O, 'Örüntü': O, 'Hangi Sayı Büyük?': O,
  'Tek / Çift': O, 'Toplama': I, 'Çıkarma': I, 'Paralarımız': I, 'Saat': I, 'Günler ve Aylar': I,
  // Düşünme ve Hafıza
  'Aynısını Bul': B, 'Hangisi Farklı?': O, 'Hangisi Kayıp?': O, 'Hafıza Kartları': O, 'Hafıza Çiftleri': O, 'Renk Sırası': O,
  'Bekle ve Bas': B, 'Kediyi Yakala': B, 'Olay Sıralama': I, 'Örüntü Tamamlama': O, 'Görsel Sudoku': I, 'Farkları Bul': I,
  'Kediyi Bul': B, 'Gölge Eşleştirme': B, 'Nereye Ait?': O, 'Nesneyi Yerleştir': O, 'Sonra Ne Olur?': O, 'Ne Yapmalıyım?': O, 'Ne Lazım?': B,
  // El Becerisi
  'Çizgi Takip': B, 'Noktaları Birleştir': O, 'Şekil Boyama': B, 'Kurallı Boyama': O, 'Serbest Çizim': B, 'Sepetle Yakala': B, 'Yoldan Taşı': O,
  'Labirent': O, 'Tren Yolu': O, 'Baloncuk Patlat': B, 'Koyun Kırkma': B, 'Yapboz': O, 'Şekil Eşleştirme': B,
  'Boyut Sıralama': O, 'Otobüs Durağı': I,
  // Konuşma ve Anlama
  'Ağzımı İzle': B, '5N1K': I, 'Yönerge Takibi': O, 'Ne Yapıyor?': B, 'Ben, Sen, O': O, 'Mevsimler': O, 'Evet mi, Hayır mı?': B, 'Söyle Bakalım': B,
  // Duygular
  'Duygular': B, 'Nasıl Hisseder?': O, 'Bugün Nasılım?': O, 'Nefes Al': B, 'Onun Aklından Ne Geçiyor?': I, 'Ne Hisseder, Ne Düşünür?': O,
  // Sosyal Beceriler
  'Arkadaşımla Oynarım': B, 'Oyuncağımı Paylaşırım': B, 'Alabilir miyim?': O, 'Yardım İsterim': B, 'Hayır Derim': O,
  'Kaybetsem de Devam Ederim': I, 'Lütfen ve Teşekkür Ederim': B, 'Sıra Beklerim': O,
  // Müzik ve Ritim
  'Ritim Taklit': O, 'Müzik Dokun': B, 'Ses Taklit Kartları': B, 'Şarkılar': B, 'Kes, Yapıştır, Sırala': B, 'Dinle, Bul': B, 'Çalgıları Tanı': B, 'Çalgı Çal': B,
  // Günlük Yaşam
  'Kendine Bakım': B, 'Tuvalet Zamanı': B, 'Sıralı Ol!': O, 'Oda Temizliği': B,
  'Bu Tehlikeli mi?': B, 'Bilgilerim': O, 'Beni Taklit Et': B, 'Kimden Yardım İsterim?': B,
  'Kaybolursam': B, 'Yoldan Geçerim': B, 'Tanımadığım Biri': O, 'Yardım İstesem': O, 'Vücudum Benim': O,
};

export const ogeDuzeyi = (g: BeceriOge): Duzey | undefined => DUZEYLER[g.baslik];
