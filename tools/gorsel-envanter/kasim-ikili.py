# Flow'dan yan yana gelen çiftleri ortadan keser (Kasım turları). Kaynak: gorsel-ham/kasim4/, kasim5/
# Sol yarı ilk kavram, sağ yarı ikinci kavram. Hedef sayıysa public/images/<id>.webp, adsa public/images/ozel/cift/<ad>.webp olur.
# Yarım dikey olduğundan iki yol var: nesne resmi yanlardan kenar rengiyle genişletilir (kırpılmaz); sahne resmi (KIRP) üst-alttan kırpılır.
from pathlib import Path
import numpy as np
from PIL import Image

KOK = Path(__file__).resolve().parents[2]
ESLEME = {
    'kasim4': {
        'Baby_crying_and_sleeping_f3b97c9f': (4203, 4204),
        'Child_hitting_and_resting_drum_cd40a823': (4205, 4206),
        'Donkey_braying_and_standing_calm_45e42dcc': (4207, 4208),
        'Child_shouting_and_calming_down_a5f54108': (4217, 4218),
        'Children_jumping_and_drawing_630d43dc': (4219, 4220),
    },
    'kasim5': {
        'Yellow_bird_leaving_cage_191a2b9a': (2099, 2098), 'Wooden_cradle_and_doll_1fc25d98': (2111, 2110),  # içinde, dışında
        'Children_sitting_on_floor_panels_aa046eda': (5608, 5607), 'Red_toy_cars_comparison_panels_f23f5fab': (5602, 5601),  # yan yana, karşı karşıya
        'Two_blue_birds_on_branch_c283aea8': (5616, 5615), 'Two_horses_in_two_panels_143c199b': (5604, 5603),
        'Aquarium_filled_and_empty_panels_d16c4ab1': (2602, 2601), 'Yellow_bucket_with_colourful_balls_ea8c7702': (2612, 2611),  # dolu, boş
        'Swimming_pool_crowded_versus_empty_6dd12ba1': (4601, 4602), 'Beach_crowd_comparison_split_view_e8b4acd7': (4615, 4616),  # kalabalık, tenha
        'Comparing_crowded_and_empty_park_e3403a32': (4611, 4612), 'Town_street_comparison_panels_a956d3cc': (4619, 4620),
        'Rose_stem_thorn_comparison_0922bac6': ('dikenli-gul-a', 'dikenli-gul-b'), 'Cactus_with_and_without_spines_989da148': ('dikenli-kaktus-a', 'dikenli-kaktus-b'),
        'Comparing_sharp_and_blunt_pencils_6b3a2f1d': ('sivri-kalem-a', 'sivri-kalem-b'), 'Wooden_stick_pointed_and_blunt_a80cf80c': ('sivri-cubuk-a', 'sivri-cubuk-b'),
        'Comparing_carrot_end_shapes_c4c9470c': ('sivri-havuc-a', 'sivri-havuc-b'), 'Two_panels_comparing_stone_texture_0c6b7d53': ('puruzlu-tas-a', 'puruzlu-tas-b'),
        'Wood_comparison_rough_and_smooth_e7487c0c': ('puruzlu-tahta-a', 'puruzlu-tahta-b'), 'Cardboard_surface_texture_compar…_cef5a8a9': ('puruzlu-karton-a', 'puruzlu-karton-b'),
    },
}
ESLEME['kasim6'] = {  # külah ve böğürtlen dalı olmadı (iki yarım aynı), kullanılmadı
    'Comparing_two_bricks_surface_tex…_edf582e8': ('puruzlu-tugla-a', 'puruzlu-tugla-b'), 'Comparing_rough_and_smooth_woode…_b80cbdcd': ('puruzlu-kasik-a', 'puruzlu-kasik-b'),
    'Comparing_terracotta_flowerpot_s…_a78fdf09': ('puruzlu-saksi-a', 'puruzlu-saksi-b'), 'Comparing_rough_and_smooth_soap_db8a5eac': ('puruzlu-sabun-a', 'puruzlu-sabun-b'),
    'Comparison_of_steel_nail_tips_d022ec29': ('sivri-civi-a', 'sivri-civi-b'), 'Blue_wax_crayon_tip_comparison_21ef4fc0': ('sivri-boya-a', 'sivri-boya-b'),
    'Wooden_garden_stake_comparison_p…_ee956111': ('sivri-kazik-a', 'sivri-kazik-b'), 'Comparing_spiky_and_smooth_green…_fabb4b68': ('dikenli-top-a', 'dikenli-top-b'),
    'Cactus_comparing_spines_and_spin…_79cc7aae': ('dikenli-kaktus2-a', 'dikenli-kaktus2-b'), 'Yellow_pufferfish_changing_skin_…_6c88eb64': ('dikenli-balik-a', 'dikenli-balik-b'),
}
KIRP = {'Two_blue_birds_on_branch_c283aea8', 'Two_horses_in_two_panels_143c199b', 'Swimming_pool_crowded_versus_empty_6dd12ba1', 'Beach_crowd_comparison_split_view_e8b4acd7',
        'Comparing_crowded_and_empty_park_e3403a32', 'Town_street_comparison_panels_a956d3cc', 'Rose_stem_thorn_comparison_0922bac6'}
# Gökhan Hoca 14 Kasım (flow-hoca-14kasim.md): kasim7. Dosya adının sonundaki kimlikle eşlenir. Sol = a, sağ = b.
# Bağcık (e4a8a2ac) olmadı: iki yarıda da fiyonk yok. Çitin altındaki "STRAIGHT / CROOKED" yazısı ham kopyada zeminle örtüldü.
K7 = {
    '699bd71f': ('duz-cubuk-a', 'duz-cubuk-b'), '2bdeaa9e': ('temiz-araba-a', 'temiz-araba-b'), '71691bcd': ('duz-cit-a', 'duz-cit-b'),
    '0d1f1833': ('eski-tisort-a', 'eski-tisort-b'), '5e644604': ('kirik-yumurta-a', 'kirik-yumurta-b'), '92f15afa': ('kirik-araba-a', 'kirik-araba-b'),
    '5c60f06b': ('taze-ekmek-a', 'taze-ekmek-b'), '7a037c8c': ('eski-ayakkabi-a', 'eski-ayakkabi-b'), 'e394d463': ('kirik-gozluk-a', 'kirik-gozluk-b'),
    '2f3ac2cd': ('acik-kutu-a', 'acik-kutu-b'), '3a1eb2b2': ('taze-kek-a', 'taze-kek-b'), 'fcd57237': ('eski-ayi-a', 'eski-ayi-b'),
    '6dce1d90': ('temiz-yuz-a', 'temiz-yuz-b'), '9e40082d': ('temiz-tabak-a', 'temiz-tabak-b'), '5753b315': ('acik-pencere-a', 'acik-pencere-b'),
    '499c45f6': ('temiz-ayakkabi-a', 'temiz-ayakkabi-b'), 'c6e78a15': ('eski-kova-a', 'eski-kova-b'), '55fe9bc9': ('temiz-ayi-a', 'temiz-ayi-b'),
    '075ea667': ('eski-kapi-a', 'eski-kapi-b'), '2af9f245': ('genc-adam1-a', 'genc-adam1-b'), 'b115713e': ('ac-kopek-a', 'ac-kopek-b'),
    'baee966d': ('acik-goz-a', 'acik-goz-b'), '76910edd': ('calisma-oglan-a', 'calisma-oglan-b'), '6aab9435': ('calisma-kiz-a', 'calisma-kiz-b'),
    '905c76fa': ('calisma-bahce-a', 'calisma-bahce-b'), '580a97db': ('duygu-1-korkmus', 'duygu-1-mutlu'), '2252e08b': ('ac-kedi-a', 'ac-kedi-b'),
    'c653571f': ('calisma-mutfak-a', 'calisma-mutfak-b'), '6a4e931b': ('duygu-2-mutlu', 'duygu-2-uzgun'), 'f8dbc4f4': ('genc-adam2-a', 'genc-adam2-b'),
    '87dfd715': ('ac-oglan-a', 'ac-oglan-b'), 'a534a48e': ('ac-kiz-a', 'ac-kiz-b'), '2e55bada': ('duygu-3-mutlu', 'duygu-3-kizgin'),
    'e61d705f': ('duygu-4-saskin', 'duygu-4-uzgun'), 'b7a43418': ('genc-kadin-a', 'genc-kadin-b'), 'd8bff877': ('duygu-5-korkmus', 'duygu-5-kizgin'),
    'd0276ddf': ('calisma-tarla-a', 'calisma-tarla-b'), 'a3eda148': ('ac-bebek-a', 'ac-bebek-b'), '41cdb3f3': ('duygu-6-uzgun', 'duygu-6-kizgin'),
    '11504db6': ('tg-igne', 'tg-pamuk'), '9b7fb018': ('tg-sprey', 'tg-su-sisesi'), '8182e712': ('tg-deterjan', 'tg-ordek'),
    'e72b41ce': ('tg-kibrit', 'tg-boya'), '0db4c354': ('tg-yol', 'tg-park'), '54103172': ('tg-mum', 'tg-kup'),
    '54eec293': ('tg-caydanlik', 'tg-su-bardagi'), 'eb543c6c': ('kirik-bardak-a', 'kirik-bardak-b'),
}
K7_SAHNE = {'2bdeaa9e', 'c6e78a15', '0db4c354', '2af9f245', 'b115713e', 'baee966d', '76910edd', '6aab9435', '905c76fa', '580a97db', '2252e08b', 'c653571f',
            '6a4e931b', 'f8dbc4f4', '87dfd715', 'a534a48e', '2e55bada', 'e61d705f', 'b7a43418', 'd8bff877', 'd0276ddf', 'a3eda148', '41cdb3f3', '6dce1d90'}
ESLEME['kasim7'] = {}
for _f in sorted((KOK / 'gorsel-ham/kasim7').glob('*.jpg')):
    _k = _f.stem.rsplit('_', 1)[-1]
    if _k in K7:
        ESLEME['kasim7'][_f.stem] = K7[_k]
        if _k in K7_SAHNE: KIRP.add(_f.stem)

# Hoca 14 Kasım, dördüncü tur (kasim8): eksik çiftler. Kare ifade kartları (beşinci tur) bu betikte değil, k8-yerlestir ile.
K8 = {
    'ead60186': ('duygu-7-uzgun', 'duygu-7-mutlu'), '02b8e2bb': ('taze-kepek-a', 'taze-kepek-b'), 'c2cb2a0a': ('dugum-bagcik-a', 'dugum-bagcik-b'),
    '8a38058c': ('ac-muhabbet-a', 'ac-muhabbet-b'), '4c47d7ce': ('bebek-oglan-a', 'bebek-oglan-b'), '0d451640': ('ac-tavsan-a', 'ac-tavsan-b'),
    'e2d4760b': ('taze-kruvasan-a', 'taze-kruvasan-b'), '75a1fc70': ('cocuk-kadin-a', 'cocuk-kadin-b'), 'd126b3b8': ('taze-pide-a', 'taze-pide-b'),
    '09414024': ('acik-kapi-a', 'acik-kapi-b'), '21ebac54': ('taze-corek-a', 'taze-corek-b'), '505862ec': ('ac-at-a', 'ac-at-b'),
    '1b205037': ('duygu-8-uzgun', 'duygu-8-mutlu'), '58fb4948': ('bebek-kiz-a', 'bebek-kiz-b'), '2d6a28ad': ('duygu-9-mutlu', 'duygu-9-uzgun'),
    '0fb878a1': ('duygu-10-mutlu', 'duygu-10-uzgun'),
}
K8_SAHNE = {'ead60186', '8a38058c', '4c47d7ce', '0d451640', '75a1fc70', '09414024', '505862ec', '1b205037', '58fb4948', '2d6a28ad', '0fb878a1'}
ESLEME['kasim8'] = {}
for _f in sorted((KOK / 'gorsel-ham/kasim8').glob('*.jpg')):
    _k = _f.stem.rsplit('_', 1)[-1]
    if _k in K8:
        ESLEME['kasim8'][_f.stem] = K8[_k]
        if _k in K8_SAHNE: KIRP.add(_f.stem)

PAY = 6  # beyaz aralığın kenarındaki yumuşak geçiş
EN_COK = 14  # ortadan en çok bu kadar uzaklaşır: beyaz zeminli resimde aralık zeminle birleşir

def bosluk(a):
    """Ortadaki beyaz aralığın sol ve sağ sütunu; bulunamazsa ortanın iki yanı."""
    orta = a.shape[1] // 2
    beyaz = a.min(axis=2).mean(axis=0) > 245
    if not beyaz[orta - EN_COK:orta + EN_COK].any(): return orta - 8, orta + 8
    sol = sag = next(x for x in sorted(range(orta - EN_COK, orta + EN_COK), key=lambda k: abs(k - orta)) if beyaz[x])
    while sol > orta - EN_COK and beyaz[sol - 1]: sol -= 1
    while sag < orta + EN_COK and beyaz[sag + 1]: sag += 1
    return sol, sag

def kare(p, kirp):
    h, w = p.shape[:2]
    if w >= h:
        x = (w - h) // 2
        return p[:, x:x + h]
    fark = h - w
    if kirp: return p[fark // 2:fark // 2 + w]
    return np.pad(p, ((0, 0), (fark // 2, fark - fark // 2), (0, 0)), mode='edge')

(KOK / 'public/images/ozel/cift').mkdir(parents=True, exist_ok=True)
n = 0
for klasor, liste in ESLEME.items():
    for kaynak, (sol_id, sag_id) in liste.items():
        a = np.asarray(Image.open(KOK / 'gorsel-ham' / klasor / f'{kaynak}.jpg').convert('RGB'))
        s, g = bosluk(a)
        for parca, hedef in ((a[:, :s - PAY], sol_id), (a[:, g + 1 + PAY:], sag_id)):
            yol = KOK / (f'public/images/{hedef}.webp' if isinstance(hedef, int) else f'public/images/ozel/cift/{hedef}.webp')
            Image.fromarray(kare(parca, kaynak in KIRP)).resize((512, 512), Image.LANCZOS).save(yol, quality=80)
            n += 1
print(n, 'görsel yerleşti')
