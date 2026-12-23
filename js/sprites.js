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
    'g': '#34D399', // Mint emerald
    'l': '#F472B6', // Sakura pink
    'i': '#818CF8', // Indigo star
    'e': '#FEF08A', // Pale starlight
    'n': '#1E3A8A', // Denim navy
    'o': '#F97316', // Warm orange
    'w': '#E0F2FE'  // Ice-white angel wing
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

  // Golden Cat Food Can + Silvervine/Catnip leaf
  const ITEM_GOLDEN = [
    '.......KK.KK....',
    '......KEEKVEK...',
    '....KKKKEVVKK...',
    '..KKSSSSSSSSKK..',
    '.KSSSWWWWWWWSSK.',
    '.KAAASSSSSSSAAK.',
    '.KSSKKSSSSSKKSK.',
    '.KSAAAANMNAAASK.',
    '.KSAAANMMMNAAASK',
    '.KSAAAANMNAAASK.',
    '.KSSSSSSASSSSSK.',
    '.KAAASSSSSSSAAK.',
    '.KSSAAAAAAAAASK.',
    '..KKAAAAAAAAKK..',
    '....KKKKKKKK....',
    '................'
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

  // Align Luna's idle/run frames cleanly
  const RAW_GRIDS = {
    luna_idle_0: fixMouth(LUNA_IDLE_0),
    luna_idle_1: fixMouth(LUNA_IDLE_1),
    luna_run_0: fixMouth(LUNA_RUN_0),
    luna_run_1: fixMouth(LUNA_RUN_1),
    luna_happy: LUNA_HAPPY,
    luna_dizzy: LUNA_DIZZY,
    milo_idle_0: MILO_IDLE_0,
    milo_idle_1: MILO_IDLE_1,
    milo_run_0: MILO_RUN_0,
    milo_run_1: MILO_RUN_1,
    milo_happy: MILO_HAPPY,
    milo_dizzy: MILO_DIZZY,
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
    item_chicken: ITEM_CHICKEN,
    item_salmon: ITEM_SALMON,
    item_golden: ITEM_GOLDEN,
    item_onion: ITEM_ONION,
    item_chocolate: ITEM_CHOCOLATE,
    item_hairball: ITEM_HAIRBALL,
    item_bomb: ITEM_BOMB,
    item_chili: ITEM_CHILI,
    icon_heart: ICON_HEART,
    icon_fish: ICON_FISH,
    icon_star: ICON_STAR,
    icon_sound_on: ICON_SOUND_ON,
    icon_sound_off: ICON_SOUND_OFF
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

  function drawCatWithAccessory(ctx, catId, pose, accessoryId, x, y, scale, flipX, outfitId, opts) {
    const s = scale || 3;
    const catW = 18;
    const catH = 18;
    const cx = x + (catW * s) / 2;
    const cy = y + (catH * s) / 2;

    const eff = opts || {};
    const accLv = (accessoryId && ACC_OFFSETS[accessoryId]) ? Math.max(1, Math.min(5, Number(eff.accLevel) || 1)) : 0;
    const outLv = (outfitId && OUTFIT_OFFSETS[outfitId]) ? Math.max(1, Math.min(5, Number(eff.outfitLevel) || 1)) : 0;
    const accRarity = eff.accRarity || 'R';
    const outRarity = eff.outfitRarity || 'R';
    const t = Number(eff.time) || 0;
    const maxLv = Math.max(accLv, outLv);
    const topRarity = accLv >= outLv ? accRarity : outRarity;

    // 1. Behind-cat aura (LV.3+) & rotating prismatic rainbow halo ring (LV.5)
    if (maxLv >= 3) {
      ctx.save();
      const auraR = (catW * s) * (maxLv >= 5 ? 0.80 : (maxLv >= 4 ? 0.72 : 0.64));
      const glowCol = RARITY_GLOW[topRarity] || '#38BDF8';
      ctx.globalAlpha = maxLv >= 5 ? 0.28 : 0.22;
      ctx.fillStyle = glowCol;
      ctx.beginPath();
      ctx.arc(Math.round(cx), Math.round(cy - 1 * s), Math.round(auraR), 0, Math.PI * 2);
      ctx.fill();

      if (maxLv >= 5) {
        const ringR = auraR * 1.04;
        const segs = 12;
        for (let i = 0; i < segs; i++) {
          const ang = t * 1.8 + (i * Math.PI * 2) / segs;
          const rx = cx + Math.cos(ang) * ringR;
          const ry = (cy - 2 * s) + Math.sin(ang) * (ringR * 0.9);
          const dotSz = Math.max(2, Math.round(s * 1.25));
          ctx.globalAlpha = 0.85;
          ctx.fillStyle = RAINBOW_COLS[i % RAINBOW_COLS.length];
          ctx.fillRect(Math.round(rx - dotSz / 2), Math.round(ry - dotSz / 2), dotSz, dotSz);
        }
        // 8 subtle sparkling star rays behind cat
        ctx.globalAlpha = 0.55;
        for (let r = 0; r < 8; r++) {
          const ra = t * 0.9 + (r * Math.PI) / 4;
          const x1 = cx + Math.cos(ra) * (auraR * 0.82);
          const y1 = cy - 2 * s + Math.sin(ra) * (auraR * 0.82);
          const x2 = cx + Math.cos(ra) * (auraR * 1.22);
          const y2 = cy - 2 * s + Math.sin(ra) * (auraR * 1.22);
          ctx.strokeStyle = RAINBOW_COLS[r % RAINBOW_COLS.length];
          ctx.lineWidth = Math.max(1.5, s * 0.65);
          ctx.beginPath();
          ctx.moveTo(Math.round(x1), Math.round(y1));
          ctx.lineTo(Math.round(x2), Math.round(y2));
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 2. Base Cat Sprite
    const key = `${catId}_${pose}`;
    const resolvedKey = RAW_GRIDS[key] ? key : `${catId}_idle_0`;
    draw(ctx, resolvedKey, x, y, s, flipX);

    // 3. Outfit Layer + LV.2-LV.5 Visual Evolution
    if (outfitId && OUTFIT_OFFSETS[outfitId]) {
      const ocfg = OUTFIT_OFFSETS[outfitId];
      let ooy = ocfg.oy;
      if (pose === 'idle_1') ooy = ocfg.idle1Oy;
      if (pose === 'dizzy') ooy = ocfg.dizzyOy;
      const oSpr = getSpriteCanvas(ocfg.sprite);
      const oox = flipX ? (catW - ocfg.ox - oSpr.width) : ocfg.ox;
      const oxPx = x + oox * s;
      const oyPx = y + ooy * s;
      draw(ctx, ocfg.sprite, oxPx, oyPx, s, flipX);

      if (outLv >= 2) {
        const ow = oSpr.width * s;
        const oh = oSpr.height * s;
        const blink = Math.sin(t * 7.5);
        const glintCol = outLv >= 5 ? RAINBOW_COLS[Math.floor(t * 6) % RAINBOW_COLS.length] : '#FFD93D';
        ctx.save();
        drawPixelSparkle(ctx, oxPx + ow * 0.2, oyPx + oh * 0.35 + Math.sin(t * 4) * s * 0.5, s * (blink > 0 ? 0.9 : 0.6), glintCol);
        drawPixelSparkle(ctx, oxPx + ow * 0.82, oyPx + oh * 0.62 - Math.cos(t * 4.5) * s * 0.5, s * (blink < 0 ? 0.9 : 0.6), '#FFFFFF');
        if (outLv >= 3) {
          const rimCol = RARITY_GLOW[outRarity] || '#38BDF8';
          drawPixelSparkle(ctx, oxPx - s * 0.6, oyPx + oh * 0.48, s * 0.8, rimCol);
          drawPixelSparkle(ctx, oxPx + ow + s * 0.4, oyPx + oh * 0.48, s * 0.8, rimCol);
        }
        if (outLv >= 4) {
          const pulse = 0.7 + Math.sin(t * 10) * 0.3;
          ctx.globalAlpha = pulse;
          drawPixelSparkle(ctx, oxPx + ow * 0.5, oyPx + oh * 0.42, s * 1.1, outRarity === 'SSR' ? '#FF5BB2' : '#FFD93D');
          const rise = ((t * 16) % (oh + s * 4));
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(Math.round(oxPx + ow * 0.28), Math.round(oyPx + oh - rise), Math.max(2, s * 0.8), Math.max(2, s * 0.8));
          ctx.fillRect(Math.round(oxPx + ow * 0.72), Math.round(oyPx + oh - ((rise + 10) % (oh + s * 4))), Math.max(2, s * 0.8), Math.max(2, s * 0.8));
        }
        if (outLv >= 5) {
          for (let k = 0; k < 4; k++) {
            const ang = -t * 3.2 + (k * Math.PI) / 2;
            const sx = oxPx + ow * 0.5 + Math.cos(ang) * (ow * 0.62);
            const sy = oyPx + oh * 0.5 + Math.sin(ang) * (oh * 0.65);
            drawPixelSparkle(ctx, sx, sy, s * 0.75, RAINBOW_COLS[(k + Math.floor(t * 5)) % RAINBOW_COLS.length]);
          }
        }
        ctx.restore();
      }
    }

    // 4. Headwear Layer + LV.2-LV.5 Visual Evolution
    if (accessoryId && ACC_OFFSETS[accessoryId]) {
      const cfg = ACC_OFFSETS[accessoryId];
      let oy = cfg.oy;
      if (pose === 'idle_1') oy = cfg.idle1Oy;
      if (pose === 'dizzy') oy = cfg.dizzyOy;
      const accSpr = getSpriteCanvas(cfg.sprite);
      const ox = flipX ? (catW - cfg.ox - accSpr.width) : cfg.ox;
      const axPx = x + ox * s;
      const ayPx = y + oy * s;
      draw(ctx, cfg.sprite, axPx, ayPx, s, flipX);

      if (accLv >= 2) {
        const aw = accSpr.width * s;
        const ah = accSpr.height * s;
        const headCx = cx;
        const headCy = y + 2 * s;
        ctx.save();
        drawPixelSparkle(ctx, axPx + aw * 0.15, ayPx + ah * 0.25, s * 0.75, '#FFFFFF');
        drawPixelSparkle(ctx, axPx + aw * 0.88, ayPx + ah * 0.35 + Math.sin(t * 6) * s * 0.4, s * 0.8, '#FFD93D');
        if (accLv >= 3) {
          const starCount = accLv >= 4 ? 3 : 2;
          const orbRx = catW * s * 0.58;
          const orbRy = s * 2.6;
          for (let k = 0; k < starCount; k++) {
            const ang = t * 2.6 + (k * Math.PI * 2) / starCount;
            const sx = headCx + Math.cos(ang) * orbRx;
            const sy = headCy - s * 4.5 + Math.sin(ang) * orbRy;
            const useHeart = accLv >= 5 && k === 0;
            if (useHeart) {
              draw(ctx, 'icon_heart', sx - 5, sy - 5, Math.max(0.65, s * 0.28), false);
            } else {
              draw(ctx, 'icon_star', sx - 4, sy - 4, Math.max(0.7, s * 0.3), false);
            }
          }
        }
        if (accLv >= 4) {
          const crestY = Math.round(ayPx - s * 2.6 + Math.sin(t * 5) * s * 0.45);
          drawPixelSparkle(ctx, headCx, crestY, s * 1.15, accLv >= 5 ? RAINBOW_COLS[Math.floor(t * 8) % RAINBOW_COLS.length] : '#FFD93D');
        }
        if (accLv >= 5) {
          const glowCol = RARITY_GLOW[accRarity] || '#FF5BB2';
          drawPixelSparkle(ctx, headCx - s * 6, ayPx - s * 1.5, s * 0.85, glowCol);
          drawPixelSparkle(ctx, headCx + s * 6, ayPx - s * 1.5, s * 0.85, '#38BDF8');
        }
        ctx.restore();
      }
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
    const pad = level && level >= 2 ? 4 : 2;
    const w = spr.width * s + pad * 2;
    const h = spr.height * s + pad * 2;
    canvasEl.width = w;
    canvasEl.height = h;
    const ctx = canvasEl.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);
    if (level && level >= 3) {
      ctx.save();
      ctx.globalAlpha = level >= 5 ? 0.34 : 0.22;
      ctx.fillStyle = RARITY_GLOW[rarity] || '#38BDF8';
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, Math.max(w, h) * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.drawImage(spr, pad, pad, spr.width * s, spr.height * s);
    if (level && level >= 2) {
      drawPixelSparkle(ctx, w - 5, 5, level >= 4 ? 2 : 1, level >= 5 ? '#FF5BB2' : '#FFD93D');
    }
    if (level && level >= 4) {
      drawPixelSparkle(ctx, 5, h - 5, 1.5, '#FFFFFF');
    }
  }

  global.PixelSprites = {
    PALETTE,
    RAW_GRIDS,
    ACC_OFFSETS,
    OUTFIT_OFFSETS,
    getSpriteCanvas,
    draw,
    drawCatWithAccessory,
    renderToCanvas,
    drawCosmeticIcon
  };
})(typeof window !== 'undefined' ? window : globalThis);
