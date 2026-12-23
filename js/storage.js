/* ==========================================================================
   Luna & Milo's Snack Catch v6 — Persistent State, 20-Item Gacha & LV Upgrades
   Wraps localStorage with safe in-memory fallback for WebViews / sandboxes.
   Preserves STORAGE_KEY ('luna_milo_snack_catch_v1') and migrates older saves.
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'luna_milo_snack_catch_v1';

  const GACHA_COST_SINGLE = 15;
  const GACHA_COST_MULTI = 65;
  const GACHA_MULTI_COUNT = 5;
  const MAX_COSMETIC_LEVEL = 5;
  const SSR_PITY_LIMIT = 15;

  const RARITY_CONFIG = {
    R:   { label: 'R',   rate: 0.60, upgradeCosts: [0, 10, 20, 35, 55], maxRefund: 10 },
    SR:  { label: 'SR',  rate: 0.30, upgradeCosts: [0, 15, 30, 50, 80], maxRefund: 20 },
    SSR: { label: 'SSR', rate: 0.10, upgradeCosts: [0, 25, 45, 75, 120], maxRefund: 40 }
  };

  const LEVEL_TIERS = [
    '',
    '基礎像素外型',
    'LV.2 像素閃光特效',
    'LV.3 星光環繞光環',
    'LV.4 華麗流光寶石',
    'LV.5 MAX 傳說彩虹結界'
  ];

  // 10 Headwear Items (5 R / 3 SR / 2 SSR)
  const ACCESSORIES = [
    { id: 'bow',        category: 'headwear', name: '粉紅蝴蝶結',   rarity: 'R',   sprite: 'acc_bow',        desc: '經典可愛千禧蝴蝶結' },
    { id: 'leaf',       category: 'headwear', name: '貓草小嫩芽',   rarity: 'R',   sprite: 'acc_leaf',       desc: '活力滿滿頭頂貓草芽' },
    { id: 'beret',      category: 'headwear', name: '畫家貝雷帽',   rarity: 'R',   sprite: 'acc_beret',      desc: '文青紅白奶油貝雷帽' },
    { id: 'flower',     category: 'headwear', name: '小雛菊花飾',   rarity: 'R',   sprite: 'acc_flower',     desc: '春日清新白色小雛菊' },
    { id: 'headphones', category: 'headwear', name: 'Y2K 潮流耳機', rarity: 'R',   sprite: 'acc_headphones', desc: '電光藍粉復古耳機' },
    { id: 'crown',      category: 'headwear', name: '小皇冠',       rarity: 'SR',  sprite: 'acc_crown',      desc: '鑲滿寶石嘅主子皇冠' },
    { id: 'shades',     category: 'headwear', name: 'Y2K 像素墨鏡', rarity: 'SR',  sprite: 'acc_shades',     desc: '酷炫閃綠反光墨鏡' },
    { id: 'witch',      category: 'headwear', name: '星夜魔法帽',   rarity: 'SR',  sprite: 'acc_witch',      desc: '紫色星空魔法師尖帽' },
    { id: 'halo',       category: 'headwear', name: '聖潔天使光環', rarity: 'SSR', sprite: 'acc_halo',       desc: '散發柔和聖光嘅雙翼環' },
    { id: 'tiara',      category: 'headwear', name: '星空鑽石后冠', rarity: 'SSR', sprite: 'acc_tiara',      desc: '稜彩鑽石頂級皇室后冠' }
  ];

  // 10 Outfit Items (5 R / 3 SR / 2 SSR)
  const OUTFITS = [
    { id: 'sailor',   category: 'outfit', name: '粉紅水手服',   rarity: 'R',   sprite: 'outfit_sailor',   desc: '經典粉白水手領制服' },
    { id: 'scarf',    category: 'outfit', name: '暖呼呼圍巾',   rarity: 'R',   sprite: 'outfit_scarf',    desc: '紅白條紋冬日針織頸巾' },
    { id: 'apron',    category: 'outfit', name: '薄荷咖啡圍裙', rarity: 'R',   sprite: 'outfit_apron',    desc: '愛心點綴咖啡廳圍裙' },
    { id: 'overalls', category: 'outfit', name: '牛仔吊帶褲',   rarity: 'R',   sprite: 'outfit_overalls', desc: '金鈕扣俏皮工裝吊帶褲' },
    { id: 'bell',     category: 'outfit', name: '開運金鈴鐺',   rarity: 'R',   sprite: 'outfit_bell',     desc: '紅繩配響亮好運大鈴鐺' },
    { id: 'cape',     category: 'outfit', name: '超人披風',     rarity: 'SR',  sprite: 'outfit_cape',     desc: '珊瑚紅飛揚英雄披風' },
    { id: 'hoodie',   category: 'outfit', name: 'Y2K 潮流衛衣', rarity: 'SR',  sprite: 'outfit_hoodie',   desc: '霧藍紫星星街頭衛衣' },
    { id: 'kimono',   category: 'outfit', name: '櫻花和服',     rarity: 'SR',  sprite: 'outfit_kimono',   desc: '粉櫻金腰帶祭典浴衣' },
    { id: 'angel',    category: 'outfit', name: '聖潔天使翼',   rarity: 'SSR', sprite: 'outfit_angel',    desc: '蓬鬆發光冰藍羽翼裝' },
    { id: 'galaxy',   category: 'outfit', name: '銀河偶像戰衣', rarity: 'SSR', sprite: 'outfit_galaxy',   desc: '閃耀星塵千禧舞台戰衣' }
  ];

  const ALL_COSMETICS = [...ACCESSORIES, ...OUTFITS];

  const BADGE_META = {
    chickenStreak10: {
      id: 'chickenStreak10',
      label: '連續接中 10 塊雞肉乾',
      target: 10
    },
    score400: {
      id: 'score400',
      label: '單局達到 400 分',
      target: 400
    },
    gamesPlayed5: {
      id: 'gamesPlayed5',
      label: '累積遊玩 5 局',
      target: 5
    }
  };

  function createDefaultState() {
    return {
      playerName: '',
      highScore: 0,
      totalFish: 0,
      unlockedAccessories: [],
      equippedAccessory: null,
      accessoryLevels: {},
      unlockedOutfits: [],
      equippedOutfit: null,
      outfitLevels: {},
      gachaPitySSR: 0,
      totalPulls: 0,
      selectedCat: 'luna',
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
    } catch (_e) {
      // Gracefully fall back to in-memory persistence
    }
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

    return {
      playerName: sanitizeName(raw.playerName),
      highScore: Math.max(0, Math.floor(Number(raw.highScore) || 0)),
      totalFish: Math.max(0, Math.floor(Number(raw.totalFish) || 0)),
      unlockedAccessories: unlockedAcc,
      equippedAccessory: equippedAcc,
      accessoryLevels,
      unlockedOutfits,
      equippedOutfit,
      outfitLevels,
      gachaPitySSR: Math.max(0, Math.floor(Number(raw.gachaPitySSR) || 0)),
      totalPulls: Math.max(0, Math.floor(Number(raw.totalPulls) || 0)),
      selectedCat: raw.selectedCat === 'milo' ? 'milo' : 'luna',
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

  function recordRoundResult({ score, maxChickenStreak }) {
    const state = load();
    const safeScore = Math.max(0, Math.floor(Number(score) || 0));
    const safeStreak = Math.max(0, Math.floor(Number(maxChickenStreak) || 0));

    const previousHighScore = state.highScore;
    const isNewRecord = safeScore > previousHighScore;
    const earnedFish = computeEarnedFish(safeScore);

    state.totalFish += earnedFish;
    if (isNewRecord) {
      state.highScore = safeScore;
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

    save(state);

    return {
      previousHighScore,
      newHighScore: state.highScore,
      isNewRecord,
      earnedFish,
      totalFish: state.totalFish,
      newlyUnlockedBadges,
      closestBadgeHook: getClosestBadgeHook(state.badges)
    };
  }

  function getAccessoryById(id) {
    return ACCESSORIES.find((a) => a.id === id) || null;
  }

  function getOutfitById(id) {
    return OUTFITS.find((o) => o.id === id) || null;
  }

  function getCosmeticById(category, id) {
    return category === 'outfit' ? getOutfitById(id) : getAccessoryById(id);
  }

  function getCosmeticLevel(category, id) {
    const state = getState();
    if (!id) return 0;
    if (category === 'outfit') {
      if (!state.unlockedOutfits.includes(id)) return 0;
      return clampLevel(state.outfitLevels[id] || 1);
    }
    if (!state.unlockedAccessories.includes(id)) return 0;
    return clampLevel(state.accessoryLevels[id] || 1);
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

    const isOutfit = category === 'outfit';
    const ownedList = isOutfit ? state.unlockedOutfits : state.unlockedAccessories;
    const levelsMap = isOutfit ? state.outfitLevels : state.accessoryLevels;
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

    return {
      ok: true,
      item,
      oldLevel,
      newLevel,
      cost,
      totalFish: state.totalFish
    };
  }

  function rollRarity(forceSRPlus, pityCount) {
    if (pityCount >= SSR_PITY_LIMIT) return 'SSR';
    const r = Math.random();
    if (forceSRPlus) {
      // Normalized SR/SSR split inside the guaranteed slot (25% SSR, 75% SR)
      return r < 0.25 ? 'SSR' : 'SR';
    }
    if (r < RARITY_CONFIG.SSR.rate) return 'SSR';
    if (r < RARITY_CONFIG.SSR.rate + RARITY_CONFIG.SR.rate) return 'SR';
    return 'R';
  }

  function pickWeightedCosmetic(pool, state) {
    const weights = pool.map((item) => {
      const isOutfit = item.category === 'outfit';
      const owned = isOutfit ? state.unlockedOutfits.includes(item.id) : state.unlockedAccessories.includes(item.id);
      if (!owned) return 2.5;
      const lv = clampLevel((isOutfit ? state.outfitLevels[item.id] : state.accessoryLevels[item.id]) || 1);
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

      if (rarity === 'SSR') {
        state.gachaPitySSR = 0;
      } else {
        state.gachaPitySSR += 1;
      }
      state.totalPulls += 1;

      const pool = ALL_COSMETICS.filter((c) => c.rarity === rarity);
      const item = pickWeightedCosmetic(pool, state);
      const isOutfit = item.category === 'outfit';
      const ownedList = isOutfit ? state.unlockedOutfits : state.unlockedAccessories;
      const levelsMap = isOutfit ? state.outfitLevels : state.accessoryLevels;

      if (!ownedList.includes(item.id)) {
        ownedList.push(item.id);
        levelsMap[item.id] = 1;
        results.push({
          item,
          rarity,
          outcome: 'new',
          oldLevel: 0,
          newLevel: 1,
          refund: 0,
          pityTriggered
        });
      } else {
        const oldLv = clampLevel(levelsMap[item.id] || 1);
        if (oldLv < MAX_COSMETIC_LEVEL) {
          const newLv = oldLv + 1;
          levelsMap[item.id] = newLv;
          results.push({
            item,
            rarity,
            outcome: 'level_up',
            oldLevel: oldLv,
            newLevel: newLv,
            refund: 0,
            pityTriggered
          });
        } else {
          const refund = (RARITY_CONFIG[rarity] || RARITY_CONFIG.R).maxRefund;
          state.totalFish += refund;
          results.push({
            item,
            rarity,
            outcome: 'max_refund',
            oldLevel: MAX_COSMETIC_LEVEL,
            newLevel: MAX_COSMETIC_LEVEL,
            refund,
            pityTriggered
          });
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
    return {
      ownedCount: headwearOwned + outfitOwned,
      totalCount: ALL_COSMETICS.length,
      headwearOwned,
      headwearTotal: ACCESSORIES.length,
      outfitOwned,
      outfitTotal: OUTFITS.length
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

  function setPlayerName(name) {
    const clean = sanitizeName(name);
    if (!clean) return false;
    const state = load();
    state.playerName = clean;
    save(state);
    return true;
  }

  function setSelectedCat(catId) {
    const state = load();
    state.selectedCat = catId === 'milo' ? 'milo' : 'luna';
    save(state);
  }

  function setMuted(muted) {
    const state = load();
    state.muted = Boolean(muted);
    save(state);
  }

  load();

  global.GameStorage = {
    STORAGE_KEY,
    ACCESSORIES,
    OUTFITS,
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
    getRankTitle,
    computeEarnedFish,
    getClosestBadgeHook,
    recordRoundResult,
    getAccessoryById,
    getOutfitById,
    getCosmeticById,
    getCosmeticLevel,
    getUpgradeCost,
    upgradeCosmetic,
    pullGacha,
    getCollectionStats,
    equipAccessory,
    equipOutfit,
    setPlayerName,
    setSelectedCat,
    setMuted
  };
})(typeof window !== 'undefined' ? window : globalThis);
