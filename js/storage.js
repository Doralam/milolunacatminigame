/* ==========================================================================
   Luna & Milo's Snack Catch — Persistent State, Player Name, Wardrobe & Badges
   Wraps localStorage with safe in-memory fallback for WebViews / sandboxes.
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'luna_milo_snack_catch_v1';

  const ACCESSORIES = [
    { id: 'bow', name: '蝴蝶結', cost: 25, sprite: 'acc_bow' },
    { id: 'crown', name: '小皇冠', cost: 80, sprite: 'acc_crown' },
    { id: 'shades', name: 'Y2K 像素墨鏡', cost: 180, sprite: 'acc_shades' }
  ];

  const OUTFITS = [
    { id: 'sailor', name: '粉紅水手服', cost: 40, sprite: 'outfit_sailor' },
    { id: 'cape', name: '超人披風', cost: 100, sprite: 'outfit_cape' },
    { id: 'hoodie', name: 'Y2K 衛衣', cost: 150, sprite: 'outfit_hoodie' }
  ];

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
      unlockedOutfits: [],
      equippedOutfit: null,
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

    const validOutfitIds = new Set(OUTFITS.map((o) => o.id));
    const unlockedOutfits = Array.isArray(raw.unlockedOutfits)
      ? Array.from(new Set(raw.unlockedOutfits.filter((id) => validOutfitIds.has(id))))
      : [];
    const equippedOutfit = raw.equippedOutfit && unlockedOutfits.includes(raw.equippedOutfit)
      ? raw.equippedOutfit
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

    return {
      playerName: sanitizeName(raw.playerName),
      highScore: Math.max(0, Math.floor(Number(raw.highScore) || 0)),
      totalFish: Math.max(0, Math.floor(Number(raw.totalFish) || 0)),
      unlockedAccessories: unlockedAcc,
      equippedAccessory: equippedAcc,
      unlockedOutfits,
      equippedOutfit,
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

  function unlockAccessory(id) {
    const state = load();
    const acc = getAccessoryById(id);
    if (!acc) return { ok: false, reason: 'not_found', missing: 0 };
    if (state.unlockedAccessories.includes(id)) {
      state.equippedAccessory = id;
      save(state);
      return { ok: true, alreadyUnlocked: true, accessory: acc };
    }
    if (state.totalFish < acc.cost) {
      return { ok: false, reason: 'insufficient', missing: acc.cost - state.totalFish, accessory: acc };
    }
    state.totalFish -= acc.cost;
    state.unlockedAccessories.push(id);
    state.equippedAccessory = id;
    save(state);
    return { ok: true, alreadyUnlocked: false, accessory: acc };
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

  function getOutfitById(id) {
    return OUTFITS.find((o) => o.id === id) || null;
  }

  function unlockOutfit(id) {
    const state = load();
    const outfit = getOutfitById(id);
    if (!outfit) return { ok: false, reason: 'not_found', missing: 0 };
    if (state.unlockedOutfits.includes(id)) {
      state.equippedOutfit = id;
      save(state);
      return { ok: true, alreadyUnlocked: true, outfit };
    }
    if (state.totalFish < outfit.cost) {
      return { ok: false, reason: 'insufficient', missing: outfit.cost - state.totalFish, outfit };
    }
    state.totalFish -= outfit.cost;
    state.unlockedOutfits.push(id);
    state.equippedOutfit = id;
    save(state);
    return { ok: true, alreadyUnlocked: false, outfit };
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
    BADGE_META,
    load,
    save,
    getState,
    getRankTitle,
    computeEarnedFish,
    getClosestBadgeHook,
    recordRoundResult,
    getAccessoryById,
    unlockAccessory,
    equipAccessory,
    getOutfitById,
    unlockOutfit,
    equipOutfit,
    setPlayerName,
    setSelectedCat,
    setMuted
  };
})(typeof window !== 'undefined' ? window : globalThis);
