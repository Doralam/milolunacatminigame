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
    'w': '#E0F2FE', // Ice-white angel wing

    // v7 new cat breeds (Black cat Kuro & Maine Coon Leon)
    'k': '#2A2D3E', // Black cat dark charcoal coat
    'z': '#434861', // Black cat fur sheen
    'y': '#FFE066', // Black cat glowing golden eyes
    'm': '#8D6E63', // Maine Coon warm taupe coat
    'q': '#5D4037', // Maine Coon dark mocha stripe
    'j': '#BCAAA4'  // Maine Coon light fur highlight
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

  // Leon (Majestic Maine Coon): tall lynx ear tufts + fluffy cream mane + taupe tabby
  const toMaine = (rows, shiftDown) => rows.map((r, rowIdx) => {
    const baseIdx = rowIdx - (shiftDown ? 1 : 0);
    let out = r
      .replaceAll('G', 'm')
      .replaceAll('D', 'q')
      .replaceAll('L', 'j')
      .replaceAll('WWWWWW', 'CCCCCC');
    // Fluffy lynx ear tufts on top corners
    if (baseIdx === 0) {
      out = 'KKK' + out.slice(3, 15) + 'KKK';
    } else if (baseIdx === 1) {
      out = 'Kq' + out.slice(2, 16) + 'qK';
    }
    // Wide royal fluffy cream mane on torso
    if (baseIdx >= 10 && baseIdx <= 13) {
      out = out.replace('mCCCCCCm', 'CCCCCCCC');
      out = out.replace('jCCCCCCj', 'CCCCCCCC');
    }
    return out;
  });
  const MAINE_IDLE_0 = toMaine(fixMouth(LUNA_IDLE_0), false);
  const MAINE_IDLE_1 = toMaine(fixMouth(LUNA_IDLE_1), true);
  const MAINE_RUN_0 = toMaine(fixMouth(LUNA_RUN_0), false);
  const MAINE_RUN_1 = toMaine(fixMouth(LUNA_RUN_1), false);
  const MAINE_HAPPY = toMaine(LUNA_HAPPY, false);
  const MAINE_DIZZY = toMaine(LUNA_DIZZY, false);

  // Mochi (Short-legged Munchkin): cream-caramel calico drawn 2px lower with stubby legs!
  const MUNCHKIN_IDLE_0 = [
    '..................',
    '..................',
    '.KKK..........KKK.',
    'KYPKK..KKKK..KKPYK',
    'KYOYOKKOOOOOOKOOYK',
    'KYYYYWYYYYYYWYYYYK',
    'KYYYYKKYYYYKKYYYYK',
    'KYYYKWKKYYKWKKYYYK',
    'KYYYKKKKYYKKKKYYYK',
    'KPPYGGWWNNWWGGYPPK',
    '.KYYYOOWKKWOOYYYK.',
    '.KKWWWWWWWWWWWWKK.',
    'KOOOWWWWWWWWWWOOOK',
    'KYYWWWWWWWWWWWWYYK',
    'KOOOOWWWWWWWWOOOOK',
    '.KKKWWWWWWWWWWKKK.',
    '..KWWKK....KKWWK..',
    '..KKKK......KKKK..'
  ];
  const MUNCHKIN_IDLE_1 = [
    '..................',
    '..................',
    '..................',
    '.KKK..........KKK.',
    'KYPKK..KKKK..KKPYK',
    'KYOYOKKOOOOOOKOOYK',
    'KYYYYWYYYYYYWYYYYK',
    'KYYYYKKYYYYKKYYYYK',
    'KYYYKWKKYYKWKKYYYK',
    'KYYYKKKKYYKKKKYYYK',
    'KPPYGGWWNNWWGGYPPK',
    '.KYYYOOWKKWOOYYYK.',
    '.KKWWWWWWWWWWWWKK.',
    'KOOOWWWWWWWWWWOOOK',
    'KYYWWWWWWWWWWWWYYK',
    '.KKKWWWWWWWWWWKKK.',
    '..KWWKK....KKWWK..',
    '..KKKK......KKKK..'
  ];
  const MUNCHKIN_RUN_0 = [
    '..................',
    '..................',
    '.KKK..........KKK.',
    'KYPKK..KKKK..KKPYK',
    'KYOYOKKOOOOOOKOOYK',
    'KYYYYWYYYYYYWYYYYK',
    'KYYYYKKYYYYKKYYYYK',
    'KYYYKWKKYYKWKKYYYK',
    'KYYYKKKKYYKKKKYYYK',
    'KPPYGGWWNNWWGGYPPK',
    '.KYYYOOWKKWOOYYYK.',
    '.KKWWWWWWWWWWWWKK.',
    'KOOOWWWWWWWWWWOOOK',
    'KYYWWWWWWWWWWWWYYK',
    '.KKKWWWWWWWWWWKKK.',
    '.KWWKKK....KKKWWK.',
    '.KKKK........KKKK.',
    '..................'
  ];
  const MUNCHKIN_RUN_1 = [
    '..................',
    '..................',
    '.KKK..........KKK.',
    'KYPKK..KKKK..KKPYK',
    'KYOYOKKOOOOOOKOOYK',
    'KYYYYWYYYYYYWYYYYK',
    'KYYYYKKYYYYKKYYYYK',
    'KYYYKWKKYYKWKKYYYK',
    'KYYYKKKKYYKKKKYYYK',
    'KPPYGGWWNNWWGGYPPK',
    '.KYYYOOWKKWOOYYYK.',
    '.KKWWWWWWWWWWWWKK.',
    'KOOOWWWWWWWWWWOOOK',
    'KYYWWWWWWWWWWWWYYK',
    '.KKKWWWWWWWWWWKKK.',
    '...KWWKKKKKKWWK...',
    '...KKKK....KKKK...',
    '..................'
  ];
  const MUNCHKIN_HAPPY = [
    '..................',
    '..................',
    '.KKK..........KKK.',
    'KYPKK..KKKK..KKPYK',
    'KYOYOKKOOOOOOKOOYK',
    'KYYYYWYYYYYYWYYYYK',
    'KYYYYKKYYYYKKYYYYK',
    'KYYYKYYKYYKYYKYYYK',
    'KPPYYYYYYYYYYYYPPK',
    'KPPPYYWWNNWWYYPPPK',
    '.KYYYOOWKKWOOYYYK.',
    '.KKWWWWWWWWWWWWKK.',
    'KOOOWWWWWWWWWWOOOK',
    'KYYWWWWWWWWWWWWYYK',
    'KOOOOWWWWWWWWOOOOK',
    '.KKKWWWWWWWWWWKKK.',
    '..KWWKK....KKWWK..',
    '..KKKK......KKKK..'
  ];
  const MUNCHKIN_DIZZY = [
    '..................',
    '..................',
    '.KKK..........KKK.',
    'KYPKK..KKKK..KKPYK',
    'KYOYOKKOOOOOOKOOYK',
    'KYYYYWYYYYYYWYYYYK',
    'KYYKYKYYYYYYKYKYYK',
    'KYYYKKYYYYYYKKYYYK',
    'KYYKYKYYYYYYKYKYYK',
    'KPPYGGWWNNWWGGYPPK',
    '.KYYYOOWKKWOOYYYK.',
    '.KKWWWWWWWWWWWWKK.',
    'KOOOWWWWWWWWWWOOOK',
    'KYYWWWWWWWWWWWWYYK',
    'KOOOOWWWWWWWWOOOOK',
    '.KKKWWWWWWWWWWKKK.',
    '..KWWKK....KKWWK..',
    '..KKKK......KKKK..'
  ];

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
    shadow_idle_0: SHADOW_IDLE_0,
    shadow_idle_1: SHADOW_IDLE_1,
    shadow_run_0: SHADOW_RUN_0,
    shadow_run_1: SHADOW_RUN_1,
    shadow_happy: SHADOW_HAPPY,
    shadow_dizzy: SHADOW_DIZZY,
    maine_idle_0: MAINE_IDLE_0,
    maine_idle_1: MAINE_IDLE_1,
    maine_run_0: MAINE_RUN_0,
    maine_run_1: MAINE_RUN_1,
    maine_happy: MAINE_HAPPY,
    maine_dizzy: MAINE_DIZZY,
    munchkin_idle_0: MUNCHKIN_IDLE_0,
    munchkin_idle_1: MUNCHKIN_IDLE_1,
    munchkin_run_0: MUNCHKIN_RUN_0,
    munchkin_run_1: MUNCHKIN_RUN_1,
    munchkin_happy: MUNCHKIN_HAPPY,
    munchkin_dizzy: MUNCHKIN_DIZZY,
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
    const accRarity = eff.accRarity || 'R';
    const outRarity = eff.outfitRarity || 'R';
    const t = Number(eff.time) || 0;
    const maxLv = Math.max(accLv, outLv);
    const topRarity = accLv >= outLv ? accRarity : outRarity;

    // 1. Behind-cat aura (LV.2+) & rotating prismatic rainbow halo ring + beams (LV.3 MAX)
    if (maxLv >= 2) {
      ctx.save();
      const auraR = (catW * s) * (maxLv >= 3 ? 0.86 : 0.68);
      const glowCol = RARITY_GLOW[topRarity] || '#38BDF8';
      ctx.globalAlpha = maxLv >= 3 ? 0.30 : 0.22;
      ctx.fillStyle = glowCol;
      ctx.beginPath();
      ctx.arc(Math.round(cx), Math.round(cy - 1 * s), Math.round(auraR), 0, Math.PI * 2);
      ctx.fill();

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
        // 8 golden starlight beams behind cat
        ctx.globalAlpha = 0.62;
        for (let r = 0; r < 8; r++) {
          const ra = t * 0.95 + (r * Math.PI) / 4;
          const x1 = cx + Math.cos(ra) * (auraR * 0.78);
          const y1 = cy - 2 * s + Math.sin(ra) * (auraR * 0.78);
          const x2 = cx + Math.cos(ra) * (auraR * 1.28);
          const y2 = cy - 2 * s + Math.sin(ra) * (auraR * 1.28);
          ctx.strokeStyle = r % 2 === 0 ? '#FFD93D' : RAINBOW_COLS[r % RAINBOW_COLS.length];
          ctx.lineWidth = Math.max(1.5, s * 0.72);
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

    // 3. Outfit Layer + Dramatic LV.1-LV.3 Evolution
    if (outfitId && OUTFIT_OFFSETS[outfitId]) {
      const ocfg = OUTFIT_OFFSETS[outfitId];
      let ooy = ocfg.oy + catYOff;
      if (pose === 'idle_1') ooy = ocfg.idle1Oy + catYOff;
      if (pose === 'dizzy') ooy = ocfg.dizzyOy + catYOff;
      const oSpr = getSpriteCanvas(ocfg.sprite);
      const oox = flipX ? (catW - ocfg.ox - oSpr.width) : ocfg.ox;
      const scaleBoost = outLv >= 3 ? 1.18 : (outLv >= 2 ? 1.10 : 1.0);
      const os = s * scaleBoost;
      const baseW = oSpr.width * s;
      const baseH = oSpr.height * s;
      const ow = oSpr.width * os;
      const oh = oSpr.height * os;
      const oxPx = x + oox * s - (ow - baseW) / 2;
      const oyPx = y + ooy * s - (oh - baseH) / 2;

      // LV.3 MAX: twin glowing prismatic energy wing-flares behind torso!
      if (outLv >= 3) {
        ctx.save();
        const flap = Math.sin(t * 7) * s * 0.8;
        const wingCol = RAINBOW_COLS[Math.floor(t * 6) % RAINBOW_COLS.length];
        drawMiniWing(ctx, oxPx - s * 3.8, oyPx + oh * 0.3 + flap, s * 1.15, -1, '#FFFFFF', wingCol, true);
        drawMiniWing(ctx, oxPx + ow + s * 1.4, oyPx + oh * 0.3 + flap, s * 1.15, 1, '#FFFFFF', wingCol, true);
        ctx.restore();
      }

      // LV.2+: crisp golden/rarity outline glow behind evolved outfit
      if (outLv >= 2) {
        ctx.save();
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = outLv >= 3 ? '#FFD93D' : (RARITY_GLOW[outRarity] || '#38BDF8');
        ctx.fillRect(Math.round(oxPx - 1), Math.round(oyPx - 1), Math.round(ow + 2), Math.round(oh + 2));
        ctx.restore();
      }

      draw(ctx, ocfg.sprite, oxPx, oyPx, os, flipX);

      if (outLv >= 2) {
        const blink = Math.sin(t * 7.5);
        const rimCol = outLv >= 3 ? RAINBOW_COLS[Math.floor(t * 7) % RAINBOW_COLS.length] : (RARITY_GLOW[outRarity] || '#FFD93D');
        ctx.save();
        // Shoulder/hem shimmer & center chest jewel
        drawPixelSparkle(ctx, oxPx + ow * 0.14, oyPx + oh * 0.25, s * (blink > 0 ? 1.05 : 0.72), '#FFD93D');
        drawPixelSparkle(ctx, oxPx + ow * 0.86, oyPx + oh * 0.68, s * (blink < 0 ? 1.05 : 0.72), '#FFFFFF');
        drawPixelSparkle(ctx, oxPx + ow * 0.5, oyPx + oh * 0.45, s * 1.15, rimCol);
        // Rising golden pixel dust
        const rise = (t * 18) % (oh + s * 4);
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(Math.round(oxPx + ow * 0.25), Math.round(oyPx + oh - rise), Math.max(2, s * 0.85), Math.max(2, s * 0.85));
        ctx.fillRect(Math.round(oxPx + ow * 0.75), Math.round(oyPx + oh - ((rise + 10) % (oh + s * 4))), Math.max(2, s * 0.85), Math.max(2, s * 0.85));

        if (outLv >= 3) {
          for (let k = 0; k < 4; k++) {
            const ang = -t * 3.2 + (k * Math.PI) / 2;
            const sx = oxPx + ow * 0.5 + Math.cos(ang) * (ow * 0.72);
            const sy = oyPx + oh * 0.5 + Math.sin(ang) * (oh * 0.78);
            drawPixelSparkle(ctx, sx, sy, s * 0.9, RAINBOW_COLS[(k + Math.floor(t * 6)) % RAINBOW_COLS.length]);
          }
        }
        ctx.restore();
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
    const pad = lv >= 2 ? 5 : 2;
    const w = spr.width * s + pad * 2;
    const h = spr.height * s + pad * 2;
    canvasEl.width = w;
    canvasEl.height = h;
    const ctx = canvasEl.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);
    if (lv >= 2) {
      ctx.save();
      ctx.globalAlpha = lv >= 3 ? 0.38 : 0.24;
      ctx.fillStyle = RARITY_GLOW[rarity] || '#38BDF8';
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, Math.max(w, h) * 0.44, 0, Math.PI * 2);
      ctx.fill();
      if (lv >= 3) {
        ctx.globalAlpha = 0.85;
        ctx.strokeStyle = '#FFD93D';
        ctx.lineWidth = 2;
        ctx.strokeRect(1, 1, w - 2, h - 2);
      }
      ctx.restore();
    }
    ctx.drawImage(spr, pad, pad, spr.width * s, spr.height * s);
    if (lv >= 2) {
      drawPixelSparkle(ctx, w - 5, 5, 1.5, '#FFD93D');
      drawPixelSparkle(ctx, 5, h - 5, 1.2, '#FFFFFF');
    }
    if (lv >= 3) {
      drawPixelSparkle(ctx, w / 2, 4, 2, '#FF5BB2');
      drawPixelSparkle(ctx, w - 6, h - 5, 1.5, '#38BDF8');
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
