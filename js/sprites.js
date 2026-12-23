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
    'v': '#FF2E63'  // Danger bright red (bomb mark / chili pepper)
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
    acc_crown: ACC_CROWN,
    acc_shades: ACC_SHADES,
    outfit_sailor: OUTFIT_SAILOR,
    outfit_cape: OUTFIT_CAPE,
    outfit_hoodie: OUTFIT_HOODIE,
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

  // Accessory anchor offsets relative to the 18x18 cat sprite grid
  const ACC_OFFSETS = {
    bow: { sprite: 'acc_bow', ox: 0, oy: -2, dizzyOy: -1, idle1Oy: -1 },
    crown: { sprite: 'acc_crown', ox: 4, oy: -5, dizzyOy: -4, idle1Oy: -4 },
    shades: { sprite: 'acc_shades', ox: 2, oy: 5, dizzyOy: 5, idle1Oy: 6 }
  };

  // Outfit anchor offsets relative to the 18x18 cat sprite grid
  const OUTFIT_OFFSETS = {
    sailor: { sprite: 'outfit_sailor', ox: 1, oy: 10, dizzyOy: 10, idle1Oy: 11 },
    cape: { sprite: 'outfit_cape', ox: 0, oy: 10, dizzyOy: 10, idle1Oy: 11 },
    hoodie: { sprite: 'outfit_hoodie', ox: 1, oy: 10, dizzyOy: 10, idle1Oy: 11 }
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

  function drawCatWithAccessory(ctx, catId, pose, accessoryId, x, y, scale, flipX, outfitId) {
    const s = scale || 3;
    const catW = 18;
    const key = `${catId}_${pose}`;
    const resolvedKey = RAW_GRIDS[key] ? key : `${catId}_idle_0`;
    draw(ctx, resolvedKey, x, y, s, flipX);

    if (outfitId && OUTFIT_OFFSETS[outfitId]) {
      const ocfg = OUTFIT_OFFSETS[outfitId];
      let ooy = ocfg.oy;
      if (pose === 'idle_1') ooy = ocfg.idle1Oy;
      if (pose === 'dizzy') ooy = ocfg.dizzyOy;
      const oSpr = getSpriteCanvas(ocfg.sprite);
      const oox = flipX ? (catW - ocfg.ox - oSpr.width) : ocfg.ox;
      draw(ctx, ocfg.sprite, x + oox * s, y + ooy * s, s, flipX);
    }

    if (accessoryId && ACC_OFFSETS[accessoryId]) {
      const cfg = ACC_OFFSETS[accessoryId];
      let oy = cfg.oy;
      if (pose === 'idle_1') oy = cfg.idle1Oy;
      if (pose === 'dizzy') oy = cfg.dizzyOy;
      const accSpr = getSpriteCanvas(cfg.sprite);
      const ox = flipX ? (catW - cfg.ox - accSpr.width) : cfg.ox;
      draw(ctx, cfg.sprite, x + ox * s, y + oy * s, s, flipX);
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

  global.PixelSprites = {
    PALETTE,
    RAW_GRIDS,
    ACC_OFFSETS,
    OUTFIT_OFFSETS,
    getSpriteCanvas,
    draw,
    drawCatWithAccessory,
    renderToCanvas
  };
})(typeof window !== 'undefined' ? window : globalThis);
