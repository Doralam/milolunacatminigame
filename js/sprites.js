/* ==========================================================================
   Luna & Milo's Snack Catch — Handcrafted Pixel-Art Sprite Library
   Every row in every ASCII grid is strictly uniform in length.
   ========================================================================== */
(function (global) {
  'use strict';

  const PALETTE = {
    '.': null,
    // Shared outlines & neutrals
    'K': '#1A1A1A', // Pure pixel black outline
    'W': '#FFFFFF', // Pure white fur/shine
    'C': '#FFFBF0', // Cream muzzle/belly
    'P': '#FF9EB5', // Pink inner ears / blush cheeks
    'N': '#FF6F7D', // Coral tiny nose / emblem

    // Luna (Silver-gray & white tabby cat girl)
    'G': '#B8C0CC', // Base silver gray fur
    'D': '#7C8594', // Tabby stripe dark gray
    'L': '#DCE1EA', // Light fur highlight

    // Milo (Ginger-orange & white cat boy)
    'O': '#FF9F43', // Base tangerine orange fur
    'T': '#E66B2C', // Darker orange tabby stripe
    'Y': '#FFCB77', // Warm highlight

    // Accessories & Y2K accents
    'M': '#FF5BB2', // Hot pink ribbon bow / ruby / heart
    'Q': '#FFAED7', // Bow highlight pink
    'S': '#FFD93D', // Golden yellow (crown / golden can / star)
    'A': '#F4A900', // Amber gold shade
    'E': '#B8F566', // Electric lime (catnip leaf / Y2K shades gleam)
    'V': '#65A30D', // Leaf dark green

    // Snacks & Hazards
    'J': '#D97736', // Chicken jerky base
    'B': '#A04A1B', // Chicken jerky dark edge / crust
    'H': '#F4A261', // Chicken highlight / salmon edge
    'F': '#FF7E6B', // Salmon coral pink
    'I': '#FFB5A7', // Salmon soft highlight
    'U': '#8E44AD', // Onion purple
    'R': '#C39BD3', // Onion lavender layer
    'Z': '#5D3527', // Chocolate dark brown
    'X': '#7D4E3B', // Chocolate light bevel
    'h': '#6B6075', // Hairball dark purple-gray
    'f': '#9B8FA8', // Hairball fuzz highlight

    // Dried fish icon (小魚乾)
    'b': '#7FA9D6', // Fish body silver-blue
    's': '#C9DFF5', // Fish belly shine
    'd': '#476A94', // Fish fin/outline blue

    // Outfits (Cape & Y2K Hoodie)
    'c': '#FF4D6D', // Cape bright red
    'r': '#C9184A', // Cape deep shade
    'p': '#7C86FF', // Hoodie periwinkle
    't': '#5A65EA', // Hoodie shade
    'u': '#A5B4FC', // Hoodie highlight

    // Extra hazard accents
    'v': '#FF2E63', // Danger bright red (bomb mark / chili pepper)

    // v6 cosmetic accents
    'a': '#38BDF8', // Sky cyan
    '2': '#0284C7', // Vibrant cobalt blue shade for blue hearts
    'g': '#34D399', // Mint emerald
    'l': '#F472B6', // Sakura pink
    'i': '#818CF8', // Indigo star
    'e': '#FEF08A', // Pale starlight
    'n': '#1E3A8A', // Denim navy
    'o': '#F97316', // Warm orange
    'w': '#E0F2FE', // Ice-white angel wing

    // v7 new cat breeds (Black cat Kuro & Maine Coon Leon)
    'k': '#2A2D3E', // Black cat dark charcoal coat
    'z': '#434861', // Black cat fur sheen
    'y': '#FFE066', // Black cat glowing golden eyes
    'm': '#8B95A5', // 長毛灰色英短 plush blue-grey fur
    'q': '#5C6678', // 長毛灰色英短 deep grey fluff shade
    'j': '#CDD5E1'  // 長毛灰色英短 soft silver-grey long-hair highlight
  };

  // Cat sprites: 18 x 18
  const LUNA_IDLE_0 = [
    '.KKK..........KKK.',
    'KGPKK..KKKK..KKPGK',
    'KGPGGKKDGGDKKGGPGK',
    'KGGGGDGGDDGGDGGGGK',
    'KGGGLGGGGGGGGLGGGK',
    'KGGGGKKGGGGKKGGGGK',
    'KGGGKWKKGGKWKKGGGK',
    'KGGGKKKKGGKKKKGGGK',
    'KGPPGGWWNNWWGGPPGK',
    '.KGGGLWWKKWWLGGGK.',
    '..KKGGGGWWGGGGKK..',
    '..KGGDWWWWWWDDGGK.',
    '..KGGLWWWWWWLGGGK.',
    '..KGGGWWWWWWGGGKK.',
    '..KGGDWWWWWWDDGKDK',
    '...KKKWWWWWWKKKDK.',
    '...KWWK.KK.KWWKK..',
    '...KKKK....KKKK...'
  ];

  const LUNA_IDLE_1 = [
    '..................',
    '.KKK..........KKK.',
    'KGPKK..KKKK..KKPGK',
    'KGPGGKKDGGDKKGGPGK',
    'KGGGGDGGDDGGDGGGGK',
    'KGGGLGGGGGGGGLGGGK',
    'KGGGKKKKGGKKKKGGGK',
    'KGGGKWKKGGKWKKGGGK',
    'KGGGKKKKGGKKKKGGGK',
    'KGPPGGWWNNWWGGPPGK',
    '.KGGGLWWKKWWLGGGK.',
    '..KKGGGGWWGGGGKKK.',
    '..KGGDWWWWWWDDGGDK',
    '..KGGLWWWWWWLGGGK.',
    '..KGGGWWWWWWGGKK..',
    '..KGGDWWWWWWDDK...',
    '...KWWK.KK.KWWK...',
    '...KKKK....KKKK...'
  ];

  const LUNA_RUN_0 = [
    '.KKK..........KKK.',
    'KGPKK..KKKK..KKPGK',
    'KGPGGKKDGGDKKGGPGK',
    'KGGGGDGGDDGGDGGGGK',
    'KGGGLGGGGGGGGLGGGK',
    'KGGGGKKGGGGKKGGGGK',
    'KGGGKWKKGGKWKKGGGK',
    'KGGGKKKKGGKKKKGGGK',
    'KGPPGGWWNNWWGGPPGK',
    '.KGGGLWWKKWWLGGGK.',
    '..KKGGGGWWGGGGKK..',
    '..KGGDWWWWWWDDGGK.',
    '.KGGGLWWWWWWLGGGK.',
    '.KGGGGWWWWWWGGGKK.',
    '..KKKDWWWWWWDDKDK.',
    '..KWWKKKWWKKKWWK..',
    '..KKKK......KKKK..',
    '..................'
  ];

  const LUNA_RUN_1 = [
    '.KKK..........KKK.',
    'KGPKK..KKKK..KKPGK',
    'KGPGGKKDGGDKKGGPGK',
    'KGGGGDGGDDGGDGGGGK',
    'KGGGLGGGGGGGGLGGGK',
    'KGGGGKKGGGGKKGGGGK',
    'KGGGKWKKGGKWKKGGGK',
    'KGGGKKKKGGKKKKGGGK',
    'KGPPGGWWNNWWGGPPGK',
    '.KGGGLWWKKWWLGGGK.',
    '..KKGGGGWWGGGGKKK.',
    '..KGGDWWWWWWDDGGDK',
    '..KGGLWWWWWWLGGGK.',
    '..KGGGWWWWWWGGGK..',
    '...KKDWWWWWWDDK...',
    '....KWWKKKKWWK....',
    '....KKKK..KKKK....',
    '..................'
  ];

  const LUNA_HAPPY = [
    '.KKK..........KKK.',
    'KGPKK..KKKK..KKPGK',
    'KGPGGKKDGGDKKGGPGK',
    'KGGGGDGGDDGGDGGGGK',
    'KGGGLGGGGGGGGLGGGK',
    'KGGGGKKGGGGKKGGGGK',
    'KGGGKGGKGGKGGKGGGK',
    'KPPGGGGGGGGGGGGPPK',
    'KPPPGGWWNNWWGGPPPK',
    '.KGGGLWKKKKWLGGGK.',
    '..KKGGGWMMWGGGKK..',
    '..KGGDWWWWWWDDGGK.',
    '..KGGLWWWWWWLGGGK.',
    '..KGGGWWWWWWGGGKK.',
    '..KGGDWWWWWWDDGKDK',
    '...KKKWWWWWWKKKDK.',
    '...KWWK.KK.KWWKK..',
    '...KKKK....KKKK...'
  ];

  const LUNA_DIZZY = [
    '..................',
    'KKK............KKK',
    'KGPKK..KKKK..KKPGK',
    'KGPGGKKDGGDKKGGPGK',
    'KGGGGDGGDDGGDGGGGK',
    'KGGKGKGGGGGGKGKGGK',
    'KGGGKKGGGGGGKKGGGK',
    'KGGKGKGGGGGGKGKGGK',
    'KGPPGGWWNNWWGGPPGK',
    '.KGGGLWKKKKWLGGGK.',
    '..KKGGGGWWGGGGKK..',
    '..KGGDWWWWWWDDGGK.',
    '..KGGLWWWWWWLGGGK.',
    '..KGGGWWWWWWGGGKK.',
    '..KGGDWWWWWWDDGKDK',
    '...KKKWWWWWWKKKDK.',
    '...KWWK.KK.KWWKK..',
    '...KKKK....KKKK...'
  ];

  // Fix nose symmetry on LUNA_IDLE_0 / 1 / RUN_0 / 1 so mouth uses K/N instead of M
  const fixMouth = (rows) => rows.map((r, i) => (i === 8 || i === 9) ? r.replaceAll('M', 'N') : r);

  // Milo sprites: 18 x 18 (same charming proportions with ginger/orange tabby palette)
  const toMilo = (rows) => rows.map((r) => r
    .replaceAll('G', 'O')
    .replaceAll('D', 'T')
    .replaceAll('L', 'Y')
    .replaceAll('WWWWWW', 'CCCCCC')
  );

  // Hand-polish Milo's cream cheek muzzle so he reads distinctly orange-and-white!
  const MILO_IDLE_0 = toMilo(fixMouth(LUNA_IDLE_0));
  const MILO_IDLE_1 = toMilo(fixMouth(LUNA_IDLE_1));
  const MILO_RUN_0 = toMilo(fixMouth(LUNA_RUN_0));
  const MILO_RUN_1 = toMilo(fixMouth(LUNA_RUN_1));
  const MILO_HAPPY = toMilo(LUNA_HAPPY);
  const MILO_DIZZY = toMilo(LUNA_DIZZY);

  // Kuro (Lucky Black Cat): sleek charcoal/slate coat with glowing golden eyes!
  const toShadow = (rows, isDizzy) => rows.map((r, rowIdx) => {
    let out = r
      .replaceAll('G', 'k')
      .replaceAll('D', 'z')
      .replaceAll('L', 'z');
    // Glowing golden eyes on eye rows (avoid touching chest/muzzle cream)
    if (!isDizzy && rowIdx >= 5 && rowIdx <= 8) {
      out = out.replaceAll('KWKK', 'KyKK');
    }
    return out;
  });
  const SHADOW_IDLE_0 = toShadow(fixMouth(LUNA_IDLE_0), false);
  const SHADOW_IDLE_1 = toShadow(fixMouth(LUNA_IDLE_1), false);
  const SHADOW_RUN_0 = toShadow(fixMouth(LUNA_RUN_0), false);
  const SHADOW_RUN_1 = toShadow(fixMouth(LUNA_RUN_1), false);
  const SHADOW_HAPPY = toShadow(LUNA_HAPPY, false);
  const SHADOW_DIZZY = toShadow(LUNA_DIZZY, true);

  // 毛毛 (長毛灰色英短貓): plush round blue-grey head, wide fluffy silver-grey cheeks & chest ruff, warm amber eyes
  const toGreyBSH = (rows, isDizzy, isHappy) => rows.map((r, rowIdx) => {
    let out = r
      .replaceAll('G', 'm')
      .replaceAll('D', 'q')
      .replaceAll('L', 'j');
    // Make head & cheeks extra fluffy and round (long-haired ruff!)
    if (rowIdx === 0) out = '.KKK..........KKK.';
    else if (rowIdx === 1) out = 'KqPKK..KKKK..KKPqK';
    else if (rowIdx === 3) out = 'KjmmmmjmmmmjmmmmjK';
    else if (rowIdx === 4) out = 'KjmmjmjmmmmjmjmmjK';
    else if (rowIdx === 8) out = isHappy ? 'KjPPjmWWNNWWmjPPjK' : 'KjPPmmWWNNWWmmPPjK';
    else if (rowIdx === 9) out = isDizzy ? 'KjjjmmWWKKWWmmjjjK' : 'KjjjmmWWKKWWmmjjjK';
    else if (rowIdx === 10) out = 'KjWWjjjWWWWjjjWWjK';
    else if (rowIdx === 11) out = 'KjqWWWWWWWWWWWWqjK';
    else if (rowIdx === 12) out = '.KmjWWWWWWWWWWjmK.';
    else if (rowIdx === 13) out = '.KmmjWWWWWWWWjmmK.';
    else if (rowIdx === 14) out = '.KmmqWWWWWWWWqmqqK';
    else if (rowIdx === 15) out = '..KKKWWWWWWWWKKqK.';
    // Warm amber-gold British Shorthair eyes on non-dizzy, non-happy frames
    if (!isDizzy && !isHappy && rowIdx >= 5 && rowIdx <= 7) {
      out = out.replaceAll('KWKK', 'KoKK');
    }
    return out;
  });
  const MAINE_IDLE_0 = toGreyBSH(fixMouth(LUNA_IDLE_0), false, false);
  const MAINE_IDLE_1 = [
    '..................',
    '.KKK..........KKK.',
    'KqPKK..KKKK..KKPqK',
    'KqmqqKKmmmmKKqqmqK',
    'KjmmmmjmmmmjmmmmjK',
    'KjmmjmjmmmmjmjmmjK',
    'KmmmmKKKKmmKKKKmmK',
    'KmmmKyoKKmmKyoKmmK',
    'KmmmmKKKKmmKKKKmmK',
    'KjPPmmWWNNWWmmPPjK',
    'KjjjmmWWKKWWmmjjjK',
    'KjWWjjjWWWWjjjWWjK',
    'KjqWWWWWWWWWWWWqjK',
    '.KmjWWWWWWWWWWjmK.',
    '.KmmqWWWWWWWWqmqqK',
    '..KKKWWWWWWWWKKqK.',
    '...KjjK.KK.KjjK...',
    '...KKKK....KKKK...'
  ];
  const MAINE_RUN_0 = toGreyBSH(fixMouth(LUNA_RUN_0), false, false);
  const MAINE_RUN_1 = toGreyBSH(fixMouth(LUNA_RUN_1), false, false);
  const MAINE_HAPPY = toGreyBSH(LUNA_HAPPY, false, true);
  const MAINE_DIZZY = toGreyBSH(LUNA_DIZZY, true, false);

  // 麻糬 (三色花曼基貓): crisp white base coat + orange patch (left) + black patch (right), stubby legs!
  const MUNCHKIN_IDLE_0 = [
    '..................',
    '..................',
    '.KKK..........KKK.',
    'KOPKK..KKKK..KKzkK',
    'KOOTOKKWWWWKKzzkkK',
    'KOTTOWWWWWWWWkkzkK',
    'KOOOWKKWWWWKKWzkkK',
    'KWWWKWKKWWKWKKWkkK',
    'KWWWKKKKWWKKKKWWWK',
    'KPPWWWWWNNWWWWWPPK',
    '.KOWWWWWKKWWWWzkK.',
    '.KKOTWWWWWWWWkkKK.',
    'KOOTWWWWWWWWWWzzkK',
    'KOOOWWWWWWWWWWWzkK',
    'KOTWWWWWWWWWWWWkkK',
    '.KKKWWWWWWWWWWKKK.',
    '..KWWKK....KKWWK..',
    '..KKKK......KKKK..'
  ];
  const MUNCHKIN_IDLE_1 = [
    '..................',
    '..................',
    '..................',
    '.KKK..........KKK.',
    'KOPKK..KKKK..KKzkK',
    'KOOTOKKWWWWKKzzkkK',
    'KOTTOWWWWWWWWkkzkK',
    'KOOOWKKWWWWKKWzkkK',
    'KWWWKWKKWWKWKKWkkK',
    'KWWWKKKKWWKKKKWWWK',
    'KPPWWWWWNNWWWWWPPK',
    '.KOWWWWWKKWWWWzkK.',
    '.KKOTWWWWWWWWkkKK.',
    'KOOTWWWWWWWWWWzzkK',
    'KOTWWWWWWWWWWWWkkK',
    '.KKKWWWWWWWWWWKKK.',
    '..KWWKK....KKWWK..',
    '..KKKK......KKKK..'
  ];
  const MUNCHKIN_RUN_0 = [
    '..................',
    '..................',
    '.KKK..........KKK.',
    'KOPKK..KKKK..KKzkK',
    'KOOTOKKWWWWKKzzkkK',
    'KOTTOWWWWWWWWkkzkK',
    'KOOOWKKWWWWKKWzkkK',
    'KWWWKWKKWWKWKKWkkK',
    'KWWWKKKKWWKKKKWWWK',
    'KPPWWWWWNNWWWWWPPK',
    '.KOWWWWWKKWWWWzkK.',
    '.KKOTWWWWWWWWkkKK.',
    'KOOTWWWWWWWWWWzzkK',
    'KOTWWWWWWWWWWWWkkK',
    '.KKKWWWWWWWWWWKKK.',
    '.KWWKKK....KKKWWK.',
    '.KKKK........KKKK.',
    '..................'
  ];
  const MUNCHKIN_RUN_1 = [
    '..................',
    '..................',
    '.KKK..........KKK.',
    'KOPKK..KKKK..KKzkK',
    'KOOTOKKWWWWKKzzkkK',
    'KOTTOWWWWWWWWkkzkK',
    'KOOOWKKWWWWKKWzkkK',
    'KWWWKWKKWWKWKKWkkK',
    'KWWWKKKKWWKKKKWWWK',
    'KPPWWWWWNNWWWWWPPK',
    '.KOWWWWWKKWWWWzkK.',
    '.KKOTWWWWWWWWkkKK.',
    'KOOTWWWWWWWWWWzzkK',
    'KOTWWWWWWWWWWWWkkK',
    '.KKKWWWWWWWWWWKKK.',
    '...KWWKKKKKKWWK...',
    '...KKKK....KKKK...',
    '..................'
  ];
  const MUNCHKIN_HAPPY = [
    '..................',
    '..................',
    '.KKK..........KKK.',
    'KOPKK..KKKK..KKzkK',
    'KOOTOKKWWWWKKzzkkK',
    'KOTTOWWWWWWWWkkzkK',
    'KOOOWKKWWWWKKWzkkK',
    'KWWWKWWKWWKWWKWkkK',
    'KPPWWWWWWWWWWWWPPK',
    'KPPPWWWWNNWWWWPPPK',
    '.KOWWWWWKKWWWWzkK.',
    '.KKOTWWWWWWWWkkKK.',
    'KOOTWWWWWWWWWWzzkK',
    'KOOOWWWWWWWWWWWzkK',
    'KOTWWWWWWWWWWWWkkK',
    '.KKKWWWWWWWWWWKKK.',
    '..KWWKK....KKWWK..',
    '..KKKK......KKKK..'
  ];
  const MUNCHKIN_DIZZY = [
    '..................',
    '..................',
    '.KKK..........KKK.',
    'KOPKK..KKKK..KKzkK',
    'KOOTOKKWWWWKKzzkkK',
    'KOTTOWWWWWWWWkkzkK',
    'KWWKWKWWWWWWKWKzkK',
    'KWWWKKWWWWWWKKWkkK',
    'KWWKWKWWWWWWKWKWWK',
    'KPPWWWWWNNWWWWWPPK',
    '.KOWWWWWKKWWWWzkK.',
    '.KKOTWWWWWWWWkkKK.',
    'KOOTWWWWWWWWWWzzkK',
    'KOOOWWWWWWWWWWWzkK',
    'KOTWWWWWWWWWWWWkkK',
    '.KKKWWWWWWWWWWKKK.',
    '..KWWKK....KKWWK..',
    '..KKKK......KKKK..'
  ];

  // Peaceful sleeping pose: replace upper eye rows with fur & keep crisp closed eyelid line
  const toSleep = (rows, furChar, isMunchkin) => rows.map((r, rowIdx) => {
    const startRow = isMunchkin ? 6 : 5;
    if (rowIdx === startRow) {
      return r.replaceAll('KK', furChar + furChar);
    }
    if (rowIdx === startRow + 1) {
      return r
        .replaceAll('KWKK', furChar.repeat(4))
        .replaceAll('KyKK', furChar.repeat(4))
        .replaceAll('KyoK', furChar.repeat(4));
    }
    if (rowIdx === startRow + 2) {
      // Sleek horizontal closed eyelid line
      return isMunchkin ? 'KWWWWKKWWWWKKWWWWK' : r;
    }
    return r;
  });
  const LUNA_SLEEP = toSleep(fixMouth(LUNA_IDLE_0), 'G', false);
  const MILO_SLEEP = toSleep(MILO_IDLE_0, 'O', false);
  const SHADOW_SLEEP = toSleep(SHADOW_IDLE_0, 'k', false);
  const MAINE_SLEEP = toSleep(MAINE_IDLE_0, 'm', false);
  const MUNCHKIN_SLEEP = toSleep(MUNCHKIN_IDLE_0, 'W', true);

  // Accessories
  // Bow: 10 x 6 (sits near top-left ear)
  const ACC_BOW = [
    '.KKK..KKK.',
    'KMQQKKQQMK',
    'KMMQMMQMMK',
    'KMQQMMQQMK',
    'KMMK..KMMK',
    '.KK....KK.'
  ];

  // Crown: 10 x 7 (sits centered between ears)
  const ACC_CROWN = [
    '.K..KK..K.',
    'KSK.KS.KSK',
    'KSSKSSKSSK',
    'KSMSSSSESK',
    'KSASSSSASK',
    'KAAAAAAAAK',
    '.KKKKKKKK.'
  ];

  // Y2K Pixel Shades: 14 x 5 (centered across eyes row)
  const ACC_SHADES = [
    'KKKKKKKKKKKKKK',
    'KWKEEKKEKKEEKW',
    'KKEEKKWWKKEEKK',
    '.KKKKK..KKKKK.',
    '..KKK....KKK..'
  ];

  // Falling Items: 16 x 16
  // Chicken jerky
  const ITEM_CHICKEN = [
    '................',
    '.........KKKK...',
    '.......KKHJJBK..',
    '......KHHJJJJBK.',
    '.....KHJJJHHJBK.',
    '....KJJJBBJJJBK.',
    '...KJJHJJJJBBK..',
    '..KJJJJBBHJJBK..',
    '..KJJHJJJJJBK...',
    '.KJJJJBBJJBK....',
    '.KJJHJJJJBK.....',
    '.KJJJJBBBK......',
    '..KBBJJBK.......',
    '...KKKKK........',
    '................',
    '................'
  ];

  // Salmon slice (bright coral-orange with crisp white marbling)
  const ITEM_SALMON = [
    '................',
    '....KKKKKKKK....',
    '..KKHFFFFFFHKK..',
    '.KHFFWFFFFWFFHK.',
    '.KFFWFFFFWFFFFK.',
    'KFFWFFFFWFFFFWFK',
    'KFIWFFFWIFFFFWFK',
    'KFFWFFFFWFFFWIWK',
    'KFFFWFFFFWFFFFFK',
    '.KFFWFFFFWFFFFK.',
    '.KHFFWFFFFWFFHK.',
    '..KKHFFFFFFHKK..',
    '....KBBBBBBK....',
    '.....KKKKKK.....',
    '................',
    '................'
  ];

  // Golden Cylindrical Cat Food Tin Can (pull-tab lid + ribbed body + fish label)
  const ITEM_GOLDEN = [
    '....KKKKKKKK....',
    '..KKLLWWWWSSKK..',
    '.KLSSKKKKWWSSAK.',
    '.KLSSKAAKWWSSAK.',
    '.KLLSWWWWWWSSAK.',
    '.KKAAKKKKKKAAKK.',
    '.KWWSSSSSSSSAAK.',
    '.KWWSMMMMMMMAAK.',
    '.KWWSMMMWMWMAAK.',
    '.KWWSMWWWWWWAAK.',
    '.KWWSMMMWMWMAAK.',
    '.KWWSMMMMMMMAAK.',
    '.KWWSSSSSSSSAAK.',
    '.KAAASSSSSSAAAK.',
    '..KKAAAAAAAAKK..',
    '....KKKKKKKK....'
  ];

  // Purple Onion (hazard -10, stun)
  const ITEM_ONION = [
    '.......KK.......',
    '......KEEK......',
    '......KVEK......',
    '.....KKRRKK.....',
    '....KRURRURK....',
    '...KRUURRUURK...',
    '..KRURRURRURRK..',
    '..KRUURWWUURRK..',
    '..KRUURWURURRK..',
    '..KRURRURRURRK..',
    '...KRUURRUURK...',
    '...KUUUUUUUUK...',
    '....KKUUUUUKK...',
    '.....KKKKKK.....',
    '................',
    '................'
  ];

  // Chocolate Bar (hazard -10, stun)
  const ITEM_CHOCOLATE = [
    '................',
    '...KKKKKKKKKK...',
    '..KXXZXXXXZXXK..',
    '..KXZXXZZXXZXK..',
    '..KZZZZZZZZZZK..',
    '..KXXZXXXXZXXK..',
    '..KXZXXZZXXZXK..',
    '..KZZZZZZZZZZK..',
    '..KMMMMMMMMMMK..',
    '..KMQQQQQQQQMK..',
    '..KWWNNNNNNWWK..',
    '..KMMMMMMMMMMK..',
    '..KMQQQQQQQQMK..',
    '...KKKKKKKKKK...',
    '................',
    '................'
  ];

  // Fuzzy Hairball (hazard -5, slow)
  const ITEM_HAIRBALL = [
    '................',
    '.....KK..KK.....',
    '...KKfhKKhfKK...',
    '..KfhfhhhhfhfK..',
    '.KhhhhfhhfhhhhK.',
    'KKhfhhKhhKhhfhKK',
    '.KhfhhhKKhhhfhhK',
    '.KhhfhhhhhhfhhKK',
    'KKfhhKhhhhKhhfK.',
    '.KhfhhfhhfhhfhK.',
    '..KhhhfhhfhhhK..',
    '..KKfhhhhhhfKK..',
    '....KhfKKfhK....',
    '.....KK..KK.....',
    '................',
    '................'
  ];

  // UI Icons
  // Heart: 11 x 10
  const ICON_HEART = [
    '..KKK.KKK..',
    '.KMMMKMMMK.',
    'KMQWMMMMMMK',
    'KMQMMMMMMMK',
    'KMMMMMMMMMK',
    '.KMMMMMMMK.',
    '..KMMMMMK..',
    '...KMMMK...',
    '....KMK....',
    '.....K.....'
  ];

  // Half-filled Heart (11 x 10 — left lit pink, right empty gray)
  const ICON_HEART_HALF = [
    '..KKK.KKK..',
    '.KMMMKGGGK.',
    'KMQWMKGGGGK',
    'KMQMMKGGGGK',
    'KMMMMKGGGGK',
    '.KMMMKGGGK.',
    '..KMMKGGK..',
    '...KMKGK...',
    '....KKK....',
    '.....K.....'
  ];

  // Blue Extra Heart (11 x 10 — for SR/SSR LV.3 bonus hearts)
  const ICON_HEART_BLUE = [
    '..KKK.KKK..',
    '.KaaaKaaaK.',
    'KawWaaaaaK.',
    'Kawaaaaaa2K',
    'Kaaaaaaaa2K',
    '.Kaaaaaa2K.',
    '..Kaaaa2K..',
    '...Kaa2K...',
    '....K2K....',
    '.....K.....'
  ];

  // Blue Half Extra Heart (11 x 10 — left lit blue, right empty gray)
  const ICON_HEART_BLUE_HALF = [
    '..KKK.KKK..',
    '.KaaaKGGGK.',
    'KawWaKGGGGK',
    'KawaaKGGGGK',
    'Kaaa2KGGGGK',
    '.Kaa2KGGGK.',
    '..Ka2KGGK..',
    '...K2KGK...',
    '....KKK....',
    '.....K.....'
  ];

  // Comic/Pixel Anger Mark (💢): 11 x 11
  const ICON_ANGER = [
    '..K.....K..',
    '.KvK...KvK.',
    '.KvK...KvK.',
    'KKvKKKKKvKK',
    'KvvW...WvvK',
    '.KK.....KK.',
    'KvvW...WvvK',
    'KKvKKKKKvKK',
    '.KvK...KvK.',
    '.KvK...KvK.',
    '..K.....K..'
  ];

  // Dried fish (小魚乾): 16 x 10
  const ICON_FISH = [
    '........KKK.....',
    '..KK..KKbbbKK...',
    '.KdbKKbbssbbbK..',
    'KdbbdbsbssbbKWK.',
    'KdbbbsssssbbbKK.',
    'KdbbdbsbssbbbbbK',
    '.KdbKKbbssbbbKK.',
    '..KK..KKdddKK...',
    '........KKK.....',
    '................'
  ];

  // 4-point Y2K sparkle star: 9 x 9
  const ICON_STAR = [
    '....K....',
    '...KSK...',
    '...KSK...',
    '.KKWSWKK.',
    'KSSSSSSSK',
    '.KKWSWKK.',
    '...KSK...',
    '...KSK...',
    '....K....'
  ];

  // Speaker icons: 12 x 12
  const ICON_SOUND_ON = [
    '.....KK.....',
    '....KSK..K..',
    '...KSSK...K.',
    '.KKSSSK.K..K',
    'KSSSSSK..K.K',
    'KSSSSSK..K.K',
    'KSSSSSK..K.K',
    '.KKSSSK.K..K',
    '...KSSK...K.',
    '....KSK..K..',
    '.....KK.....',
    '............'
  ];

  const ICON_SOUND_OFF = [
    '.....KK.....',
    '....KGGK....',
    '...KGGK.K..K',
    '.KKGGGK..KK.',
    'KGGGGGK..KK.',
    'KGGGGGK.K..K',
    'KGGGGGK.....',
    '.KKGGGK.....',
    '...KGGK.....',
    '....KGGK....',
    '.....KK.....',
    '............'
  ];

  // Outfits (torso overlays for rows ~10..15 of 18x18 cats)
  // Pastel pink & white sailor uniform: 16 x 6
  const OUTFIT_SAILOR = [
    '.KKKKKKKKKKKKKK.',
    'KMMMWWWNNWWWMMMK',
    'KWWWWWMNNMWWWWWK',
    'KWWWWWWKKWWWWWWK',
    '.KMMMWWWWWWMMMK.',
    '.KKKKKKKKKKKKKK.'
  ];

  // Coral-red superhero cape with golden clasp: 18 x 7
  const OUTFIT_CAPE = [
    '..KKKKSSSSSSKKKK..',
    '.KccccKSSSSKccccK.',
    '.KcccrK....KrcccK.',
    'KcccrK......KrcccK',
    'KccrK........KrccK',
    'KrrK..........KrrK',
    '.KK............KK.'
  ];

  // Y2K periwinkle streetwear hoodie with electric lime & star: 16 x 6
  const OUTFIT_HOODIE = [
    '.KKKKKKKKKKKKKK.',
    'KppupptEEtppuppK',
    'KppppppSSppppppK',
    'KppEppSSSSppEppK',
    '.KttpppSSpppttK.',
    '.KKKKKKKKKKKKKK.'
  ];

  // Pixel Bomb (major hazard -80+, drains Turbo, stuns; immune to Rush/Turbo!)
  const ITEM_BOMB = [
    '..........WSO...',
    '.........OSOS...',
    '........KK.O....',
    '......KKKKKK....',
    '....KKddddddKK..',
    '...KdGGddddddKK.',
    '..KdGWKKdKKKddK.',
    '..KdGKKvvvvKKdK.',
    '..KdKKvvWWvvKKK.',
    '..KdKKvvWWvvKKK.',
    '..KKdKKvvvvKKKK.',
    '...KKddKKKKKKK..',
    '....KKKKKKKKK...',
    '.....KKKKKKK....',
    '................',
    '................'
  ];

  // Blazing Chili Pepper (aimed fast-dive hazard -35, short stun)
  const ITEM_CHILI = [
    '..........KKK...',
    '.........KEEVK..',
    '........KVVKK...',
    '.......KKEEVK...',
    '......KvvvrrK...',
    '.....KvvWWvrrK..',
    '....KvvWvvvrrK..',
    '...KvvWvvvrrK...',
    '...KvvWvvrrK....',
    '..KvvvWvvrrK....',
    '..KvvvvrrKK.....',
    '..KvvvrrK.......',
    '...KvvrrK.......',
    '...KvrrK........',
    '....KKK.........',
    '................'
  ];

  // --- v6 New Headwear (7 sprites -> 10 total) ---
  // Catnip Sprout Leaf: 8 x 7
  const ACC_LEAF = [
    '.KK..KK.',
    'KggKKVgK',
    'KEgKKgEK',
    '.KVKVVK.',
    '...KK...',
    '...VK...',
    '..KKKK..'
  ];

  // Painter Beret: 12 x 6
  const ACC_BERET = [
    '.....KK.....',
    '...KKccKK...',
    '.KKccccccKK.',
    'KccWWccccccK',
    'KrrrrccrrrrK',
    '.KKKKKKKKKK.'
  ];

  // Daisy Flower: 8 x 8
  const ACC_FLOWER = [
    '..KKKK..',
    '.KWWWWK.',
    'KWKSSKWK',
    'KWSeeSWK',
    'KWKSSKWK',
    '.KWWWWK.',
    '..KggK..',
    '...KK...'
  ];

  // Y2K Cyber Headphones: 18 x 7
  const ACC_HEADPHONES = [
    '..KKKKKKKKKKKKKK..',
    '.KaaWWWWWWWWWWaaK.',
    'KaaK..........KaaK',
    'KMMK..........KMMK',
    'KMQK..........KMQK',
    'KMMK..........KMMK',
    '.KK............KK.'
  ];

  // Starry Witch Hat: 14 x 8
  const ACC_WITCH = [
    '......KK......',
    '.....KUKK.....',
    '....KUSUK.....',
    '...KUUUURK....',
    '..KUUUUUURK...',
    '.KKSSSMSSSKK..',
    'KUUUUUUUURRRK.',
    '.KKKKKKKKKKKK.'
  ];

  // Angelic Halo: 14 x 6
  const ACC_HALO = [
    '...KKKKKKKK...',
    'KKKSSWWWWSSKKK',
    'KwKeeeeeeeeKwK',
    'KwwKKSSSSKKwwK',
    '.KK.KKKKKK.KK.',
    '..............'
  ];

  // Diamond Prism Tiara: 14 x 7
  const ACC_TIARA = [
    '......KK......',
    '.KK..KaaK..KK.',
    'KllKKaWWaKKllK',
    'KMMlKWWWWKlMMK',
    'KSQSSSSSSSQSSK',
    'KAAAAWWWWAAAAK',
    '.KKKKKKKKKKKK.'
  ];

  // --- v6 New Outfits (7 sprites -> 10 total) ---
  // Striped Warm Scarf: 16 x 6
  const OUTFIT_SCARF = [
    '.KKKKKKKKKKKKKK.',
    'KccCCccCCccCCccK',
    'KCCccCCccCCccCCK',
    '.KKKKKccCCKKKKK.',
    '.....KccCCK.....',
    '.....KKKKKK.....'
  ];

  // Mint Cafe Apron: 16 x 6
  const OUTFIT_APRON = [
    '.KKKKKKKKKKKKKK.',
    'KggWWggMMggWWggK',
    'KWWWWWWMMWWWWWWK',
    'KWWWWggWWggWWWWK',
    '.KWWWWWWWWWWWWK.',
    '.KKKKKKKKKKKKKK.'
  ];

  // Denim Overalls: 16 x 6
  const OUTFIT_OVERALLS = [
    '.KKKKKKKKKKKKKK.',
    'KnSSnnnnnnnnSSnK',
    'KnnannnnnnnnannK',
    'KnnnnnaWWannnnnK',
    '.KnnnnnnnnnnnnK.',
    '.KKKKKKKKKKKKKK.'
  ];

  // Lucky Bell Collar: 16 x 6
  const OUTFIT_BELL = [
    '.KKKKKKKKKKKKKK.',
    'KccWWccKKccWWccK',
    'KrrccKSSWWSKccrK',
    '.KKKKKSAAASKKKK.',
    '......KSSSK.....',
    '.......KKK......'
  ];

  // Sakura Kimono: 16 x 6
  const OUTFIT_KIMONO = [
    '.KKKKKKKKKKKKKK.',
    'KllQWlWWWWlWQllK',
    'KllQlWWllWWlQllK',
    'KSSASSSMMSSSASAK',
    '.KllQlWWWWlQllK.',
    '.KKKKKKKKKKKKKK.'
  ];

  // Fluffy Angel Wings: 18 x 7
  const OUTFIT_ANGEL = [
    'KKKKK.KKKKKK.KKKKK',
    'KwwWKKSWaaWSKKWwwK',
    'KwWWKKaWWWWaKKWWwK',
    'KKwWKKWWWWWWKKWwKK',
    '.KwwKKaWSSWaKKwwK.',
    '.KKK..KKKKKK..KKK.',
    '..K............K..'
  ];

  // Galaxy Cyber-Idol Jacket: 18 x 7
  const OUTFIT_GALAXY = [
    'KKKKKKKKKKKKKKKKKK',
    'KiieiaKSSMMKiaeiiK',
    'KiiKKiKWWWWKiKKiiK',
    'KaaKKiKeaMlKiKKaaK',
    'KiiKKaiKSSKiaKKiiK',
    '.KKKKKKiiiiKKKKKK.',
    '....KKKKKKKKKK....'
  ];

  // 16x16 Pixel Wardrobe Cabinet (replaces dress emoji)
  const ICON_WARDROBE = [
    '.KKKKKKKKKKKKKK.',
    'KHHHHHHHHHHHHHHK',
    'KJJJJJJKKJJJJJJK',
    'KJHYYJJKKJJYYHJK',
    'KJYJJJJKKJJJJYJK',
    'KJJJJJJKKJJJJJJK',
    'KJJJJJSKKSJJJJJK',
    'KJJJJJSKKSJJJJJK',
    'KJJJJJJKKJJJJJJK',
    'KJJJJJJKKJJJJJJK',
    'KKKKKKKKKKKKKKKK',
    'KBBBBBBBBBBBBBBK',
    'KBBBBBBSSBBBBBBK',
    'KBBBBBBBBBBBBBBK',
    'KKKKKKKKKKKKKKKK',
    '.KK..........KK.'
  ];

  // 16x16 Retro Pixel Gacha Capsule Machine
  const ICON_GACHA = [
    '...KKKKKKKKKK...',
    '..KwwwwWWwwwwK..',
    '.KwWWwSSwMMwWWK.',
    '.KwWwSSAAwMMwwK.',
    '.KwwaawEEwQQwwK.',
    '.KwMMwaaSSaawwK.',
    '.KQQwMMwwEEwQQK.',
    '..KKKKKKKKKKKK..',
    '..KMMMMMMMMMMK..',
    '..KMMMQQKKMMMK..',
    '..KMMQQKSSKMMK..',
    '..KMMMQQKKMMMK..',
    '..KMMKKKKKKMMK..',
    '..KMMKWWWWKMMK..',
    '..KMMMMMMMMMMK..',
    '.KKKKKKKKKKKKKK.'
  ];

  // 16x16 Cat Toy: Catnip Herb Pouch (貓草)
  const TOY_CATNIP = [
    '....KK....KK....',
    '...KEEK..KEEK...',
    '..KEgEKKKEgEEK..',
    '..KEgVEEEVgEEK..',
    '...KVVEEEgVKK...',
    '....KKVVVKKK....',
    '..KKMMSSSMMKK...',
    '.KCCQMMMQQCCCK..',
    '.KCCWWMMMMWCCK..',
    '.KCgCEgEEVgCCK..',
    '.KCggEEVVggCCK..',
    '.KCCgVEEEEgCCK..',
    '.KCCCgVVVgCCCK..',
    '..KCCCCCCCCCK...',
    '...KKKKKKKKK....',
    '................'
  ];

  // 16x16 Cat Toy: Silvervine Stick with Bow (木天蓼)
  const TOY_SILVERVINE = [
    '..........KK.KK.',
    '.........KEEKVEK',
    '........KKEgVVKK',
    '.......KJJHHKK..',
    '......KJJHYJK...',
    '.....KJJHYJK.KK.',
    '....KMMSSMMKKEK.',
    '...KQQMMMMQKVKK.',
    '..KJKKMSMMKJK...',
    '.KJJHYJMMHJK....',
    '.KBJJHYJJHK.....',
    '.KBJJHYJKK......',
    '..KBBJJKK.......',
    '...KKKKK........',
    '................',
    '................'
  ];

  // 16x16 Cat Toy: Teaser Wand with Feather & Star (逗貓棒)
  const TOY_TEASER = [
    '..........KKKK..',
    '.........KSSSSK.',
    '........KSWSSASK',
    '.......K.KSSSSK.',
    '......K...KKKK..',
    '.....K.....KMK..',
    '....K.....KMQMK.',
    '...K.....KMMQQK.',
    '..KJK...KaaMQMK.',
    '.KJJHK..KaaMMK..',
    '.KBJJK...KaQK...',
    '.KBJJK....KK....',
    '..KBBK..........',
    '..KKKK..........',
    '................',
    '................'
  ];

  // Spoiled Bad Can Trap (16x16 — crooked dented toxic can w/ green stink fumes & red X!)
  const ITEM_BAD_CAN = [
    '..E...E...g.....',
    '...E...g...E....',
    '....KKKKKKKK....',
    '..KKhhUUUUhhKK..',
    '.KhUUUUhhUUhVhK.',
    '.KKVVKKKKKKVVKK.',
    '.KhhhUUUUUUUhKK.',
    '.KhUgvvvvvvgUhK.',
    '.KhUgvWvvWvUhKK.',
    '.KhUgvvWWvvUhKK.',
    '.KhUgvWvvWvUhKK.',
    '.KhUgvvvvvvgUhK.',
    '.KhhhUUUUUUUhKK.',
    '.KVhUUUUUUUUhVK.',
    '..KKhhhhhhhhKK..',
    '....KKKKKKKK....'
  ];

  // SSR Back Wing 1: 熾天使光翼 (24x12 — symmetrical feathered white/ice-cyan/gold)
  const WING_SERAPH = [
    '.KKKKKK..........KKKKKK.',
    'KWWWWSSK........KSSWWWWK',
    'KWWwwwWSK......KSWwwwWWK',
    'KWWwaaWSK......KSWaawWWK',
    '.KKWwaWWK......KWWawWKK.',
    '..KWWwwWK......KWwwWWK..',
    '..KWWwaWK......KWawWWK..',
    '...KWWSSK......KSSWWK...',
    '...KKwWAK......KAWwKK...',
    '....KWWK........KWWK....',
    '.....KK..........KK.....',
    '........................'
  ];

  // SSR Back Wing 2: 暗夜幻彩魔翼 (24x12 — symmetrical scalloped obsidian/violet/neon-pink/gold)
  const WING_DEMON = [
    'KKKKKK............KKKKKK',
    'KMSkkkKK........KKkkkSMK',
    'KkvUUzzkK......KkzzUUvkK',
    'KkkvUUzzK......KzzUUvkkK',
    '.KKkkMzKK......KKzMkkKK.',
    '..KkvUUzK......KzUUvkK..',
    '..KKkMzKK......KKzMkKK..',
    '...KMSKK........KKSMK...',
    '....KK............KK....',
    '........................',
    '........................',
    '........................'
  ];

  // Align Luna's idle/run frames cleanly
  const RAW_GRIDS = {
    luna_idle_0: fixMouth(LUNA_IDLE_0),
    luna_idle_1: fixMouth(LUNA_IDLE_1),
    luna_run_0: fixMouth(LUNA_RUN_0),
    luna_run_1: fixMouth(LUNA_RUN_1),
    luna_happy: LUNA_HAPPY,
    luna_dizzy: LUNA_DIZZY,
    luna_sleep: LUNA_SLEEP,
    milo_idle_0: MILO_IDLE_0,
    milo_idle_1: MILO_IDLE_1,
    milo_run_0: MILO_RUN_0,
    milo_run_1: MILO_RUN_1,
    milo_happy: MILO_HAPPY,
    milo_dizzy: MILO_DIZZY,
    milo_sleep: MILO_SLEEP,
    shadow_idle_0: SHADOW_IDLE_0,
    shadow_idle_1: SHADOW_IDLE_1,
    shadow_run_0: SHADOW_RUN_0,
    shadow_run_1: SHADOW_RUN_1,
    shadow_happy: SHADOW_HAPPY,
    shadow_dizzy: SHADOW_DIZZY,
    shadow_sleep: SHADOW_SLEEP,
    maine_idle_0: MAINE_IDLE_0,
    maine_idle_1: MAINE_IDLE_1,
    maine_run_0: MAINE_RUN_0,
    maine_run_1: MAINE_RUN_1,
    maine_happy: MAINE_HAPPY,
    maine_dizzy: MAINE_DIZZY,
    maine_sleep: MAINE_SLEEP,
    munchkin_idle_0: MUNCHKIN_IDLE_0,
    munchkin_idle_1: MUNCHKIN_IDLE_1,
    munchkin_run_0: MUNCHKIN_RUN_0,
    munchkin_run_1: MUNCHKIN_RUN_1,
    munchkin_happy: MUNCHKIN_HAPPY,
    munchkin_dizzy: MUNCHKIN_DIZZY,
    munchkin_sleep: MUNCHKIN_SLEEP,
    acc_bow: ACC_BOW,
    acc_leaf: ACC_LEAF,
    acc_beret: ACC_BERET,
    acc_flower: ACC_FLOWER,
    acc_headphones: ACC_HEADPHONES,
    acc_crown: ACC_CROWN,
    acc_shades: ACC_SHADES,
    acc_witch: ACC_WITCH,
    acc_halo: ACC_HALO,
    acc_tiara: ACC_TIARA,
    outfit_sailor: OUTFIT_SAILOR,
    outfit_scarf: OUTFIT_SCARF,
    outfit_apron: OUTFIT_APRON,
    outfit_overalls: OUTFIT_OVERALLS,
    outfit_bell: OUTFIT_BELL,
    outfit_cape: OUTFIT_CAPE,
    outfit_hoodie: OUTFIT_HOODIE,
    outfit_kimono: OUTFIT_KIMONO,
    outfit_angel: OUTFIT_ANGEL,
    outfit_galaxy: OUTFIT_GALAXY,
    wing_seraph: WING_SERAPH,
    wing_demon: WING_DEMON,
    item_chicken: ITEM_CHICKEN,
    item_salmon: ITEM_SALMON,
    item_golden: ITEM_GOLDEN,
    item_bad_can: ITEM_BAD_CAN,
    item_onion: ITEM_ONION,
    item_chocolate: ITEM_CHOCOLATE,
    item_hairball: ITEM_HAIRBALL,
    item_bomb: ITEM_BOMB,
    item_chili: ITEM_CHILI,
    icon_heart: ICON_HEART,
    icon_heart_half: ICON_HEART_HALF,
    icon_heart_blue: ICON_HEART_BLUE,
    icon_heart_blue_half: ICON_HEART_BLUE_HALF,
    icon_anger: ICON_ANGER,
    icon_fish: ICON_FISH,
    icon_star: ICON_STAR,
    icon_sound_on: ICON_SOUND_ON,
    icon_sound_off: ICON_SOUND_OFF,
    icon_wardrobe: ICON_WARDROBE,
    icon_gacha: ICON_GACHA,
    toy_catnip: TOY_CATNIP,
    toy_silvervine: TOY_SILVERVINE,
    toy_teaser: TOY_TEASER
  };

  // Validate every row length matches row 0
  Object.keys(RAW_GRIDS).forEach((key) => {
    const grid = RAW_GRIDS[key];
    const w = grid[0].length;
    grid.forEach((row, idx) => {
      if (row.length !== w) {
        throw new Error(`Sprite grid "${key}" row ${idx} length ${row.length} != ${w}`);
      }
    });
  });

  // Accessory anchor offsets relative to the 18x18 cat sprite grid (10 total)
  const ACC_OFFSETS = {
    bow: { sprite: 'acc_bow', ox: 0, oy: -2, dizzyOy: -1, idle1Oy: -1 },
    leaf: { sprite: 'acc_leaf', ox: 5, oy: -5, dizzyOy: -4, idle1Oy: -4 },
    beret: { sprite: 'acc_beret', ox: 3, oy: -3, dizzyOy: -2, idle1Oy: -2 },
    flower: { sprite: 'acc_flower', ox: 1, oy: -2, dizzyOy: -1, idle1Oy: -1 },
    headphones: { sprite: 'acc_headphones', ox: 0, oy: 1, dizzyOy: 1, idle1Oy: 2 },
    crown: { sprite: 'acc_crown', ox: 4, oy: -5, dizzyOy: -4, idle1Oy: -4 },
    shades: { sprite: 'acc_shades', ox: 2, oy: 5, dizzyOy: 5, idle1Oy: 6 },
    witch: { sprite: 'acc_witch', ox: 2, oy: -6, dizzyOy: -5, idle1Oy: -5 },
    halo: { sprite: 'acc_halo', ox: 2, oy: -6, dizzyOy: -5, idle1Oy: -5 },
    tiara: { sprite: 'acc_tiara', ox: 2, oy: -6, dizzyOy: -5, idle1Oy: -5 }
  };

  // Outfit anchor offsets relative to the 18x18 cat sprite grid (10 total)
  const OUTFIT_OFFSETS = {
    sailor: { sprite: 'outfit_sailor', ox: 1, oy: 10, dizzyOy: 10, idle1Oy: 11 },
    scarf: { sprite: 'outfit_scarf', ox: 1, oy: 10, dizzyOy: 10, idle1Oy: 11 },
    apron: { sprite: 'outfit_apron', ox: 1, oy: 10, dizzyOy: 10, idle1Oy: 11 },
    overalls: { sprite: 'outfit_overalls', ox: 1, oy: 10, dizzyOy: 10, idle1Oy: 11 },
    bell: { sprite: 'outfit_bell', ox: 1, oy: 10, dizzyOy: 10, idle1Oy: 11 },
    cape: { sprite: 'outfit_cape', ox: 0, oy: 10, dizzyOy: 10, idle1Oy: 11 },
    hoodie: { sprite: 'outfit_hoodie', ox: 1, oy: 10, dizzyOy: 10, idle1Oy: 11 },
    kimono: { sprite: 'outfit_kimono', ox: 1, oy: 10, dizzyOy: 10, idle1Oy: 11 },
    angel: { sprite: 'outfit_angel', ox: 0, oy: 10, dizzyOy: 10, idle1Oy: 11 },
    galaxy: { sprite: 'outfit_galaxy', ox: 0, oy: 10, dizzyOy: 10, idle1Oy: 11 }
  };

  // SSR Back Wings anchor offsets relative to the 18x18 cat sprite grid (2 total)
  const WING_OFFSETS = {
    seraph_wings: { sprite: 'wing_seraph', ox: -3, oy: 7, dizzyOy: 7, idle1Oy: 8 },
    demon_wings: { sprite: 'wing_demon', ox: -3, oy: 7, dizzyOy: 7, idle1Oy: 8 }
  };

  const cache = {};

  function getSpriteCanvas(key) {
    if (cache[key]) return cache[key];
    const grid = RAW_GRIDS[key];
    if (!grid) return null;
    const h = grid.length;
    const w = grid[0].length;
    if (typeof document === 'undefined') {
      return { width: w, height: h, grid };
    }
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    for (let y = 0; y < h; y++) {
      const row = grid[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        const col = PALETTE[ch];
        if (col) {
          g.fillStyle = col;
          g.fillRect(x, y, 1, 1);
        }
      }
    }
    cache[key] = c;
    return c;
  }

  function draw(ctx, key, x, y, scale, flipX) {
    const spr = getSpriteCanvas(key);
    if (!spr) return;
    const s = scale || 1;
    const w = Math.round(spr.width * s);
    const h = Math.round(spr.height * s);
    const dx = Math.round(x);
    const dy = Math.round(y);
    ctx.imageSmoothingEnabled = false;
    if (flipX) {
      ctx.save();
      ctx.translate(dx + w, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(spr, 0, 0, w, h);
      ctx.restore();
    } else {
      ctx.drawImage(spr, dx, dy, w, h);
    }
  }

  const RARITY_GLOW = {
    R: '#38BDF8',
    SR: '#A855F7',
    SSR: '#FF5BB2'
  };
  const RAINBOW_COLS = ['#FF5BB2', '#FFD93D', '#B8F566', '#38BDF8', '#A855F7', '#FF9F43'];

  function drawPixelSparkle(ctx, cx, cy, r, color) {
    const px = Math.round(cx);
    const py = Math.round(cy);
    const sz = Math.max(1, Math.round(r));
    ctx.fillStyle = color;
    ctx.fillRect(px - sz, py, sz * 2 + 1, Math.max(1, Math.round(sz * 0.6)));
    ctx.fillRect(px, py - sz, Math.max(1, Math.round(sz * 0.6)), sz * 2 + 1);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(px, py, Math.max(1, Math.round(sz * 0.6)), Math.max(1, Math.round(sz * 0.6)));
  }

  function drawMiniWing(ctx, x, y, s, side, color, edgeColor, tall) {
    // Crisp pixel feather-wing flare flanking headwear or torso
    const u = Math.max(1.5, s * 0.9);
    const dir = side; // -1 left, +1 right
    ctx.fillStyle = edgeColor;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(u * 2.4), Math.round(u * 1.4));
    ctx.fillRect(Math.round(x + dir * u * 1.2), Math.round(y - u * (tall ? 2.1 : 1.3)), Math.round(u * 2.1), Math.round(u * (tall ? 2.6 : 1.8)));
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x + (dir > 0 ? 0 : u * 0.4)), Math.round(y + u * 0.2), Math.round(u * 1.8), Math.round(u * 0.9));
    ctx.fillRect(Math.round(x + dir * u * 1.4), Math.round(y - u * (tall ? 1.8 : 1.0)), Math.round(u * 1.4), Math.round(u * (tall ? 2.0 : 1.2)));
  }

  const OUTFIT_THEMES = {
    sailor:   { silk: '#FF78C4', accent: '#FFFDF0', gem: '#38BDF8', trim: '#FFD93D', flair: 'ribbons' },
    scarf:    { silk: '#E11D48', accent: '#FFF1B5', gem: '#FFD93D', trim: '#FFD93D', flair: 'tassels' },
    apron:    { silk: '#34D399', accent: '#FF78C4', gem: '#FF5BB2', trim: '#FFFDF0', flair: 'ribbons' },
    overalls: { silk: '#4F46E5', accent: '#FFD93D', gem: '#38BDF8', trim: '#FFD93D', flair: 'clasps'  },
    bell:     { silk: '#EF4444', accent: '#FFD93D', gem: '#FFD93D', trim: '#FFD93D', flair: 'tassels' },
    cape:     { silk: '#DC2626', accent: '#FFD93D', gem: '#FF5BB2', trim: '#FFD93D', flair: 'clasps'  },
    hoodie:   { silk: '#8B5CF6', accent: '#38BDF8', gem: '#B8F566', trim: '#38BDF8', flair: 'clasps'  },
    kimono:   { silk: '#FF5BB2', accent: '#FFF59D', gem: '#FFD93D', trim: '#FFD93D', flair: 'ribbons' },
    angel:    { silk: '#E0F2FE', accent: '#FFD93D', gem: '#38BDF8', trim: '#FFFDF0', flair: 'pearl'   },
    galaxy:   { silk: '#7C3AED', accent: '#00F5D4', gem: '#FF5BB2', trim: '#FFD93D', flair: 'stars'   }
  };

  function drawOrnateOutfitBehind(ctx, outfitId, oxPx, oyPx, ow, oh, s, t) {
    const th = OUTFIT_THEMES[outfitId] || OUTFIT_THEMES.sailor;
    const u = Math.max(1.5, s * 0.85);
    const wave = Math.sin(t * 5.5) * u * 1.1;
    ctx.save();
    // Symmetrical flowing royal silk ribbon streamers trailing left & right behind torso
    [-1, 1].forEach((dir) => {
      const baseX = dir < 0 ? oxPx : (oxPx + ow);
      const yTop = oyPx + oh * 0.25;
      // Outer dark pixel outline + royal silk fill + gold edge
      for (let seg = 0; seg < 4; seg++) {
        const sx = Math.round(baseX + dir * (seg * u * 1.2 + u * 0.4));
        const sy = Math.round(yTop + seg * u * 1.05 + (seg % 2 === 0 ? wave * 0.5 : wave * 0.85));
        const rw = Math.max(2, Math.round(u * (1.7 - seg * 0.16)));
        const rh = Math.max(2, Math.round(u * 1.35));
        ctx.fillStyle = '#1A1A1A';
        ctx.fillRect(sx - 1, sy - 1, rw + 2, rh + 2);
        ctx.fillStyle = seg === 3 ? th.trim : (seg % 2 === 0 ? th.silk : th.accent);
        ctx.fillRect(sx, sy, rw, rh);
      }
      // Ornate shoulder epaulette wing-ruff behind edge
      const ex = Math.round(baseX + (dir < 0 ? -u * 2.1 : -u * 0.1));
      const ey = Math.round(oyPx - u * 0.4);
      ctx.fillStyle = '#1A1A1A';
      ctx.fillRect(ex - 1, ey - 1, Math.round(u * 2.2) + 2, Math.round(u * 2.0) + 2);
      ctx.fillStyle = th.trim;
      ctx.fillRect(ex, ey, Math.round(u * 2.2), Math.round(u * 1.1));
      ctx.fillStyle = th.accent;
      ctx.fillRect(ex, ey + Math.round(u * 1.1), Math.round(u * 2.2), Math.round(u * 0.9));
    });
    ctx.restore();
  }

  function drawOrnateOutfitFront(ctx, outfitId, outLv, outRarity, oxPx, oyPx, ow, oh, s, t) {
    const th = OUTFIT_THEMES[outfitId] || OUTFIT_THEMES.sailor;
    const u = Math.max(1.2, s * 0.55);
    const p = Math.max(1, Math.round(u));
    const cx = Math.round(oxPx + ow * 0.5);
    const broochY = Math.round(oyPx + oh * 0.42);
    const blink = Math.sin(t * 7.5);
    const rainbowCol = RAINBOW_COLS[Math.floor(t * 7) % RAINBOW_COLS.length];

    ctx.save();
    // 1. Crisp stitched gold/pearl collar trim (top edge — NO solid blotchy box!)
    for (let x = Math.round(oxPx + ow * 0.12); x <= Math.round(oxPx + ow * 0.88); x += p * 2) {
      ctx.fillStyle = '#1A1A1A';
      ctx.fillRect(x, Math.round(oyPx - p * 0.2), p + 1, p + 1);
      ctx.fillStyle = (Math.floor(x / p) % 4 === 0) ? th.accent : th.trim;
      ctx.fillRect(x, Math.round(oyPx), Math.max(1, p - 0.5), Math.max(1, p - 0.5));
    }

    // 2. Stitched hem piping (bottom edge; LV.3 adds double royal lace beads!)
    for (let x = Math.round(oxPx + ow * 0.1); x <= Math.round(oxPx + ow * 0.9); x += p * 2) {
      ctx.fillStyle = outLv >= 3 ? (Math.floor(x / p) % 4 === 0 ? '#FFFFFF' : '#FFD93D') : th.trim;
      ctx.fillRect(x, Math.round(oyPx + oh - p), p, p);
      if (outLv >= 3) {
        ctx.fillStyle = th.silk;
        ctx.fillRect(x, Math.round(oyPx + oh + 1), p, Math.max(1, Math.round(p * 0.85)));
      }
    }

    // 3. Per-outfit themed LV.2+ flair
    if (th.flair === 'ribbons') {
      // Double sash bow tails on chest sides
      [-1, 1].forEach((dir) => {
        ctx.fillStyle = '#1A1A1A';
        ctx.fillRect(cx + dir * Math.round(ow * 0.22) - p, broochY, p * 2 + 1, p * 3);
        ctx.fillStyle = th.silk;
        ctx.fillRect(cx + dir * Math.round(ow * 0.22) - Math.max(1, p - 1), broochY + 1, p + 1, p * 2);
      });
    } else if (th.flair === 'tassels') {
      // Hanging gold tassels along hem corners
      [-1, 1].forEach((dir) => {
        const tx = Math.round(oxPx + ow * (dir < 0 ? 0.18 : 0.82));
        const ty = Math.round(oyPx + oh - p);
        ctx.fillStyle = '#1A1A1A';
        ctx.fillRect(tx - 1, ty, p + 2, p * 3 + 1);
        ctx.fillStyle = '#FFD93D';
        ctx.fillRect(tx, ty + 1, p, p * 2 + 1);
      });
    } else if (th.flair === 'clasps') {
      // Gleaming gold shoulder clasps
      [-1, 1].forEach((dir) => {
        const kx = Math.round(oxPx + ow * (dir < 0 ? 0.16 : 0.80));
        ctx.fillStyle = '#1A1A1A';
        ctx.fillRect(kx - 1, Math.round(oyPx + p * 0.5), p * 2, p * 2);
        ctx.fillStyle = '#FFD93D';
        ctx.fillRect(kx, Math.round(oyPx + p * 0.5) + 1, Math.max(1, p * 2 - 2), Math.max(1, p * 2 - 2));
      });
    } else if (th.flair === 'pearl') {
      // Radiant pearl halo-collar arcs
      for (let k = -2; k <= 2; k++) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(cx + k * p * 2, Math.round(oyPx + p * 0.8 + Math.abs(k) * 0.6), p, p);
      }
    } else if (th.flair === 'stars') {
      // Neon star-grid piping across sleeves
      drawPixelSparkle(ctx, oxPx + ow * 0.2, oyPx + oh * 0.55, s * 0.45, '#00F5D4');
      drawPixelSparkle(ctx, oxPx + ow * 0.8, oyPx + oh * 0.55, s * 0.45, '#FFD93D');
    }

    // 4. Faceted pixel gem brooch centerpiece (LV.2+) / royal starburst crest (LV.3)
    const bw = Math.max(4, Math.round(s * (outLv >= 3 ? 2.8 : 2.1)));
    const bh = Math.max(4, Math.round(s * (outLv >= 3 ? 2.4 : 1.9)));
    if (outLv >= 3) {
      // Twin gold filigree wings flanking crest
      ctx.fillStyle = '#FFD93D';
      ctx.fillRect(cx - bw, broochY - Math.round(p * 0.4), bw * 2, Math.max(2, p));
    }
    ctx.fillStyle = '#1A1A1A';
    ctx.fillRect(cx - Math.round(bw / 2) - 1, broochY - Math.round(bh / 2) - 1, bw + 2, bh + 2);
    ctx.fillStyle = '#FFD93D';
    ctx.fillRect(cx - Math.round(bw / 2), broochY - Math.round(bh / 2), bw, bh);
    ctx.fillStyle = outLv >= 3 ? rainbowCol : (outRarity === 'SSR' ? '#FF5BB2' : th.gem);
    ctx.fillRect(cx - Math.round(bw / 2) + 1, broochY - Math.round(bh / 2) + 1, Math.max(2, bw - 2), Math.max(2, bh - 2));
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(cx - Math.round(bw / 2) + 1, broochY - Math.round(bh / 2) + 1, Math.max(1, Math.round(bw * 0.35)), Math.max(1, Math.round(bh * 0.35)));

    // 5. Crisp twinkling sparks (LV.2) & 4 orbiting diamond pixel crystals (LV.3)
    drawPixelSparkle(ctx, oxPx + ow * 0.14, oyPx + oh * 0.28, s * (blink > 0 ? 0.80 : 0.55), '#FFD93D');
    drawPixelSparkle(ctx, oxPx + ow * 0.86, oyPx + oh * 0.65, s * (blink < 0 ? 0.80 : 0.55), '#FFFFFF');
    if (outLv >= 3) {
      for (let k = 0; k < 4; k++) {
        const ang = -t * 3.0 + (k * Math.PI) / 2;
        const dx = cx + Math.cos(ang) * (ow * 0.64);
        const dy = (oyPx + oh * 0.5) + Math.sin(ang) * (oh * 0.72);
        const cSz = Math.max(2, Math.round(s * 0.75));
        ctx.fillStyle = '#1A1A1A';
        ctx.fillRect(Math.round(dx - cSz / 2) - 1, Math.round(dy - cSz / 2) - 1, cSz + 2, cSz + 2);
        ctx.fillStyle = RAINBOW_COLS[(k + Math.floor(t * 6)) % RAINBOW_COLS.length];
        ctx.fillRect(Math.round(dx - cSz / 2), Math.round(dy - cSz / 2), cSz, cSz);
      }
      drawPixelSparkle(ctx, cx, oyPx - s * 0.4, s * 0.85, '#FFD93D');
    }
    ctx.restore();
  }

  function drawCatWithAccessory(ctx, catId, pose, accessoryId, x, y, scale, flipX, outfitId, opts) {
    const s = scale || 3;
    const catW = 18;
    const catH = 18;
    const catYOff = catId === 'munchkin' ? 2 : 0;
    const cx = x + (catW * s) / 2;
    const cy = y + (catH * s) / 2 + catYOff * s * 0.5;

    const eff = opts || {};
    const accLv = (accessoryId && ACC_OFFSETS[accessoryId]) ? Math.max(1, Math.min(3, Number(eff.accLevel) || 1)) : 0;
    const outLv = (outfitId && OUTFIT_OFFSETS[outfitId]) ? Math.max(1, Math.min(3, Number(eff.outfitLevel) || 1)) : 0;
    const wingsId = eff.wingsId || null;
    const wingsLv = (wingsId && WING_OFFSETS[wingsId]) ? Math.max(1, Math.min(3, Number(eff.wingsLevel) || 1)) : 0;
    const accRarity = eff.accRarity || 'R';
    const outRarity = eff.outfitRarity || 'R';
    const wingsRarity = eff.wingsRarity || 'SSR';
    const t = Number(eff.time) || 0;
    const maxLv = Math.max(accLv, outLv, wingsLv);
    const rRank = (r) => (r === 'SSR' ? 3 : (r === 'SR' ? 2 : 1));
    let highestRarityRank = 0;
    if (accLv > 0) highestRarityRank = Math.max(highestRarityRank, rRank(accRarity));
    if (outLv > 0) highestRarityRank = Math.max(highestRarityRank, rRank(outRarity));
    if (wingsLv > 0) highestRarityRank = Math.max(highestRarityRank, rRank(wingsRarity));
    const topRarity = highestRarityRank >= 3 ? 'SSR' : (highestRarityRank === 2 ? 'SR' : 'R');

    // 1. Rarity-driven Aura (CLEAR R < SR < SSR distinction even at LV.1!)
    if (highestRarityRank >= 2 || maxLv >= 2) {
      ctx.save();
      const auraScale = highestRarityRank >= 3
        ? (maxLv >= 3 ? 0.94 : (maxLv >= 2 ? 0.84 : 0.74))
        : (highestRarityRank === 2
          ? (maxLv >= 3 ? 0.82 : (maxLv >= 2 ? 0.72 : 0.60))
          : (maxLv >= 2 ? 0.58 : 0.45));
      const auraR = (catW * s) * auraScale;
      const glowCol = highestRarityRank >= 3
        ? (Math.sin(t * 6) > 0 ? '#FF5BB2' : '#FFD93D')
        : (RARITY_GLOW[topRarity] || '#38BDF8');
      ctx.globalAlpha = highestRarityRank >= 3
        ? (0.24 + Math.sin(t * 5.5) * 0.06)
        : (highestRarityRank === 2 ? 0.20 : 0.16);
      ctx.fillStyle = glowCol;
      ctx.beginPath();
      ctx.arc(Math.round(cx), Math.round(cy - 1 * s), Math.round(auraR), 0, Math.PI * 2);
      ctx.fill();

      // SR+ even at LV.1: violet rising starlight dots flanking cat
      if (highestRarityRank === 2) {
        for (let i = 0; i < 4; i++) {
          const ang = t * 1.4 + (i * Math.PI) / 2;
          const sx = cx + Math.cos(ang) * (auraR * 0.92);
          const sy = (cy - 1 * s) + Math.sin(ang) * (auraR * 0.78);
          drawPixelSparkle(ctx, sx, sy, s * 0.75, i % 2 === 0 ? '#C084FC' : '#FFFFFF');
        }
      }

      // SSR even at LV.1: radiant pulsing golden-magenta rays + orbiting stars!
      if (highestRarityRank >= 3) {
        const rayCount = maxLv >= 3 ? 8 : (maxLv >= 2 ? 6 : 4);
        ctx.globalAlpha = maxLv >= 3 ? 0.66 : 0.45;
        for (let r = 0; r < rayCount; r++) {
          const ra = t * 0.95 + (r * Math.PI * 2) / rayCount;
          const x1 = cx + Math.cos(ra) * (auraR * 0.74);
          const y1 = cy - 2 * s + Math.sin(ra) * (auraR * 0.74);
          const x2 = cx + Math.cos(ra) * (auraR * (maxLv >= 3 ? 1.32 : 1.15));
          const y2 = cy - 2 * s + Math.sin(ra) * (auraR * (maxLv >= 3 ? 1.32 : 1.15));
          ctx.strokeStyle = r % 2 === 0 ? '#FFD93D' : RAINBOW_COLS[r % RAINBOW_COLS.length];
          ctx.lineWidth = Math.max(1.5, s * 0.72);
          ctx.beginPath();
          ctx.moveTo(Math.round(x1), Math.round(y1));
          ctx.lineTo(Math.round(x2), Math.round(y2));
          ctx.stroke();
        }
        const starCount = maxLv >= 3 ? 6 : 3;
        ctx.globalAlpha = 0.92;
        for (let k = 0; k < starCount; k++) {
          const ang = t * 2.2 + (k * Math.PI * 2) / starCount;
          const sx = cx + Math.cos(ang) * (auraR * 0.98);
          const sy = (cy - 2 * s) + Math.sin(ang) * (auraR * 0.80);
          drawPixelSparkle(ctx, sx, sy, s * 0.95, RAINBOW_COLS[k % RAINBOW_COLS.length]);
        }
      }

      if (maxLv >= 3) {
        // Rotating 12-segment Rainbow Y2K Halo Ring
        const ringR = auraR * 1.06;
        const segs = 12;
        for (let i = 0; i < segs; i++) {
          const ang = t * 1.9 + (i * Math.PI * 2) / segs;
          const rx = cx + Math.cos(ang) * ringR;
          const ry = (cy - 2 * s) + Math.sin(ang) * (ringR * 0.90);
          const dotSz = Math.max(2, Math.round(s * 1.35));
          ctx.globalAlpha = 0.9;
          ctx.fillStyle = RAINBOW_COLS[i % RAINBOW_COLS.length];
          ctx.fillRect(Math.round(rx - dotSz / 2), Math.round(ry - dotSz / 2), dotSz, dotSz);
        }
      }
      ctx.restore();
    }

    // 1b. SSR Back Wings Layer (drawn BEHIND base cat sprite with gentle flap animation!)
    if (wingsId && WING_OFFSETS[wingsId]) {
      const wcfg = WING_OFFSETS[wingsId];
      let woy = wcfg.oy + catYOff;
      if (pose === 'idle_1') woy = wcfg.idle1Oy + catYOff;
      if (pose === 'dizzy') woy = wcfg.dizzyOy + catYOff;
      const wSpr = getSpriteCanvas(wcfg.sprite);
      const wScaleBoost = wingsLv >= 3 ? 1.20 : (wingsLv >= 2 ? 1.10 : 1.0);
      const ws = s * wScaleBoost;
      const baseWW = wSpr.width * s;
      const baseWH = wSpr.height * s;
      const ww = wSpr.width * ws;
      const wh = wSpr.height * ws;
      const flapScaleY = 1 + Math.sin(t * 7.5) * 0.08;
      const flapLift = Math.sin(t * 7.5) * s * 0.65;
      const wox = flipX ? (catW - wcfg.ox - wSpr.width) : wcfg.ox;
      const wxPx = x + wox * s - (ww - baseWW) / 2;
      const wyPx = y + woy * s - (wh - baseWH) / 2 + flapLift;
      ctx.save();
      ctx.translate(Math.round(wxPx + ww / 2), Math.round(wyPx + wh / 2));
      ctx.scale(1, flapScaleY);
      draw(ctx, wcfg.sprite, -ww / 2, -wh / 2, ws, flipX);
      ctx.restore();
      // Shimmering wingtip sparkles
      const tipCol = wingsId === 'demon_wings' ? '#FF5BB2' : '#FFD93D';
      drawPixelSparkle(ctx, wxPx + s * 1.2, wyPx + wh * 0.25, s * (wingsLv >= 2 ? 1.0 : 0.72), tipCol);
      drawPixelSparkle(ctx, wxPx + ww - s * 1.2, wyPx + wh * 0.25, s * (wingsLv >= 2 ? 1.0 : 0.72), '#FFFFFF');
    }

    // 2. Base Cat Sprite
    const key = `${catId}_${pose}`;
    const resolvedKey = RAW_GRIDS[key] ? key : `${catId}_idle_0`;
    draw(ctx, resolvedKey, x, y, s, flipX);

    // 3. Outfit Layer + Ornate LV.2/LV.3 Royal Evolution (NO bloated scale enlargement!)
    if (outfitId && OUTFIT_OFFSETS[outfitId]) {
      const ocfg = OUTFIT_OFFSETS[outfitId];
      let ooy = ocfg.oy + catYOff;
      if (pose === 'idle_1') ooy = ocfg.idle1Oy + catYOff;
      if (pose === 'dizzy') ooy = ocfg.dizzyOy + catYOff;
      const oSpr = getSpriteCanvas(ocfg.sprite);
      const oox = flipX ? (catW - ocfg.ox - oSpr.width) : ocfg.ox;
      const os = s; // v17: Keep exact 1.0× garment scale — upgrades add ornate detail, NOT bloating!
      const ow = oSpr.width * os;
      const oh = oSpr.height * os;
      const oxPx = x + oox * s;
      const oyPx = y + ooy * s;

      // Behind outfit: LV.3 flowing royal silk ribbon streamers & layered capelet tails
      if (outLv >= 3) {
        drawOrnateOutfitBehind(ctx, outfitId, oxPx, oyPx, ow, oh, s, t);
      }

      draw(ctx, ocfg.sprite, oxPx, oyPx, os, flipX);

      // Over outfit: LV.2 gold/pearl collar trim, stitched hem, themed flair & gem brooch;
      // LV.3 adds double lace hem, royal chest starburst crest & 4 orbiting pixel crystals!
      if (outLv >= 2) {
        drawOrnateOutfitFront(ctx, outfitId, outLv, outRarity, oxPx, oyPx, ow, oh, s, t);
      }
    }

    // 4. Headwear Layer + Dramatic LV.1-LV.3 Evolution
    if (accessoryId && ACC_OFFSETS[accessoryId]) {
      const cfg = ACC_OFFSETS[accessoryId];
      let oy = cfg.oy + catYOff;
      if (pose === 'idle_1') oy = cfg.idle1Oy + catYOff;
      if (pose === 'dizzy') oy = cfg.dizzyOy + catYOff;
      const accSpr = getSpriteCanvas(cfg.sprite);
      const ox = flipX ? (catW - cfg.ox - accSpr.width) : cfg.ox;
      const scaleBoost = accLv >= 3 ? 1.18 : (accLv >= 2 ? 1.10 : 1.0);
      const as = s * scaleBoost;
      const baseW = accSpr.width * s;
      const baseH = accSpr.height * s;
      const aw = accSpr.width * as;
      const ah = accSpr.height * as;
      const axPx = x + ox * s - (aw - baseW) / 2;
      const ayPx = y + oy * s - (ah - baseH) / 2;

      // LV.2+: twin glowing pixel mini-wings/gems flanking headwear!
      if (accLv >= 2) {
        ctx.save();
        const edgeCol = accLv >= 3 ? '#FFD93D' : (RARITY_GLOW[accRarity] || '#38BDF8');
        const fillCol = accLv >= 3 ? '#FFFDF0' : '#FFFFFF';
        drawMiniWing(ctx, axPx - s * 2.4, ayPx + ah * 0.35, s * (accLv >= 3 ? 1.05 : 0.75), -1, fillCol, edgeCol, accLv >= 3);
        drawMiniWing(ctx, axPx + aw + s * 0.5, ayPx + ah * 0.35, s * (accLv >= 3 ? 1.05 : 0.75), 1, fillCol, edgeCol, accLv >= 3);
        ctx.restore();
      }

      draw(ctx, cfg.sprite, axPx, ayPx, as, flipX);

      if (accLv >= 2) {
        const headCx = cx;
        const headCy = y + (2 + catYOff) * s;
        ctx.save();
        drawPixelSparkle(ctx, axPx + aw * 0.12, ayPx + ah * 0.22, s * 0.9, '#FFFFFF');
        drawPixelSparkle(ctx, axPx + aw * 0.88, ayPx + ah * 0.28 + Math.sin(t * 6) * s * 0.4, s * 0.95, '#FFD93D');

        if (accLv >= 3) {
          // Floating golden/diamond crown crest above headwear
          const crestY = Math.round(ayPx - s * 3.2 + Math.sin(t * 5) * s * 0.5);
          ctx.fillStyle = '#1A1A1A';
          ctx.fillRect(Math.round(headCx - s * 1.9), Math.round(crestY - s * 1.5), Math.round(s * 3.8), Math.round(s * 3.0));
          ctx.fillStyle = RAINBOW_COLS[Math.floor(t * 7) % RAINBOW_COLS.length];
          ctx.fillRect(Math.round(headCx - s * 1.2), Math.round(crestY - s * 1.0), Math.round(s * 2.4), Math.round(s * 2.0));
          drawPixelSparkle(ctx, headCx, crestY, s * 1.35, '#FFD93D');

          // 3 orbiting star/heart sprites around head
          const orbRx = catW * s * 0.64;
          const orbRy = s * 2.8;
          for (let k = 0; k < 3; k++) {
            const ang = t * 2.8 + (k * Math.PI * 2) / 3;
            const sx = headCx + Math.cos(ang) * orbRx;
            const sy = headCy - s * 4.8 + Math.sin(ang) * orbRy;
            if (k === 0) {
              draw(ctx, 'icon_heart', sx - 5, sy - 5, Math.max(0.7, s * 0.30), false);
            } else {
              draw(ctx, 'icon_star', sx - 4, sy - 4, Math.max(0.75, s * 0.32), false);
            }
          }
        }
        ctx.restore();
      }
    }

    // Animated floating pixel Zzz for sleeping / resting cat
    if (pose === 'sleep') {
      ctx.save();
      const baseZx = Math.round(x + catW * s * 0.72);
      const baseZy = Math.round(y + (catYOff + 2.5) * s);
      const zFontBase = Math.max(9, Math.round(s * 2.1));
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < 3; i++) {
        const phase = ((t * 0.85) + i * 0.33) % 1;
        const zx = Math.round(baseZx + phase * s * 4.0 + i * s * 1.1);
        const zy = Math.round(baseZy - phase * s * 6.5 - i * s * 0.9);
        const fz = Math.round(zFontBase * (0.72 + i * 0.16));
        ctx.globalAlpha = Math.max(0, Math.sin(phase * Math.PI));
        ctx.font = `900 ${fz}px "Press Start 2P", monospace`;
        ctx.lineWidth = Math.max(2, Math.round(fz * 0.25));
        ctx.strokeStyle = '#1A1A1A';
        ctx.strokeText(i === 0 ? 'z' : 'Z', zx, zy);
        ctx.fillStyle = '#FEF08A';
        ctx.fillText(i === 0 ? 'z' : 'Z', zx, zy);
      }
      ctx.restore();
    }
  }

  function renderToCanvas(canvasEl, key, scale) {
    if (!canvasEl) return;
    const spr = getSpriteCanvas(key);
    if (!spr) return;
    const s = scale || 2;
    canvasEl.width = spr.width * s;
    canvasEl.height = spr.height * s;
    const ctx = canvasEl.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
    ctx.drawImage(spr, 0, 0, canvasEl.width, canvasEl.height);
  }

  function drawCosmeticIcon(canvasEl, spriteKey, scale, level, rarity) {
    if (!canvasEl) return;
    const spr = getSpriteCanvas(spriteKey);
    if (!spr) return;
    const s = scale || 2;
    const lv = Math.max(0, Math.min(3, Number(level) || 0));
    const rar = rarity || 'R';
    const isSSR = rar === 'SSR';
    const isSR = rar === 'SR';
    const pad = (isSSR || isSR || lv >= 2) ? 5 : 2;
    const w = spr.width * s + pad * 2;
    const h = spr.height * s + pad * 2;
    canvasEl.width = w;
    canvasEl.height = h;
    const ctx = canvasEl.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);

    if (isSSR) {
      // Luminous golden-pink halo + double rainbow/gold frame even at LV.1!
      ctx.save();
      ctx.globalAlpha = lv >= 3 ? 0.44 : (lv >= 2 ? 0.36 : 0.28);
      ctx.fillStyle = '#FFD93D';
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, Math.max(w, h) * 0.48, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.92;
      ctx.strokeStyle = '#FFD93D';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, w - 2, h - 2);
      ctx.strokeStyle = '#FF5BB2';
      ctx.lineWidth = 1;
      ctx.strokeRect(3, 3, w - 6, h - 6);
      ctx.restore();
    } else if (isSR || lv >= 2) {
      // Crisp violet aura (SR even at LV.1) or sky-blue glow (R LV.2+)
      ctx.save();
      ctx.globalAlpha = lv >= 3 ? 0.36 : (isSR ? 0.26 : 0.20);
      ctx.fillStyle = isSR ? '#A855F7' : (RARITY_GLOW[rar] || '#38BDF8');
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, Math.max(w, h) * 0.44, 0, Math.PI * 2);
      ctx.fill();
      if (isSR || lv >= 3) {
        ctx.globalAlpha = 0.80;
        ctx.strokeStyle = lv >= 3 ? '#FFD93D' : '#C084FC';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(1, 1, w - 2, h - 2);
      }
      ctx.restore();
    }

    ctx.drawImage(spr, pad, pad, spr.width * s, spr.height * s);

    if (spriteKey && spriteKey.startsWith('outfit_') && lv >= 2) {
      const id = spriteKey.slice('outfit_'.length);
      const th = OUTFIT_THEMES[id] || OUTFIT_THEMES.sailor;
      const icx = Math.round(w / 2);
      const iby = Math.round(pad + spr.height * s * 0.45);
      // Crisp gold collar & stitched hem beads
      for (let bx = pad + 2; bx < w - pad - 1; bx += 4) {
        ctx.fillStyle = th.trim;
        ctx.fillRect(bx, pad, 2, 2);
        ctx.fillRect(bx, h - pad - 2, 2, 2);
      }
      // Mini gem brooch
      ctx.fillStyle = '#1A1A1A';
      ctx.fillRect(icx - 3, iby - 2, 6, 5);
      ctx.fillStyle = lv >= 3 ? '#FF5BB2' : th.gem;
      ctx.fillRect(icx - 2, iby - 1, 4, 3);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(icx - 2, iby - 1, 1, 1);
      if (lv >= 3) {
        // Mini flowing side silk ribbons + golden crown glint
        ctx.fillStyle = th.silk;
        ctx.fillRect(1, iby - 1, Math.max(2, pad - 1), 4);
        ctx.fillRect(w - pad, iby - 1, Math.max(2, pad - 1), 4);
        ctx.fillStyle = '#FFD93D';
        ctx.fillRect(icx - 3, Math.max(1, pad - 3), 6, 2);
      }
    }

    if (isSSR) {
      drawPixelSparkle(ctx, w - 5, 5, 1.8, '#FFD93D');
      drawPixelSparkle(ctx, 5, h - 5, 1.6, '#FF5BB2');
      drawPixelSparkle(ctx, w / 2, 4, 1.8, '#FFFFFF');
      drawPixelSparkle(ctx, w - 6, h - 5, 1.5, '#38BDF8');
    } else if (isSR || lv >= 2) {
      drawPixelSparkle(ctx, w - 5, 5, 1.5, isSR ? '#E9D5FF' : '#FFD93D');
      drawPixelSparkle(ctx, 5, h - 5, 1.2, '#FFFFFF');
    }
    if (lv >= 3 && !isSSR) {
      drawPixelSparkle(ctx, w / 2, 4, 2, '#FF5BB2');
      drawPixelSparkle(ctx, w - 6, h - 5, 1.5, '#38BDF8');
    }
  }

  global.PixelSprites = {
    PALETTE,
    RAW_GRIDS,
    ACC_OFFSETS,
    OUTFIT_OFFSETS,
    WING_OFFSETS,
    getSpriteCanvas,
    draw,
    drawCatWithAccessory,
    renderToCanvas,
    drawCosmeticIcon
  };
})(typeof window !== 'undefined' ? window : globalThis);
