import { getCurrentLanguage } from '../i18n/index.ts';

const trPolicyTitle = "Gizlilik Politikası";
const enPolicyTitle = "Privacy Policy";

const trSections = [
    {
        title: "1. Giriş",
        content: `<strong>Uygulama Adı:</strong> İlk Sözüm: Otizm & Özel Eğitim<br>
                  <strong>Geliştirici:</strong> Ozarik<br>
                  <strong>Son Güncelleme:</strong> 6 Aralık 2026<br><br>
                  "İlk Sözüm: Otizm & Özel Eğitim" ("Uygulama") olarak, kullanıcılarımızın ve özellikle çocuklarımızın gizliliğini korumaya büyük önem veriyoruz. Bu gizlilik politikası, uygulamamızın hangi verileri nasıl kullandığını şeffaf bir şekilde açıklamaktadır.`
    },
    {
        title: "2. Toplanan Veriler ve Cihaz Üzerinde Saklama",
        content: `Uygulamamız, kullanıcılarından kesinlikle hiçbir <strong>kişisel tanımlayıcı bilgi</strong> (isim, e-posta adresi, konum, fotoğraf vb.) toplamaz; sunucularımıza hiçbir kişisel bilgi gönderilmez (Kendi Öykülerim'de yalnızca cihazda kalan fotoğraf ve ses kayıtları için 3. bölüme bakın). Oyun ilerlemeniz, ayarlarınız ve premium üyelik durumunuz gibi veriler, yalnızca sizin cihazınızda yerel olarak saklanır, sunucularımıza gönderilmez ve üçüncü taraflarla paylaşılmaz.<br/><br/><strong>Kimliksiz kullanım sayıları:</strong> Uygulamayı geliştirmek için yalnızca toplam sayılar gönderilir; örneğin "Renkler etkinliği bir kez açıldı", "bugün uygulama bir cihazda açıldı" (Android / web / Windows) ya da bir etkinlikteki toplam doğru cevap sayısı. Bu sayılar hiçbir kimlik, cihaz bilgisi, konum, isim ya da profil bilgisi içermez, kişiyle ilişkilendirilemez ve reklam için kullanılmaz. Google Firebase (Avrupa sunucusu) üzerinde saklanır.`
    },
    {
        title: "3. Kendi Öykülerim: Fotoğraf ve Ses Kaydı",
        content: `Öğretmen ya da veli, <strong>Kendi Öykülerim</strong> bölümünde kendi fotoğraflarıyla öykü yapabilir ve sayfalara kendi sesini kaydedebilir. Fotoğraf yalnızca kişi bir resim seçtiğinde ya da çektiğinde, mikrofon yalnızca 🎤 düğmesine dokunduğunda kullanılır; mikrofon izni de ilk kez o anda sorulur. Fotoğraflar ve ses kayıtları <strong>yalnızca bu cihazda</strong> saklanır; hiçbir sunucuya gönderilmez, kimseyle paylaşılmaz. Öykü silindiğinde fotoğrafları ve ses kayıtları da silinir; uygulama kaldırıldığında hepsi cihazdan silinir.`
    },
    {
        title: "4. Uygulama İçi Satın Alımlar",
        content: `Uygulama şu anda reklamsızdır ve tüm Premium özellikler tüm kullanıcıların erişimine açıktır. İsteğe bağlı destek amacıyla <strong>Google Play Store</strong> üzerinden uygulama içi satın alma seçenekleri sunulabilir.
        <ul>
            <li class="mt-2"><strong>Google Play Store:</strong> Satın alma işlemleri doğrudan ve güvenli bir şekilde Google tarafından yönetilir. Ödeme bilgileriniz bizimle paylaşılmaz.</li>
        </ul>`
    },
    {
        title: "5. Çocukların Gizliliği ve Aile Politikası",
        content: `Bu uygulama özellikle 13 yaş altı çocuklar için tasarlanmıştır ve Google Play Aile Politikası gereksinimlerine tam olarak uymaktadır. Çocuklardan bilerek hiçbir kişisel bilgi toplamıyoruz.`
    },
    {
        title: "6. İletişim",
        content: `Gizlilik politikamız veya ebeveyn haklarınızla ilgili herhangi bir sorunuz varsa, lütfen bizimle iletişime geçin:<br>
                  E-posta: <a href="mailto:kaanozarik@gmail.com" class="text-sky-600 hover:underline">kaanozarik@gmail.com</a>`
    }
];

const enSections = [
    {
        title: "1. Introduction",
        content: `<strong>App Name:</strong> My First Words: Learning Cards<br>
                  <strong>Developer:</strong> Ozarik<br>
                  <strong>Last Update:</strong> December 6, 2026<br><br>
                  We care deeply about the privacy of our users, especially children. This policy explains clearly which data the app uses and how.`
    },
    {
        title: "2. Data Collected and On-Device Storage",
        content: `Our app does not collect any <strong>personally identifiable information</strong> (such as name, email address, location, photos, etc.); no personal information is sent to our servers (for photos and voice recordings kept only on the device in My Own Stories, see section 3). Your game progress, settings, and premium status are stored <em>only on your device</em>, are not sent to our servers, and are not shared with third parties.<br/><br/><strong>Anonymous usage counts:</strong> To improve the app, only aggregate counts are sent, e.g. "the Colors activity was opened once", "the app was opened on one device today" (Android / web / Windows) or the total number of correct answers in an activity. These counts contain no identifiers, device information, location, names or profile data, cannot be linked to a person and are never used for advertising. They are stored on Google Firebase (European server).`
    },
    {
        title: "3. My Own Stories: Photos and Voice Recording",
        content: `In <strong>My Own Stories</strong>, a teacher or parent can make a story with their own photos and record their own voice for each page. Photos are used only when the person picks or takes a picture, and the microphone only when they tap the 🎤 button; microphone permission is asked for the first time at that moment. Photos and voice recordings are stored <strong>only on this device</strong>; they are never sent to any server or shared with anyone. Deleting a story also deletes its photos and recordings; uninstalling the app removes them all from the device.`
    },
    {
        title: "4. In-App Purchases",
        content: `The app is currently ad-free, and all Premium features are available to every user. Optional in-app purchase options may be offered through the <strong>Google Play Store</strong> to support the app.
        <ul>
            <li class="mt-2"><strong>Google Play Store:</strong> Purchases are managed directly and securely by Google. Your payment information is not shared with us.</li>
        </ul>`
    },
    {
        title: "5. Children's Privacy and Families Policy",
        content: `This app is designed especially for children under the age of 13 and fully complies with Google Play Families Policy requirements. We do not knowingly collect any personal information from children.`
    },
    {
        title: "6. Contact",
        content: `If you have any questions about our privacy policy or your parental rights, please contact us:<br>
                  Email: <a href="mailto:kaanozarik@gmail.com" class="text-sky-600 hover:underline">kaanozarik@gmail.com</a>`
    }
];

export const policyTitle = getCurrentLanguage() === 'tr' ? trPolicyTitle : enPolicyTitle;
export const policySections = getCurrentLanguage() === 'tr' ? trSections : enSections;