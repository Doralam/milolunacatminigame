/* ==========================================================================
   Luna & Milo's Snack Catch v7 — 5-Cat Roster, +50% Prices, 3-LV & Skills
   Wraps localStorage with safe in-memory fallback for WebViews / sandboxes.
   Preserves STORAGE_KEY ('luna_milo_snack_catch_v1') and migrates older saves.
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'luna_milo_snack_catch_v1';

  // +50% Gacha & Upgrade Prices, Max LV.3!
  const GACHA_COST_SINGLE = 23;
  const GACHA_COST_MULTI = 98;
  const GACHA_MULTI_COUNT = 5;
  const MAX_COSMETIC_LEVEL = 3;
  const SSR_PITY_LIMIT = 15;

  const RARITY_CONFIG = {
    R:   { label: 'R',   rate: 0.60, upgradeCosts: [0, 15, 30], maxRefund: 15 },
    SR:  { label: 'SR',  rate: 0.30, upgradeCosts: [0, 23, 45], maxRefund: 30 },
    SSR: { label: 'SSR', rate: 0.10, upgradeCosts: [0, 38, 68], maxRefund: 60 }
  };

  const LEVEL_TIERS = [
    '',
    'LV.1 基礎像素外型',
    'LV.2 華麗進化：放大光邊＋寶石雙翼',
    'LV.3 MAX 傳說覺醒：彩虹結界＋星芒羽翼'
  ];

  // 5 Unlockable Cats (pure Chinese names, ascending price; 布丁 starter, 雪球 most expensive!)
  const CATS = [
    {
      id: 'milo',
      name: '布丁',
      breed: '橘貓',
      color: '#E66B2C',
      cost: 0,
      passive: '吃零食 3 段變肥增橫（-12%/-24%/-36%，全程生效）・Combo +0.5×',
      turboName: '閃電暴走 ×2.5！',
      turboShort: '⚡ 閃電暴走'
    },
    {
      id: 'shadow',
      name: '煤球',
      breed: '幸運黑貓',
      color: '#334155',
      cost: 75,
      passive: '2 個金罐自動 COMBO・COMBO 變出 3 隻暗影分身（中陷阱消分身，否則 6 秒消失）',
      turboName: '暗影無敵分身！',
      turboShort: '⚡ 暗影無敵'
    },
    {
      id: 'munchkin',
      name: '麻糬',
      breed: '三色花貓',
      color: '#D97706',
      cost: 90,
      passive: '移速 -30%・接近陷阱時，有 50% 機會率將陷阱變為金罐頭',
      turboName: '彈力滾滾球！',
      turboShort: '⚡ 彈力滾球'
    },
    {
      id: 'maine',
      name: '毛毛',
      breed: '長毛灰色英短',
      color: '#8B95A5',
      cost: 110,
      passive: '接食範圍 +35%・厚毛護體隨機 50% 免疫所有陷阱（含大陷阱）',
      turboName: '貓王咆哮清場！',
      turboShort: '⚡ 貓王咆哮'
    },
    {
      id: 'luna',
      name: '雪球',
      breed: '灰白虎斑美短',
      color: '#FF5BB2',
      cost: 180,
      passive: 'COMBO 自動吸食物＋大陷阱（第2次起 PUSH 0.25s/0.15s 閃動，大陷阱快 15%）',
      turboName: '黑洞大吸力！',
      turboShort: '⚡ 黑洞吸力'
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
      id: 'crown', category: 'headwear', name: '小皇冠', rarity: 'SR', sprite: 'acc_crown', desc: '鑲滿寶石嘅主子皇冠',
      skill: { kind: 'scoreBoost', scoreBonusPct: [12, 18, 25] }
    },
    {
      id: 'shades', category: 'headwear', name: 'Y2K 像素墨鏡', rarity: 'SR', sprite: 'acc_shades', desc: '酷炫閃綠反光墨鏡',
      skill: { kind: 'speedBoost', speedBonusPct: [12, 18, 24] }
    },
    {
      id: 'witch', category: 'headwear', name: '星夜魔法帽', rarity: 'SR', sprite: 'acc_witch', desc: '紫色星空魔法師尖帽',
      skill: { kind: 'turboCharge', turboChargeBonusPct: [20, 30, 42] }
    },
    {
      id: 'halo', category: 'headwear', name: '聖潔天使光環', rarity: 'SSR', sprite: 'acc_halo', desc: '散發柔和聖光嘅雙翼環',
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
    { id: 'scarf',    category: 'outfit', name: '暖呼呼圍巾',   rarity: 'R',   sprite: 'outfit_scarf',    desc: '紅白條紋冬日針織頸巾', skill: null },
    { id: 'apron',    category: 'outfit', name: '薄荷咖啡圍裙', rarity: 'R',   sprite: 'outfit_apron',    desc: '愛心點綴咖啡廳圍裙',   skill: null },
    { id: 'overalls', category: 'outfit', name: '牛仔吊帶褲',   rarity: 'R',   sprite: 'outfit_overalls', desc: '金鈕扣俏皮工裝吊帶褲', skill: null },
    { id: 'bell',     category: 'outfit', name: '開運金鈴鐺',   rarity: 'R',   sprite: 'outfit_bell',     desc: '紅繩配響亮好運大鈴鐺', skill: null },
    {
      id: 'cape', category: 'outfit', name: '超人披風', rarity: 'SR', sprite: 'outfit_cape', desc: '珊瑚紅飛揚英雄披風',
      skill: { kind: 'extraHp', extraHp: [1, 2, 2], speedBonusPct: [0, 0, 10] }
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
      id: 'angel', category: 'outfit', name: '聖潔天使禮服', rarity: 'SSR', sprite: 'outfit_angel', desc: '蓬鬆發光冰藍羽翼禮服',
      skill: { kind: 'hpSpeed', extraHp: [2, 3, 4], speedBonusPct: [18, 24, 32] }
    },
    {
      id: 'galaxy', category: 'outfit', name: '銀河偶像戰衣', rarity: 'SSR', sprite: 'outfit_galaxy', desc: '閃耀星塵千禧舞台戰衣',
      skill: { kind: 'magnetTurbo', magnetBonusPct: [25, 35, 45], turboChargeBonusPct: [35, 50, 65], scoreBonusPct: [15, 15, 15] }
    }
  ];

  // 2 SSR-Only Back Wings Items (背翼)
  const WINGS = [
    {
      id: 'seraph_wings', category: 'wings', name: '熾天使光翼', rarity: 'SSR', sprite: 'wing_seraph', desc: '純白金邊神聖背翼，附帶星光羽翼光環',
      skill: { kind: 'shieldHp', extraHp: [1, 2, 3], shieldIntervalSec: [10.0, 8.5, 7.0] }
    },
    {
      id: 'demon_wings', category: 'wings', name: '暗夜幻彩魔翼', rarity: 'SSR', sprite: 'wing_demon', desc: '紫金暗夜傳說背翼，散發炫目幻彩星芒',
      skill: { kind: 'scoreTurbo', scoreBonusPct: [25, 35, 50], turboChargeBonusPct: [25, 35, 50] }
    }
  ];

  const ALL_COSMETICS = [...ACCESSORIES, ...OUTFITS, ...WINGS];

  const BADGE_META = {
    chickenStreak10: { id: 'chickenStreak10', label: '連續接中 10 塊雞肉乾', target: 10 },
    score400: { id: 'score400', label: '單局達到 400 分', target: 400 },
    gamesPlayed5: { id: 'gamesPlayed5', label: '累積遊玩 5 局', target: 5 }
  };

  // Cat Toys Shop (Active Skill Items — max 1 use per round, consumables cannot stack!)
  const TOYS = [
    {
      id: 'catnip',
      name: '貓草',
      cost: 15,
      type: 'consumable',
      usesPerBuy: 1,
      sprite: 'toy_catnip',
      badge: '1次消耗',
      skillName: '直線淨化',
      desc: '消除距離貓咪直線範圍內最接近的陷阱（每局限用 1 次，用完先可再買）'
    },
    {
      id: 'silvervine',
      name: '木天蓼',
      cost: 35,
      type: 'consumable',
      usesPerBuy: 3,
      sprite: 'toy_silvervine',
      badge: '3次消耗',
      skillName: '召喚金罐頭',
      desc: '立即掉落 3 個金罐頭！（每局限用 1 次，用完先可再買）'
    },
    {
      id: 'teaser',
      name: '逗貓棒',
      cost: 75,
      type: 'permanent',
      usesPerBuy: 0,
      sprite: 'toy_teaser',
      badge: '永久持有',
      skillName: '開局隨時 COMBO',
      desc: '永久道具！一開局隨時一鍵發動 COMBO TIME（每局限用 1 次）'
    }
  ];

  // Breakthrough Achievement Titles (突破稱號)
  const BREAKTHROUGH_TITLES = [
    { id: 'combo_50',     name: '連擊新星',       desc: '單局連擊達 50 Combo',       category: 'combo' },
    { id: 'combo_200',    name: '連擊狂魔 200+',   desc: '單局連擊突破 200 Combo！',   category: 'combo' },
    { id: 'combo_400',    name: '神級連擊王 400+', desc: '單局連擊突破 400 Combo！',   category: 'combo' },
    { id: 'trap_10',      name: '陷阱吸塵機',     desc: '累積中陷阱達 10 次',        category: 'trap' },
    { id: 'trap_30',      name: '專業踩雷大王',   desc: '累積中陷阱達 30 次',        category: 'trap' },
    { id: 'trap_60',      name: '洋蔥終極品鑑師', desc: '累積中陷阱達 60 次',        category: 'trap' },
    { id: 'trap_round_3', name: '一局食晒三連雷', desc: '單局連中 3 次陷阱退場',      category: 'trap' },
    { id: 'survive_60',   name: '一分鐘倖存貓',   desc: '單局無盡生存達 60 秒',       category: 'survive' },
    { id: 'survive_120',  name: '不死九命神貓',   desc: '單局無盡生存達 120 秒',      category: 'survive' },
    { id: 'score_1500',   name: '黃金罐頭大富翁', desc: '單局突破 1500 分',          category: 'score' }
  ];

  function createDefaultState() {
    return {
      playerName: '',
      highScore: 0,
      totalFish: 0,
      unlockedCats: ['milo'],
      selectedCat: 'milo',
      restingCatId: null,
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
        equippedToy: null
      },
      unlockedTitles: [],
      lifetimeTrapsHit: 0,
      bestComboEver: 0,
      bestSurvivalSec: 0,
      gachaPitySSR: 0,
      totalPulls: 0,
      hasCompletedIntroRound: false,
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
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (_e) {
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
    const toys = {
      catnipUses: Math.min(1, Math.max(0, Math.floor(Number(rawToys.catnipUses) || 0))),
      silvervineUses: Math.min(3, Math.max(0, Math.floor(Number(rawToys.silvervineUses) || 0))),
      teaserOwned: Boolean(rawToys.teaserOwned),
      equippedToy: rawToys.equippedToy && validToyIds.has(rawToys.equippedToy) ? rawToys.equippedToy : null
    };
    if (toys.equippedToy === 'teaser' && !toys.teaserOwned) {
      toys.equippedToy = null;
    }

    const validTitleIds = new Set(BREAKTHROUGH_TITLES.map((t) => t.id));
    const unlockedTitles = Array.isArray(raw.unlockedTitles)
      ? Array.from(new Set(raw.unlockedTitles.filter((id) => validTitleIds.has(id))))
      : [];

    return {
      playerName: sanitizeName(raw.playerName),
      highScore: Math.max(0, Math.floor(Number(raw.highScore) || 0)),
      totalFish: Math.max(0, Math.floor(Number(raw.totalFish) || 0)),
      unlockedCats,
      selectedCat,
      restingCatId,
      unlockedAccessories: unlockedAcc,
      equippedAccessory: equippedAcc,
      accessoryLevels,
      unlockedOutfits,
      equippedOutfit,
      outfitLevels,
      unlockedWings,
      equippedWings,
      wingsLevels,
      toys,
      unlockedTitles,
      lifetimeTrapsHit: Math.max(0, Math.floor(Number(raw.lifetimeTrapsHit) || 0)),
      bestComboEver: Math.max(0, Math.floor(Number(raw.bestComboEver) || 0)),
      bestSurvivalSec: Math.max(0, Math.floor(Number(raw.bestSurvivalSec) || 0)),
      gachaPitySSR: Math.max(0, Math.floor(Number(raw.gachaPitySSR) || 0)),
      totalPulls: Math.max(0, Math.floor(Number(raw.totalPulls) || 0)),
      hasCompletedIntroRound: Boolean(raw.hasCompletedIntroRound),
      hasSeenLunaPushPrompt: Boolean(raw.hasSeenLunaPushPrompt),
      muted: Boolean(raw.muted),
      badges
    };
  }

  function load() {
    const parsed = safeRead();
    memoryState = normalize(parsed || memoryState);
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
      return { ok: true, alreadyUnlocked: true, cat, totalFish: state.totalFish };
    }
    if (state.totalFish < cat.cost) {
      return { ok: false, reason: 'insufficient', missing: cat.cost - state.totalFish, cat, totalFish: state.totalFish };
    }
    state.totalFish -= cat.cost;
    state.unlockedCats.push(id);
    state.selectedCat = id;
    save(state);
    return { ok: true, alreadyUnlocked: false, cat, totalFish: state.totalFish };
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
    const updateBadge = (key, candidateValue) => {
      const b = state.badges[key];
      const target = BADGE_META[key].target;
      const wasUnlocked = b.unlocked;
      b.progress = Math.min(target, Math.max(b.progress, candidateValue));
      if (b.progress >= target) {
        b.unlocked = true;
        b.progress = target;
        if (!wasUnlocked) newlyUnlockedBadges.push(BADGE_META[key].label);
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

  function formatCosmeticSkill(item, level) {
    if (!item || !item.skill) return '';
    const idx = Math.max(0, Math.min(MAX_COSMETIC_LEVEL - 1, (Number(level) || 1) - 1));
    const sk = item.skill;
    const parts = [];
    if (sk.extraHp && sk.extraHp[idx]) parts.push(`❤️ 生命 +${sk.extraHp[idx]}`);
    if (sk.shieldIntervalSec && sk.shieldIntervalSec[idx]) parts.push(`🛡️ 每 ${sk.shieldIntervalSec[idx]} 秒護盾`);
    if (sk.speedBonusPct && sk.speedBonusPct[idx]) parts.push(`💨 移速 +${sk.speedBonusPct[idx]}%`);
    if (sk.scoreBonusPct && sk.scoreBonusPct[idx]) parts.push(`✨ 得分 +${sk.scoreBonusPct[idx]}%`);
    if (sk.turboChargeBonusPct && sk.turboChargeBonusPct[idx]) parts.push(`⚡ 儲氣 +${sk.turboChargeBonusPct[idx]}%`);
    if (sk.comboTimeBonus && sk.comboTimeBonus[idx]) parts.push(`⏱ Combo +${sk.comboTimeBonus[idx]}s`);
    if (sk.magnetBonusPct && sk.magnetBonusPct[idx]) parts.push(`🧲 範圍 +${sk.magnetBonusPct[idx]}%`);
    if (sk.hazardDmgReducePct && sk.hazardDmgReducePct[idx]) parts.push(`🔰 減傷 ${sk.hazardDmgReducePct[idx]}%`);
    if (sk.bonusEndFish && sk.bonusEndFish[idx]) parts.push(`🐟 結算 +${sk.bonusEndFish[idx]}`);
    return parts.join('・');
  }

  function getEquippedSkillSummary(stateOverride) {
    const state = stateOverride || getState();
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
      if (!item || !item.skill || lv <= 0) return;
      const idx = Math.max(0, Math.min(MAX_COSMETIC_LEVEL - 1, lv - 1));
      const sk = item.skill;
      if (sk.extraHp) sum.extraHp += sk.extraHp[idx] || 0;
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
      const label = formatCosmeticSkill(item, lv);
      if (label) sum.tags.push(label);
    };

    if (state.equippedAccessory) {
      const acc = getAccessoryById(state.equippedAccessory);
      const lv = state.unlockedAccessories && state.unlockedAccessories.includes(state.equippedAccessory)
        ? clampLevel((state.accessoryLevels && state.accessoryLevels[state.equippedAccessory]) || 1)
        : 0;
      applyItem(acc, lv);
    }
    if (state.equippedOutfit) {
      const outfit = getOutfitById(state.equippedOutfit);
      const lv = state.unlockedOutfits && state.unlockedOutfits.includes(state.equippedOutfit)
        ? clampLevel((state.outfitLevels && state.outfitLevels[state.equippedOutfit]) || 1)
        : 0;
      applyItem(outfit, lv);
    }
    if (state.equippedWings) {
      const wings = getWingsById(state.equippedWings);
      const lv = state.unlockedWings && state.unlockedWings.includes(state.equippedWings)
        ? clampLevel((state.wingsLevels && state.wingsLevels[state.equippedWings]) || 1)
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
    save(state);

    return { ok: true, item, oldLevel, newLevel, cost, totalFish: state.totalFish };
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

    if (state.totalFish < cost) {
      return { ok: false, reason: 'insufficient', missing: cost - state.totalFish, cost, totalFish: state.totalFish };
    }

    state.totalFish -= cost;
    const results = [];
    let gotSRPlus = false;

    for (let i = 0; i < pullCount; i++) {
      const needSRGuarantee = pullCount === GACHA_MULTI_COUNT && i === pullCount - 1 && !gotSRPlus;
      const pityTriggered = state.gachaPitySSR >= SSR_PITY_LIMIT;
      const rarity = rollRarity(needSRGuarantee, state.gachaPitySSR);
      if (rarity === 'SR' || rarity === 'SSR') gotSRPlus = true;

      if (rarity === 'SSR') state.gachaPitySSR = 0;
      else state.gachaPitySSR += 1;
      state.totalPulls += 1;

      const pool = ALL_COSMETICS.filter((c) => c.rarity === rarity);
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

    save(state);

    return {
      ok: true,
      cost,
      totalFish: state.totalFish,
      results,
      pitySSR: state.gachaPitySSR,
      pityRemaining: Math.max(0, SSR_PITY_LIMIT - state.gachaPitySSR)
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

  function equipAccessory(id) {
    const state = load();
    if (id === null || id === 'none') {
      state.equippedAccessory = null;
      save(state);
      return true;
    }
    if (state.unlockedAccessories.includes(id)) {
      state.equippedAccessory = id;
      save(state);
      return true;
    }
    return false;
  }

  function equipOutfit(id) {
    const state = load();
    if (id === null || id === 'none') {
      state.equippedOutfit = null;
      save(state);
      return true;
    }
    if (state.unlockedOutfits.includes(id)) {
      state.equippedOutfit = id;
      save(state);
      return true;
    }
    return false;
  }

  function equipWings(id) {
    const state = load();
    if (id === null || id === 'none') {
      state.equippedWings = null;
      save(state);
      return true;
    }
    if (state.unlockedWings && state.unlockedWings.includes(id)) {
      state.equippedWings = id;
      save(state);
      return true;
    }
    return false;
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
    } else if (id === 'silvervine') {
      state.toys.silvervineUses = 3;
    } else if (id === 'teaser') {
      state.toys.teaserOwned = true;
    }

    if (!state.toys.equippedToy || getToyUses(state.toys.equippedToy, state) <= 0) {
      state.toys.equippedToy = id;
    }

    save(state);
    return {
      ok: true,
      toy,
      totalFish: state.totalFish,
      uses: getToyUses(id, state),
      equippedToy: state.toys.equippedToy
    };
  }

  function equipToy(id) {
    const state = load();
    if (!state.toys) state.toys = { catnipUses: 0, silvervineUses: 0, teaserOwned: false, equippedToy: null };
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

  load();

  global.GameStorage = {
    STORAGE_KEY,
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
    getToyById,
    getToyUses,
    buyToy,
    equipToy,
    consumeEquippedToy,
    getRankTitle,
    computeEarnedFish,
    getClosestBadgeHook,
    recordRoundResult,
    getAccessoryById,
    getOutfitById,
    getWingsById,
    getCosmeticById,
    getCosmeticLevel,
    formatCosmeticSkill,
    getEquippedSkillSummary,
    getUpgradeCost,
    upgradeCosmetic,
    pullGacha,
    getCollectionStats,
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
