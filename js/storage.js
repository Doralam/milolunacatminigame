/* ==========================================================================
   Luna & Milo's Snack Catch v19 — One-Time Save Epoch Reset
   Wraps localStorage with safe in-memory fallback for WebViews / sandboxes.
   Uses STORAGE_KEY ('luna_milo_snack_catch_v1') with SAVE_EPOCH one-time wipe.
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'luna_milo_snack_catch_v1';
  const SAVE_EPOCH = 'v33_reset_20261225';

  // v23: Global reset, Mochi 35% -1.5 heart, SR/SSR LV.3 Blue Hearts, Feed Cat 10 fish, Smart Gacha!
  const FEED_CAT_COST = 10;
  const GACHA_COST_SINGLE = 45;
  const GACHA_COST_MULTI = 191;
  const GACHA_MULTI_COUNT = 5;
  const MAX_COSMETIC_LEVEL = 3;
  const SSR_PITY_LIMIT = 15;

  const RARITY_CONFIG = {
    R:   { label: 'R',   rate: 0.60, upgradeCosts: [0, 29, 59],   maxRefund: 29 },
    SR:  { label: 'SR',  rate: 0.30, upgradeCosts: [0, 45, 88],   maxRefund: 59 },
    SSR: { label: 'SSR', rate: 0.10, upgradeCosts: [0, 74, 133],  maxRefund: 117 }
  };

  const LEVEL_TIERS = [
    '',
    '基礎像素款式',
    '鑲金飾邊＋寶石胸針',
    '皇家彩帶＋星芒盛裝'
  ];

  // 5 Unlockable Cats (ascending price: 布丁 → 毛毛 → 麻糬 → 煤球 → 雪球)
  const CATS = [
    {
      id: 'milo',
      name: '布丁',
      breed: '橘貓',
      color: '#E66B2C',
      cost: 0,
      passive: '開局敏捷・Combo +0.5×（越吃越圓分 3 段變慢）',
      shopPerk: '開局敏捷・Combo +0.5×・COMBO 暴走 ×2.5',
      shopTradeoff: '越吃越圓會分 3 段變慢（發動 COMBO 即刻回速）',
      turboName: '閃電暴走 ×2.5！',
      turboShort: '⚡ 閃電暴走'
    },
    {
      id: 'maine',
      name: '毛毛',
      breed: '長毛灰色英短',
      color: '#8B95A5',
      cost: 146,
      passive: '接食 +35%・50% 免疫大小陷阱（免疫後需多 1 金罐）',
      shopPerk: '接食 +35%・50% 免疫大小陷阱・負面減半',
      shopTradeoff: '每次免疫後，儲滿 COMBO 需多 1 金罐（上限 6）',
      turboName: '貓王咆哮清場！',
      turboShort: '⚡ 貓王咆哮'
    },
    {
      id: 'munchkin',
      name: '麻糬',
      breed: '三色花貓',
      color: '#D97706',
      cost: 176,
      passive: '近身陷阱 35% 變金罐即吃（短腳較慢・中陷阱 35% 扣 1.5 心）',
      shopPerk: '近身陷阱 35% 變金罐即吃，極速儲存 COMBO',
      shopTradeoff: '短腳步速較悠閒，直接中陷阱 35% 多扣半顆心',
      turboName: '彈力滾滾球！',
      turboShort: '⚡ 彈力滾球'
    },
    {
      id: 'shadow',
      name: '煤球',
      breed: '幸運黑貓',
      color: '#334155',
      cost: 215,
      passive: '2 金罐自動 COMBO・3 分身＋22% 閃避（分身中陷阱即斷）',
      shopPerk: '2 金罐自動 COMBO・3 分身接食＋22% 閃避',
      shopTradeoff: '分身範圍較闊，任一分身觸碰陷阱會提早結束 COMBO',
      turboName: '暗影分身！',
      turboShort: '⚡ 暗影分身'
    },
    {
      id: 'luna',
      name: '雪球',
      breed: '灰白虎斑美短',
      color: '#FF5BB2',
      cost: 351,
      passive: '全場最快・COMBO ×1.25 吸零食（會氣喘・大陷阱需 PUSH）',
      shopPerk: '全場最快・COMBO 得分 ×1.25＋黑洞全場吸零食',
      shopTradeoff: '連續衝刺會氣喘休息；COMBO 吸來較快大陷阱需 PUSH',
      turboName: '黑洞大吸力 ×1.25！',
      turboShort: '⚡ 黑洞吸力 ×1.25'
    }
  ];

  // 10 Headwear Items (5 R / 3 SR / 2 SSR — SR & SSR have gameplay skills!)
  const ACCESSORIES = [
    { id: 'bow',        category: 'headwear', name: '粉紅蝴蝶結',   rarity: 'R',   sprite: 'acc_bow',        desc: '經典可愛千禧蝴蝶結', skill: null },
    { id: 'leaf',       category: 'headwear', name: '貓草小嫩芽',   rarity: 'R',   sprite: 'acc_leaf',       desc: '活力滿滿頭頂貓草芽', skill: null },
    { id: 'beret',      category: 'headwear', name: '畫家貝雷帽',   rarity: 'R',   sprite: 'acc_beret',      desc: '文青紅白奶油貝雷帽', skill: null },
    { id: 'flower',     category: 'headwear', name: '小雛菊花飾',   rarity: 'R',   sprite: 'acc_flower',     desc: '春日清新白色小雛菊', skill: null },
    { id: 'headphones', category: 'headwear', name: 'Y2K 潮流耳機', rarity: 'R',   sprite: 'acc_headphones', desc: '電光藍粉復古耳機',   skill: null },
    {
      id: 'crown', category: 'headwear', name: '小皇冠', rarity: 'SR', sprite: 'acc_crown', desc: '鑲滿寶石的主子皇冠',
      skill: { kind: 'scoreBoost', scoreBonusPct: [12, 18, 25] }
    },
    {
      id: 'shades', category: 'headwear', name: 'Y2K 像素墨鏡', rarity: 'SR', sprite: 'acc_shades', desc: '超帥氣閃綠反光墨鏡',
      skill: { kind: 'speedBoost', speedBonusPct: [12, 18, 24] }
    },
    {
      id: 'witch', category: 'headwear', name: '星夜魔法帽', rarity: 'SR', sprite: 'acc_witch', desc: '紫色星空魔法師尖帽',
      skill: { kind: 'turboCharge', turboChargeBonusPct: [20, 30, 42] }
    },
    {
      id: 'halo', category: 'headwear', name: '聖潔天使光環', rarity: 'SSR', sprite: 'acc_halo', desc: '散發柔和聖光的雙翼環',
      skill: { kind: 'shieldCd', shieldIntervalSec: [9.0, 7.5, 6.0] }
    },
    {
      id: 'tiara', category: 'headwear', name: '星空鑽石后冠', rarity: 'SSR', sprite: 'acc_tiara', desc: '稜彩鑽石頂級皇室后冠',
      skill: { kind: 'scoreFish', scoreBonusPct: [22, 32, 45], bonusEndFish: [2, 3, 5] }
    }
  ];

  // 10 Outfit Items (5 R / 3 SR / 2 SSR — SR & SSR have gameplay skills!)
  const OUTFITS = [
    { id: 'sailor',   category: 'outfit', name: '粉紅水手服',   rarity: 'R',   sprite: 'outfit_sailor',   desc: '經典粉白水手領制服',   skill: null },
    { id: 'scarf',    category: 'outfit', name: '保暖圍巾',     rarity: 'R',   sprite: 'outfit_scarf',    desc: '紅白條紋冬日針織圍巾', skill: null },
    { id: 'apron',    category: 'outfit', name: '薄荷咖啡圍裙', rarity: 'R',   sprite: 'outfit_apron',    desc: '愛心點綴咖啡廳圍裙',   skill: null },
    { id: 'overalls', category: 'outfit', name: '牛仔吊帶褲',   rarity: 'R',   sprite: 'outfit_overalls', desc: '金鈕扣醒目工裝吊帶褲', skill: null },
    { id: 'bell',     category: 'outfit', name: '開運金鈴鐺',   rarity: 'R',   sprite: 'outfit_bell',     desc: '紅繩配響亮好運大鈴鐺', skill: null },
    {
      id: 'cape', category: 'outfit', name: '超人披風', rarity: 'SR', sprite: 'outfit_cape', desc: '珊瑚紅飛揚英雄披風',
      skill: { kind: 'speedBoost', speedBonusPct: [10, 16, 24] }
    },
    {
      id: 'hoodie', category: 'outfit', name: 'Y2K 潮流衛衣', rarity: 'SR', sprite: 'outfit_hoodie', desc: '霧藍紫星星街頭衛衣',
      skill: { kind: 'shieldCd', shieldIntervalSec: [13.0, 11.0, 9.5] }
    },
    {
      id: 'kimono', category: 'outfit', name: '櫻花和服', rarity: 'SR', sprite: 'outfit_kimono', desc: '粉櫻金腰帶祭典浴衣',
      skill: { kind: 'comboGuard', comboTimeBonus: [1.0, 1.5, 2.2], hazardDmgReducePct: [30, 30, 30] }
    },
    {
      id: 'angel', category: 'outfit', name: '聖潔天使禮服', rarity: 'SSR', sprite: 'outfit_angel', desc: '蓬鬆發光冰藍羽毛禮服',
      skill: { kind: 'speedBoost', speedBonusPct: [18, 24, 32] }
    },
    {
      id: 'galaxy', category: 'outfit', name: '銀河偶像戰衣', rarity: 'SSR', sprite: 'outfit_galaxy', desc: '閃亮亮星塵千禧舞台戰衣',
      skill: { kind: 'magnetTurbo', magnetBonusPct: [25, 35, 45], turboChargeBonusPct: [35, 50, 65], scoreBonusPct: [15, 15, 15] }
    }
  ];

  // 2 SSR-Only Back Wings Items (背翼)
  const WINGS = [
    {
      id: 'seraph_wings', category: 'wings', name: '熾天使光翼', rarity: 'SSR', sprite: 'wing_seraph', desc: '純白金邊神聖光翼，並附帶星光光環',
      skill: { kind: 'shieldCd', shieldIntervalSec: [10.0, 8.5, 7.0] }
    },
    {
      id: 'demon_wings', category: 'wings', name: '暗夜幻彩魔翼', rarity: 'SSR', sprite: 'wing_demon', desc: '紫金暗夜魔翼，散發幻彩星光',
      skill: { kind: 'scoreTurbo', scoreBonusPct: [25, 35, 50], turboChargeBonusPct: [25, 35, 50] }
    }
  ];

  const ALL_COSMETICS = [...ACCESSORIES, ...OUTFITS, ...WINGS];

  const BADGE_META = {
    chickenStreak10: { id: 'chickenStreak10', label: '連中 10 塊雞肉乾', target: 10 },
    score400: { id: 'score400', label: '單局達到 400 分', target: 400 },
    gamesPlayed5: { id: 'gamesPlayed5', label: '累積遊玩 5 局', target: 5 }
  };

  // Cat Toys Shop (Active Skill Items — max 1 use per round, consumables cannot stack!)
  const TOYS = [
    {
      id: 'catnip',
      name: '貓草',
      cost: 29,
      type: 'consumable',
      usesPerBuy: 1,
      sprite: 'toy_catnip',
      badge: '1次消耗',
      skillName: '直線淨化',
      desc: '清除貓咪正上方最近的陷阱（每局 1 次）'
    },
    {
      id: 'silvervine',
      name: '木天蓼',
      cost: 68,
      type: 'consumable',
      usesPerBuy: 3,
      sprite: 'toy_silvervine',
      badge: '3次消耗',
      skillName: '召喚金罐頭',
      desc: '立即掉落 3 個金罐頭（每局 1 次）'
    },
    {
      id: 'teaser',
      name: '逗貓棒',
      cost: 146,
      type: 'permanent',
      usesPerBuy: 0,
      sprite: 'toy_teaser',
      badge: '永久持有',
      skillName: '隨時 COMBO',
      desc: '隨時發動 COMBO TIME（冷卻 28 秒）'
    }
  ];

  // Breakthrough Achievement Titles (11 total incl. 爆機王)
  const BREAKTHROUGH_TITLES = [
    { id: 'combo_50',     name: '連擊新星',       desc: '單局達成 50 Combo',                  category: 'combo' },
    { id: 'combo_200',    name: '連擊狂魔 200+',   desc: '單局突破 200 Combo',               category: 'combo' },
    { id: 'combo_400',    name: '神級連擊王 400+', desc: '單局突破 400 Combo',               category: 'combo' },
    { id: 'trap_10',      name: '陷阱吸塵機',     desc: '累積踩中陷阱 10 次',               category: 'trap' },
    { id: 'trap_30',      name: '專業踩雷大王',   desc: '累積踩中陷阱 30 次',               category: 'trap' },
    { id: 'trap_60',      name: '洋蔥終極品鑑師', desc: '累積踩中陷阱 60 次',               category: 'trap' },
    { id: 'trap_round_3', name: '一局吃滿三連雷', desc: '單局踩中 3 次陷阱出局',            category: 'trap' },
    { id: 'survive_60',   name: '一分鐘倖存貓',   desc: '單局堅持滿 60 秒',                 category: 'survive' },
    { id: 'survive_120',  name: '不死九命神貓',   desc: '單局堅持滿 120 秒',                category: 'survive' },
    { id: 'score_1500',   name: '黃金罐頭大富翁', desc: '單局獲得 1500 分',                 category: 'score' },
    { id: 'all_maxed',    name: '爆機王',         desc: '收齊全部貓咪、玩具與外觀，並全部升至 LV.3', category: 'master' }
  ];

  function createEmptyLoadouts() {
    const map = {};
    CATS.forEach((c) => {
      map[c.id] = { accessory: null, outfit: null, wings: null };
    });
    return map;
  }

  function createDefaultState() {
    return {
      saveEpoch: SAVE_EPOCH,
      playerName: '',
      highScore: 0,
      totalFish: 0,
      unlockedCats: ['milo'],
      selectedCat: 'milo',
      restingCatId: null,
      grumpyCats: [],
      catLoadouts: createEmptyLoadouts(),
      unlockedAccessories: [],
      equippedAccessory: null,
      accessoryLevels: {},
      unlockedOutfits: [],
      equippedOutfit: null,
      outfitLevels: {},
      unlockedWings: [],
      equippedWings: null,
      wingsLevels: {},
      toys: {
        catnipUses: 0,
        silvervineUses: 0,
        teaserOwned: false,
        everBoughtCatnip: false,
        everBoughtSilvervine: false,
        equippedToy: null
      },
      unlockedTitles: [],
      selectedTitleId: null,
      lifetimeTrapsHit: 0,
      bestComboEver: 0,
      bestSurvivalSec: 0,
      gachaPitySSR: 0,
      totalPulls: 0,
      hasCompletedIntroRound: false,
      hasSeenHomeGuide: false,
      hasSeenLunaPushPrompt: false,
      muted: false,
      badges: {
        chickenStreak10: { progress: 0, target: 10, unlocked: false },
        score400: { progress: 0, target: 400, unlocked: false },
        gamesPlayed5: { progress: 0, target: 5, unlocked: false }
      }
    };
  }

  let memoryState = createDefaultState();

  function safeRead() {
    try {
      if (typeof localStorage === 'undefined') return null;
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === null || raw === '') return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        try { localStorage.removeItem(STORAGE_KEY); } catch (_e2) {}
        return null;
      }
      return parsed;
    } catch (_e) {
      try {
        if (typeof localStorage !== 'undefined') localStorage.removeItem(STORAGE_KEY);
      } catch (_e2) {}
      return null;
    }
  }

  function safeWrite(state) {
    memoryState = state;
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      }
    } catch (_e) {}
  }

  function sanitizeName(rawName) {
    if (typeof rawName !== 'string') return '';
    return rawName.trim().slice(0, 12);
  }

  function clampLevel(val) {
    const n = Math.floor(Number(val) || 1);
    return Math.max(1, Math.min(MAX_COSMETIC_LEVEL, n));
  }

  function normalize(raw) {
    const def = createDefaultState();
    if (!raw || typeof raw !== 'object') return def;

    const validCatIds = new Set(CATS.map((c) => c.id));
    const unlockedCats = Array.isArray(raw.unlockedCats)
      ? Array.from(new Set(['milo', ...raw.unlockedCats.filter((id) => validCatIds.has(id))]))
      : ['milo'];
    const selectedCat = raw.selectedCat && unlockedCats.includes(raw.selectedCat)
      ? raw.selectedCat
      : 'milo';

    const validAccIds = new Set(ACCESSORIES.map((a) => a.id));
    const unlockedAcc = Array.isArray(raw.unlockedAccessories)
      ? Array.from(new Set(raw.unlockedAccessories.filter((id) => validAccIds.has(id))))
      : [];
    const equippedAcc = raw.equippedAccessory && unlockedAcc.includes(raw.equippedAccessory)
      ? raw.equippedAccessory
      : null;

    const accessoryLevels = {};
    const rawAccLevels = raw.accessoryLevels && typeof raw.accessoryLevels === 'object' ? raw.accessoryLevels : {};
    unlockedAcc.forEach((id) => {
      accessoryLevels[id] = clampLevel(rawAccLevels[id] || 1);
    });

    const validOutfitIds = new Set(OUTFITS.map((o) => o.id));
    const unlockedOutfits = Array.isArray(raw.unlockedOutfits)
      ? Array.from(new Set(raw.unlockedOutfits.filter((id) => validOutfitIds.has(id))))
      : [];
    const equippedOutfit = raw.equippedOutfit && unlockedOutfits.includes(raw.equippedOutfit)
      ? raw.equippedOutfit
      : null;

    const outfitLevels = {};
    const rawOutfitLevels = raw.outfitLevels && typeof raw.outfitLevels === 'object' ? raw.outfitLevels : {};
    unlockedOutfits.forEach((id) => {
      outfitLevels[id] = clampLevel(rawOutfitLevels[id] || 1);
    });

    const validWingIds = new Set(WINGS.map((w) => w.id));
    const unlockedWings = Array.isArray(raw.unlockedWings)
      ? Array.from(new Set(raw.unlockedWings.filter((id) => validWingIds.has(id))))
      : [];
    const equippedWings = raw.equippedWings && unlockedWings.includes(raw.equippedWings)
      ? raw.equippedWings
      : null;

    const wingsLevels = {};
    const rawWingsLevels = raw.wingsLevels && typeof raw.wingsLevels === 'object' ? raw.wingsLevels : {};
    unlockedWings.forEach((id) => {
      wingsLevels[id] = clampLevel(rawWingsLevels[id] || 1);
    });

    const restingCatId = (unlockedCats.length > 1 && raw.restingCatId && unlockedCats.includes(raw.restingCatId))
      ? raw.restingCatId
      : null;

    // v22: Exclusive per-cat cosmetic loadouts across all 3 categories (migrates v19-v21 saves safely)
    const catLoadouts = createEmptyLoadouts();
    const hasRawLoadouts = raw.catLoadouts && typeof raw.catLoadouts === 'object' && !Array.isArray(raw.catLoadouts);
    if (hasRawLoadouts) {
      CATS.forEach((c) => {
        const src = raw.catLoadouts[c.id];
        if (!src || typeof src !== 'object') return;
        if (src.accessory && unlockedAcc.includes(src.accessory)) catLoadouts[c.id].accessory = src.accessory;
        if (src.outfit && unlockedOutfits.includes(src.outfit)) catLoadouts[c.id].outfit = src.outfit;
        if (src.wings && unlockedWings.includes(src.wings)) catLoadouts[c.id].wings = src.wings;
      });
    } else {
      catLoadouts[selectedCat] = {
        accessory: equippedAcc,
        outfit: equippedOutfit,
        wings: equippedWings
      };
    }
    const order = [];
    if (restingCatId) order.push(restingCatId);
    if (!order.includes(selectedCat)) order.push(selectedCat);
    CATS.forEach((c) => { if (!order.includes(c.id)) order.push(c.id); });
    const usedAcc = new Set();
    const usedOut = new Set();
    const usedWing = new Set();
    order.forEach((cid) => {
      const ld = catLoadouts[cid];
      if (ld.accessory) {
        if (usedAcc.has(ld.accessory)) ld.accessory = null;
        else usedAcc.add(ld.accessory);
      }
      if (ld.outfit) {
        if (usedOut.has(ld.outfit)) ld.outfit = null;
        else usedOut.add(ld.outfit);
      }
      if (ld.wings) {
        if (usedWing.has(ld.wings)) ld.wings = null;
        else usedWing.add(ld.wings);
      }
    });
    const activeLoadout = catLoadouts[selectedCat] || { accessory: null, outfit: null, wings: null };

    const badges = def.badges;
    if (raw.badges && typeof raw.badges === 'object') {
      Object.keys(BADGE_META).forEach((k) => {
        const src = raw.badges[k];
        if (src && typeof src === 'object') {
          const target = BADGE_META[k].target;
          const progress = Math.min(target, Math.max(0, Math.floor(Number(src.progress) || 0)));
          const unlockedFlag = Boolean(src.unlocked) || progress >= target;
          badges[k] = {
            progress: unlockedFlag ? target : progress,
            target,
            unlocked: unlockedFlag
          };
        }
      });
    }

    const validToyIds = new Set(TOYS.map((t) => t.id));
    const rawToys = raw.toys && typeof raw.toys === 'object' ? raw.toys : {};
    const catnipUses = Math.min(1, Math.max(0, Math.floor(Number(rawToys.catnipUses) || 0)));
    const silvervineUses = Math.min(3, Math.max(0, Math.floor(Number(rawToys.silvervineUses) || 0)));
    const toys = {
      catnipUses,
      silvervineUses,
      teaserOwned: Boolean(rawToys.teaserOwned),
      everBoughtCatnip: Boolean(rawToys.everBoughtCatnip) || catnipUses > 0,
      everBoughtSilvervine: Boolean(rawToys.everBoughtSilvervine) || silvervineUses > 0,
      equippedToy: rawToys.equippedToy && validToyIds.has(rawToys.equippedToy) ? rawToys.equippedToy : null
    };
    if (toys.equippedToy === 'teaser' && !toys.teaserOwned) {
      toys.equippedToy = null;
    }

    const validTitleIds = new Set(BREAKTHROUGH_TITLES.map((t) => t.id));
    const unlockedTitles = Array.isArray(raw.unlockedTitles)
      ? Array.from(new Set(raw.unlockedTitles.filter((id) => validTitleIds.has(id))))
      : [];
    const selectedTitleId = (raw.selectedTitleId && unlockedTitles.includes(raw.selectedTitleId))
      ? raw.selectedTitleId
      : null;

    const grumpyCats = Array.isArray(raw.grumpyCats)
      ? Array.from(new Set(raw.grumpyCats.filter((id) => validCatIds.has(id))))
      : [];

    const normalized = {
      saveEpoch: SAVE_EPOCH,
      playerName: sanitizeName(raw.playerName),
      highScore: Math.max(0, Math.floor(Number(raw.highScore) || 0)),
      totalFish: Math.max(0, Math.floor(Number(raw.totalFish) || 0)),
      unlockedCats,
      selectedCat,
      restingCatId,
      grumpyCats,
      catLoadouts,
      unlockedAccessories: unlockedAcc,
      equippedAccessory: activeLoadout.accessory,
      accessoryLevels,
      unlockedOutfits,
      equippedOutfit: activeLoadout.outfit,
      outfitLevels,
      unlockedWings,
      equippedWings: activeLoadout.wings,
      wingsLevels,
      toys,
      unlockedTitles,
      selectedTitleId,
      lifetimeTrapsHit: Math.max(0, Math.floor(Number(raw.lifetimeTrapsHit) || 0)),
      bestComboEver: Math.max(0, Math.floor(Number(raw.bestComboEver) || 0)),
      bestSurvivalSec: Math.max(0, Math.floor(Number(raw.bestSurvivalSec) || 0)),
      gachaPitySSR: Math.max(0, Math.floor(Number(raw.gachaPitySSR) || 0)),
      totalPulls: Math.max(0, Math.floor(Number(raw.totalPulls) || 0)),
      hasCompletedIntroRound: Boolean(raw.hasCompletedIntroRound),
      hasSeenHomeGuide: Boolean(raw.hasSeenHomeGuide),
      hasSeenLunaPushPrompt: Boolean(raw.hasSeenLunaPushPrompt),
      muted: Boolean(raw.muted),
      badges
    };
    checkAndGrantCompletionTitle(normalized);
    return normalized;
  }

  function getCompletionProgress(stateOverride) {
    const st = stateOverride || getState();
    const catsOwned = Array.isArray(st.unlockedCats) ? st.unlockedCats.length : 0;
    const catsTotal = CATS.length;

    let cosmeticsMaxed = 0;
    ALL_COSMETICS.forEach((item) => {
      if (item.category === 'outfit') {
        if (st.unlockedOutfits && st.unlockedOutfits.includes(item.id) && clampLevel((st.outfitLevels && st.outfitLevels[item.id]) || 1) >= MAX_COSMETIC_LEVEL) {
          cosmeticsMaxed += 1;
        }
      } else if (item.category === 'wings') {
        if (st.unlockedWings && st.unlockedWings.includes(item.id) && clampLevel((st.wingsLevels && st.wingsLevels[item.id]) || 1) >= MAX_COSMETIC_LEVEL) {
          cosmeticsMaxed += 1;
        }
      } else if (st.unlockedAccessories && st.unlockedAccessories.includes(item.id) && clampLevel((st.accessoryLevels && st.accessoryLevels[item.id]) || 1) >= MAX_COSMETIC_LEVEL) {
        cosmeticsMaxed += 1;
      }
    });
    const cosmeticsTotal = ALL_COSMETICS.length;

    const toys = st.toys || {};
    const toysBought =
      (toys.teaserOwned ? 1 : 0) +
      ((toys.everBoughtCatnip || (toys.catnipUses || 0) > 0) ? 1 : 0) +
      ((toys.everBoughtSilvervine || (toys.silvervineUses || 0) > 0) ? 1 : 0);
    const toysTotal = TOYS.length;

    return {
      catsOwned,
      catsTotal,
      cosmeticsMaxed,
      cosmeticsTotal,
      toysBought,
      toysTotal,
      isAllMaxed: catsOwned >= catsTotal && cosmeticsMaxed >= cosmeticsTotal && toysBought >= toysTotal
    };
  }

  function checkAndGrantCompletionTitle(state) {
    if (!state) return false;
    const prog = getCompletionProgress(state);
    if (!prog.isAllMaxed) return false;
    if (!Array.isArray(state.unlockedTitles)) state.unlockedTitles = [];
    if (state.unlockedTitles.includes('all_maxed')) return false;
    state.unlockedTitles.push('all_maxed');
    state.selectedTitleId = 'all_maxed';
    return true;
  }

  function load() {
    const parsed = safeRead();
    if (parsed) {
      if (parsed.saveEpoch !== SAVE_EPOCH) {
        // v19 one-time global player record reset: wipe legacy save once and stamp current epoch
        const fresh = createDefaultState();
        safeWrite(fresh);
        return memoryState;
      }
      memoryState = normalize(parsed);
      return memoryState;
    }
    memoryState = normalize(memoryState);
    return memoryState;
  }

  function save(state) {
    const next = normalize(state || memoryState);
    safeWrite(next);
    return next;
  }

  function getState() {
    return memoryState;
  }

  function getCatById(id) {
    return CATS.find((c) => c.id === id) || CATS[0];
  }

  function buyCat(id) {
    const state = load();
    const cat = CATS.find((c) => c.id === id);
    if (!cat) return { ok: false, reason: 'not_found', missing: 0 };
    if (state.unlockedCats.includes(id)) {
      state.selectedCat = id;
      save(state);
      return { ok: true, alreadyUnlocked: true, cat, totalFish: state.totalFish, unlockedMasterTitle: false };
    }
    if (state.totalFish < cat.cost) {
      return { ok: false, reason: 'insufficient', missing: cat.cost - state.totalFish, cat, totalFish: state.totalFish };
    }
    state.totalFish -= cat.cost;
    state.unlockedCats.push(id);
    state.selectedCat = id;
    const unlockedMasterTitle = checkAndGrantCompletionTitle(state);
    save(state);
    return { ok: true, alreadyUnlocked: false, cat, totalFish: state.totalFish, unlockedMasterTitle };
  }

  function isCatResting(catId, stateOverride) {
    const st = stateOverride || getState();
    return Boolean(
      st &&
      Array.isArray(st.unlockedCats) &&
      st.unlockedCats.length > 1 &&
      st.restingCatId &&
      st.restingCatId === catId
    );
  }

  function setRestingCat(catId) {
    const state = load();
    state.restingCatId = (state.unlockedCats.length > 1 && catId && state.unlockedCats.includes(catId))
      ? catId
      : null;
    save(state);
    return state.restingCatId;
  }

  function setSelectedCat(catId) {
    const state = load();
    if (!state.unlockedCats.includes(catId)) return false;
    state.selectedCat = catId;
    save(state);
    return true;
  }

  function getRankTitle(score) {
    if (global.GameI18n && global.GameI18n.getRankTitle) {
      return global.GameI18n.getRankTitle(score);
    }
    const s = Math.max(0, Math.floor(Number(score) || 0));
    if (s <= 150) return '見習鏟屎官';
    if (s <= 350) return '合格罐頭官';
    if (s <= 600) return '御前試膳官';
    return '傳說級世一貓奴';
  }

  function computeEarnedFish(score) {
    const s = Math.max(0, Math.floor(Number(score) || 0));
    return Math.max(1, Math.floor(s / 100));
  }

  function getClosestBadgeHook(badges) {
    const incomplete = Object.keys(BADGE_META)
      .map((k) => {
        const b = badges[k] || { progress: 0, target: BADGE_META[k].target, unlocked: false };
        return {
          id: k,
          label: BADGE_META[k].label,
          progress: Math.min(b.target, Math.max(0, b.progress)),
          target: b.target,
          unlocked: Boolean(b.unlocked),
          ratio: b.target > 0 ? Math.min(1, b.progress / b.target) : 0
        };
      })
      .filter((b) => !b.unlocked);

    if (incomplete.length === 0) return null;
    incomplete.sort((a, b) => {
      if (b.ratio !== a.ratio) return b.ratio - a.ratio;
      return (a.target - a.progress) - (b.target - b.progress);
    });
    const best = incomplete[0];
    return {
      id: best.id,
      label: best.label,
      current: best.progress,
      target: best.target,
      percent: Math.round(best.ratio * 100)
    };
  }

  function recordRoundResult({ score, maxCombo, trapsHit, survivalSec, maxChickenStreak, bonusFish, isNormalRound }) {
    const state = load();
    const safeScore = Math.max(0, Math.floor(Number(score) || 0));
    const safeStreak = Math.max(0, Math.floor(Number(maxChickenStreak) || 0));
    const safeBonus = Math.max(0, Math.floor(Number(bonusFish) || 0));
    const safeMaxCombo = Math.max(0, Math.floor(Number(maxCombo) || 0));
    const safeTrapsHit = Math.max(0, Math.floor(Number(trapsHit) || 0));
    const safeSurvivalSec = Math.max(0, Math.floor(Number(survivalSec) || 0));

    const previousHighScore = state.highScore;
    const isNewRecord = safeScore > previousHighScore;
    const earnedFish = computeEarnedFish(safeScore) + safeBonus;

    state.totalFish += earnedFish;
    if (isNewRecord) {
      state.highScore = safeScore;
    }

    state.bestComboEver = Math.max(state.bestComboEver || 0, safeMaxCombo);
    state.bestSurvivalSec = Math.max(state.bestSurvivalSec || 0, safeSurvivalSec);
    state.lifetimeTrapsHit = (state.lifetimeTrapsHit || 0) + safeTrapsHit;

    // Multi-cat 1-round rest rule: after a normal round with >1 owned cat, played cat must rest 1 round
    if (isNormalRound && state.unlockedCats.length > 1) {
      state.restingCatId = state.selectedCat;
    }

    const newlyUnlockedBadges = [];
    const newlyUnlockedBadgeIds = [];
    const updateBadge = (key, candidateValue) => {
      const b = state.badges[key];
      const target = BADGE_META[key].target;
      const wasUnlocked = b.unlocked;
      b.progress = Math.min(target, Math.max(b.progress, candidateValue));
      if (b.progress >= target) {
        b.unlocked = true;
        b.progress = target;
        if (!wasUnlocked) {
          newlyUnlockedBadges.push(BADGE_META[key].label);
          newlyUnlockedBadgeIds.push(key);
        }
      }
    };

    updateBadge('chickenStreak10', safeStreak);
    updateBadge('score400', safeScore);
    updateBadge('gamesPlayed5', (state.badges.gamesPlayed5.progress || 0) + 1);

    const ownedTitles = new Set(state.unlockedTitles || []);
    const newlyUnlockedTitles = [];
    const checkTitle = (id, cond) => {
      if (cond && !ownedTitles.has(id)) {
        ownedTitles.add(id);
        const meta = BREAKTHROUGH_TITLES.find((t) => t.id === id);
        if (meta) newlyUnlockedTitles.push({ id: meta.id, name: meta.name, desc: meta.desc });
      }
    };
    checkTitle('combo_50', safeMaxCombo >= 50 || state.bestComboEver >= 50);
    checkTitle('combo_200', safeMaxCombo >= 200 || state.bestComboEver >= 200);
    checkTitle('combo_400', safeMaxCombo >= 400 || state.bestComboEver >= 400);
    checkTitle('trap_10', state.lifetimeTrapsHit >= 10);
    checkTitle('trap_30', state.lifetimeTrapsHit >= 30);
    checkTitle('trap_60', state.lifetimeTrapsHit >= 60);
    checkTitle('trap_round_3', safeTrapsHit >= 3);
    checkTitle('survive_60', safeSurvivalSec >= 60 || state.bestSurvivalSec >= 60);
    checkTitle('survive_120', safeSurvivalSec >= 120 || state.bestSurvivalSec >= 120);
    checkTitle('score_1500', safeScore >= 1500 || state.highScore >= 1500);
    const hadMaster = ownedTitles.has('all_maxed');
    checkTitle('all_maxed', getCompletionProgress(state).isAllMaxed);
    if (!hadMaster && ownedTitles.has('all_maxed')) state.selectedTitleId = 'all_maxed';
    state.unlockedTitles = Array.from(ownedTitles);

    save(state);

    return {
      previousHighScore,
      newHighScore: state.highScore,
      isNewRecord,
      earnedFish,
      bonusFish: safeBonus,
      totalFish: state.totalFish,
      restingCatId: state.restingCatId,
      newlyUnlockedBadges,
      newlyUnlockedBadgeIds,
      newlyUnlockedTitles,
      unlockedTitles: state.unlockedTitles.slice(),
      lifetimeTrapsHit: state.lifetimeTrapsHit,
      bestComboEver: state.bestComboEver,
      bestSurvivalSec: state.bestSurvivalSec,
      closestBadgeHook: getClosestBadgeHook(state.badges)
    };
  }

  function getAccessoryById(id) {
    return ACCESSORIES.find((a) => a.id === id) || null;
  }

  function getOutfitById(id) {
    return OUTFITS.find((o) => o.id === id) || null;
  }

  function getWingsById(id) {
    return WINGS.find((w) => w.id === id) || null;
  }

  function getCosmeticById(category, id) {
    if (category === 'outfit') return getOutfitById(id);
    if (category === 'wings') return getWingsById(id);
    return getAccessoryById(id);
  }

  function getCosmeticLevel(category, id) {
    const state = getState();
    if (!id) return 0;
    if (category === 'outfit') {
      if (!state.unlockedOutfits.includes(id)) return 0;
      return clampLevel(state.outfitLevels[id] || 1);
    }
    if (category === 'wings') {
      if (!state.unlockedWings || !state.unlockedWings.includes(id)) return 0;
      return clampLevel((state.wingsLevels && state.wingsLevels[id]) || 1);
    }
    if (!state.unlockedAccessories.includes(id)) return 0;
    return clampLevel(state.accessoryLevels[id] || 1);
  }

  function getCosmeticExtraHp(item, level) {
    if (!item || (Number(level) || 0) < MAX_COSMETIC_LEVEL) return 0;
    if (item.rarity === 'SSR') return 1.0;
    if (item.rarity === 'SR') return 0.5;
    return 0;
  }

  function getCosmeticLevelFromState(state, category, id) {
    if (!state || !id) return 0;
    if (category === 'outfit') {
      if (!state.unlockedOutfits || !state.unlockedOutfits.includes(id)) return 0;
      return clampLevel((state.outfitLevels && state.outfitLevels[id]) || 1);
    }
    if (category === 'wings') {
      if (!state.unlockedWings || !state.unlockedWings.includes(id)) return 0;
      return clampLevel((state.wingsLevels && state.wingsLevels[id]) || 1);
    }
    if (!state.unlockedAccessories || !state.unlockedAccessories.includes(id)) return 0;
    return clampLevel((state.accessoryLevels && state.accessoryLevels[id]) || 1);
  }

  function isAllCosmeticsMaxed(stateOverride) {
    const state = stateOverride || getState();
    return ALL_COSMETICS.every((item) => getCosmeticLevelFromState(state, item.category, item.id) >= MAX_COSMETIC_LEVEL);
  }

  function formatCosmeticSkill(item, level) {
    if (!item) return '';
    const lv = Number(level) || 1;
    const blueHp = getCosmeticExtraHp(item, lv);
    const parts = [];
    const tt = (k, v, fb) => (global.GameI18n && global.GameI18n.t ? global.GameI18n.t(k, v) : fb);
    if (blueHp > 0) parts.push(tt('skill_blue_hp', { n: blueHp }, `💙 藍心 +${blueHp}`));
    if (item.skill) {
      const idx = Math.max(0, Math.min(MAX_COSMETIC_LEVEL - 1, lv - 1));
      const sk = item.skill;
      if (sk.extraHp && sk.extraHp[idx]) parts.push(tt('skill_blue_hp', { n: sk.extraHp[idx] }, `💙 藍心 +${sk.extraHp[idx]}`));
      if (sk.shieldIntervalSec && sk.shieldIntervalSec[idx]) parts.push(tt('skill_shield', { s: sk.shieldIntervalSec[idx] }, `🛡️ 每 ${sk.shieldIntervalSec[idx]} 秒補護盾`));
      if (sk.speedBonusPct && sk.speedBonusPct[idx]) parts.push(tt('skill_speed', { n: sk.speedBonusPct[idx] }, `💨 移速 +${sk.speedBonusPct[idx]}%`));
      if (sk.scoreBonusPct && sk.scoreBonusPct[idx]) parts.push(tt('skill_score', { n: sk.scoreBonusPct[idx] }, `✨ 得分 +${sk.scoreBonusPct[idx]}%`));
      if (sk.turboChargeBonusPct && sk.turboChargeBonusPct[idx]) parts.push(tt('skill_turbo', { n: sk.turboChargeBonusPct[idx] }, `⚡ 充能 +${sk.turboChargeBonusPct[idx]}%`));
      if (sk.comboTimeBonus && sk.comboTimeBonus[idx]) parts.push(tt('skill_combo_time', { s: sk.comboTimeBonus[idx] }, `⏱ Combo +${sk.comboTimeBonus[idx]}s`));
      if (sk.magnetBonusPct && sk.magnetBonusPct[idx]) parts.push(tt('skill_magnet', { n: sk.magnetBonusPct[idx] }, `🧲 範圍 +${sk.magnetBonusPct[idx]}%`));
      if (sk.hazardDmgReducePct && sk.hazardDmgReducePct[idx]) parts.push(tt('skill_dmg_reduce', { n: sk.hazardDmgReducePct[idx] }, `🔰 減傷 ${sk.hazardDmgReducePct[idx]}%`));
      if (sk.bonusEndFish && sk.bonusEndFish[idx]) parts.push(tt('skill_end_fish', { n: sk.bonusEndFish[idx] }, `🐟 結算 +${sk.bonusEndFish[idx]}`));
    }
    return parts.join('・');
  }

  function getCatLoadout(catId, stateOverride) {
    const state = stateOverride || getState();
    const targetId = catId || (state && state.selectedCat) || 'milo';
    const ld = state && state.catLoadouts && state.catLoadouts[targetId];
    if (ld && typeof ld === 'object') {
      return {
        accessory: ld.accessory || null,
        outfit: ld.outfit || null,
        wings: ld.wings || null
      };
    }
    if (state && targetId === state.selectedCat) {
      return {
        accessory: state.equippedAccessory || null,
        outfit: state.equippedOutfit || null,
        wings: state.equippedWings || null
      };
    }
    return { accessory: null, outfit: null, wings: null };
  }

  function getItemWearer(category, itemId, stateOverride) {
    if (!itemId) return null;
    const state = stateOverride || getState();
    const slot = category === 'outfit' ? 'outfit' : (category === 'wings' ? 'wings' : 'accessory');
    const loadouts = state && state.catLoadouts;
    if (loadouts && typeof loadouts === 'object') {
      for (let i = 0; i < CATS.length; i++) {
        const cid = CATS[i].id;
        if (loadouts[cid] && loadouts[cid][slot] === itemId) return cid;
      }
    }
    return null;
  }

  function getEquippedSkillSummary(stateOverride, catIdOverride) {
    const state = stateOverride || getState();
    const loadout = getCatLoadout(catIdOverride || state.selectedCat, state);
    const sum = {
      extraHp: 0,
      speedBonusPct: 0,
      scoreBonusPct: 0,
      turboChargeBonusPct: 0,
      shieldIntervalSec: 0,
      comboTimeBonus: 0,
      magnetBonusPct: 0,
      hazardDmgReducePct: 0,
      bonusEndFish: 0,
      tags: []
    };

    const applyItem = (item, lv) => {
      if (!item || lv <= 0) return;
      sum.extraHp = Math.round((sum.extraHp + getCosmeticExtraHp(item, lv)) * 2) / 2;
      if (item.skill) {
        const idx = Math.max(0, Math.min(MAX_COSMETIC_LEVEL - 1, lv - 1));
        const sk = item.skill;
        if (sk.extraHp) sum.extraHp = Math.round((sum.extraHp + (sk.extraHp[idx] || 0)) * 2) / 2;
        if (sk.speedBonusPct) sum.speedBonusPct += sk.speedBonusPct[idx] || 0;
        if (sk.scoreBonusPct) sum.scoreBonusPct += sk.scoreBonusPct[idx] || 0;
        if (sk.turboChargeBonusPct) sum.turboChargeBonusPct += sk.turboChargeBonusPct[idx] || 0;
        if (sk.comboTimeBonus) sum.comboTimeBonus += sk.comboTimeBonus[idx] || 0;
        if (sk.magnetBonusPct) sum.magnetBonusPct += sk.magnetBonusPct[idx] || 0;
        if (sk.hazardDmgReducePct) sum.hazardDmgReducePct = Math.min(70, sum.hazardDmgReducePct + (sk.hazardDmgReducePct[idx] || 0));
        if (sk.bonusEndFish) sum.bonusEndFish += sk.bonusEndFish[idx] || 0;
        if (sk.shieldIntervalSec && sk.shieldIntervalSec[idx]) {
          const cd = sk.shieldIntervalSec[idx];
          sum.shieldIntervalSec = sum.shieldIntervalSec === 0 ? cd : Math.min(sum.shieldIntervalSec, cd);
        }
      }
      const label = formatCosmeticSkill(item, lv);
      if (label) sum.tags.push(label);
    };

    if (loadout.accessory) {
      const acc = getAccessoryById(loadout.accessory);
      const lv = state.unlockedAccessories && state.unlockedAccessories.includes(loadout.accessory)
        ? clampLevel((state.accessoryLevels && state.accessoryLevels[loadout.accessory]) || 1)
        : 0;
      applyItem(acc, lv);
    }
    if (loadout.outfit) {
      const outfit = getOutfitById(loadout.outfit);
      const lv = state.unlockedOutfits && state.unlockedOutfits.includes(loadout.outfit)
        ? clampLevel((state.outfitLevels && state.outfitLevels[loadout.outfit]) || 1)
        : 0;
      applyItem(outfit, lv);
    }
    if (loadout.wings) {
      const wings = getWingsById(loadout.wings);
      const lv = state.unlockedWings && state.unlockedWings.includes(loadout.wings)
        ? clampLevel((state.wingsLevels && state.wingsLevels[loadout.wings]) || 1)
        : 0;
      applyItem(wings, lv);
    }

    return sum;
  }

  function getUpgradeCost(category, id) {
    const item = getCosmeticById(category, id);
    if (!item) return null;
    const lv = getCosmeticLevel(category, id);
    if (lv <= 0 || lv >= MAX_COSMETIC_LEVEL) return null;
    const cfg = RARITY_CONFIG[item.rarity] || RARITY_CONFIG.R;
    return cfg.upgradeCosts[lv];
  }

  function upgradeCosmetic(category, id) {
    const state = load();
    const item = getCosmeticById(category, id);
    if (!item) return { ok: false, reason: 'not_found', missing: 0 };

    const ownedList = category === 'outfit'
      ? state.unlockedOutfits
      : (category === 'wings' ? state.unlockedWings : state.unlockedAccessories);
    const levelsMap = category === 'outfit'
      ? state.outfitLevels
      : (category === 'wings' ? state.wingsLevels : state.accessoryLevels);
    if (!ownedList.includes(id)) {
      return { ok: false, reason: 'not_owned', missing: 0, item };
    }

    const oldLevel = clampLevel(levelsMap[id] || 1);
    if (oldLevel >= MAX_COSMETIC_LEVEL) {
      return { ok: false, reason: 'max_level', missing: 0, item, oldLevel };
    }

    const cfg = RARITY_CONFIG[item.rarity] || RARITY_CONFIG.R;
    const cost = cfg.upgradeCosts[oldLevel];
    if (state.totalFish < cost) {
      return { ok: false, reason: 'insufficient', missing: cost - state.totalFish, cost, item, oldLevel };
    }

    state.totalFish -= cost;
    const newLevel = oldLevel + 1;
    levelsMap[id] = newLevel;
    const unlockedMasterTitle = checkAndGrantCompletionTitle(state);
    save(state);

    return { ok: true, item, oldLevel, newLevel, cost, totalFish: state.totalFish, unlockedMasterTitle };
  }

  function rollRarity(forceSRPlus, pityCount) {
    if (pityCount >= SSR_PITY_LIMIT) return 'SSR';
    const r = Math.random();
    if (forceSRPlus) {
      return r < 0.25 ? 'SSR' : 'SR';
    }
    if (r < RARITY_CONFIG.SSR.rate) return 'SSR';
    if (r < RARITY_CONFIG.SSR.rate + RARITY_CONFIG.SR.rate) return 'SR';
    return 'R';
  }

  function pickWeightedCosmetic(pool, state) {
    const weights = pool.map((item) => {
      const cat = item.category;
      const owned = cat === 'outfit'
        ? state.unlockedOutfits.includes(item.id)
        : (cat === 'wings' ? state.unlockedWings.includes(item.id) : state.unlockedAccessories.includes(item.id));
      if (!owned) return 2.5;
      const lMap = cat === 'outfit' ? state.outfitLevels : (cat === 'wings' ? state.wingsLevels : state.accessoryLevels);
      const lv = clampLevel((lMap && lMap[item.id]) || 1);
      return lv < MAX_COSMETIC_LEVEL ? 1.0 : 0.5;
    });
    const total = weights.reduce((a, b) => a + b, 0);
    let pick = Math.random() * total;
    for (let i = 0; i < pool.length; i++) {
      pick -= weights[i];
      if (pick <= 0) return pool[i];
    }
    return pool[pool.length - 1];
  }

  function pullGacha(count) {
    const pullCount = count === GACHA_MULTI_COUNT ? GACHA_MULTI_COUNT : 1;
    const cost = pullCount === GACHA_MULTI_COUNT ? GACHA_COST_MULTI : GACHA_COST_SINGLE;
    const state = load();

    if (isAllCosmeticsMaxed(state)) {
      return { ok: false, reason: 'all_maxed', totalFish: state.totalFish, allMaxed: true };
    }

    if (state.totalFish < cost) {
      return { ok: false, reason: 'insufficient', missing: cost - state.totalFish, cost, totalFish: state.totalFish };
    }

    state.totalFish -= cost;
    const results = [];
    let gotSRPlus = false;
    let unusedRefund = 0;

    for (let i = 0; i < pullCount; i++) {
      const unmaxedAll = ALL_COSMETICS.filter((c) => getCosmeticLevelFromState(state, c.category, c.id) < MAX_COSMETIC_LEVEL);
      if (unmaxedAll.length === 0) {
        const perPull = Math.round(cost / pullCount);
        unusedRefund = perPull * (pullCount - i);
        state.totalFish += unusedRefund;
        break;
      }

      const needSRGuarantee = pullCount === GACHA_MULTI_COUNT && i === pullCount - 1 && !gotSRPlus;
      const pityTriggered = state.gachaPitySSR >= SSR_PITY_LIMIT;
      let rarity = rollRarity(needSRGuarantee, state.gachaPitySSR);
      let pool = unmaxedAll.filter((c) => c.rarity === rarity);
      if (pool.length === 0) {
        if (pityTriggered || needSRGuarantee) {
          for (const pref of ['SSR', 'SR', 'R']) {
            const p = unmaxedAll.filter((c) => c.rarity === pref);
            if (p.length > 0) { rarity = pref; pool = p; break; }
          }
        } else {
          const availRarities = ['SSR', 'SR', 'R'].filter((rv) => unmaxedAll.some((c) => c.rarity === rv));
          const totalRate = availRarities.reduce((acc, rv) => acc + RARITY_CONFIG[rv].rate, 0);
          let pickR = Math.random() * totalRate;
          rarity = availRarities[availRarities.length - 1];
          for (const rv of availRarities) {
            pickR -= RARITY_CONFIG[rv].rate;
            if (pickR <= 0) { rarity = rv; break; }
          }
          pool = unmaxedAll.filter((c) => c.rarity === rarity);
        }
      }
      if (rarity === 'SR' || rarity === 'SSR') gotSRPlus = true;

      if (rarity === 'SSR') state.gachaPitySSR = 0;
      else state.gachaPitySSR += 1;
      state.totalPulls += 1;

      const item = pickWeightedCosmetic(pool, state);
      const cat = item.category;
      const ownedList = cat === 'outfit'
        ? state.unlockedOutfits
        : (cat === 'wings' ? state.unlockedWings : state.unlockedAccessories);
      const levelsMap = cat === 'outfit'
        ? state.outfitLevels
        : (cat === 'wings' ? state.wingsLevels : state.accessoryLevels);

      if (!ownedList.includes(item.id)) {
        ownedList.push(item.id);
        levelsMap[item.id] = 1;
        results.push({ item, rarity, outcome: 'new', oldLevel: 0, newLevel: 1, refund: 0, pityTriggered });
      } else {
        const oldLv = clampLevel(levelsMap[item.id] || 1);
        if (oldLv < MAX_COSMETIC_LEVEL) {
          const newLv = oldLv + 1;
          levelsMap[item.id] = newLv;
          results.push({ item, rarity, outcome: 'level_up', oldLevel: oldLv, newLevel: newLv, refund: 0, pityTriggered });
        } else {
          const refund = (RARITY_CONFIG[rarity] || RARITY_CONFIG.R).maxRefund;
          state.totalFish += refund;
          results.push({ item, rarity, outcome: 'max_refund', oldLevel: MAX_COSMETIC_LEVEL, newLevel: MAX_COSMETIC_LEVEL, refund, pityTriggered });
        }
      }
    }

    const allMaxedNow = isAllCosmeticsMaxed(state);
    const unlockedMasterTitle = checkAndGrantCompletionTitle(state);
    save(state);

    return {
      ok: true,
      cost,
      unusedRefund,
      totalFish: state.totalFish,
      results,
      pitySSR: state.gachaPitySSR,
      pityRemaining: Math.max(0, SSR_PITY_LIMIT - state.gachaPitySSR),
      allMaxed: allMaxedNow,
      unlockedMasterTitle
    };
  }

  function getCollectionStats() {
    const state = getState();
    const headwearOwned = state.unlockedAccessories.length;
    const outfitOwned = state.unlockedOutfits.length;
    const wingsOwned = state.unlockedWings ? state.unlockedWings.length : 0;
    return {
      ownedCount: headwearOwned + outfitOwned + wingsOwned,
      totalCount: ALL_COSMETICS.length,
      headwearOwned,
      headwearTotal: ACCESSORIES.length,
      outfitOwned,
      outfitTotal: OUTFITS.length,
      wingsOwned,
      wingsTotal: WINGS.length
    };
  }

  function equipCosmetic(category, itemId, targetCatId) {
    const state = load();
    const slot = category === 'outfit' ? 'outfit' : (category === 'wings' ? 'wings' : 'accessory');
    const catId = targetCatId && state.unlockedCats.includes(targetCatId) ? targetCatId : state.selectedCat;
    if (!state.catLoadouts || typeof state.catLoadouts !== 'object') {
      state.catLoadouts = createEmptyLoadouts();
    }
    if (!state.catLoadouts[catId]) {
      state.catLoadouts[catId] = { accessory: null, outfit: null, wings: null };
    }
    const curId = state.catLoadouts[catId][slot] || null;
    const nextId = (itemId === null || itemId === 'none') ? null : itemId;

    // Resting cat lock: cannot unequip or swap off a worn item while resting
    if (isCatResting(catId, state) && curId !== null && nextId !== curId) {
      return { ok: false, reason: 'cat_resting', lockedByCat: catId };
    }

    if (nextId === null) {
      state.catLoadouts[catId][slot] = null;
      save(state);
      return { ok: true, unequipped: true, transferredFrom: null };
    }

    const ownedList = slot === 'outfit'
      ? state.unlockedOutfits
      : (slot === 'wings' ? (state.unlockedWings || []) : state.unlockedAccessories);
    if (!ownedList || !ownedList.includes(nextId)) {
      return { ok: false, reason: 'locked', transferredFrom: null };
    }

    const wearerId = getItemWearer(category, nextId, state);
    if (wearerId && wearerId !== catId) {
      if (isCatResting(wearerId, state)) {
        return { ok: false, reason: 'worn_by_resting_cat', lockedByCat: wearerId };
      }
      // Auto-transfer from non-resting cat
      state.catLoadouts[wearerId][slot] = null;
      state.catLoadouts[catId][slot] = nextId;
      save(state);
      return { ok: true, unequipped: false, transferredFrom: wearerId };
    }

    state.catLoadouts[catId][slot] = nextId;
    save(state);
    return { ok: true, unequipped: false, transferredFrom: null };
  }

  function equipAccessory(id, targetCatId) {
    return equipCosmetic('headwear', id, targetCatId);
  }

  function equipOutfit(id, targetCatId) {
    return equipCosmetic('outfit', id, targetCatId);
  }

  function equipWings(id, targetCatId) {
    return equipCosmetic('wings', id, targetCatId);
  }

  function setPlayerName(name) {
    const clean = sanitizeName(name);
    if (!clean) return false;
    const state = load();
    state.playerName = clean;
    save(state);
    return true;
  }

  function markIntroRoundCompleted() {
    const state = load();
    state.hasCompletedIntroRound = true;
    save(state);
    return true;
  }

  function markLunaPushPromptSeen() {
    const state = load();
    state.hasSeenLunaPushPrompt = true;
    save(state);
    return true;
  }

  function setMuted(muted) {
    const state = load();
    state.muted = Boolean(muted);
    save(state);
  }

  function getToyById(id) {
    return TOYS.find((t) => t.id === id) || null;
  }

  function getToyUses(id, stateOverride) {
    const state = stateOverride || getState();
    const t = state && state.toys ? state.toys : { catnipUses: 0, silvervineUses: 0, teaserOwned: false };
    if (id === 'teaser') return t.teaserOwned ? Infinity : 0;
    if (id === 'catnip') return Math.max(0, Math.floor(Number(t.catnipUses) || 0));
    if (id === 'silvervine') return Math.max(0, Math.floor(Number(t.silvervineUses) || 0));
    return 0;
  }

  function buyToy(id) {
    const state = load();
    const toy = getToyById(id);
    if (!toy) return { ok: false, reason: 'not_found', totalFish: state.totalFish };
    if (!state.toys) state.toys = { catnipUses: 0, silvervineUses: 0, teaserOwned: false, equippedToy: null };

    if (toy.type === 'permanent' && state.toys.teaserOwned) {
      return { ok: false, reason: 'already_owned', toy, totalFish: state.totalFish, uses: Infinity };
    }
    if (id === 'catnip' && (state.toys.catnipUses || 0) > 0) {
      return { ok: false, reason: 'already_stocked', toy, totalFish: state.totalFish, uses: state.toys.catnipUses };
    }
    if (id === 'silvervine' && (state.toys.silvervineUses || 0) > 0) {
      return { ok: false, reason: 'already_stocked', toy, totalFish: state.totalFish, uses: state.toys.silvervineUses };
    }
    if (state.totalFish < toy.cost) {
      return { ok: false, reason: 'insufficient', missing: toy.cost - state.totalFish, toy, totalFish: state.totalFish };
    }

    state.totalFish -= toy.cost;
    if (id === 'catnip') {
      state.toys.catnipUses = 1;
      state.toys.everBoughtCatnip = true;
    } else if (id === 'silvervine') {
      state.toys.silvervineUses = 3;
      state.toys.everBoughtSilvervine = true;
    } else if (id === 'teaser') {
      state.toys.teaserOwned = true;
    }

    if (!state.toys.equippedToy || getToyUses(state.toys.equippedToy, state) <= 0) {
      state.toys.equippedToy = id;
    }

    const unlockedMasterTitle = checkAndGrantCompletionTitle(state);
    save(state);
    return {
      ok: true,
      toy,
      totalFish: state.totalFish,
      uses: getToyUses(id, state),
      equippedToy: state.toys.equippedToy,
      unlockedMasterTitle
    };
  }

  function addFish(amount) {
    const state = load();
    const n = Math.max(0, Math.floor(Number(amount) || 0));
    if (n > 0) {
      state.totalFish += n;
      save(state);
    }
    return state.totalFish;
  }

  function setSelectedTitle(id) {
    const state = load();
    if (id === null || id === '') {
      state.selectedTitleId = null;
      save(state);
      return true;
    }
    if (state.unlockedTitles && state.unlockedTitles.includes(id)) {
      state.selectedTitleId = id;
      save(state);
      return true;
    }
    return false;
  }

  function getDisplayTitle(stateOverride) {
    const st = stateOverride || getState();
    const owned = Array.isArray(st.unlockedTitles) ? st.unlockedTitles : [];
    if (owned.length === 0) return null;
    const findMeta = (tid) => BREAKTHROUGH_TITLES.find((t) => t.id === tid) || null;
    if (st.selectedTitleId && owned.includes(st.selectedTitleId)) return findMeta(st.selectedTitleId);
    if (owned.includes('all_maxed')) return findMeta('all_maxed');
    return findMeta(owned[owned.length - 1]);
  }

  function markHomeGuideSeen() {
    const state = load();
    state.hasSeenHomeGuide = true;
    save(state);
    return true;
  }

  function equipToy(id) {
    const state = load();
    if (!state.toys) state.toys = { catnipUses: 0, silvervineUses: 0, teaserOwned: false, everBoughtCatnip: false, everBoughtSilvervine: false, equippedToy: null };
    if (id === null || id === 'none') {
      state.toys.equippedToy = null;
      save(state);
      return true;
    }
    const toy = getToyById(id);
    if (!toy) return false;
    if (getToyUses(id, state) <= 0) return false;
    state.toys.equippedToy = id;
    save(state);
    return true;
  }

  function consumeEquippedToy() {
    const state = load();
    if (!state.toys || !state.toys.equippedToy) return { ok: false, reason: 'none' };
    const id = state.toys.equippedToy;
    if (id === 'teaser') {
      if (!state.toys.teaserOwned) return { ok: false, reason: 'not_owned' };
      return { ok: true, id: 'teaser', remaining: Infinity };
    }
    if (id === 'catnip') {
      if ((state.toys.catnipUses || 0) <= 0) return { ok: false, reason: 'empty' };
      state.toys.catnipUses -= 1;
      save(state);
      return { ok: true, id: 'catnip', remaining: state.toys.catnipUses };
    }
    if (id === 'silvervine') {
      if ((state.toys.silvervineUses || 0) <= 0) return { ok: false, reason: 'empty' };
      state.toys.silvervineUses -= 1;
      save(state);
      return { ok: true, id: 'silvervine', remaining: state.toys.silvervineUses };
    }
    return { ok: false, reason: 'unknown' };
  }

  function isCatGrumpy(catId, stateOverride) {
    const state = stateOverride || getState();
    const targetId = catId || (state && state.selectedCat) || 'milo';
    return Boolean(state && Array.isArray(state.grumpyCats) && state.grumpyCats.includes(targetId));
  }

  function setCatGrumpy(catId, grumpy) {
    const state = load();
    const targetId = catId || state.selectedCat || 'milo';
    if (!CATS.some((c) => c.id === targetId)) return false;
    const list = Array.isArray(state.grumpyCats) ? state.grumpyCats.slice() : [];
    const idx = list.indexOf(targetId);
    if (grumpy) {
      if (idx === -1) list.push(targetId);
    } else if (idx !== -1) {
      list.splice(idx, 1);
    }
    state.grumpyCats = list;
    save(state);
    return Boolean(grumpy);
  }

  function feedCat(catId) {
    const state = load();
    if (state.totalFish < FEED_CAT_COST) {
      return {
        ok: false,
        reason: 'insufficient',
        missing: FEED_CAT_COST - state.totalFish,
        cost: FEED_CAT_COST,
        totalFish: state.totalFish
      };
    }
    const targetId = catId || state.selectedCat || 'milo';
    const list = Array.isArray(state.grumpyCats) ? state.grumpyCats.slice() : [];
    const idx = list.indexOf(targetId);
    const wasGrumpy = idx !== -1;
    if (wasGrumpy) list.splice(idx, 1);
    state.grumpyCats = list;
    state.totalFish -= FEED_CAT_COST;
    save(state);
    return {
      ok: true,
      catId: targetId,
      cost: FEED_CAT_COST,
      totalFish: state.totalFish,
      clearedGrumpy: wasGrumpy
    };
  }

  load();

  global.GameStorage = {
    STORAGE_KEY,
    SAVE_EPOCH,
    FEED_CAT_COST,
    CATS,
    TOYS,
    BREAKTHROUGH_TITLES,
    ACCESSORIES,
    OUTFITS,
    WINGS,
    ALL_COSMETICS,
    RARITY_CONFIG,
    LEVEL_TIERS,
    GACHA_COST_SINGLE,
    GACHA_COST_MULTI,
    GACHA_MULTI_COUNT,
    MAX_COSMETIC_LEVEL,
    SSR_PITY_LIMIT,
    BADGE_META,
    load,
    save,
    getState,
    getCatById,
    buyCat,
    isCatResting,
    setRestingCat,
    isCatGrumpy,
    setCatGrumpy,
    getToyById,
    getToyUses,
    buyToy,
    equipToy,
    consumeEquippedToy,
    addFish,
    feedCat,
    getCompletionProgress,
    setSelectedTitle,
    getDisplayTitle,
    markHomeGuideSeen,
    getRankTitle,
    computeEarnedFish,
    getClosestBadgeHook,
    recordRoundResult,
    getAccessoryById,
    getOutfitById,
    getWingsById,
    getCosmeticById,
    getCosmeticLevel,
    getCosmeticExtraHp,
    isAllCosmeticsMaxed,
    formatCosmeticSkill,
    getEquippedSkillSummary,
    getUpgradeCost,
    upgradeCosmetic,
    pullGacha,
    getCollectionStats,
    getCatLoadout,
    getItemWearer,
    equipCosmetic,
    equipAccessory,
    equipOutfit,
    equipWings,
    setPlayerName,
    setSelectedCat,
    markIntroRoundCompleted,
    markLunaPushPromptSeen,
    setMuted
  };
})(typeof window !== 'undefined' ? window : globalThis);
