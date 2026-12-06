// Gökhan Hoca 5 Aralık ikinci liste: Flow için hazır-yapıştır görsel istekleri.
// Çalıştır:  npx tsx tools/gorsel-envanter/hoca2-prompt.ts   →  HOCA-2-GORSEL-PROMPTLARI.md
// Veriyle çapraz denetler: hocaIcerik2.ts'te görseli olmayan her yol burada tarif edilmiş olmalı (yoksa hata).
// Kural (Kaan'ın Flow deneyimi): karakter ten + yüz + saç + kıyafetle tarif edilir; "ONE scene, no panels".
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { BECERI_RUTINLERI, GUVENLIK_OYKULERI, DOGUM_GUNU, TOPLU_TASIMA, TAKLIT_HAREKETLER, KAYBOLMA_OYUN, VUCUT_HARITA_GORSEL } from '../../src/data/hocaIcerik2.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const varMi = (g: string) => fs.existsSync(path.join(ROOT, 'public/images/ozel', `${g}.webp`));


interface Grup { baslik: string; klasor: string; karakter: string; yer: string; oran?: string; ek?: string; sahneler: Record<string, string> }

const AYNI = (k: string) => k; // "aynı çocuk" kuralı tur metninin başında (KURALLAR 4)

const GRUPLAR: Grup[] = [
  // ---------------- Kendine Bakım ----------------
  { baslik: 'El Yıkama (13; eski fotoğraflar yerine çizim)', klasor: 'oz-bakim2',
    karakter: AYNI('a boy about 6 years old, light olive skin, round face, short curly dark-brown hair, green long-sleeved shirt, gray trousers.'),
    yer: 'Bright bathroom: white sink at child height, small wooden step stool, yellow soap bar in a soap dish, blue towel on a towel ring next to the sink. The hands and the action are large and clearly visible.',
    sahneler: {
      'el-1': 'He stands at the sink pushing his green sleeves up above his elbows.',
      'el-2': 'He turns the faucet handle on; water starts to flow.',
      'el-3': 'He holds both hands under the running water.',
      'el-4': 'He picks up the yellow soap bar from the soap dish with wet hands.',
      'el-5': 'He rubs the soap between his hands; white foam bubbles cover his hands.',
      'el-6': 'He puts the yellow soap back into the soap dish; his hands are foamy.',
      'el-7': 'Close view: he rubs palm against palm, foamy hands in front of his chest.',
      'el-8': 'Close view: he rubs the back of one hand with the palm of the other hand, foamy.',
      'el-9': 'Close view: fingers interlaced, rubbing between the fingers, foamy.',
      'el-10': 'He rinses his foamy hands under the running water; the foam washes away.',
      'el-11': 'He turns the faucet off with clean hands; no water is flowing.',
      'el-12': 'He dries his hands with the blue towel.',
      'el-13': 'He hangs the blue towel back on the towel ring and smiles.',
    } },
  { baslik: 'Yüz Yıkama (4 yeni; 5 adım eski görsel)', klasor: 'oz-bakim2',
    karakter: AYNI('a boy about 6, light skin, round face, short messy brown hair, light-blue t-shirt, dark shorts (same boy as the existing face-washing set).'),
    yer: 'Bathroom with peach walls, white pedestal sink, small wooden step stool, round mirror above the sink, yellow towel on a towel ring.',
    sahneler: {
      'yuz-1': 'He stands on the step stool pushing his shirt sleeves up above his elbows, ready to wash.',
      'yuz-4': 'He leans over the sink with his eyes tightly closed, cupped hands full of water close to his face.',
      'yuz-7': 'His face is wet with water drops; he takes the yellow towel from the towel ring.',
      'yuz-9': 'Face dry, he hangs the yellow towel back on the towel ring and smiles.',
    } },
  { baslik: 'Diş Fırçalama (10 yeni; 4 adım eski görsel)', klasor: 'oz-bakim2',
    karakter: AYNI('a boy about 6, light skin, round face, short brown hair, royal-blue t-shirt (same boy as the existing tooth-brushing set).'),
    yer: 'Bathroom: white sink on a wooden cabinet, mirror, cup with a toothbrush, wooden step stool, light-green tiles.',
    sahneler: {
      'dis-2': 'He unscrews the cap of a toothpaste tube; his toothbrush lies next to the sink.',
      'dis-4': 'He screws the cap back onto the toothpaste tube; in his other hand the toothbrush has a small amount of paste on it.',
      'dis-6': "Close view of his face: mouth open, brushing the back teeth on the right side of his mouth (toothbrush on the viewer's left).",
      'dis-7': "Close view of his face: mouth open, brushing the back teeth on the left side of his mouth (toothbrush on the viewer's right).",
      'dis-8': 'Close view: mouth wide open, the toothbrush horizontal, brushing the chewing surfaces of the bottom teeth.',
      'dis-10': 'He leans over the sink and spits water into the sink.',
      'dis-11': 'He rinses the toothbrush under the running water.',
      'dis-musluk': 'He turns the faucet handle off with his hand; no water is flowing; the clean toothbrush is in his other hand.',
      'dis-12': 'He puts the toothbrush back into the cup.',
      'dis-13': 'He wipes his mouth with a small towel and smiles.',
    } },
  { baslik: 'Burun Temizleme (3 yeni; 5 adım eski görsel)', klasor: 'oz-bakim2',
    karakter: AYNI('a boy about 6, light skin, short messy brown hair, orange-and-white striped long-sleeved shirt, dark-blue jeans (same boy as the existing nose-blowing set).'),
    yer: 'Cozy living room: beige sofa with a teddy bear, small wooden coffee table with a box of tissues.',
    sahneler: {
      'burun-2': 'He unfolds a white paper tissue with both hands.',
      'burun-4': 'He holds the tissue over his nose with both hands and gently blows, eyes half closed.',
      'burun-6': 'He folds the used tissue in half in his hands.',
    } },
  { baslik: 'Saç Tarama (3 yeni; 5 adım eski görsel)', klasor: 'oz-bakim2',
    karakter: AYNI('a girl about 6, light skin, East Asian features, round face, black hair in two small pigtails, pink sweater, light-gray trousers (same girl as the existing hair-combing set).'),
    yer: 'Bedroom: wooden dresser with an oval mirror, small step stool, bed with a colorful quilt. She holds a pink comb.',
    sahneler: {
      'sac-4': "She stands in front of the mirror combing the right side of her hair (comb on the viewer's left side of her head).",
      'sac-5': "She stands in front of the mirror combing the left side of her hair (comb on the viewer's right side of her head).",
      'sac-6': 'Seen slightly from the side, she reaches behind her head and combs the back of her hair.',
    } },
  { baslik: 'Banyo (15)', klasor: 'oz-bakim2',
    karakter: AYNI('a boy about 6, light-brown skin, round face, short straight black hair. Mother (only in image 4): woman with light-brown skin, black hair in a bun, yellow cardigan.'),
    yer: 'Clean bright bathroom: white bathtub with a handheld shower, pastel-blue tiles, wicker laundry basket, large green towel.',
    ek: 'Child-safe and modest: the boy is always covered by clothes, a towel, or thick foam bubbles up to his shoulders; in the bath only his head, shoulders and arms are visible.',
    sahneler: {
      'banyo-1': 'Wearing a red t-shirt and gray sweatpants, he puts a folded large green towel on a small stool next to the bathtub.',
      'banyo-2': 'He pulls his red t-shirt off over his head; he wears a white sleeveless undershirt and gray sweatpants.',
      'banyo-3': 'Wearing a white undershirt and white shorts, he drops his red t-shirt and gray sweatpants into the wicker laundry basket.',
      'banyo-4': 'His mother tests the water temperature with her hand under the running bath faucet; the boy in his white undershirt and shorts waits next to her.',
      'banyo-5': 'He sits in the bathtub full of foam bubbles up to his shoulders and pours water over his shoulders with the handheld shower.',
      'banyo-6': 'Sitting in the bubble bath, he squeezes shampoo from a bottle onto his palm.',
      'banyo-7': 'Sitting in the bubble bath, eyes closed, he rubs shampoo foam into his hair.',
      'banyo-8': 'Sitting in the bubble bath, head tilted back, eyes closed, he rinses his hair with the handheld shower.',
      'banyo-9': 'Sitting in the bubble bath, he washes his arm with a soapy sponge.',
      'banyo-10': 'Sitting in the bubble bath, he rinses the soap off his arms and shoulders with the handheld shower.',
      'banyo-su-kapat': 'Sitting in the bubble bath, he turns the bath faucet handle off; no water is flowing.',
      'banyo-11': 'Standing up in the bathtub, he is wrapped in the large green towel from shoulders to knees; his mother holds the towel around him.',
      'banyo-cik': 'Wrapped in the green towel, holding the edge of the bathtub, he carefully steps out of the tub onto the bath mat.',
      'banyo-12': 'Still wrapped in the green towel, he dries his hair with a small towel.',
      'banyo-13': 'Clean and dry, he puts on clean blue pajamas and smiles.',
    } },
  { baslik: 'Tişört Giyme (3 yeni; 5 adım eski görsel)', klasor: 'oz-bakim2',
    karakter: AYNI('a boy about 6, light skin, messy brown hair, blue jeans; the t-shirt is red (same boy as the existing t-shirt set).'),
    yer: 'Bedroom: wooden bed with a patchwork quilt, round rainbow rug.',
    sahneler: {
      'tisort-2': 'Wearing a white sleeveless undershirt, he holds the red t-shirt up and points at the small white label inside the back collar.',
      'tisort-3': 'He holds the red t-shirt by its bottom hem with both hands, opened wide, ready to put it over his head.',
      'tisort-8': 'Wearing the red t-shirt and jeans, he looks at himself in a standing mirror and smiles.',
    } },
  { baslik: 'Pantolon Giyme (9)', klasor: 'oz-bakim2',
    karakter: AYNI('a girl about 6, light skin, round face, brown hair in a high ponytail, yellow t-shirt, white cotton shorts, bare feet. The trousers are navy-blue with an elastic waist and a small white bow on the front of the waistband.'),
    yer: 'Bedroom with light-green walls, a low bed, a wooden chair and a toy shelf.',
    sahneler: {
      'pantolon-1': 'She picks up the navy-blue trousers from the bed.',
      'pantolon-2': 'She sits on the edge of the bed with the trousers on her lap.',
      'pantolon-3': 'Sitting, she holds the trousers up in front of her and looks at the small white bow that marks the front.',
      'pantolon-4': 'Sitting, she holds the trousers open by the waistband with both hands.',
      'pantolon-5': 'Sitting, she puts one leg into one trouser leg.',
      'pantolon-6': 'Sitting, both legs are in the trouser legs; the trousers are at her knees.',
      'pantolon-7': 'She stands up with the trousers at her knees, holding the waistband.',
      'pantolon-8': 'Standing, she pulls the trousers up to her waist.',
      'pantolon-9': 'Trousers on, she straightens the waistband and smooths her t-shirt, smiling.',
    } },
  { baslik: 'Çorap Giyme (8)', klasor: 'oz-bakim2',
    karakter: AYNI('the same girl as the trousers set: light skin, round face, brown hair in a high ponytail, yellow t-shirt, navy-blue trousers, bare feet. The socks are white with a red heel patch.'),
    yer: 'Bedroom with light-green walls; she sits on the edge of a low bed.',
    sahneler: {
      'corap-1': 'She picks up a pair of white socks with red heels from the bed.',
      'corap-2': 'She sits on the edge of the bed holding the socks; her feet are bare.',
      'corap-3': 'She holds one sock with the red heel patch facing down and points at the heel.',
      'corap-4': 'With both thumbs inside, she stretches the opening of the sock wide.',
      'corap-5': 'She lifts one foot and puts her toes into the opened sock.',
      'corap-6': 'She pulls the sock over her heel; the red heel patch sits on her heel.',
      'corap-7': 'She pulls the sock up over her ankle.',
      'corap-8': 'One foot already wears a sock; she puts on the second sock.',
    } },
  { baslik: 'Ayakkabı Giyme (4 yeni; 5 adım eski görsel)', klasor: 'oz-bakim2',
    karakter: AYNI('a girl about 6, light skin, East Asian features, round face, black hair in two pigtails, pink sweater, dark-blue jeans, white socks; colorful sneakers with velcro straps (same girl as the existing shoe set).'),
    yer: 'Entryway: wooden bench, coat hooks, front door, small rug.',
    sahneler: {
      'ayakkabi-3': 'Sitting on the bench, she places the two sneakers side by side on the floor in front of her feet, toes pointing away from her, the left shoe on the left and the right shoe on the right.',
      'ayakkabi-4': 'Sitting, she opens the velcro strap of a sneaker with her fingers.',
      'ayakkabi-6': 'Sitting, her foot is in the sneaker and she pushes her heel in with a finger at the back of the shoe.',
      'ayakkabi-8': 'One sneaker is on; she puts her other foot into the second sneaker.',
    } },
  { baslik: 'Mont Giyme (7)', klasor: 'oz-bakim2',
    karakter: AYNI('a boy about 6, dark-brown skin, round face, short black curly hair, gray sweater, blue jeans. The coat is a navy-blue puffy winter coat with a zipper and a hood.'),
    yer: 'Entryway: low coat hooks, wooden bench, shoe rack, front door.',
    sahneler: {
      'mont-1': 'He takes the navy coat off a low coat hook.',
      'mont-2': 'He holds the open coat by its collar with both hands, the inside of the coat facing him.',
      'mont-3': 'He puts one arm into one coat sleeve.',
      'mont-4': 'One arm in a sleeve, he swings the coat around behind his back.',
      'mont-5': 'He reaches back and puts his other arm into the other sleeve.',
      'mont-6': 'The coat is on; he adjusts it on his shoulders.',
      'mont-7': 'The coat is on, zipped closed at the front; he smiles, ready to go out.',
    } },
  { baslik: 'Düğme İlikleme (6, yakın plan)', klasor: 'oz-bakim2',
    karakter: AYNI('a child with light skin wearing an open yellow knitted cardigan with big round brown buttons over a white t-shirt.'),
    yer: 'Close-up of the chest and both hands; the chin is just visible at the top. Plain soft background.',
    sahneler: {
      'dugme-1': 'His index finger touches the bottom button of the open cardigan.',
      'dugme-2': 'He points at the buttonhole on the other side of the cardigan, opposite the bottom button.',
      'dugme-3': 'One hand holds the bottom buttonhole open with the fingers.',
      'dugme-4': 'The button is pushed halfway through the buttonhole.',
      'dugme-5': 'The other hand pulls the button through the buttonhole.',
      'dugme-6': 'The bottom button is done; the fingers move up to the next button.',
    } },
  { baslik: 'Fermuar Çekme (6, yakın plan)', klasor: 'oz-bakim2',
    karakter: AYNI('a child with light skin wearing an open red jacket with a large silver zipper and a big zipper pull.'),
    yer: 'Close-up of the jacket front and both hands; the chin is just visible at the top. Plain soft background.',
    sahneler: {
      'fermuar-1': 'He holds the two bottom ends of the open zipper, one in each hand.',
      'fermuar-2': 'He inserts the zipper pin into the slider box at the bottom of the zipper.',
      'fermuar-3': 'One hand firmly holds the bottom of the zipper.',
      'fermuar-4': 'The other hand holds the zipper pull, ready to pull.',
      'fermuar-5': 'He pulls the zipper up to the middle of the jacket.',
      'fermuar-6': 'The zipper is pulled all the way up to the collar; he smiles (face partly visible).',
    } },
  { baslik: 'Kaşıkla Yemek (10; Çatalla Yemek ve Sofra Kurma ortak adımları da bunlar)', klasor: 'oz-bakim2',
    karakter: AYNI('a girl about 6, light skin, freckles, round face, red hair in two braids, green t-shirt.'),
    yer: 'Kitchen: wooden table, a bowl of soup, a spoon, a paper napkin.',
    sahneler: {
      'kasik-1': 'She washes her hands with soap at the kitchen sink.',
      'kasik-2': 'She sits on a chair at the kitchen table; a bowl of soup, a spoon and a napkin are in front of her.',
      'kasik-3': 'She picks up the spoon.',
      'kasik-4': 'Close view: she holds the spoon correctly in her hand.',
      'kasik-5': 'She scoops soup with the spoon.',
      'kasik-6': 'She brings the spoon to her mouth.',
      'kasik-7': 'She chews calmly with her mouth closed.',
      'kasik-8': 'She swallows, mouth closed, chin slightly up.',
      'kasik-9': 'She wipes her mouth with a paper napkin.',
      'kasik-10': 'She puts the spoon down in the empty bowl.',
    } },
  { baslik: 'Çatalla Yemek (5 yeni; 5 adım Kaşıkla Yemek görseli)', klasor: 'oz-bakim2',
    karakter: AYNI('the same girl as the spoon set: light skin, freckles, round face, red hair in two braids, green t-shirt.'),
    yer: 'Kitchen: wooden table, a plate with small meatballs and potato pieces, a fork.',
    sahneler: {
      'catal-3': 'She picks up the fork.',
      'catal-4': 'Close view: she holds the fork correctly in her hand.',
      'catal-5': 'She pokes a small meatball with the fork.',
      'catal-6': 'She brings the fork with the meatball to her mouth.',
      'catal-10': 'She puts the fork down on the empty plate.',
    } },
  { baslik: 'Sofra Kurma (8 yeni; 1 adım Kaşıkla Yemek görseli)', klasor: 'oz-bakim2',
    karakter: AYNI('the same girl as the spoon set: light skin, freckles, round face, red hair in two braids, green t-shirt.'),
    yer: 'Dining room: wooden table for four people with four chairs.',
    sahneler: {
      'sofra-2': 'She spreads a red-and-white checkered tablecloth over the table.',
      'sofra-3': 'She puts a plate in front of each of the four chairs.',
      'sofra-4': 'She places a spoon to the right of a plate.',
      'sofra-5': 'She places a fork to the left of a plate.',
      'sofra-6': 'She puts a glass next to each plate.',
      'sofra-7': 'She puts a folded napkin next to each plate.',
      'sofra-8': 'She puts a basket of bread in the middle of the table.',
      'sofra-9': 'She pushes the last chair neatly in; the table is fully set.',
    } },
  { baslik: 'Yatak Toplama (8)', klasor: 'oz-bakim2',
    karakter: AYNI('a boy about 6, light skin, round face, short blond hair, orange t-shirt, jeans. His pajamas are light blue with small stars.'),
    yer: 'Bedroom in morning sunlight: single bed with a white sheet, a light-blue duvet and one pillow, a small chair.',
    sahneler: {
      'yatak-1': 'He takes the pillow off the messy bed and puts it on the chair.',
      'yatak-2': 'He smooths the white sheet flat with both hands.',
      'yatak-3': 'He holds the top edge of the crumpled duvet with both hands.',
      'yatak-4': 'He pulls the duvet up to the head of the bed.',
      'yatak-5': 'He smooths the duvet flat with his hands.',
      'yatak-6': 'He puts the pillow back at the head of the bed.',
      'yatak-7': 'He folds his light-blue star pajamas on the bed.',
      'yatak-8': 'He puts the folded pajamas under the pillow; the bed is neat.',
    } },
  // ---------------- Güvenlik ----------------
  { baslik: 'Kaybolursam (6 sayfa)', klasor: 'guvenlik',
    karakter: AYNI('a boy about 6, light skin, round face, short brown hair, yellow hoodie, blue jeans. Mother: woman with light skin, long dark-brown hair, green coat. Market employee: friendly woman in a red apron with a name badge.'),
    yer: 'Bright supermarket with shelves of fruit and products.',
    sahneler: {
      'kaybolma-1': 'The boy stands alone in a supermarket aisle looking around, worried; his mother is not visible.',
      'kaybolma-2': 'The boy stands still, feet together, hands at his sides, calm face; he does not run.',
      'kaybolma-3': 'The boy looks around carefully, one hand above his eyes.',
      'kaybolma-4': 'The boy points toward the market employee in the red apron a few steps away.',
      'kaybolma-5': 'The market employee kneels to his height and listens kindly while the boy talks to her.',
      'kaybolma-6': 'The boy waits next to the market employee at the checkout; his mother in the green coat hurries toward them, relieved.',
    } },
  { baslik: 'Kaybolursam: "Kimden yardım istersin?" sahnesi (1, yatay)', klasor: 'guvenlik', oran: 'Wide landscape 16:9 image.',
    karakter: 'Exactly six adults, full body, standing apart in ONE row from left to right with clear empty space between them, nobody overlapping, all fully visible. No child in the foreground.',
    yer: 'Bright supermarket aisle with shelves in the background.',
    sahneler: {
      'kaybolma-sahne': 'From left to right: (1) a friendly market employee woman in a red apron with a name badge; (2) a teenage boy with headphones looking down at his phone; (3) a police officer in a dark-blue uniform and cap; (4) a man in a gray hoodie with his back half turned, reaching for a high shelf; (5) a mother pushing a shopping cart with a toddler sitting in it; (6) a woman in a beige coat talking on her phone.',
    } },
  { baslik: 'Yoldan Geçerim (6 sayfa)', klasor: 'guvenlik',
    karakter: AYNI('a girl about 6, medium-brown skin, round face, black curly hair in a puff, purple jacket, pink backpack. Mother: woman with light-brown skin, light-blue headscarf, beige long coat.'),
    yer: 'City street: sidewalk, zebra crossing, pedestrian traffic light on a pole, cars.',
    sahneler: {
      'yol-1': 'The girl and her mother walk hand in hand on the sidewalk toward the zebra crossing.',
      'yol-2': 'The girl stops at the edge of the curb, toes behind the edge, the zebra crossing ahead.',
      'yol-3': 'At the curb, the girl holds her mother\'s hand tightly.',
      'yol-4': 'Both look at the pedestrian traffic light showing a red standing figure; they wait while cars pass.',
      'yol-5': 'The pedestrian light shows a green walking figure; both turn their heads to look left and right.',
      'yol-6': 'They walk across the zebra crossing holding hands; the cars are stopped.',
    } },
  { baslik: 'Tanımadığım Biri (6 sayfa)', klasor: 'guvenlik',
    karakter: AYNI('a boy about 6, light skin, round face, straight black hair, orange t-shirt, khaki shorts. Stranger: an ordinary adult man in a beige jacket and a baseball cap, not scary. Mother: woman with light skin, short red hair, blue cardigan.'),
    yer: 'Sunny park playground with a sandbox and benches.',
    sahneler: {
      'yabanci-1': 'The boy plays in the sandbox; an unfamiliar man in a cap walks toward him. His mother sits on a bench far in the background.',
      'yabanci-2': 'The man bends down and offers a candy in his open hand to the boy.',
      'yabanci-3': 'The boy steps back and shakes his head; he does not take the candy.',
      'yabanci-4': 'The boy holds one hand up, palm out like a stop sign, with a firm serious face.',
      'yabanci-5': 'The boy runs toward his mother on the bench.',
      'yabanci-6': 'The mother kneels and listens carefully while the boy tells her what happened; she hugs him.',
    } },
  { baslik: 'Yardım İstesem (5 sayfa)', klasor: 'guvenlik',
    karakter: AYNI('a girl about 6, light skin, round face, blond braid, pink jacket. Friend: a boy about 6, dark-brown skin, short black hair, green t-shirt. Park guard: adult man in a green uniform vest.'),
    yer: 'Park path with trees and benches.',
    sahneler: {
      'yardim-1': 'The friend has fallen off his scooter and sits on the ground holding his knee, crying; the girl looks at him, worried.',
      'yardim-2': 'The girl runs toward the park guard.',
      'yardim-3': 'The girl waves to the park guard and points at her friend on the ground.',
      'yardim-4': 'The park guard kneels next to the hurt boy and talks on a mobile phone.',
      'yardim-5': 'The girl sits next to her friend and holds his hand while the guard stays with them.',
    } },
  { baslik: 'Vücudum Benim (6 sayfa)', klasor: 'guvenlik',
    karakter: AYNI('a girl about 6, light skin, round face, brown bob haircut, yellow t-shirt and blue shorts (a modest blue one-piece swimsuit only in image 2). Mother: woman with light skin, brown hair in a ponytail, white blouse.'),
    yer: 'Simple, gentle, child-safe educational illustration.',
    sahneler: {
      'vucut-1': 'In a bright room the girl stands happily hugging herself, smiling.',
      'vucut-2': 'At a swimming pool the girl stands in a modest blue one-piece swimsuit next to her mother, both smiling.',
      'vucut-3': 'The girl stands confidently with a soft glowing circle of light around her.',
      'vucut-4': 'The girl stands firmly with one hand raised palm out like a stop sign, serious face.',
      'vucut-5': 'The girl talks to her mother; the mother kneels, listens carefully and puts a hand on her shoulder.',
      'vucut-6': "Doctor's office: the fully dressed girl sits on the examination table, a female doctor with a stethoscope is there, and the mother stands right next to the girl holding her hand.",
    } },
  { baslik: 'Vücut haritası zemini (2, dikey) — İfade Tahtası › Neresi ağrıyor', klasor: 'guvenlik', oran: 'Portrait 2:3 image.',
    karakter: 'One child, full body front view, standing straight, arms slightly away from the body, palms facing forward, feet slightly apart, calm neutral face, whole body from head to feet visible with margin, centered.',
    yer: 'Plain white background, simple clean children\'s illustration with soft colors and clear outlines, no shadows on the floor.',
    sahneler: {
      'vucut-kiz': 'A girl about 6, light skin, round face, brown bob haircut, wearing a modest blue one-piece swimsuit.',
      'vucut-erkek': 'A boy about 6, light skin, round face, short brown hair, wearing blue swim shorts.',
    } },
  // ---------------- Sosyal öykü ----------------
  { baslik: 'Doğum Günü (7 sayfa)', klasor: 'sosyal-oyku',
    karakter: AYNI('a boy about 6, light skin, round face, brown curly hair, green shirt. Birthday girl: a girl about 6, light-brown skin, black hair in two buns, purple dress, paper party hat. Her mother: woman with light-brown skin, black hair, red dress.'),
    yer: 'Living room decorated with balloons and paper streamers; a few other children at the party.',
    sahneler: {
      'dogum-1': 'At home, the boy holds a birthday invitation card decorated with balloons and looks excited.',
      'dogum-2': 'The boy carries a wrapped gift box with a ribbon and walks with his father to a front door decorated with balloons.',
      'dogum-3': 'At the door the boy gives the gift to the birthday girl; both smile.',
      'dogum-4': 'Children stand around a table with a birthday cake with lit candles, singing and clapping.',
      'dogum-5': 'The birthday girl blows out the candles; the boy watches and waits calmly with his hands together.',
      'dogum-6': 'The boy eats a slice of cake from a small plate with a fork.',
      'dogum-7': "At the door, leaving, the boy waves to the birthday girl and her mother.",
    } },
  { baslik: 'Otobüse Biniyorum (7 sayfa)', klasor: 'sosyal-oyku',
    karakter: AYNI('a boy about 6, light skin, round face, short straight black hair, red jacket, blue jeans, small blue backpack. Mother: woman with light skin, brown hair in a bun, long green coat.'),
    yer: 'City bus and bus stop, bright daytime; a modern blue city bus.',
    sahneler: {
      'otobus-1': 'The boy and his mother walk hand in hand on the sidewalk toward a bus stop sign.',
      'otobus-2': 'At the bus stop shelter, the boy and his mother stand and wait; a blue bus is far away down the street.',
      'otobus-3': 'The blue bus has stopped with its front door open; an elderly man climbs in first while the boy waits his turn behind him, holding his mother’s hand.',
      'otobus-4': 'Inside the bus at the entrance, the mother taps a transit card on the card reader; the boy stands next to her.',
      'otobus-5': 'Inside the bus, the boy sits down on an empty seat by the window; his mother sits next to him.',
      'otobus-6': 'Inside the bus, the boy sits calmly by the window with his hands on his lap, looking outside; other passengers sit quietly.',
      'otobus-7': 'Inside the bus, the boy presses the red stop button on a yellow pole; his mother smiles next to him.',
    } },
  { baslik: 'Bağcık Bağlama (9, yakın plan)', klasor: 'oz-bakim2',
    karakter: AYNI('a child about 6 with light skin, blue jeans; white canvas sneakers with bright red laces (same shoe in every image).'),
    yer: 'Close-up of one sneaker and both hands from above and slightly to the side; the child sits on a low wooden bench. Plain soft background.',
    sahneler: {
      'bagcik-1': 'The child sits on the bench wearing the white sneakers; the red laces are untied and hang loose. Wider view: knees, hands and shoes visible.',
      'bagcik-2': 'Close-up: each hand holds the end of one red lace, lifting both laces up.',
      'bagcik-3': 'Close-up: the two laces cross over each other above the shoe, forming a big X.',
      'bagcik-4': 'Close-up: the top lace goes under the other lace and comes out through the gap.',
      'bagcik-5': 'Close-up: both hands pull the two lace ends outward to the sides, tightening the first knot on the shoe.',
      'bagcik-6': 'Close-up: one lace is folded into a single loop like a bunny ear, held up by one hand.',
      'bagcik-7': 'Close-up: the other hand wraps the second lace around the loop.',
      'bagcik-8': 'Close-up: the fingers push the wrapped lace through the small hole, making a second loop.',
      'bagcik-9': 'Close-up: each hand holds one loop and pulls them tight; a neat red bow sits on the white sneaker.',
    } },
  // ---------------- Beni Taklit Et ----------------
  { baslik: 'Beni Taklit Et (17; 3. düzey yeni görsel istemez)', klasor: 'taklit',
    karakter: AYNI('a boy about 6, light-brown skin, round face, short black hair, yellow t-shirt, blue shorts, white sneakers. Full body, centered, facing the viewer.'),
    yer: 'Plain soft pastel background. Small curved motion lines show the movement.',
    sahneler: {
      alkis: 'He claps his hands in front of his chest.',
      salla: 'He waves one hand high above his shoulder.',
      zipla: 'He jumps with both feet off the ground, arms up.',
      kollar: 'He raises both arms straight up.',
      bas: 'He touches the top of his head with one hand.',
      burun: 'He touches his nose with his index finger.',
      opucuk: 'He blows a kiss from his palm.',
      ayak: 'He stomps one foot on the ground.',
      don: 'He turns around in place, seen mid-turn from the side, with circular motion lines around his feet.',
      otur: 'He sits on a small wooden chair.',
      kalk: 'He stands up from a small wooden chair, halfway up.',
      cak: 'He raises his open palm toward the viewer for a high five.',
      bardak: 'He drinks water from a cup.',
      top: 'He throws a red ball forward with both hands.',
      telefon: 'He holds a toy phone to his ear and talks.',
      tarak: 'He combs his hair with a comb.',
      kasik: 'He eats from a bowl with a spoon.',
    } },
];

// --- Veriyle çapraz denetim ---
const gerekli = new Set<string>();
for (const r of BECERI_RUTINLERI) for (const a of r.adimlar) gerekli.add(a.gorsel);
for (const o of [...GUVENLIK_OYKULERI, DOGUM_GUNU, TOPLU_TASIMA]) for (const s of o.sayfalar) gerekli.add(s.gorsel);
for (const t of TAKLIT_HAREKETLER) { gerekli.add(t.gorsel); if (t.ikinci) gerekli.add(t.ikinci); }
gerekli.add(KAYBOLMA_OYUN.gorsel); gerekli.add(VUCUT_HARITA_GORSEL.kiz); gerekli.add(VUCUT_HARITA_GORSEL.erkek);
const tarifli = new Set(GRUPLAR.flatMap((g) => Object.keys(g.sahneler).map((k) => `${g.klasor}/${k}`)));
const eksik = [...gerekli].filter((g) => !varMi(g) && !tarifli.has(g));
const fazla = [...tarifli].filter((g) => !gerekli.has(g));
if (eksik.length || fazla.length) { console.error('Tarifsiz:', eksik, '\nVeride yok:', fazla); process.exit(1); }

// --- Yazdır: Kaan'ın alıştığı Flow turu biçimi (flow-hoca-29kasim.md, dördüncü tur) ---
// Her tur tek yapıştırma bloğu; Flow'un verdiği adlarla gorsel-ham/hoca5-turN/ klasörüne indirilir, Claude bakıp adlandırır.
const hazir = [...gerekli].filter(varMi).length;
const uretilecek = [...tarifli].filter((g) => !varMi(g));
const SIRA = ['Pantolon', 'Çorap', 'Kaşıkla', 'Çatalla', 'Sofra', 'Banyo', 'Kaybolursam (', 'Yoldan', 'Tanımadığım', 'Yardım', 'Vücudum', 'Doğum', 'Taklit',
  'El Yıkama', 'Yüz', 'Diş', 'Burun', 'Saç', 'Tişört', 'Ayakkabı', 'Mont', 'Düğme', 'Fermuar', 'Yatak', 'Kaybolursam:', 'Vücut haritası', 'Otobüse', 'Bağcık'];
const sira = (g: Grup) => { const i = SIRA.findIndex((s) => g.baslik.startsWith(s) || g.baslik.includes(s)); if (i < 0) throw new Error('Sırada yok: ' + g.baslik); return i; };
const ozelOran = (g: Grup) => !!g.oran;
// Turlar bütün sahnelerle kurulur (hazır olanlar dahil): numaralar sonradan kaymasın, Kaan'ın Flow sırasıyla aynı kalsın
const kalan = GRUPLAR.map((g) => ({ g, yeni: Object.keys(g.sahneler) })).sort((a, b) => sira(a.g) - sira(b.g));
const INGILIZCE: Record<string, string> = {
  'El Yıkama': 'Washing hands', 'Yüz Yıkama': 'Washing the face', 'Diş Fırçalama': 'Brushing teeth', 'Burun Temizleme': 'Blowing the nose',
  'Saç Tarama': 'Combing hair', 'Banyo': 'Taking a bath', 'Tişört Giyme': 'Putting on a t-shirt', 'Pantolon Giyme': 'Putting on trousers',
  'Çorap Giyme': 'Putting on socks', 'Ayakkabı Giyme': 'Putting on shoes', 'Mont Giyme': 'Putting on a coat', 'Düğme İlikleme': 'Buttoning a cardigan (close-up)',
  'Fermuar Çekme': 'Zipping up a jacket (close-up)', 'Kaşıkla Yemek': 'Eating with a spoon', 'Çatalla Yemek': 'Eating with a fork', 'Sofra Kurma': 'Setting the table',
  'Yatak Toplama': 'Making the bed', 'Kaybolursam': 'Lost in the supermarket', 'Kaybolursam: "Kimden yardım istersin?" sahnesi': 'Who can help me? (one wide scene)',
  'Yoldan Geçerim': 'Crossing the street', 'Tanımadığım Biri': 'A stranger in the park', 'Yardım İstesem': 'Getting help for a friend',
  'Vücudum Benim': 'My body is mine', 'Vücut haritası zemini': 'Body chart (front view)', 'Doğum Günü': 'Going to a birthday party', 'Otobüse Biniyorum': 'Taking the city bus', 'Bağcık Bağlama': 'Tying shoelaces (close-up)', 'Beni Taklit Et': 'Copy my move',
};
const ad = (g: Grup) => { const k = g.baslik.replace(/ \(.*$/, '').replace(/ — .*$/, ''); const e = INGILIZCE[k]; if (!e) throw new Error('İngilizce ad yok: ' + k); return e; };
const ENFAZLA = 25;
const turlar: (typeof kalan)[] = [];
for (const x of kalan) {
  const son = turlar[turlar.length - 1];
  const sayi = son ? son.reduce((t, y) => t + y.yeni.length, 0) : 0;
  // bitmiş turun arkasına yeni grup eklenmez (Kaan hazır resimleri yeniden üretmesin): yeni grup kendi turunu açar
  const bitti = (y: typeof x) => y.yeni.every((k) => varMi(`${y.g.klasor}/${k}`));
  const ayri = ozelOran(x.g) || (son && ozelOran(son[0].g)) || (son && son.every(bitti) && !bitti(x));
  if (!son || ayri || sayi + x.yeni.length > ENFAZLA) turlar.push([x]); else son.push(x);
}
const GIRIS = `I am making step-by-step picture cards for young children in special education (ages 3-8, autism).

VERY IMPORTANT: every image is ONE single scene showing ONE moment. Do NOT make comic strips, panels, frames, grids, collages, split screens, before/after or sequences. One picture = one action.

RULES:
1. Soft, friendly cartoon style, like a modern children's animated film or picture book. Bright warm colors, simple uncluttered background. NOT photorealistic. No text, no letters, no logos, no numbers, no speech bubbles.
2. The hands and the objects are large and easy to see.
3. Create every image as a SEPARATE NEW image. Never edit a previous one.
4. In one group, the SAME people in every picture: same skin, same face, same hair, same clothes, same room.
5. SIZE
6. Make all the images in this list, one after another.`;
let md = `# Flow görsel istekleri — Gökhan Hoca 5 Aralık ikinci liste\n\n`;
md += `Bu dosya \`npx tsx tools/gorsel-envanter/hoca2-prompt.ts\` ile üretilir; elle değiştirmeyin.\n\n`;
md += `**Üretilecek: ${uretilecek.length} görsel, ${turlar.length} tur.** Hazır (var olan görselden): ${hazir}.\n\n`;
md += `Nasıl (29 Kasım turlarıyla aynı):\n`;
md += `1. Bir turun kutusundaki İngilizce metnin tamamını Flow'a yapıştırın (turları art arda atabilirsiniz).\n`;
md += `2. Resimleri Flow'un verdiği adlarla indirin, \`gorsel-ham/hoca5-turN/\` klasörüne koyun (N = tur numarası). Adlandırmayı ben yaparım.\n`;
md += `3. Bir resim olmadıysa (birden çok kare, başka çocuk, yazı) o numarayı bana söyleyin, yeniden isteriz.\n\n`;
md += `Bir rutin ya da öykü, bütün resimleri gelince uygulamada kendiliğinden görünür.\n\n`;
turlar.forEach((tur, ti) => {
  const n = ti + 1;
  const sayi = tur.reduce((t, y) => t + y.yeni.length, 0);
  const eksikSayi = tur.reduce((t, y) => t + y.yeni.filter((k) => !varMi(`${y.g.klasor}/${k}`)).length, 0);
  const adlar = tur.map((x) => x.g.baslik.replace(/ \(.*$/, '')).join(', ');
  if (!eksikSayi) { md += `---\n\n## Tur ${n}: ${adlar} — ✅ hepsi geldi\n\n`; return; }
  if (eksikSayi < sayi) md += `---\n\n> Tur ${n}: ${sayi - eksikSayi} resim geldi; aşağıda yalnız eksik ${eksikSayi} numara var.\n\n`;
  md += `---\n\n## Tur ${n} (${sayi} görsel): ${tur.map((x) => x.g.baslik.replace(/ \(.*$/, '')).join(', ')} → \`gorsel-ham/hoca5-tur${n}/\`\n\n`;
  const boyut = tur[0].g.oran ? `${tur[0].g.oran.replace(/ image\.$/, '')} images (not square).` : 'Square images (1:1).';
  let blok = GIRIS.replace('SIZE', boyut) + '\n';
  let no = 0; const notlar: string[] = [];
  tur.forEach((x, gi) => {
    if (x.yeni.every((k) => varMi(`${x.g.klasor}/${k}`))) { no += x.yeni.length; return; }
    blok += `\nGROUP ${gi + 1} — ${ad(x.g)}.\nWHO: ${x.g.karakter}\nPLACE: ${x.g.yer}${x.g.ek ? ' ' + x.g.ek : ''}\n`;
    for (const k of x.yeni) { no++; if (varMi(`${x.g.klasor}/${k}`)) continue; blok += `${no}. ONE scene: ${x.g.sahneler[k]}\n`; notlar.push(`${no} → ${x.g.klasor}/${k}`); }
  });
  blok += `\nStart with image 1.`;
  md += '```\n' + blok + '\n```\n\n';
  const ref = tur.filter((x) => /eski görsel/.test(x.g.baslik)).map((x) => x.g.baslik.replace(/ \(.*$/, ''));
  if (ref.length) md += `Referans (Flow'a resim eklenebiliyorsa): ${ref.join(', ')} için aynı çocuğu tutmak üzere \`public/images/ozel/oz-bakim/\` içindeki eski resimlerden birini verin.\n\n`;
  md += `<details><summary>Numara → dosya (Claude için)</summary>\n\n${notlar.join(', ')}\n\n</details>\n\n`;
});
fs.writeFileSync(path.join(ROOT, 'HOCA-2-GORSEL-PROMPTLARI.md'), md);
console.log(`${uretilecek.length} görsel, ${turlar.length} tur (${turlar.map((t) => t.reduce((a, y) => a + y.yeni.length, 0)).join('+')}) , ${hazir} hazır → HOCA-2-GORSEL-PROMPTLARI.md`);
