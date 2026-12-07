import { getCurrentLanguage } from '../i18n/index.ts';

const trPolicyTitle = "Gizlilik Politikası";
const enPolicyTitle = "Privacy Policy";

const trSections = [
    {
        title: "1. Giriş",
        content: `<strong>Uygulama Adı:</strong> İlk Sözüm: Otizm & Özel Eğitim<br>
                  <strong>Geliştirici:</strong> Ozarik<br>
                  <strong>Son Güncelleme:</strong> 7 Aralık 2026<br><br>
                  "İlk Sözüm: Otizm & Özel Eğitim" ("Uygulama") olarak, kullanıcılarımızın ve özellikle çocuklarımızın gizliliğini korumaya büyük önem veriyoruz. Bu gizlilik politikası, uygulamamızın hangi verileri nasıl kullandığını şeffaf bir şekilde açıklamaktadır.`
    },
    {
        title: "2. Toplanan Veriler ve Cihaz Üzerinde Saklama",
        content: `Kurum hesabı açmadığınız sürece uygulamamız, kullanıcılarından hiçbir <strong>kişisel tanımlayıcı bilgi</strong> (isim, e-posta adresi, konum, fotoğraf vb.) toplamaz; sunucularımıza hiçbir kişisel bilgi gönderilmez (Kendi Öykülerim'de yalnızca cihazda kalan fotoğraf ve ses kayıtları için 3. bölüme bakın). Oyun ilerlemeniz, ayarlarınız ve premium üyelik durumunuz gibi veriler, yalnızca sizin cihazınızda yerel olarak saklanır, sunucularımıza gönderilmez ve üçüncü taraflarla paylaşılmaz.<br/><br/><strong>Kimliksiz kullanım sayıları:</strong> Uygulamayı geliştirmek için yalnızca toplam sayılar gönderilir; örneğin "Renkler etkinliği bir kez açıldı", "bugün uygulama bir cihazda açıldı" (Android / web / Windows) ya da bir etkinlikteki toplam doğru cevap sayısı. Bu sayılar hiçbir kimlik, cihaz bilgisi, konum, isim ya da profil bilgisi içermez, kişiyle ilişkilendirilemez ve reklam için kullanılmaz. Google Firebase (Avrupa sunucusu) üzerinde saklanır.<br/><br/><strong>Sorun bildirimi:</strong> Bir etkinlikte sol alttaki ⚠️ düğmesine basıp "Gönder" derseniz, yalnızca o anki ekranla ilgili bilgiler gönderilir: sorunun türü (resim, ses, soru), etkinliğin adı, ekranda görünen yazı (öğrenci adları silinerek), ekrandaki resimlerin ve son çalan sesin dosya adları, uygulama sürümü ve platform (Android / web / Windows). Kimlik, cihaz bilgisi, konum ya da öğrenci bilgisi gönderilmez; bilgiler yalnızca hatayı düzeltmek için kullanılır ve aynı Firebase sunucusunda saklanır, sorun düzeltilince silinir. Düğme Ayarlar'dan kapatılabilir.<br/><br/><strong>Kurum hesabı (isteğe bağlı):</strong> Birden fazla öğrencisi olan öğretmen ve kurumlar e-posta ve şifreyle hesap açabilir. Hesap açarsanız e-posta adresiniz (giriş için) ve öğrencilerinizin uygulamadaki bilgileri (ad, yaş, seviye, etkinlik sonuçları, oturum ve ilerleme kayıtları) Google Firebase sunucularında (Avrupa Birliği, Belçika) saklanır ve aynı hesapla girdiğiniz cihazlara aktarılır. Hesap açarken bu saklama ve aktarım için açık rızanız alınır. Bilgiler yalnızca cihazlar arası eşitleme için kullanılır; reklam, analiz ya da başka bir amaçla kullanılmaz, kimseyle paylaşılmaz. Kendi Öykülerim fotoğraf ve ses kayıtları buluta gönderilmez. Öğrenci Profili › Bilgilerim kartındaki soyadı, anne-baba adı ve veli telefonu da buluta gönderilmez; yalnızca cihazda kalır. Öğrencinin gerçek adı yerine takma ad kullanabilirsiniz. Hesabınızı ve buluttaki bütün bilgileri uygulamadan (Öğrenci Profilleri › ☁️ › Hesabı sil) ya da <a href="/hesap-sil.html">hesap silme sayfasındaki</a> yolla silebilirsiniz.`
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
                  <strong>Last Update:</strong> December 7, 2026<br><br>
                  We care deeply about the privacy of our users, especially children. This policy explains clearly which data the app uses and how.`
    },
    {
        title: "2. Data Collected and On-Device Storage",
        content: `Unless you create an institution account, our app does not collect any <strong>personally identifiable information</strong> (such as name, email address, location, photos, etc.); no personal information is sent to our servers (for photos and voice recordings kept only on the device in My Own Stories, see section 3). Your game progress, settings, and premium status are stored <em>only on your device</em>, are not sent to our servers, and are not shared with third parties.<br/><br/><strong>Anonymous usage counts:</strong> To improve the app, only aggregate counts are sent, e.g. "the Colors activity was opened once", "the app was opened on one device today" (Android / web / Windows) or the total number of correct answers in an activity. These counts contain no identifiers, device information, location, names or profile data, cannot be linked to a person and are never used for advertising. They are stored on Google Firebase (European server).<br/><br/><strong>Problem reports:</strong> If you tap the ⚠️ button at the bottom left of an activity and choose "Send", only information about that screen is sent: the type of problem (picture, sound, question), the activity name, the text shown on the screen (with student names removed), the file names of the pictures on the screen and of the last sound played, the app version and the platform (Android / web / Windows). No identity, device information, location or student data is sent; the information is used only to fix the error, is stored on the same Firebase server and is deleted once the problem is fixed. The button can be turned off in Settings.<br/><br/><strong>Institution account (optional):</strong> Teachers and institutions with several students may create an account with an email address and password. If you do, your email address (for sign-in) and your students' data in the app (name, age, level, activity results, session and progress records) are stored on Google Firebase servers (European Union, Belgium) and transferred to the devices where you sign in with the same account. Your explicit consent to this storage and transfer is asked when you create the account. The data is used only to synchronise your devices; it is never used for advertising, analytics or any other purpose and is not shared with anyone. My Own Stories photos and voice recordings are not uploaded. The surname, parents' names and parent phone number in the Student Profile › My Info card are not uploaded either; they stay only on the device. You may use a nickname instead of the student's real name. You can delete your account and all cloud data in the app (Student Profiles › ☁️ › Delete account) or as described on the <a href="/hesap-sil.html">account deletion page</a>.`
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