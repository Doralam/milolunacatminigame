/* ==========================================================================
   罐罐大作戰 v12 — Endless 3-Heart Survival, Pure Chinese Cat Roster,
   3-Stage Fat 布丁, Auto-Combo 煤球, Trap-to-Golden 麻糬, 50% Immune 毛毛,
   Faster Giant Trap & 1s/0.5s/1s PUSH 雪球, Cat Toy Shop, Breakthrough Titles,
   Pause, Rainbow-Fire Turbo Rail, Vertical 8s Self-Ending Tutorial
   ========================================================================== */
(function (global) {
  'use strict';

  function trackEvent(name, params) {
    try {
      if (typeof global.trackGameEvent === 'function') {
        global.trackGameEvent(name, params);
      }
    } catch (_e) {}
  }

  function tr(key, vars, fallback) {
    return (global.GameI18n && global.GameI18n.t) ? global.GameI18n.t(key, vars) : (fallback || key);
  }
  function isEnLang() {
    return Boolean(global.GameI18n && global.GameI18n.isEn && global.GameI18n.isEn());
  }
  function catLoc(catId, field, fallback) {
    if (global.GameI18n && global.GameI18n.getCatText) {
      const v = global.GameI18n.getCatText(catId, field);
      if (v) return v;
    }
    const c = GameStorage.getCatById ? GameStorage.getCatById(catId) : null;
    return (c && field && c[field]) || fallback || '';
  }
  function toyLoc(toyId, field, fallback) {
    if (global.GameI18n && global.GameI18n.getToyText) {
      const v = global.GameI18n.getToyText(toyId, field);
      if (v) return v;
    }
    const ty = GameStorage.getToyById ? GameStorage.getToyById(toyId) : null;
    return (ty && field && ty[field]) || fallback || '';
  }
  function titleLoc(titleObj, field) {
    if (titleObj && global.GameI18n && global.GameI18n.getTitleText) {
      const v = global.GameI18n.getTitleText(titleObj.id, field);
      if (v) return v;
    }
    return (titleObj && field && titleObj[field]) || '';
  }
  function badgeLabelLoc(badgeId, fallback) {
    if (global.GameI18n && global.GameI18n.getBadgeLabel) {
      const v = global.GameI18n.getBadgeLabel(badgeId);
      if (v) return v;
    }
    return fallback || '';
  }
  function moodLocText(m) {
    if (!m) return '';
    if (global.GameI18n && global.GameI18n.getMoodText) {
      const v = global.GameI18n.getMoodText(m.id);
      if (v) return v;
    }
    return m.text || '';
  }
  function fatLabelLoc(stageIdx) {
    if (global.GameI18n && global.GameI18n.getFatLabel) return global.GameI18n.getFatLabel(stageIdx);
    return (MILO_FAT_STAGES[stageIdx] && MILO_FAT_STAGES[stageIdx].label) || '';
  }
  function introStepLoc(idx) {
    const base = INTRO_STEPS[idx];
    if (!base) return null;
    if (global.GameI18n && global.GameI18n.getIntroStep) {
      const ov = global.GameI18n.getIntroStep(idx);
      if (ov) return { ...base, ...ov };
    }
    return base;
  }
  function homeGuideStepLoc(idx) {
    const base = HOME_GUIDE_STEPS[idx];
    if (!base) return null;
    if (global.GameI18n && global.GameI18n.getHomeGuideStep) {
      const ov = global.GameI18n.getHomeGuideStep(idx);
      if (ov) return { ...base, ...ov };
    }
    return base;
  }
  function getComboMilestoneText(count) {
    if (count === 200) return isEnLang() ? '200 COMBO MANIAC!!' : '200 連擊狂魔!!';
    if (count === 400) return isEnLang() ? '400 COMBO GOD!!' : '400 神級連擊王!!';
    return COMBO_MILESTONES[count] || '';
  }

  const BASE_HP = 3;
  const BASE_FEVER_THRESHOLD = 10;
  const BASE_RUSH_DURATION = 2.5;
  const SLOW_DURATION = 2.0;
  const STUN_ONION_DURATION = 2.0;
  const REVERSE_DURATION = 2.0;
  const BAD_CAN_DURATION = 2.0;
  const HAIRBALL_SLOW_MULT = 0.19; // v17: extra 35% slower (0.29 * 0.65)
  const PANT_SLOW_MULT = 0.25;     // v17: extra 35% slower (0.38 * 0.65)
  const HEART_SPAWN_MIN = 4.0;
  const HEART_SPAWN_MAX = 8.0;
  const TURBO_DURATION = 5.5;
  const COMBO_TIME_BASE = 4.2;
  const COMBO_TIME_BOOST = 5.0;
  const INTRO_EXPLAIN_DURATION = 2.6;
  const INTRO_TRAP_DEMO_DURATION = 2.0;
  const INTRO_CAT_BLINK_DURATION = 1.15;
  const INTRO_PASSIVE_BLINK_WAIT = 2.0;
  const INTRO_PASSIVE_SNACK_TARGET = 7; // v26: +2 snacks between Combo tutorial & Passive trigger (was 5)
  const INTRO_START_SWEEP_SEC = 4.0;    // 0.36s in + 3.20s center hold (>=3s) + 0.44s exit right
  const INTRO_COMPLETE_SWEEP_SEC = 2.6;
  const INTRO_GO_SWEEP_SEC = 2.4;
  const INTRO_PARADE_DROP_SEC = 3.60;       // exact continuous top-to-cat fall time
  const INTRO_PARADE_APPROACH_SEC = 0.55;   // crisp post-demo landing window
  const INTRO_PARADE_START_LEAD_SEC = 2.15; // parade starts dropping 2.15s before 教學開始 exits
  const MILO_FAT_STAGES = [
    { snacks: 5,  slowPct: 63, widthScale: 1.35, label: '1段微胖' },   // 0.57 * 0.65 ≈ 0.37
    { snacks: 11, slowPct: 68, widthScale: 1.68, label: '2段圓滾滾' }, // 0.49 * 0.65 ≈ 0.32
    { snacks: 18, slowPct: 73, widthScale: 2.05, label: '3段巨胖' }    // 0.42 * 0.65 ≈ 0.27
  ];
  const COMBO_MILESTONES = {
    5: '5 COMBO!!',
    10: '10 FEVER!!',
    20: '20 ULTRA!!',
    50: '50 INSANE!!',
    100: '100 LEGEND!!',
    200: '200 連擊狂魔!!',
    400: '400 神級連擊王!!'
  };

  const MAX_ITEMS = 32;
  const MAX_POPUPS = 14;
  const TEASER_COOLDOWN_SEC = 28;
  const SEASONS = ['sunny', 'sakura', 'autumn'];
  const INTRO_STEPS = [
    {
      id: 'food',
      targetType: 'chicken',
      stepLabel: '教學 1/8',
      name: '🍗 零食計分',
      sprite: 'item_chicken',
      sprite2: 'item_salmon',
      prompt: '接住掉落的零食！',
      explain: '雞肉乾 +10｜三文魚 +20',
      explainLines: [
        { text: '雞肉乾 +10｜三文魚 +20' },
        { text: '掉越快分數越高！', tone: 'gold' }
      ],
      tag: '👆 接住!'
    },
    {
      id: 'onion',
      targetType: 'onion',
      stepLabel: '教學 2/8',
      name: '🧅 洋蔥陷阱',
      sprite: 'item_onion',
      prompt: '接住 🧅 洋蔥！',
      demoHint: '暈眩 2 秒',
      explain: '暈眩 2 秒｜愛心 -1',
      explainLines: [
        { text: '暈眩 2 秒' },
        { heartDelta: '-1' }
      ],
      tag: '👆 接住!'
    },
    {
      id: 'chocolate',
      targetType: 'chocolate',
      stepLabel: '教學 3/8',
      name: '🍫 反向巧克力',
      sprite: 'item_chocolate',
      prompt: '接住 🍫 巧克力！',
      demoHint: '左右反向 2 秒',
      explain: '左右反向 2 秒｜愛心 -1',
      explainLines: [
        { text: '左右反向 2 秒' },
        { heartDelta: '-1' }
      ],
      tag: '👆 接住!'
    },
    {
      id: 'hairball',
      targetType: 'hairball',
      stepLabel: '教學 4/8',
      name: '🟣 毛球陷阱',
      sprite: 'item_hairball',
      prompt: '接住 🟣 毛球！',
      demoHint: '減速 2 秒',
      explain: '減速 2 秒｜愛心 -1',
      explainLines: [
        { text: '減速 2 秒' },
        { heartDelta: '-1' }
      ],
      tag: '👆 接住!'
    },
    {
      id: 'golden',
      targetType: 'golden',
      stepLabel: '教學 5/8',
      name: '🥫 金罐頭',
      sprite: 'item_golden',
      prompt: '接住左右移動的 🥫 金罐頭！',
      explain: '集滿 3 個金罐頭 ➔ 充滿 Turbo！',
      explainLines: [
        { text: '集滿 3 個金罐頭 ➔ 充滿 Turbo！', tone: 'gold' },
        { text: '能量飛入右側 ⚡ 能量條' }
      ],
      tag: '👆 接住!'
    },
    {
      id: 'bad_can',
      targetType: 'bad_can',
      stepLabel: '教學 6/8',
      name: '☠️ 壞罐頭',
      sprite: 'item_bad_can',
      prompt: '接住 ☠️ 壞罐頭！',
      demoHint: '倒扣 1 罐 Turbo 能量｜愛心 -1',
      explain: '倒扣 1 個金罐頭的 Turbo｜愛心 -1',
      explainLines: [
        { text: '倒扣 1 罐已儲存的 ⚡ Turbo 能量', tone: 'danger' },
        { heartDelta: '-1' }
      ],
      tag: '👆 接住!'
    },
    {
      id: 'turbo',
      targetType: 'turbo',
      stepLabel: '教學 7/8',
      name: '⚡ COMBO TIME',
      sprite: 'item_golden',
      prompt: '已補滿 Turbo！點擊正中央 ⚡ 發動 COMBO！',
      explain: '零食大雨＋分數暴增',
      explainLines: [
        { text: '零食大雨＋分數暴增' },
        { text: '撞上 3 倍大陷阱立即結束！', tone: 'danger' }
      ],
      tag: ''
    },
    {
      id: 'passive',
      targetType: 'chicken',
      stepLabel: '教學 8/8',
      name: '✨ 貓咪被動技能',
      sprite: 'milo_happy',
      prompt: '接住掉落的零食！',
      explain: '每隻貓都有專屬被動｜愛心歸零即 Game Over！',
      explainLines: [
        { text: '每隻貓都有專屬被動' },
        { heartDelta: '歸零即 Game Over！' }
      ],
      tag: ''
    }
  ];

  const HOME_GUIDE_STEPS = [
    {
      targetId: 'btn-open-cat-shop',
      pos: 'above',
      sprite: 'milo_happy',
      title: '🐱 更多貓咪品種（購買貓咪）',
      desc: '用小魚乾收買 5 隻不同品種的貓咪（布丁、毛毛、麻糬、煤球、雪球），每隻都有專屬被動與 COMBO 絕招！'
    },
    {
      targetId: 'btn-open-toy-shop',
      pos: 'above',
      sprite: 'toy_teaser',
      title: '🧶 貓玩具',
      desc: '購買貓草、木天蓼或永久逗貓棒，裝備後即可在遊戲左側點擊按鈕發動主動技能！'
    },
    {
      targetId: 'btn-open-gacha',
      pos: 'above',
      sprite: 'icon_gacha',
      title: '🎰 扭蛋機',
      desc: '用小魚乾抽取 R / SR / SSR 頭飾、服裝與背翼，重複獲得會自動升級，滿 15 抽必中 SSR！'
    },
    {
      targetId: 'btn-open-wardrobe',
      pos: 'below',
      sprite: 'icon_wardrobe',
      title: '更換外觀',
      desc: '自由搭配頭飾、服裝與背翼，升至 LV.3 解鎖超華麗造型，SR / SSR 並附帶實戰技能！'
    },
    {
      targetId: 'btn-feed-cat',
      pos: 'below',
      sprite: 'icon_fish',
      spriteScale: 2,
      title: '🐟 餵貓咪吃魚乾',
      desc: '消耗 10 條魚乾餵主子吃魚乾！主子吃完會開心冒出愛心，並 100% 願意讓你撫摸（心情不好時的安撫好方法）！'
    },
    {
      targetId: 'preview-active-cat',
      pos: 'below',
      sprite: 'icon_heart',
      spriteScale: 3,
      title: '✋ 撫摸貓咪互動',
      desc: '直接點擊主子即可撫摸！心情好會開心「咕嚕咕嚕」；若心情不好會生氣拒絕，記得先餵魚乾安撫再摸！'
    }
  ];

  const CAT_STATS = {
    milo: {
      id: 'milo',
      name: '布丁',
      breed: '橘貓',
      snackHitboxMult: 1.0,
      keySpeed: 700,
      dragLerp: 0.55,
      comboExtraMult: 0.5,
      visualScale: 1.0,
      hazardPenaltyMult: 1.0,
      stunMult: 1.0,
      extraComboTime: 0,
      goldenBonus: 0,
      dodgeChance: 0,
      trapImmuneChance: 0,
      transformRadius: 0,
      transformChance: 0,
      usesStamina: false,
      turboName: '閃電暴走 ×2.5！',
      turboShort: '⚡ 閃電暴走',
      turboScoreMult: 2.5,
      turboColor: '#B8F566'
    },
    luna: {
      id: 'luna',
      name: '雪球',
      breed: '灰白虎斑美短',
      snackHitboxMult: 1.25,
      keySpeed: 740,
      dragLerp: 0.58,
      comboExtraMult: 0,
      visualScale: 1.0,
      hazardPenaltyMult: 1.0,
      stunMult: 1.0,
      extraComboTime: 0,
      goldenBonus: 0,
      dodgeChance: 0,
      trapImmuneChance: 0,
      transformRadius: 0,
      transformChance: 0,
      usesStamina: true,
      turboName: '黑洞大吸力 ×1.25！',
      turboShort: '⚡ 黑洞吸力 ×1.25',
      turboScoreMult: 3.125,
      turboColor: '#FF5BB2'
    },
    shadow: {
      id: 'shadow',
      name: '煤球',
      breed: '幸運黑貓',
      snackHitboxMult: 1.0,
      keySpeed: 640,
      dragLerp: 0.48,
      comboExtraMult: 0,
      visualScale: 1.0,
      hazardPenaltyMult: 1.0,
      stunMult: 1.0,
      extraComboTime: 0,
      goldenBonus: 0.04,
      dodgeChance: 0.22,
      trapImmuneChance: 0,
      transformRadius: 0,
      transformChance: 0,
      usesStamina: false,
      turboName: '暗影分身！',
      turboShort: '⚡ 暗影分身',
      turboScoreMult: 2.0,
      turboColor: '#9EA6FF'
    },
    munchkin: {
      id: 'munchkin',
      name: '麻糬',
      breed: '三色花貓',
      snackHitboxMult: 1.0,
      keySpeed: 142, // v17: extra 50% slower (283 * 0.5)
      dragLerp: 0.09, // v17: extra 50% slower (0.17 * 0.5)
      comboExtraMult: 0,
      visualScale: 1.0,
      hazardPenaltyMult: 1.0,
      stunMult: 1.0,
      extraComboTime: 0,
      goldenBonus: 0,
      dodgeChance: 0,
      trapImmuneChance: 0,
      transformRadius: 94,
      transformChance: 0.35,
      extraHalfHeartChance: 0.35,
      usesStamina: false,
      turboName: '彈力滾滾球！',
      turboShort: '⚡ 彈力滾球',
      turboScoreMult: 2.0,
      turboColor: '#FFD93D'
    },
    maine: {
      id: 'maine',
      name: '毛毛',
      breed: '長毛灰色英短',
      snackHitboxMult: 1.35,
      keySpeed: 560,
      dragLerp: 0.36,
      comboExtraMult: 0,
      visualScale: 1.12,
      hazardPenaltyMult: 1.0,
      stunMult: 0.50,
      extraComboTime: 0.8,
      goldenBonus: 0,
      dodgeChance: 0,
      trapImmuneChance: 0.50, // 50% full trap immunity (incl. Giant Traps!)
      transformRadius: 0,
      transformChance: 0,
      usesStamina: false,
      turboName: '貓王咆哮清場！',
      turboShort: '⚡ 貓王咆哮',
      turboScoreMult: 2.2,
      turboColor: '#8B95A5'
    }
  };

  // 10 Rotating Random Moods — guaranteed different mood every game!
  const GAME_MOODS = [
    { id: 'milo_chicken',   text: '布丁：雞肉乾 ×1.5',        targetCat: 'milo',     chickenMult: 1.5 },
    { id: 'luna_salmon',    text: '雪球：三文魚 ×1.5',        targetCat: 'luna',     salmonMult: 1.5 },
    { id: 'shadow_golden',  text: '煤球：金罐機率 UP',        targetCat: 'shadow',   goldenChanceBonus: 0.06 },
    { id: 'munchkin_all',   text: '麻糬：全零食 +20%',        targetCat: 'munchkin', allSnackMult: 1.2 },
    { id: 'maine_rush',     text: '毛毛：Turbo +1.2s',        targetCat: 'maine',    turboDurationBonus: 1.2 },
    { id: 'all_fever',      text: '全員：Fever 門檻 ×8',      targetCat: 'both',     feverThreshold: 8 },
    { id: 'speed_bonus',    text: '全員：快零食額外 +50% 分', targetCat: 'both',     fastBonusExtra: 0.5 },
    { id: 'turbo_boost',    text: '全員：金罐充能 +25%',      targetCat: 'both',     turboGainBonusPct: 25 },
    { id: 'combo_party',    text: '全員：Combo +1.2s',        targetCat: 'both',     comboTimeExtra: 1.2 },
    { id: 'lucky_fish',     text: '全員：結算 +3 小魚乾',     targetCat: 'both',     endFishBonus: 3 }
  ];

  const ITEM_DEFS = {
    chicken:   { key: 'chicken',   sprite: 'item_chicken',   baseScore: 10,  kind: 'snack',   speedMin: 135, speedMax: 295, turboGain: 0 },
    salmon:    { key: 'salmon',    sprite: 'item_salmon',    baseScore: 20,  kind: 'snack',   speedMin: 155, speedMax: 335, turboGain: 0 },
    golden:    { key: 'golden',    sprite: 'item_golden',    baseScore: 100, kind: 'golden',  speedMin: 115, speedMax: 275, turboGain: 34 },
    bad_can:   { key: 'bad_can',   sprite: 'item_bad_can',   baseScore: -30, kind: 'bad_can', speedMin: 115, speedMax: 275, turboGain: 0 },
    onion:     { key: 'onion',     sprite: 'item_onion',     baseScore: -25, kind: 'onion',   speedMin: 190, speedMax: 260, turboGain: 0 },
    chocolate: { key: 'chocolate', sprite: 'item_chocolate', baseScore: -30, kind: 'reverse', speedMin: 195, speedMax: 265, turboGain: 0 },
    hairball:  { key: 'hairball',  sprite: 'item_hairball',  baseScore: -15, kind: 'slow',    speedMin: 160, speedMax: 225, turboGain: 0 },
    heart:     { key: 'heart',     sprite: 'icon_heart',     baseScore: 0,   kind: 'heart',   speedMin: 480, speedMax: 540, turboGain: 0 }
  };

  function isHazardDef(def) {
    return def && def.kind !== 'snack' && def.kind !== 'golden' && def.kind !== 'heart';
  }

  function getKofiUrl() {
    if (typeof KOFI_URL !== 'undefined' && KOFI_URL) return KOFI_URL;
    if (global.KOFI_URL) return global.KOFI_URL;
    return 'https://ko-fi.com/wishyouallthebest';
  }

  let currentMoodIndex = -1;
  let mood = GAME_MOODS[0];

  function rollNextMood() {
    if (GAME_MOODS.length <= 1) return mood;
    let nextIdx = Math.floor(Math.random() * GAME_MOODS.length);
    if (nextIdx === currentMoodIndex) {
      nextIdx = (nextIdx + 1 + Math.floor(Math.random() * (GAME_MOODS.length - 1))) % GAME_MOODS.length;
    }
    currentMoodIndex = nextIdx;
    mood = GAME_MOODS[nextIdx];
    return mood;
  }

  rollNextMood();
  let moodPendingDisplay = true;

  // DOM References
  const el = {};
  const rosterMiniCanvases = {};
  function cacheDom() {
    el.appShell = document.getElementById('app-shell');
    el.startScreen = document.getElementById('start-screen');
    el.gameScreen = document.getElementById('game-screen');
    el.welcomeModal = document.getElementById('welcome-modal');
    el.gameoverModal = document.getElementById('gameover-modal');

    el.btnPause = document.getElementById('btn-pause');
    el.btnHelp = document.getElementById('btn-help');
    el.btnLangToggle = document.getElementById('btn-lang-toggle');
    el.btnMute = document.getElementById('btn-mute');
    el.muteIconCanvas = document.getElementById('mute-icon-canvas');
    el.audioTapHint = document.getElementById('audio-tap-hint');

    el.btnEditName = document.getElementById('btn-edit-name');
    el.btnOpenTitles = document.getElementById('btn-open-titles');
    el.startTitlesCount = document.getElementById('start-titles-count');
    el.startPlayerName = document.getElementById('start-player-name');
    el.startHighScore = document.getElementById('start-high-score');
    el.startTotalFish = document.getElementById('start-total-fish');
    el.fishIconStart = document.getElementById('fish-icon-start');
    el.moodText = document.getElementById('mood-text');

    el.catFeaturedCard = null;
    el.heroCatStage = document.querySelector('.hero-cat-stage');
    el.btnFeedCat = document.getElementById('btn-feed-cat');
    el.homeCatBubble = document.getElementById('home-cat-bubble');
    el.homePetHint = document.getElementById('home-pet-hint');
    el.featuredRestBadge = document.getElementById('featured-rest-badge');
    el.previewActiveCat = document.getElementById('preview-active-cat');
    el.featuredCatName = document.getElementById('featured-cat-name');
    el.featuredCatBreed = document.getElementById('featured-cat-breed');
    el.featuredCatPassive = document.getElementById('featured-cat-passive');
    el.featuredCatTurbo = document.getElementById('featured-cat-turbo');
    el.btnBuyCat = null;
    el.featuredCatStatus = null;
    el.catRosterStrip = null;

    el.btnOpenWardrobe = document.getElementById('btn-open-wardrobe');
    el.btnOpenCatShop = document.getElementById('btn-open-cat-shop');
    el.btnOpenToyShop = document.getElementById('btn-open-toy-shop');
    el.homeToyIcon = document.getElementById('home-toy-icon');
    el.startEquippedToyText = document.getElementById('start-equipped-toy-text');
    el.homeShopCatIcon = document.getElementById('home-shop-cat-icon');
    el.startOwnedCatsText = document.getElementById('start-owned-cats-text');
    el.btnOpenGacha = document.getElementById('btn-open-gacha');
    el.homeGachaCost = document.getElementById('home-gacha-cost');
    el.startEquippedSummary = null;
    el.startSkillSummary = document.getElementById('start-skill-summary');
    el.startCollectionCount = document.getElementById('start-collection-count');

    el.catShopModal = document.getElementById('cat-shop-modal');
    el.btnCloseCatShop = document.getElementById('btn-close-cat-shop');
    el.catShopOwnedCount = document.getElementById('cat-shop-owned-count');
    el.catShopFishCount = document.getElementById('cat-shop-fish-count');
    el.catShopOwnedStrip = document.getElementById('cat-shop-owned-strip');
    el.catShopList = document.getElementById('cat-shop-list');

    el.toyShopModal = document.getElementById('toy-shop-modal');
    el.btnCloseToyShop = document.getElementById('btn-close-toy-shop');
    el.toyShopFishCount = document.getElementById('toy-shop-fish-count');
    el.toyShopEquippedStrip = document.getElementById('toy-shop-equipped-strip');
    el.toyShopList = document.getElementById('toy-shop-list');

    el.titlesModal = document.getElementById('titles-modal');
    el.btnCloseTitles = document.getElementById('btn-close-titles');
    el.titlesOwnedCount = document.getElementById('titles-owned-count');
    el.titlesStatCombo = document.getElementById('titles-stat-combo');
    el.titlesStatSurvive = document.getElementById('titles-stat-survive');
    el.titlesStatTraps = document.getElementById('titles-stat-traps');
    el.titlesList = document.getElementById('titles-list');
    el.titlesMasterProgress = document.getElementById('titles-master-progress');
    el.startActiveTitle = document.getElementById('start-active-title');
    el.startContent = el.startScreen ? el.startScreen.querySelector('.start-content') : null;

    el.homeGuideOverlay = document.getElementById('home-guide-overlay');
    el.homeGuideCard = document.getElementById('home-guide-card');
    el.homeGuideArrow = document.getElementById('home-guide-arrow');
    el.homeGuideStepPill = document.getElementById('home-guide-step-pill');
    el.homeGuideIcon = document.getElementById('home-guide-icon');
    el.homeGuideTitle = document.getElementById('home-guide-title');
    el.homeGuideDesc = document.getElementById('home-guide-desc');
    el.btnHomeGuideSkip = document.getElementById('btn-home-guide-skip');
    el.btnHomeGuidePrev = document.getElementById('btn-home-guide-prev');
    el.btnHomeGuideNext = document.getElementById('btn-home-guide-next');

    el.pauseModal = document.getElementById('pause-modal');
    el.pauseStatsLine = document.getElementById('pause-stats-line');
    el.btnResume = document.getElementById('btn-resume');
    el.btnPauseRestart = document.getElementById('btn-pause-restart');
    el.btnPauseHome = document.getElementById('btn-pause-home');

    el.btnStart = document.getElementById('btn-start');

    // Welcome modal elements
    el.welcomeForm = document.getElementById('welcome-form');
    el.welcomeLuna = document.getElementById('welcome-luna');
    el.welcomeMilo = document.getElementById('welcome-milo');
    el.inputPlayerName = document.getElementById('input-player-name');
    el.nameError = document.getElementById('name-error');
    el.btnCloseWelcome = document.getElementById('btn-close-welcome');
    el.btnWelcomeSubmit = document.getElementById('btn-welcome-submit');

    // Gameplay HUD
    el.canvas = document.getElementById('game-canvas');
    el.ctx = el.canvas ? (el.canvas.getContext('2d', { alpha: false }) || el.canvas.getContext('2d')) : null;
    el.sprintBorder = document.getElementById('sprint-border');
    el.reverseBorder = document.getElementById('reverse-border');
    el.lowHpAlarm = document.getElementById('low-hp-alarm');
    el.passiveCalloutBanner = document.getElementById('passive-callout-banner');
    el.passiveCalloutSkill = document.getElementById('passive-callout-skill');
    el.heartDamageBanner = document.getElementById('heart-damage-banner');
    el.heartDmgIcon = document.getElementById('heart-dmg-icon');
    el.heartDmgDelta = document.getElementById('heart-dmg-delta');
    el.heartDmgSub = document.getElementById('heart-dmg-sub');
    el.phaseSweepBanner = document.getElementById('phase-sweep-banner');
    el.phaseSweepText = document.getElementById('phase-sweep-text');
    el.phaseSweepSub = document.getElementById('phase-sweep-sub');
    el.dragHint = null;

    el.gameHud = document.getElementById('game-hud');
    el.introStartOverlay = document.getElementById('intro-start-overlay');
    el.btnIntroStart = document.getElementById('btn-intro-start');
    el.introTrapCard = document.getElementById('intro-trap-card');
    el.introStepPill = document.getElementById('intro-step-pill');
    el.introCountdownPill = document.getElementById('intro-countdown-pill');
    el.introTrapIcon = document.getElementById('intro-trap-icon');
    el.introTrapIcon2 = document.getElementById('intro-trap-icon-2');
    el.introTrapSubicons = document.getElementById('intro-trap-subicons');
    el.introTrapName = document.getElementById('intro-trap-name');
    el.introTrapEffect = document.getElementById('intro-trap-effect');
    el.btnIntroNext = document.getElementById('btn-intro-next');

    el.tamagotchiPad = document.getElementById('tamagotchi-pad');
    el.btnMoveLeft = document.getElementById('btn-move-left');
    el.btnMoveRight = document.getElementById('btn-move-right');

    el.welcomeIntroBanner = document.getElementById('welcome-intro-banner');

    el.hudScore = document.getElementById('hud-score');
    el.hudSurviveTime = document.getElementById('hud-survive-time');
    el.hudCombo = document.getElementById('hud-combo');
    el.hudComboWrap = document.getElementById('hud-combo-wrap');
    el.hudComboFill = document.getElementById('hud-combo-fill');
    el.hudTimerFill = null;
    el.hudTimerText = null;
    el.hudHearts = document.getElementById('hud-hearts');
    el.hudStatusStrip = document.getElementById('hud-status-strip');

    el.btnToySkill = document.getElementById('btn-toy-skill');
    el.toySkillUses = document.getElementById('toy-skill-uses');
    el.toySkillIcon = document.getElementById('toy-skill-icon');
    el.toySkillLabel = document.getElementById('toy-skill-label');

    el.turboMeterRail = document.getElementById('turbo-meter-rail');
    el.turboPct = document.getElementById('turbo-pct');
    el.btnTurbo = document.getElementById('btn-turbo');
    el.turboFill = document.getElementById('turbo-fill');
    el.turboLabel = document.getElementById('turbo-label');
    el.turboSub = document.getElementById('turbo-sub');
    el.btnLunaPush = document.getElementById('btn-luna-push');
    el.lunaPushTimer = document.getElementById('luna-push-timer');

    // Game Over modal
    el.gameoverTitleText = document.getElementById('gameover-title-text');
    el.resultPlayerLine = document.getElementById('result-player-line');
    el.resultCatCanvas = document.getElementById('result-cat-canvas');
    el.resultScore = document.getElementById('result-score');
    el.resultSurvivePill = document.getElementById('result-survive-pill');
    el.resultTitleUnlock = document.getElementById('result-title-unlock');
    el.resultRank = document.getElementById('result-rank');
    el.resultFishEarned = document.getElementById('result-fish-earned');
    el.resultFishTotal = document.getElementById('result-fish-total');
    el.nearmissBox = document.getElementById('nearmiss-box');
    el.badgeHookBox = document.getElementById('badge-hook-box');
    el.badgeHookLabel = document.getElementById('badge-hook-label');
    el.badgeHookCount = document.getElementById('badge-hook-count');
    el.badgeHookFill = document.getElementById('badge-hook-fill');
    el.badgeNewTag = document.getElementById('badge-new-tag');

    el.btnReplay = document.getElementById('btn-replay');
    el.btnBackMenu = document.getElementById('btn-back-menu');
    el.btnGameOverWardrobe = null;
    el.btnGameOverGacha = null;
    el.btnSaveJpg = document.getElementById('btn-save-jpg');
    el.btnKofi = document.getElementById('btn-kofi');
    el.btnShare = document.getElementById('btn-share');

    el.toast = document.getElementById('pixel-toast');
  }

  // Runtime state
  let mode = 'intro_ready'; // 'intro_ready' | 'start' | 'playing' | 'gameover'
  let viewingCatId = 'milo';
  let viewW = 390;
  let viewH = 740;
  let dpr = 1;

  // v13 Interactive 8-Step Tutorial, Bad Can, Looping 雪球 PUSH, Clones, Relay & Passive Banner state
  let isIntroRound = false;
  let introStep = 0;
  let introStepElapsed = 0;
  let introExplainTimer = 0;
  let introSpawnTimer = 0;
  let introFoodFlip = 0;
  let introDone = false;
  let introPassivePhase = 'idle'; // 'idle' | 'eat' | 'blink' | 'done'
  let introPassiveTimer = 0;
  let introTrapDemoTimer = 0;
  let introTrapDemoStepIdx = -1;
  let introComboPhase = 'wait_turbo'; // 'wait_turbo' | 'active_giant' | 'done'
  let introComboGiantTimer = 0;
  let introComboGiantSpawned = false;
  let phaseSweepQueue = [];
  let phaseSweepActive = null;
  let introStartHoldTimer = 0;
  let introParadeSpawned = false;
  let introPrompt0Shown = false;
  let introParadePaceMult = 1.0;
  let postIntroHoldTimer = 0;
  let catBlinkTimer = 0;
  let goldenSpawnTimer = 2.8;
  let goldenSpawnedCount = 0;
  let lastGoldenSpeedTier = -1;
  let giantTrapTimer = 0;
  let lunaPushActive = false;
  let lunaPushMode = 'first'; // 'first' (3.0s) | 'repeat' (looping 0.25s visible / 0.15s hidden)
  let lunaPushElapsed = 0;
  let lunaPushVisible = false;
  let lunaPushRemaining = 0;
  let lunaPushTargetItem = null;
  let lunaSuctionNotified = false;
  let shadowClones = [];
  let catnipBeam = null;
  let catShopRelayPlay = false;
  let passiveBannerTimer = 0;
  let passiveBannerSkill = '';
  let currentSeason = 'sunny';
  let seasonIndex = 0;
  let bgPetals = [];
  let turboOrbs = [];
  let turboDrainVfx = [];
  let railChargePulseTimer = 0;
  let railDrainPulseTimer = 0;
  let homeFedCatMap = {};
  let homeInteract = { type: 'none', timer: 0, maxTimer: 0, catId: null };
  let homeParticles = [];
  let welcomePostIntroMode = false;
  let lastPostIntroInfo = null;

  // v9 Performance Caches & Counters
  let lastBgmModeSent = '';
  let bgmSetCalls = 0;
  let hudStatusWrites = 0;
  let hudCache = {};
  let cloudCanvas = null;
  let seasonBgCache = {};
  let resultCatAcc = 0;
  let startPreviewAcc = 0;

  // Preview animation state
  let toastTimer = null;
  let dragHintTimer = null;
  let lastFrameTime = 0;
  let animTime = 0;
  let previewFrameAcc = 0;
  let previewToggle = 0;

  // Gameplay state (Endless 3-Heart Survival!)
  let score = 0;
  let hp = BASE_HP;
  let maxBaseHp = BASE_HP;
  let heartSpawnTimer = 0;
  let heartDamageBannerTimer = 0;
  let wasLowHpForHeart = false;
  function formatHp(val) {
    const rounded = Math.round(Math.max(0, Number(val) || 0) * 2) / 2;
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  }
  function nextHeartInterval() {
    return HEART_SPAWN_MIN + Math.random() * (HEART_SPAWN_MAX - HEART_SPAWN_MIN);
  }
  let survivalSec = 0;
  let trapsHitThisRound = 0;
  let isPaused = false;
  let phase15Announced = false;
  let phase35Announced = false;
  let phase45Announced = false;
  let phase60Announced = false;
  let phase75Announced = false;
  let introPendingTrapBuff = null;
  let introPendingTrapStepObj = null;
  let maineImmuneCount = 0;
  function getMaineRequiredCans() {
    return Math.min(6, 3 + maineImmuneCount);
  }
  let homeGuideOpen = false;
  let homeGuideStep = 0;
  let homeGuideHighlightedEl = null;
  let combo = 0;
  let maxCombo = 0;
  let comboTimer = 0;
  let comboFloodTimer = 0;
  let comboFloodBurstCount = 0;
  let comboMaxTime = COMBO_TIME_BASE;
  let calmSnapTimer = 0;
  let calmSnapTimeoutId = null;
  let isFever = false;
  let currentChickenStreak = 0;
  let maxChickenStreak = 0;
  let rushTimer = 0;
  let slowTimer = 0;
  let stunTimer = 0;
  let reverseTimer = 0;
  let dizzyTimer = 0;
  let happyTimer = 0;
  let shakeTimer = 0;
  let shakeIntensity = 7;
  let goldenCooldown = 0;
  let spawnTimer = 0.4;
  let catPose = 'idle_0';
  let runFrameTimer = 0;
  let runFrame = 0;
  let dragHintShown = false;

  // v13 Cat Toys Active Skills runtime state (max 1 use per round!)
  let toyUsedThisRound = false;
  let toyCooldown = 0;
  let toySlowTrapsTimer = 0;
  let toyShieldTimer = 0;
  let toyScoreBoostTimer = 0;

  // v13 Cat traits & SR/SSR cosmetic skills runtime state
  let miloSnacksEaten = 0;
  let miloFatStage = 0;
  let catStamina = 100;
  let pantTimer = 0;
  let extraHp = 0;
  let shieldActive = false;
  let shieldCooldown = 0;
  let activeSkills = {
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
  const prevStatusKeys = new Set();
  const landingStatusKeys = new Map();
  let lastRenderedExtraHearts = -1;
  let lastRenderedHp = -1;

  // Turbo active skill (= COMBO TIME!) state
  let turboCharge = 0;
  let turboReadyNotified = false;
  let turboActiveTimer = 0;
  let turboBonusSpawnTimer = 0;

  // Exaggerated VFX state
  let hitStopTimer = 0;
  let screenFlashAlpha = 0;
  let screenFlashColor = '#FFFFFF';
  let catScaleX = 1;
  let catScaleY = 1;
  let comboSlamTimer = 0;
  let comboSlamText = '';
  let comboSlamColor = '#FF5BB2';
  let afterimageAcc = 0;

  // Player coordinates in CSS pixels
  let catX = 195;
  let catTargetX = 195;
  let catFlipX = false;
  let pointerDragging = false;
  const keysHeld = { left: false, right: false };
  const padHeld = { left: false, right: false };

  // Dynamic entities
  let items = [];
  let warnings = [];
  let particles = [];
  let shockwaves = [];
  let afterimages = [];
  let popups = [];
  let passiveCallouts = [];
  let bgStars = [];
  let bgClouds = [];

  // Last round summary for share copy & JPG card
  let lastRoundSummary = {
    playerName: '玩家',
    catId: 'milo',
    catName: '布丁',
    score: 0,
    rankTitle: '見習鏟屎官',
    maxCombo: 0,
    survivalSec: 0,
    highlightTitle: '',
    highlightTitleId: '',
    earnedFish: 1,
    isNewRecord: false
  };

  function getCosmeticDrawOpts(state, t, catIdOverride) {
    const targetCat = catIdOverride || (state && state.selectedCat) || 'milo';
    const ld = (GameStorage.getCatLoadout)
      ? GameStorage.getCatLoadout(targetCat, state)
      : { accessory: state.equippedAccessory, outfit: state.equippedOutfit, wings: state.equippedWings };
    const accId = ld.accessory;
    const outfitId = ld.outfit;
    const wingsId = ld.wings;
    const accItem = accId && GameStorage.getAccessoryById ? GameStorage.getAccessoryById(accId) : null;
    const outfitItem = outfitId && GameStorage.getOutfitById ? GameStorage.getOutfitById(outfitId) : null;
    const wingsItem = wingsId && GameStorage.getWingsById ? GameStorage.getWingsById(wingsId) : null;
    return {
      accLevel: accId && GameStorage.getCosmeticLevel ? GameStorage.getCosmeticLevel('headwear', accId) : 0,
      outfitLevel: outfitId && GameStorage.getCosmeticLevel ? GameStorage.getCosmeticLevel('outfit', outfitId) : 0,
      wingsId: wingsId || null,
      wingsLevel: wingsId && GameStorage.getCosmeticLevel ? GameStorage.getCosmeticLevel('wings', wingsId) : 0,
      accRarity: accItem ? accItem.rarity : 'R',
      outfitRarity: outfitItem ? outfitItem.rarity : 'R',
      wingsRarity: wingsItem ? wingsItem.rarity : 'SSR',
      time: t || 0
    };
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function initSeasonPetals() {
    bgPetals = [];
    if (currentSeason === 'sunny') return;
    const count = 20;
    const palette = currentSeason === 'sakura'
      ? ['#FFB7D5', '#FF8CC6', '#FFE4F1', '#FFFFFF']
      : ['#D9480F', '#F59E0B', '#B91C1C', '#F97316'];
    for (let i = 0; i < count; i++) {
      bgPetals.push({
        x: Math.random() * 1.1 - 0.05,
        y: Math.random(),
        vx: 0.025 + Math.random() * 0.045,
        vy: 0.05 + Math.random() * 0.06,
        phase: Math.random() * Math.PI * 2,
        size: 5 + (i % 3) * 2,
        color: palette[i % palette.length]
      });
    }
  }

  function syncBgmMode(nextMode, force) {
    if (!force && nextMode === lastBgmModeSent) return;
    lastBgmModeSent = nextMode;
    bgmSetCalls += 1;
    RetroAudio.setBgmMode(nextMode);
  }

  function buildCloudCanvas() {
    if (cloudCanvas || typeof document === 'undefined' || !document.createElement) return;
    const c = document.createElement('canvas');
    if (!c || !c.getContext) return;
    c.width = 96;
    c.height = 96;
    const g = c.getContext('2d');
    if (!g || !g.createRadialGradient) return;
    const grad = g.createRadialGradient(48, 48, 6, 48, 48, 46);
    grad.addColorStop(0, 'rgba(255,255,255,0.68)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(48, 48, 46, 0, Math.PI * 2);
    g.fill();
    cloudCanvas = c;
  }

  function rebuildBackdropCache() {
    seasonBgCache = {};
    if (typeof document === 'undefined' || !document.createElement) return;
    const floorY = getFloorY();
    const seasons = [
      { id: 'sunny',  c0: '#7DD3FC', c1: '#BAE6FD', c2: '#FFF7C2', c3: '#B8E6C8', hill: 'rgba(134, 197, 150, 0.85)', even: '#FFFDF0', odd: '#B8DEC2' },
      { id: 'sakura', c0: '#FFD1E8', c1: '#FFE4F2', c2: '#FFF4D2', c3: '#C6E9CE', hill: 'rgba(176, 208, 176, 0.82)', even: '#FFFDF5', odd: '#FBCFE8' },
      { id: 'autumn', c0: '#FDBA74', c1: '#FED7AA', c2: '#FEF3C7', c3: '#E8B87D', hill: 'rgba(217, 119, 6, 0.42)',   even: '#FFFBEB', odd: '#FDE68A' }
    ];
    seasons.forEach((s) => {
      const c = document.createElement('canvas');
      if (!c || !c.getContext) return;
      c.width = viewW;
      c.height = viewH;
      const g = c.getContext('2d');
      if (!g || !g.createLinearGradient) return;
      const sky = g.createLinearGradient(0, 0, 0, viewH);
      sky.addColorStop(0, s.c0);
      sky.addColorStop(0.36, s.c1);
      sky.addColorStop(0.72, s.c2);
      sky.addColorStop(1, s.c3);
      g.fillStyle = sky;
      g.fillRect(0, 0, viewW, viewH);

      g.fillStyle = s.hill;
      g.beginPath();
      g.moveTo(0, floorY);
      for (let x = 0; x <= viewW; x += 20) {
        const hy = floorY - 26 - Math.sin((x / viewW) * Math.PI * 2 + 0.8) * 14 - Math.cos((x / viewW) * Math.PI * 3) * 8;
        g.lineTo(x, Math.round(hy));
      }
      g.lineTo(viewW, floorY + 10);
      g.lineTo(0, floorY + 10);
      g.closePath();
      g.fill();

      g.fillStyle = '#1A1A1A';
      g.fillRect(0, floorY, viewW, 3);
      const tile = 22;
      for (let y = floorY + 3, row = 0; y < viewH; y += tile, row++) {
        for (let x = 0, col = 0; x < viewW; x += tile, col++) {
          g.fillStyle = (row + col) % 2 === 0 ? s.even : s.odd;
          g.fillRect(x, y, tile, tile);
        }
      }
      seasonBgCache[s.id] = c;
    });

    // Two tiny pre-rendered neon floor strips for Psychedelic Combo Time
    const floorH = Math.max(8, viewH - floorY);
    ['#FF69B4', '#B8F566'].forEach((oddCol, idx) => {
      const fc = document.createElement('canvas');
      if (!fc || !fc.getContext) return;
      fc.width = viewW;
      fc.height = floorH;
      const fg = fc.getContext('2d');
      if (!fg) return;
      fg.fillStyle = '#1A1A1A';
      fg.fillRect(0, 0, viewW, 3);
      const tile = 22;
      for (let y = 3, row = 0; y < floorH; y += tile, row++) {
        for (let x = 0, col = 0; x < viewW; x += tile, col++) {
          fg.fillStyle = (row + col) % 2 === 0 ? '#FFF1B5' : oddCol;
          fg.fillRect(x, y, tile, tile);
        }
      }
      seasonBgCache[idx === 0 ? 'psyFloorA' : 'psyFloorB'] = fc;
    });
  }

  function initBackdropEntities() {
    bgStars = [];
    for (let i = 0; i < 16; i++) {
      bgStars.push({
        x: Math.random(),
        y: Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        speed: 1.5 + Math.random() * 2.2,
        size: i % 4 === 0 ? 2 : 1
      });
    }
    bgClouds = [
      { x: 0.14, y: 0.16, r: 46, speed: 0.008 },
      { x: 0.62, y: 0.12, r: 58, speed: 0.006 },
      { x: 0.85, y: 0.28, r: 42, speed: 0.01 },
      { x: 0.34, y: 0.34, r: 52, speed: 0.007 }
    ];
    buildCloudCanvas();
  }

  function resizeCanvas() {
    if (!el.canvas || !el.appShell) return;
    const rect = el.appShell.getBoundingClientRect();
    viewW = Math.max(280, Math.round(rect.width));
    viewH = Math.max(400, Math.round(rect.height));
    dpr = 1; // Lock DPR=1 for crisp pixel art & 75% lower mobile GPU fill rate
    el.canvas.width = viewW;
    el.canvas.height = viewH;
    el.canvas.style.width = `${viewW}px`;
    el.canvas.style.height = `${viewH}px`;
    if (el.ctx) {
      el.ctx.setTransform(1, 0, 0, 1, 0, 0);
      el.ctx.imageSmoothingEnabled = false;
    }
    rebuildBackdropCache();
    catX = clamp(catX, 34, viewW - 34);
    catTargetX = clamp(catTargetX, 34, viewW - 34);
  }

  function showToast(msg, durationMs) {
    if (!el.toast) return;
    el.toast.textContent = msg;
    el.toast.classList.remove('hidden');
    el.toast.style.animation = 'none';
    void el.toast.offsetHeight;
    el.toast.style.animation = '';
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.classList.add('hidden');
    }, durationMs || 2200);
  }

  function showFlashBanner(text, variant, durationMs) {
    if (!el.gameScreen) return;
    const existing = el.gameScreen.querySelector('.flash-banner');
    if (existing) existing.remove();
    const div = document.createElement('div');
    div.className = `flash-banner${variant === 'pink' ? ' pink' : ''}`;
    div.textContent = text;
    el.gameScreen.appendChild(div);
    const ms = Math.max(2000, durationMs || 2500);
    setTimeout(() => {
      if (div.parentNode) div.remove();
    }, ms);
  }

  function syncAudioPromptUI() {
    const muted = RetroAudio.isMuted();
    const playing = RetroAudio.isPlaying ? RetroAudio.isPlaying() : true;
    const needsUnlock = !muted && !playing;
    if (el.audioTapHint) {
      el.audioTapHint.classList.toggle('hidden', !needsUnlock);
    }
    if (el.btnMute) {
      el.btnMute.classList.toggle('needs-unlock', needsUnlock);
    }
  }

  function renderMuteIcon() {
    if (!el.muteIconCanvas) return;
    const muted = RetroAudio.isMuted();
    if (el.btnMute) el.btnMute.setAttribute('aria-pressed', muted ? 'true' : 'false');
    PixelSprites.renderToCanvas(el.muteIconCanvas, muted ? 'icon_sound_off' : 'icon_sound_on', 2);
    syncAudioPromptUI();
  }

  function renderStaticIcons() {
    if (el.fishIconStart) {
      PixelSprites.renderToCanvas(el.fishIconStart, 'icon_fish', 1);
    }
    document.querySelectorAll('[data-sprite-icon]').forEach((c) => {
      const key = c.getAttribute('data-sprite-icon');
      const scale = Number(c.getAttribute('data-sprite-scale')) || 1;
      PixelSprites.renderToCanvas(c, key, scale);
    });
    if (el.welcomeLuna) drawMiniPortrait(el.welcomeLuna, 'luna', 'happy');
    if (el.welcomeMilo) drawMiniPortrait(el.welcomeMilo, 'milo', 'happy');
    if (el.heartDmgIcon && global.PixelSprites) {
      PixelSprites.renderToCanvas(el.heartDmgIcon, 'icon_heart', 2);
    }
    renderHudHearts();
    renderMuteIcon();
  }

  function renderHudHearts(damagedFromHp) {
    if (!el.hudHearts) return;
    el.hudHearts.innerHTML = '';
    const clampedHp = Math.max(0, Math.min(maxBaseHp, Math.round(hp * 2) / 2));
    for (let i = 0; i < maxBaseHp; i++) {
      const hc = document.createElement('canvas');
      const isFull = clampedHp >= i + 1;
      const isHalf = !isFull && clampedHp >= i + 0.5;
      const dropped = typeof damagedFromHp === 'number' && i < Math.ceil(damagedFromHp) && clampedHp < i + 1;
      hc.className = `hp-heart-canvas${isHalf ? ' half' : (isFull ? '' : ' lost')}${dropped ? ' just-lost' : ''}`;
      hc.dataset.heartIdx = String(i);
      PixelSprites.renderToCanvas(hc, isHalf ? 'icon_heart_half' : 'icon_heart', 4);
      el.hudHearts.appendChild(hc);
    }
    const clampedExtra = Math.max(0, Math.round((extraHp || 0) * 2) / 2);
    const blueSlots = Math.ceil(clampedExtra);
    for (let j = 0; j < blueSlots; j++) {
      const bc = document.createElement('canvas');
      const isBlueHalf = clampedExtra < j + 1 && clampedExtra >= j + 0.5;
      bc.className = `hp-heart-canvas hp-heart-blue${isBlueHalf ? ' half' : ''}`;
      bc.dataset.blueHeartIdx = String(j);
      PixelSprites.renderToCanvas(bc, isBlueHalf ? 'icon_heart_blue_half' : 'icon_heart_blue', 4);
      el.hudHearts.appendChild(bc);
    }
    if (el.hudHearts.classList) {
      el.hudHearts.classList.toggle('has-blue-hp', clampedExtra > 0);
    }
    const pill = document.createElement('span');
    const hpStateCls = clampedHp <= 1 ? ' hp-low' : (clampedHp < maxBaseHp ? ' hp-hurt' : '');
    pill.className = `hp-num-pill${hpStateCls}`;
    pill.textContent = clampedExtra > 0
      ? `${formatHp(clampedHp)}+${formatHp(clampedExtra)}`
      : `${formatHp(clampedHp)}/${maxBaseHp}`;
    el.hudHearts.appendChild(pill);
    lastRenderedExtraHearts = clampedExtra;
    lastRenderedHp = clampedHp;
  }

  function drawMiniPortrait(canvasEl, catId, pose) {
    if (!canvasEl) return;
    if (canvasEl.width !== 48 || canvasEl.height !== 48) {
      canvasEl.width = 48;
      canvasEl.height = 48;
    }
    const ctx = canvasEl.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 48, 48);
    PixelSprites.drawCatWithAccessory(ctx, catId, pose, null, 6, 6, 2, false, null);
  }

  function getDisplayName() {
    return GameStorage.getState().playerName || tr('default_player_name');
  }

  function renderCatShop() {
    if (!el.catShopList || !GameStorage.CATS) return;
    const state = GameStorage.getState();
    const unlocked = Array.isArray(state.unlockedCats) && state.unlockedCats.length
      ? state.unlockedCats
      : ['milo'];
    const sep = isEnLang() ? ', ' : '・';
    const ownedNames = GameStorage.CATS
      .filter((c) => unlocked.includes(c.id))
      .map((c) => catLoc(c.id, 'name', c.name));
    const restingId = (unlocked.length > 1 && state.restingCatId && unlocked.includes(state.restingCatId))
      ? state.restingCatId
      : null;
    const restingCatObj = restingId && GameStorage.getCatById ? GameStorage.getCatById(restingId) : null;
    const restingCatName = restingCatObj ? catLoc(restingCatObj.id, 'name', restingCatObj.name) : '';

    if (el.catShopOwnedCount) el.catShopOwnedCount.textContent = `${unlocked.length}/${GameStorage.CATS.length}`;
    if (el.catShopFishCount) el.catShopFishCount.textContent = String(state.totalFish);
    if (el.catShopOwnedStrip) {
      if (catShopRelayPlay && restingCatObj) {
        el.catShopOwnedStrip.textContent = tr('cat_shop_rest_notice', { rest: restingCatName });
      } else {
        el.catShopOwnedStrip.textContent = restingCatObj
          ? tr('cat_shop_owned_strip_rest', { owned: unlocked.length, total: GameStorage.CATS.length, names: ownedNames.join(sep), rest: restingCatName })
          : tr('cat_shop_owned_strip', { owned: unlocked.length, total: GameStorage.CATS.length, names: ownedNames.join(sep) });
      }
    }

    el.catShopList.innerHTML = '';
    GameStorage.CATS.forEach((cat) => {
      const catName = catLoc(cat.id, 'name', cat.name);
      const catBreed = catLoc(cat.id, 'breed', cat.breed);
      const catPerk = catLoc(cat.id, 'shopPerk', cat.shopPerk || cat.passive);
      const catTradeoff = catLoc(cat.id, 'shopTradeoff', cat.shopTradeoff || '');
      const own = unlocked.includes(cat.id);
      const eq = state.selectedCat === cat.id;
      const isResting = GameStorage.isCatResting ? GameStorage.isCatResting(cat.id, state) : false;

      const row = document.createElement('div');
      row.className = `cat-shop-row${isResting ? ' resting' : (catShopRelayPlay && own ? ' relay-highlight' : (eq ? ' equipped' : (own ? ' owned' : ' locked')))}`;
      row.dataset.catId = cat.id;

      const avatarWrap = document.createElement('div');
      avatarWrap.className = 'cat-shop-avatar';
      const c = document.createElement('canvas');
      c.width = 48;
      c.height = 48;
      drawMiniPortrait(c, cat.id, isResting ? 'sleep' : (eq ? 'happy' : 'idle_0'));
      avatarWrap.appendChild(c);
      row.appendChild(avatarWrap);

      const info = document.createElement('div');
      info.className = 'cat-shop-row-info';
      const titleRow = document.createElement('div');
      titleRow.className = 'cat-shop-row-title';
      const nm = document.createElement('span');
      nm.className = 'cat-shop-row-name';
      nm.textContent = catName;
      const br = document.createElement('span');
      br.className = 'cat-shop-row-breed';
      br.textContent = catBreed;
      titleRow.appendChild(nm);
      titleRow.appendChild(br);
      if (isResting) {
        const rs = document.createElement('span');
        rs.className = 'roster-mood-dot';
        rs.style.position = 'static';
        rs.style.background = '#334155';
        rs.style.color = '#FEF08A';
        rs.textContent = tr('resting_stamp');
        titleRow.appendChild(rs);
      } else if (mood.targetCat === cat.id || mood.targetCat === 'both') {
        const md = document.createElement('span');
        md.className = 'roster-mood-dot';
        md.style.position = 'static';
        md.textContent = 'UP!';
        titleRow.appendChild(md);
      }
      const traits = document.createElement('div');
      traits.className = 'cat-shop-traits';

      const perkLine = document.createElement('div');
      perkLine.className = 'cat-shop-trait-line';
      const perkTag = document.createElement('span');
      perkTag.className = 'cat-trait-tag perk';
      perkTag.textContent = tr('perk_tag');
      const perkText = document.createElement('span');
      perkText.className = 'cat-trait-text';
      perkText.textContent = catPerk;
      perkLine.appendChild(perkTag);
      perkLine.appendChild(perkText);
      traits.appendChild(perkLine);

      if (catTradeoff) {
        const tradeLine = document.createElement('div');
        tradeLine.className = 'cat-shop-trait-line';
        const tradeTag = document.createElement('span');
        tradeTag.className = 'cat-trait-tag tradeoff';
        tradeTag.textContent = tr('tradeoff_tag');
        const tradeText = document.createElement('span');
        tradeText.className = 'cat-trait-text';
        tradeText.textContent = catTradeoff;
        tradeLine.appendChild(tradeTag);
        tradeLine.appendChild(tradeText);
        traits.appendChild(tradeLine);
      }

      info.appendChild(titleRow);
      info.appendChild(traits);
      row.appendChild(info);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.shopCatBtn = cat.id;
      if (isResting) {
        btn.className = 'pixel-btn pixel-btn-white cat-shop-row-action';
        btn.textContent = tr('btn_resting');
        btn.disabled = true;
      } else if (own && catShopRelayPlay) {
        btn.className = 'pixel-btn pixel-btn-pink cat-shop-row-action';
        btn.textContent = tr('btn_relay_play');
        btn.addEventListener('click', () => {
          RetroAudio.unlock('normal');
          RetroAudio.playClick();
          GameStorage.setSelectedCat(cat.id);
          viewingCatId = cat.id;
          catShopRelayPlay = false;
          closeCatShop();
          syncStartScreenUI();
          updatePreviewCanvases();
          startGame({ intro: false });
        });
      } else if (eq) {
        btn.className = 'pixel-btn pixel-btn-pink cat-shop-row-action';
        btn.textContent = tr('btn_in_use');
        btn.disabled = true;
      } else if (own) {
        btn.className = 'pixel-btn pixel-btn-white cat-shop-row-action';
        btn.textContent = tr('btn_switch_cat');
        btn.addEventListener('click', () => {
          RetroAudio.unlock();
          RetroAudio.playClick();
          GameStorage.setSelectedCat(cat.id);
          viewingCatId = cat.id;
          showToast(tr('toast_switched_cat', { cat: catName }), 1600);
          renderCatShop();
          syncStartScreenUI();
          updatePreviewCanvases();
        });
      } else {
        btn.className = 'pixel-btn pixel-btn-gold cat-shop-row-action';
        btn.textContent = `🐟 ${cat.cost}`;
        btn.disabled = state.totalFish < cat.cost;
        btn.addEventListener('click', () => {
          RetroAudio.unlock();
          const res = GameStorage.buyCat(cat.id);
          if (res.ok) {
            trackEvent('buy_cat', { cat_id: cat.id, cost: cat.cost });
            RetroAudio.playUnlock();
            viewingCatId = cat.id;
            showToast(
              res.unlockedMasterTitle
                ? tr('toast_master_title')
                : tr('toast_bought_cat', { cat: catName }),
              res.unlockedMasterTitle ? 3200 : 2200
            );
            if (catShopRelayPlay) {
              catShopRelayPlay = false;
              closeCatShop();
              syncStartScreenUI();
              updatePreviewCanvases();
              startGame({ intro: false });
            } else {
              renderCatShop();
              syncStartScreenUI();
              updatePreviewCanvases();
            }
          } else if (res.reason === 'insufficient') {
            RetroAudio.playClick();
            showToast(tr('toast_missing_fish_cat', { missing: res.missing, cat: catName }), 2200);
          }
        });
      }
      row.appendChild(btn);

      el.catShopList.appendChild(row);
    });
  }

  function openCatShop(opts) {
    if (!el.catShopModal) return;
    catShopRelayPlay = Boolean(opts && opts.relayPlay);
    renderCatShop();
    el.catShopModal.classList.remove('hidden');
  }

  function closeCatShop() {
    catShopRelayPlay = false;
    if (el.catShopModal) el.catShopModal.classList.add('hidden');
  }

  function renderToyShop() {
    if (!el.toyShopList || !GameStorage.TOYS) return;
    const state = GameStorage.getState();
    const toysState = state.toys || { catnipUses: 0, silvervineUses: 0, teaserOwned: false, equippedToy: null };
    if (el.toyShopFishCount) el.toyShopFishCount.textContent = String(state.totalFish);
    if (el.toyShopEquippedStrip) {
      const eq = toysState.equippedToy ? GameStorage.getToyById(toysState.equippedToy) : null;
      if (eq) {
        const uses = GameStorage.getToyUses(eq.id, state);
        el.toyShopEquippedStrip.textContent = tr('toy_equipped', {
          name: toyLoc(eq.id, 'name', eq.name),
          uses: uses === Infinity ? '∞' : tr('toy_uses_unit', { n: uses })
        });
      } else {
        el.toyShopEquippedStrip.textContent = tr('toy_equipped_none');
      }
    }

    el.toyShopList.innerHTML = '';
    GameStorage.TOYS.forEach((toy) => {
      const toyName = toyLoc(toy.id, 'name', toy.name);
      const toyBadge = toyLoc(toy.id, 'badge', toy.badge);
      const toyDesc = toyLoc(toy.id, 'desc', toy.desc);
      const uses = GameStorage.getToyUses(toy.id, state);
      const isPermOwned = toy.type === 'permanent' && uses === Infinity;
      const isStocked = toy.type === 'consumable' && uses > 0;
      const isEquipped = toysState.equippedToy === toy.id;
      const row = document.createElement('div');
      row.className = `cat-shop-row${isEquipped ? ' equipped' : (uses > 0 ? ' owned' : ' locked')}`;

      const av = document.createElement('div');
      av.className = 'cat-shop-avatar';
      const iconC = document.createElement('canvas');
      iconC.width = 40;
      iconC.height = 40;
      PixelSprites.renderToCanvas(iconC, toy.sprite, 2);
      av.appendChild(iconC);
      row.appendChild(av);

      const info = document.createElement('div');
      info.className = 'cat-shop-row-info';
      const title = document.createElement('div');
      title.className = 'cat-shop-row-title';
      const nm = document.createElement('span');
      nm.className = 'cat-shop-row-name';
      nm.textContent = toyName;
      const badge = document.createElement('span');
      badge.className = `toy-badge-pill${toy.type === 'permanent' ? ' permanent' : ''}`;
      badge.textContent = toyBadge;
      title.appendChild(nm);
      title.appendChild(badge);
      if (uses > 0) {
        const uTag = document.createElement('span');
        uTag.className = 'cat-shop-row-breed';
        uTag.textContent = uses === Infinity ? '∞' : tr('toy_uses_left', { n: uses });
        title.appendChild(uTag);
      }
      info.appendChild(title);

      const desc = document.createElement('div');
      desc.className = 'cat-shop-row-passive';
      desc.textContent = toyDesc;
      info.appendChild(desc);
      row.appendChild(info);

      const actions = document.createElement('div');
      actions.className = 'toy-shop-actions';

      if (!isPermOwned) {
        const buyBtn = document.createElement('button');
        buyBtn.type = 'button';
        if (isStocked) {
          buyBtn.className = 'pixel-btn pixel-btn-white cat-shop-row-action';
          buyBtn.textContent = tr('toy_owned');
          buyBtn.disabled = true;
        } else {
          const canAfford = state.totalFish >= toy.cost;
          buyBtn.className = `pixel-btn ${canAfford ? 'pixel-btn-gold' : 'pixel-btn-white'} cat-shop-row-action`;
          buyBtn.textContent = tr('toy_buy_btn', { cost: toy.cost });
          buyBtn.disabled = !canAfford;
          buyBtn.addEventListener('click', () => {
            RetroAudio.unlock();
            const res = GameStorage.buyToy(toy.id);
            if (res.ok) {
              trackEvent('buy_toy', { toy_id: toy.id, cost: toy.cost });
              RetroAudio.playUnlock();
              showToast(
                res.unlockedMasterTitle
                  ? tr('toast_master_title')
                  : tr('toast_toy_bought', { name: toyName }),
                res.unlockedMasterTitle ? 3200 : 2000
              );
              renderToyShop();
              syncStartScreenUI();
            } else if (res.reason === 'already_stocked') {
              RetroAudio.playClick();
              showToast(tr('toast_toy_stocked'), 1800);
            } else if (res.reason === 'insufficient') {
              RetroAudio.playClick();
              showToast(tr('toast_fish_short', { missing: res.missing }), 1800);
            }
          });
        }
        actions.appendChild(buyBtn);
      }

      if (uses > 0) {
        const eqBtn = document.createElement('button');
        eqBtn.type = 'button';
        eqBtn.className = `pixel-btn ${isEquipped ? 'pixel-btn-pink' : 'pixel-btn-mint'} cat-shop-row-action`;
        eqBtn.textContent = isEquipped ? tr('toy_equipped_btn') : tr('toy_equip_btn');
        eqBtn.addEventListener('click', () => {
          RetroAudio.unlock();
          RetroAudio.playClick();
          GameStorage.equipToy(isEquipped ? null : toy.id);
          renderToyShop();
          syncStartScreenUI();
        });
        actions.appendChild(eqBtn);
      }

      row.appendChild(actions);
      el.toyShopList.appendChild(row);
    });
  }

  function openToyShop() {
    if (!el.toyShopModal) return;
    closeCatShop();
    closeTitlesModal();
    renderToyShop();
    el.toyShopModal.classList.remove('hidden');
  }

  function closeToyShop() {
    if (el.toyShopModal) el.toyShopModal.classList.add('hidden');
  }

  function renderTitlesModal() {
    if (!el.titlesList || !GameStorage.BREAKTHROUGH_TITLES) return;
    const state = GameStorage.getState();
    const owned = new Set(state.unlockedTitles || []);
    const total = GameStorage.BREAKTHROUGH_TITLES.length;
    const activeTitle = GameStorage.getDisplayTitle ? GameStorage.getDisplayTitle(state) : null;
    if (el.titlesOwnedCount) el.titlesOwnedCount.textContent = `${owned.size}/${total}`;
    if (el.titlesStatCombo) el.titlesStatCombo.textContent = String(state.bestComboEver || 0);
    if (el.titlesStatSurvive) el.titlesStatSurvive.textContent = `${state.bestSurvivalSec || 0}s`;
    if (el.titlesStatTraps) el.titlesStatTraps.textContent = String(state.lifetimeTrapsHit || 0);
    if (el.titlesMasterProgress && GameStorage.getCompletionProgress) {
      const p = GameStorage.getCompletionProgress(state);
      el.titlesMasterProgress.textContent = p.isAllMaxed
        ? tr('master_done')
        : tr('master_progress', {
          c: p.catsOwned, ct: p.catsTotal,
          m: p.cosmeticsMaxed, mt: p.cosmeticsTotal,
          t: p.toysBought, tt: p.toysTotal
        });
    }

    el.titlesList.innerHTML = '';
    GameStorage.BREAKTHROUGH_TITLES.forEach((t) => {
      const tName = titleLoc(t, 'name');
      const tDesc = titleLoc(t, 'desc');
      const unlocked = owned.has(t.id);
      const isPinned = Boolean(activeTitle && activeTitle.id === t.id);
      const isMaster = t.id === 'all_maxed';
      const card = document.createElement('div');
      card.className = `title-card${unlocked ? ' unlocked' : ''}${isPinned ? ' pinned' : ''}${isMaster ? ' master-card' : ''}`;
      const nm = document.createElement('div');
      nm.className = 'title-card-name';
      nm.textContent = unlocked
        ? `${isMaster ? '👑' : '🏅'} ${tName}${isPinned ? ' ✓' : ''}`
        : `🔒 ${tName}`;
      const ds = document.createElement('div');
      ds.className = 'title-card-desc';
      ds.textContent = unlocked && !isPinned ? tr('title_pin_hint', { desc: tDesc }) : tDesc;
      card.appendChild(nm);
      card.appendChild(ds);
      if (unlocked) {
        card.setAttribute('role', 'button');
        card.addEventListener('click', () => {
          RetroAudio.unlock();
          RetroAudio.playClick();
          if (GameStorage.setSelectedTitle) GameStorage.setSelectedTitle(t.id);
          renderTitlesModal();
          syncStartScreenUI();
          showToast(tr('toast_title_pinned', { name: tName }), 1600);
        });
      }
      el.titlesList.appendChild(card);
    });
  }

  function openTitlesModal() {
    if (!el.titlesModal) return;
    closeCatShop();
    closeToyShop();
    renderTitlesModal();
    el.titlesModal.classList.remove('hidden');
  }

  function closeTitlesModal() {
    if (el.titlesModal) el.titlesModal.classList.add('hidden');
  }

  function setPaused(nextPaused) {
    if (mode !== 'playing') return false;
    isPaused = Boolean(nextPaused);
    if (el.phaseSweepBanner && !el.phaseSweepBanner.classList.contains('hidden')) {
      el.phaseSweepBanner.classList.toggle('paused', isPaused);
    }
    if (isPaused) {
      resetPadInput();
      pointerDragging = false;
      if (el.pauseStatsLine) {
        el.pauseStatsLine.textContent = `SCORE ${score} ｜ ⏱ ${Math.floor(survivalSec)}s ｜ ❤️ ${hp}/${maxBaseHp}`;
      }
      if (el.pauseModal) el.pauseModal.classList.remove('hidden');
      syncBgmMode('menu', true);
    } else {
      if (el.pauseModal) el.pauseModal.classList.add('hidden');
      syncBgmMode(getDesiredPlayBgm(), true);
    }
    return isPaused;
  }

  function syncToyButtonIcon() {
    if (!el.toySkillIcon || !global.PixelSprites) return;
    const state = GameStorage.getState();
    const eqId = state && state.toys ? state.toys.equippedToy : null;
    const toy = eqId && GameStorage.getToyById ? GameStorage.getToyById(eqId) : null;
    if (toy) {
      PixelSprites.renderToCanvas(el.toySkillIcon, toy.sprite, 2);
    }
  }

  function syncStartScreenUI() {
    const state = GameStorage.getState();
    const unlocked = Array.isArray(state.unlockedCats) && state.unlockedCats.length
      ? state.unlockedCats
      : ['milo'];
    const activeCatId = state.selectedCat && unlocked.includes(state.selectedCat) ? state.selectedCat : 'milo';
    viewingCatId = activeCatId;

    if (el.startPlayerName) el.startPlayerName.textContent = getDisplayName();
    if (el.startHighScore) el.startHighScore.textContent = String(state.highScore);
    if (el.startTotalFish) el.startTotalFish.textContent = String(state.totalFish);
    if (el.moodText) el.moodText.textContent = moodLocText(mood);

    if (el.startTitlesCount && GameStorage.BREAKTHROUGH_TITLES) {
      const cnt = Array.isArray(state.unlockedTitles) ? state.unlockedTitles.length : 0;
      el.startTitlesCount.textContent = `${cnt}/${GameStorage.BREAKTHROUGH_TITLES.length}`;
    }
    if (el.startActiveTitle) {
      const activeTitle = GameStorage.getDisplayTitle ? GameStorage.getDisplayTitle(state) : null;
      el.startActiveTitle.textContent = activeTitle
        ? `${activeTitle.id === 'all_maxed' ? '👑 ' : ''}${titleLoc(activeTitle, 'name')}`
        : tr('titles_catalog');
    }

    const viewedCatMeta = GameStorage.getCatById ? GameStorage.getCatById(activeCatId) : { id: 'milo', name: '布丁', breed: '橘貓', cost: 0, passive: '', turboShort: '⚡ 閃電暴走' };
    const viewedCatName = catLoc(viewedCatMeta.id, 'name', viewedCatMeta.name);
    const isViewedMoodUp = mood.targetCat === viewedCatMeta.id || mood.targetCat === 'both';
    const isViewedResting = GameStorage.isCatResting ? GameStorage.isCatResting(activeCatId, state) : false;

    if (el.featuredRestBadge) el.featuredRestBadge.classList.toggle('hidden', !isViewedResting);
    if (el.heroCatStage) el.heroCatStage.classList.toggle('is-resting', isViewedResting);
    syncHomePetHint(activeCatId, state);
    if (el.featuredCatName) el.featuredCatName.textContent = viewedCatName;
    if (el.featuredCatBreed) el.featuredCatBreed.textContent = catLoc(viewedCatMeta.id, 'breed', viewedCatMeta.breed);
    if (el.featuredCatPassive) el.featuredCatPassive.textContent = catLoc(viewedCatMeta.id, 'passive', viewedCatMeta.passive);
    if (el.featuredCatTurbo) {
      el.featuredCatTurbo.className = `cat-turbo-tag ${viewedCatMeta.id}`;
      el.featuredCatTurbo.textContent = catLoc(viewedCatMeta.id, 'turboShort', viewedCatMeta.turboShort || '⚡ TURBO');
    }

    if (el.startOwnedCatsText && GameStorage.CATS) {
      el.startOwnedCatsText.textContent = `${unlocked.length}/${GameStorage.CATS.length} ${viewedCatName}`;
    }

    if (el.startEquippedToyText && GameStorage.getToyById) {
      const eqId = state.toys && state.toys.equippedToy;
      const toy = eqId ? GameStorage.getToyById(eqId) : null;
      if (toy) {
        const uses = GameStorage.getToyUses(toy.id, state);
        el.startEquippedToyText.textContent = `${toyLoc(toy.id, 'name', toy.name)} ${uses === Infinity ? '∞' : `×${uses}`}`;
        if (el.homeToyIcon && global.PixelSprites) {
          PixelSprites.renderToCanvas(el.homeToyIcon, toy.sprite, 2);
        }
      } else {
        el.startEquippedToyText.textContent = tr('buy_toy_sub');
        if (el.homeToyIcon && global.PixelSprites) {
          PixelSprites.renderToCanvas(el.homeToyIcon, 'toy_teaser', 2);
        }
      }
    }

    if (el.homeGachaCost && GameStorage.GACHA_COST_SINGLE) {
      el.homeGachaCost.textContent = `${GameStorage.GACHA_COST_SINGLE}🐟`;
    }

    if (el.startCollectionCount && GameStorage.getCollectionStats) {
      const col = GameStorage.getCollectionStats();
      el.startCollectionCount.textContent = `${col.ownedCount}/${col.totalCount}`;
    }

    if (el.startSkillSummary && GameStorage.getEquippedSkillSummary) {
      const eqSkills = GameStorage.getEquippedSkillSummary(state);
      if (eqSkills.tags && eqSkills.tags.length > 0) {
        el.startSkillSummary.classList.remove('hidden');
        el.startSkillSummary.textContent = `⚡ ${eqSkills.tags.join(' ｜ ')}`;
      } else {
        el.startSkillSummary.classList.add('hidden');
      }
    }
  }

  function showHomeCatBubble(text, cls) {
    if (!el.homeCatBubble) return;
    el.homeCatBubble.textContent = text;
    el.homeCatBubble.className = `home-cat-bubble ${cls || ''}`;
  }

  function hideHomeCatBubble() {
    if (!el.homeCatBubble) return;
    el.homeCatBubble.classList.add('hidden');
  }

  function spawnHomeParticles(kind, count) {
    for (let i = 0; i < count; i++) {
      const isNote = kind === 'purr' && i % 2 === 1;
      const isStar = kind === 'feed' && i % 3 === 0;
      const type = isNote ? 'note' : (isStar ? 'star' : 'heart');
      homeParticles.push({
        type,
        glyph: i % 4 === 1 ? '♪' : '♫',
        x: 56 + Math.random() * 112,
        y: 86 + Math.random() * 68,
        vx: (Math.random() - 0.5) * 44,
        vy: -(42 + Math.random() * 54),
        life: 1.0 + Math.random() * 0.65,
        maxLife: 1.65,
        scale: type === 'heart' ? (1.8 + Math.random() * 0.7) : (1.5 + Math.random() * 0.5)
      });
    }
  }

  function syncHomePetHint(activeCatId, stateOverride) {
    if (!el.homePetHint) return;
    const state = stateOverride || GameStorage.getState();
    const catId = activeCatId || (CAT_STATS[state.selectedCat] ? state.selectedCat : 'milo');
    const isResting = GameStorage.isCatResting ? GameStorage.isCatResting(catId, state) : false;
    const isGrumpy = Boolean(GameStorage.isCatGrumpy && GameStorage.isCatGrumpy(catId, state));
    el.homePetHint.textContent = isGrumpy ? tr('pet_hint_grumpy') : tr('pet_hint_normal');
    if (el.homePetHint.classList) {
      el.homePetHint.classList.toggle('grumpy', isGrumpy);
      el.homePetHint.classList.toggle('hidden', isResting || (homeInteract.timer > 0 && homeInteract.catId === catId));
    }
  }

  function triggerHomeFeedCat() {
    const state = GameStorage.getState();
    const activeCatId = CAT_STATS[state.selectedCat] ? state.selectedCat : 'milo';
    const res = GameStorage.feedCat ? GameStorage.feedCat(activeCatId) : { ok: false, reason: 'unavailable' };
    if (!res.ok) {
      RetroAudio.playClick();
      showToast(tr('toast_feed_short'), 1800);
      return res;
    }
    const wasGrumpy = Boolean(res.clearedGrumpy);
    trackEvent('feed_cat', { cat_id: activeCatId });
    homeFedCatMap[activeCatId] = true;
    if (RetroAudio.playFeedFish) RetroAudio.playFeedFish();
    homeInteract = { type: 'feed', timer: 2.2, maxTimer: 2.2, catId: activeCatId };
    spawnHomeParticles('feed', 14);
    showHomeCatBubble(
      wasGrumpy ? tr('bubble_feed_calm') : tr('bubble_feed_happy'),
      'bubble-feed'
    );
    syncStartScreenUI();
    updatePreviewCanvases();
    return res;
  }

  function triggerHomePetCat(forceOutcome) {
    const state = GameStorage.getState();
    const activeCatId = CAT_STATS[state.selectedCat] ? state.selectedCat : 'milo';
    const catName = catLoc(activeCatId, 'name', '布丁');
    const isGrumpy = Boolean(GameStorage.isCatGrumpy && GameStorage.isCatGrumpy(activeCatId, state));
    const isFed = Boolean(homeFedCatMap[activeCatId]);
    let willing = false;
    if (isGrumpy) {
      willing = false;
    } else if (forceOutcome === 'purr') {
      willing = true;
    } else if (forceOutcome === 'angry') {
      willing = false;
    } else if (isFed) {
      willing = true;
    } else {
      willing = Math.random() < 0.55;
    }
    trackEvent('pet_cat', { cat_id: activeCatId, outcome: willing ? 'purr' : 'angry' });
    if (willing) {
      if (RetroAudio.playCatPurr) RetroAudio.playCatPurr();
      homeInteract = { type: 'purr', timer: 2.3, maxTimer: 2.3, catId: activeCatId };
      spawnHomeParticles('purr', 10);
      showHomeCatBubble(isFed ? tr('bubble_purr_fed') : tr('bubble_purr'), 'bubble-purr');
      syncStartScreenUI();
      updatePreviewCanvases();
      return { ok: true, outcome: 'purr', fed: isFed, grumpyLocked: false };
    }
    if (!isGrumpy && GameStorage.setCatGrumpy) {
      GameStorage.setCatGrumpy(activeCatId, true);
    }
    if (RetroAudio.playCatAngry) RetroAudio.playCatAngry();
    homeInteract = { type: 'angry', timer: 2.0, maxTimer: 2.0, catId: activeCatId };
    const msg = isGrumpy
      ? tr('bubble_angry_still', { cat: catName })
      : tr('bubble_angry', { cat: catName });
    showHomeCatBubble(msg, 'bubble-angry');
    syncStartScreenUI();
    updatePreviewCanvases();
    return { ok: true, outcome: 'angry', fed: isFed, grumpyLocked: true };
  }

  function tickHomeInteract(dt) {
    let active = false;
    if (homeInteract.timer > 0) {
      homeInteract.timer = Math.max(0, homeInteract.timer - dt);
      active = true;
      if (homeInteract.timer <= 0) {
        homeInteract = { type: 'none', timer: 0, maxTimer: 0, catId: null };
        hideHomeCatBubble();
        const st = GameStorage.getState();
        syncHomePetHint(CAT_STATS[st.selectedCat] ? st.selectedCat : 'milo', st);
      }
    }
    for (let i = homeParticles.length - 1; i >= 0; i--) {
      const p = homeParticles[i];
      p.life -= dt;
      if (p.life <= 0) {
        homeParticles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy *= Math.max(0.86, 1 - dt * 0.6);
      active = true;
    }
    return active;
  }

  function drawPreviewCat(canvasEl, catId, pose, accId, outfitId) {
    if (!canvasEl) return;
    const ctx = canvasEl.getContext('2d');
    const w = 224;
    const h = 218;
    if (canvasEl.width !== w || canvasEl.height !== h) {
      canvasEl.width = w;
      canvasEl.height = h;
    }
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);
    const scale = 8.8; // ~2.5× larger hero cat with generous headroom for LV.3 hats/halos
    let x = Math.round((w - 18 * scale) / 2);
    let y = Math.round(h - 18 * scale - 6);
    let drawPose = pose;
    const inter = homeInteract.timer > 0 && homeInteract.catId === catId ? homeInteract.type : 'none';
    if (inter === 'feed') {
      drawPose = 'happy';
      y -= Math.round(Math.abs(Math.sin(animTime * 14)) * 7);
    } else if (inter === 'purr') {
      drawPose = 'happy';
      x += Math.round(Math.sin(animTime * 52) * 1.6);
      y += Math.round(Math.cos(animTime * 26) * 1.2);
      // Warm radiating purr sound-wave arcs ((( )))
      ctx.save();
      for (let wIdx = 0; wIdx < 3; wIdx++) {
        const phase = ((animTime * 2.2 + wIdx * 0.33) % 1);
        const rad = 52 + phase * 38;
        ctx.globalAlpha = (1 - phase) * 0.78;
        ctx.strokeStyle = wIdx % 2 === 0 ? '#FF5BB2' : '#F59E0B';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(w / 2, h * 0.56, rad, Math.PI * 0.78, Math.PI * 1.22);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(w / 2, h * 0.56, rad, -Math.PI * 0.22, Math.PI * 0.22);
        ctx.stroke();
      }
      ctx.restore();
    } else if (inter === 'angry') {
      drawPose = 'dizzy';
      x += Math.round(Math.sin(animTime * 62) * 3.5);
      ctx.save();
      ctx.fillStyle = `rgba(225, 29, 72, ${(0.12 + 0.1 * Math.sin(animTime * 22)).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.56, 76, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const state = GameStorage.getState();
    PixelSprites.drawCatWithAccessory(ctx, catId, drawPose, accId, x, y, scale, false, outfitId, getCosmeticDrawOpts(state, animTime, catId));

    if (inter === 'angry' && global.PixelSprites && PixelSprites.RAW_GRIDS && PixelSprites.RAW_GRIDS.icon_anger) {
      const aScale = 2.6 + Math.sin(animTime * 24) * 0.35;
      PixelSprites.draw(ctx, 'icon_anger', w * 0.68, h * 0.22, aScale, false);
    }

    homeParticles.forEach((p) => {
      const alpha = Math.max(0, Math.min(1, p.life / 0.55));
      ctx.save();
      ctx.globalAlpha = alpha;
      if (p.type === 'note') {
        ctx.font = '900 18px sans-serif';
        ctx.fillStyle = '#FF5BB2';
        ctx.strokeStyle = '#1A1A1A';
        ctx.lineWidth = 3;
        ctx.strokeText(p.glyph, Math.round(p.x), Math.round(p.y));
        ctx.fillText(p.glyph, Math.round(p.x), Math.round(p.y));
      } else {
        const key = p.type === 'star' ? 'icon_star' : 'icon_heart';
        PixelSprites.draw(ctx, key, Math.round(p.x - 8), Math.round(p.y - 8), p.scale, false);
      }
      ctx.restore();
    });
  }

  function updatePreviewCanvases() {
    const state = GameStorage.getState();
    const showCatId = CAT_STATS[state.selectedCat] ? state.selectedCat : 'milo';
    const isResting = GameStorage.isCatResting ? GameStorage.isCatResting(showCatId, state) : false;
    const pose = isResting ? 'sleep' : (previewToggle ? 'happy' : 'idle_0');
    const ld = GameStorage.getCatLoadout
      ? GameStorage.getCatLoadout(showCatId, state)
      : { accessory: state.equippedAccessory, outfit: state.equippedOutfit, wings: state.equippedWings };
    drawPreviewCat(el.previewActiveCat, showCatId, pose, ld.accessory, ld.outfit);

    if (el.homeShopCatIcon) {
      drawMiniPortrait(el.homeShopCatIcon, showCatId, isResting ? 'sleep' : pose);
    }
  }

  function openWelcomeModal(allowClose, postIntroInfo) {
    if (!el.welcomeModal) return;
    const state = GameStorage.getState();
    welcomePostIntroMode = Boolean(postIntroInfo);
    lastPostIntroInfo = postIntroInfo || null;
    if (el.welcomeIntroBanner) {
      if (postIntroInfo) {
        el.welcomeIntroBanner.classList.remove('hidden');
        el.welcomeIntroBanner.textContent = tr('welcome_intro_banner', {
          score: postIntroInfo.score,
          fish: postIntroInfo.earnedFish
        });
      } else {
        el.welcomeIntroBanner.classList.add('hidden');
      }
    }
    if (el.inputPlayerName) {
      el.inputPlayerName.value = state.playerName || '';
      el.inputPlayerName.classList.remove('shake');
    }
    if (el.nameError) el.nameError.classList.add('hidden');
    if (el.btnCloseWelcome) {
      el.btnCloseWelcome.classList.toggle('hidden', !allowClose && !state.playerName);
    }
    if (el.btnWelcomeSubmit) {
      el.btnWelcomeSubmit.textContent = postIntroInfo
        ? tr('enter_home_btn')
        : (state.playerName ? tr('save_btn') : tr('confirm_btn'));
    }
    el.welcomeModal.classList.remove('hidden');
    setTimeout(() => {
      if (el.inputPlayerName && !el.welcomeModal.classList.contains('hidden')) {
        try { el.inputPlayerName.focus(); } catch (_e) {}
      }
    }, 120);
  }

  function closeWelcomeModal() {
    welcomePostIntroMode = false;
    lastPostIntroInfo = null;
    if (el.welcomeModal) el.welcomeModal.classList.add('hidden');
    if (el.inputPlayerName) {
      try { el.inputPlayerName.blur(); } catch (_e) {}
    }
  }

  function clearHomeGuideHighlight() {
    if (homeGuideHighlightedEl && homeGuideHighlightedEl.classList) {
      homeGuideHighlightedEl.classList.remove('home-guide-highlight');
    }
    homeGuideHighlightedEl = null;
  }

  function positionHomeGuideCard() {
    const step = HOME_GUIDE_STEPS[homeGuideStep];
    if (!step || !el.homeGuideOverlay || !el.homeGuideCard) return;
    const isAbove = step.pos === 'above';
    el.homeGuideCard.classList.toggle('pos-above', isAbove);
    el.homeGuideCard.classList.toggle('pos-below', !isAbove);
    el.homeGuideCard.style.top = '';
    el.homeGuideCard.style.bottom = '';
    if (el.homeGuideArrow) el.homeGuideArrow.style.left = '';

    const target = document.getElementById(step.targetId);
    if (!target || !target.getBoundingClientRect || !el.homeGuideOverlay.getBoundingClientRect || !el.homeGuideCard.getBoundingClientRect) {
      return;
    }
    const overlayRect = el.homeGuideOverlay.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const cardRect = el.homeGuideCard.getBoundingClientRect();
    if (
      overlayRect.height > 0 &&
      targetRect.width > 0 &&
      targetRect.height > 0 &&
      targetRect.height < overlayRect.height * 0.5 &&
      cardRect.width > 0 &&
      cardRect.height > 0
    ) {
      const gap = 14;
      const relTop = targetRect.top - overlayRect.top;
      const relBottom = targetRect.bottom - overlayRect.top;
      const relCenterX = (targetRect.left + targetRect.width / 2) - overlayRect.left;
      if (isAbove) {
        const bottomPx = Math.max(12, Math.min(overlayRect.height - cardRect.height - 12, overlayRect.height - relTop + gap));
        el.homeGuideCard.style.top = 'auto';
        el.homeGuideCard.style.bottom = `${Math.round(bottomPx)}px`;
      } else {
        const topPx = Math.max(12, Math.min(overlayRect.height - cardRect.height - 12, relBottom + gap));
        el.homeGuideCard.style.bottom = 'auto';
        el.homeGuideCard.style.top = `${Math.round(topPx)}px`;
      }
      const cardLeft = (overlayRect.width - cardRect.width) / 2;
      const arrowX = clamp(relCenterX - cardLeft, 24, Math.max(24, cardRect.width - 24));
      if (el.homeGuideArrow) {
        el.homeGuideArrow.style.left = `${Math.round(arrowX)}px`;
      }
    }
  }

  function renderHomeGuide() {
    const step = homeGuideStepLoc(homeGuideStep);
    if (!step || !el.homeGuideOverlay) return;
    clearHomeGuideHighlight();
    const target = document.getElementById(step.targetId);
    if (target && target.classList) {
      target.classList.add('home-guide-highlight');
      homeGuideHighlightedEl = target;
    }
    if (el.startContent && el.startContent.classList) {
      el.startContent.classList.add('guide-open');
    }
    if (el.homeGuideStepPill) el.homeGuideStepPill.textContent = tr('guide_step_pill', { i: homeGuideStep + 1, n: HOME_GUIDE_STEPS.length });
    if (el.homeGuideTitle) el.homeGuideTitle.textContent = step.title;
    if (el.homeGuideDesc) el.homeGuideDesc.textContent = step.desc;
    if (el.homeGuideIcon && global.PixelSprites) {
      PixelSprites.renderToCanvas(el.homeGuideIcon, step.sprite, step.spriteScale || 2);
    }
    if (el.btnHomeGuidePrev) {
      el.btnHomeGuidePrev.classList.toggle('hidden', homeGuideStep === 0);
    }
    if (el.btnHomeGuideNext) {
      el.btnHomeGuideNext.textContent = homeGuideStep >= HOME_GUIDE_STEPS.length - 1 ? tr('guide_done') : tr('guide_next');
    }
    el.homeGuideOverlay.classList.remove('hidden');
    positionHomeGuideCard();
  }

  function openHomeGuide(stepIdx) {
    if (!el.homeGuideOverlay) return;
    closeCatShop();
    closeToyShop();
    closeTitlesModal();
    homeGuideOpen = true;
    homeGuideStep = Math.max(0, Math.min(HOME_GUIDE_STEPS.length - 1, Number(stepIdx) || 0));
    renderHomeGuide();
  }

  function closeHomeGuide(markSeen) {
    homeGuideOpen = false;
    clearHomeGuideHighlight();
    if (el.startContent && el.startContent.classList) {
      el.startContent.classList.remove('guide-open');
    }
    if (el.homeGuideCard) {
      el.homeGuideCard.classList.remove('pos-above', 'pos-below');
      el.homeGuideCard.style.top = '';
      el.homeGuideCard.style.bottom = '';
    }
    if (el.homeGuideArrow) el.homeGuideArrow.style.left = '';
    if (el.homeGuideOverlay) el.homeGuideOverlay.classList.add('hidden');
    if (markSeen && GameStorage.markHomeGuideSeen) {
      GameStorage.markHomeGuideSeen();
    }
  }

  function commitWelcomeName() {
    const raw = el.inputPlayerName ? el.inputPlayerName.value : '';
    const ok = GameStorage.setPlayerName(raw);
    if (!ok) {
      if (el.nameError) el.nameError.classList.remove('hidden');
      if (el.inputPlayerName) {
        el.inputPlayerName.classList.remove('shake');
        void el.inputPlayerName.offsetWidth;
        el.inputPlayerName.classList.add('shake');
        el.inputPlayerName.focus();
      }
      return false;
    }
    return true;
  }

  function bindWelcomeAndHelpEvents() {
    if (el.welcomeForm) {
      el.welcomeForm.addEventListener('submit', (e) => {
        e.preventDefault();
        RetroAudio.unlock(mode === 'playing' ? getDesiredPlayBgm() : 'menu');
        if (!commitWelcomeName()) return;
        const wasPostIntro = welcomePostIntroMode;
        RetroAudio.playClick();
        RetroAudio.setBgmMode(mode === 'playing' ? getDesiredPlayBgm() : 'menu');
        closeWelcomeModal();
        syncStartScreenUI();
        if (mode === 'start' && !GameStorage.getState().hasSeenHomeGuide) {
          openHomeGuide(0);
        } else {
          showToast(
            wasPostIntro
              ? tr('toast_welcome_post', { name: getDisplayName() })
              : tr('toast_welcome_hi', { name: getDisplayName() }),
            1800
          );
        }
      });
    }

    if (el.btnHomeGuideSkip) {
      el.btnHomeGuideSkip.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        closeHomeGuide(true);
      });
    }
    if (el.btnHomeGuidePrev) {
      el.btnHomeGuidePrev.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        if (homeGuideStep > 0) {
          homeGuideStep -= 1;
          renderHomeGuide();
        }
      });
    }
    if (el.btnHomeGuideNext) {
      el.btnHomeGuideNext.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        if (homeGuideStep >= HOME_GUIDE_STEPS.length - 1) {
          closeHomeGuide(true);
        } else {
          homeGuideStep += 1;
          renderHomeGuide();
        }
      });
    }

    if (el.btnCloseWelcome) {
      el.btnCloseWelcome.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        closeWelcomeModal();
      });
    }

    if (el.btnEditName) {
      el.btnEditName.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        openWelcomeModal(Boolean(GameStorage.getState().playerName));
      });
    }

    if (el.btnHelp) {
      el.btnHelp.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        if (mode === 'start') {
          openHomeGuide(0);
        } else {
          openWelcomeModal(true);
        }
      });
    }
  }

  function bindStartEvents() {
    if (el.btnIntroStart) {
      el.btnIntroStart.addEventListener('click', () => {
        RetroAudio.unlock('normal');
        RetroAudio.playClick();
        startGame({ intro: true });
      });
    }

    if (el.btnOpenCatShop) {
      el.btnOpenCatShop.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        openCatShop();
      });
    }
    if (el.btnCloseCatShop) {
      el.btnCloseCatShop.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        closeCatShop();
      });
    }

    if (el.btnOpenToyShop) {
      el.btnOpenToyShop.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        openToyShop();
      });
    }
    if (el.btnCloseToyShop) {
      el.btnCloseToyShop.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        closeToyShop();
      });
    }

    if (el.btnOpenTitles) {
      el.btnOpenTitles.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        openTitlesModal();
      });
    }
    if (el.btnCloseTitles) {
      el.btnCloseTitles.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        closeTitlesModal();
      });
    }

    if (el.btnPause) {
      el.btnPause.addEventListener('click', (e) => {
        e.stopPropagation();
        RetroAudio.unlock();
        RetroAudio.playClick();
        setPaused(!isPaused);
      });
    }
    if (el.btnResume) {
      el.btnResume.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        setPaused(false);
      });
    }
    if (el.btnPauseRestart) {
      el.btnPauseRestart.addEventListener('click', () => {
        RetroAudio.unlock('normal');
        RetroAudio.playClick();
        setPaused(false);
        startGame({ intro: false });
      });
    }
    if (el.btnPauseHome) {
      el.btnPauseHome.addEventListener('click', () => {
        RetroAudio.unlock('menu');
        RetroAudio.playClick();
        setPaused(false);
        showStartScreen();
      });
    }

    if (el.btnIntroNext) {
      el.btnIntroNext.addEventListener('click', (e) => {
        e.stopPropagation();
        RetroAudio.unlock();
        RetroAudio.playClick();
        advanceIntroExplain();
      });
    }

    if (el.btnToySkill) {
      el.btnToySkill.addEventListener('click', (e) => {
        e.stopPropagation();
        RetroAudio.unlock();
        triggerToySkill();
      });
      el.btnToySkill.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
      });
    }

    // Wardrobe & Blind-Box Gacha launchers
    if (el.btnOpenWardrobe) {
      el.btnOpenWardrobe.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        closeCatShop();
        closeToyShop();
        closeTitlesModal();
        if (global.CosmeticsUI) global.CosmeticsUI.openWardrobe('headwear');
      });
    }
    if (el.btnOpenGacha) {
      el.btnOpenGacha.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        closeCatShop();
        closeToyShop();
        closeTitlesModal();
        if (global.CosmeticsUI) global.CosmeticsUI.openGacha('start');
      });
    }
    if (el.btnFeedCat) {
      el.btnFeedCat.addEventListener('click', (e) => {
        e.stopPropagation();
        RetroAudio.unlock('menu');
        triggerHomeFeedCat();
      });
    }
    if (el.previewActiveCat) {
      el.previewActiveCat.addEventListener('click', () => {
        RetroAudio.unlock('menu');
        triggerHomePetCat();
      });
      el.previewActiveCat.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          RetroAudio.unlock('menu');
          triggerHomePetCat();
        }
      });
    }

    if (el.btnStart) {
      el.btnStart.addEventListener('click', () => {
        const st = GameStorage.getState();
        if (!st.playerName) {
          RetroAudio.unlock('menu');
          openWelcomeModal(false);
          return;
        }
        if (GameStorage.isCatResting && GameStorage.isCatResting(st.selectedCat, st)) {
          RetroAudio.unlock('menu');
          RetroAudio.playClick();
          openCatShop({ relayPlay: true });
          return;
        }
        RetroAudio.unlock('normal');
        RetroAudio.playClick();
        startGame({ intro: false });
      });
    }

    if (el.btnLangToggle) {
      el.btnLangToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        RetroAudio.unlock();
        RetroAudio.playClick();
        if (global.GameI18n && global.GameI18n.toggleLang) {
          global.GameI18n.toggleLang();
        }
      });
    }

    if (el.btnMute) {
      el.btnMute.addEventListener('click', () => {
        const targetMode = mode === 'playing' && !isPaused ? getDesiredPlayBgm() : 'menu';
        if (!RetroAudio.isMuted() && RetroAudio.isPlaying && !RetroAudio.isPlaying()) {
          RetroAudio.unlock(targetMode, { forceRecover: true });
          if (RetroAudio.playSoundCheck) RetroAudio.playSoundCheck();
          syncAudioPromptUI();
          showToast(tr('toast_audio_on'), 1600);
          return;
        }
        const next = !RetroAudio.isMuted();
        RetroAudio.setMuted(next, { deferPlay: !next });
        GameStorage.setMuted(next);
        renderMuteIcon();
        if (!next) {
          RetroAudio.unlock(targetMode, { forceRecover: true });
          if (RetroAudio.playSoundCheck) RetroAudio.playSoundCheck();
          syncAudioPromptUI();
          showToast(tr('toast_audio_on'), 1600);
        }
      });
    }

    if (el.audioTapHint) {
      el.audioTapHint.addEventListener('click', (e) => {
        e.stopPropagation();
        const targetMode = mode === 'playing' && !isPaused ? getDesiredPlayBgm() : 'menu';
        RetroAudio.setMuted(false, { deferPlay: true });
        GameStorage.setMuted(false);
        RetroAudio.unlock(targetMode, { forceRecover: true });
        if (RetroAudio.playSoundCheck) RetroAudio.playSoundCheck();
        renderMuteIcon();
        showToast(tr('toast_audio_on'), 1600);
      });
    }

    if (el.btnTurbo) {
      el.btnTurbo.addEventListener('click', (e) => {
        e.stopPropagation();
        RetroAudio.unlock();
        triggerTurbo();
      });
      el.btnTurbo.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
      });
    }

    if (el.btnLunaPush) {
      el.btnLunaPush.addEventListener('click', (e) => {
        e.stopPropagation();
        RetroAudio.unlock();
        triggerLunaPush();
      });
      el.btnLunaPush.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
      });
    }
  }

  function bindGameOverEvents() {
    if (el.btnKofi) {
      el.btnKofi.setAttribute('href', getKofiUrl());
      el.btnKofi.addEventListener('click', () => {
        trackEvent('kofi_click', { score: (lastRoundSummary && lastRoundSummary.score) || 0 });
        RetroAudio.unlock();
        RetroAudio.playClick();
      });
    }

    if (el.btnReplay) {
      el.btnReplay.addEventListener('click', () => {
        const st = GameStorage.getState();
        if (GameStorage.isCatResting && GameStorage.isCatResting(st.selectedCat, st)) {
          RetroAudio.unlock('menu');
          RetroAudio.playClick();
          if (el.gameoverModal) el.gameoverModal.classList.add('hidden');
          showStartScreen();
          openCatShop({ relayPlay: true });
          return;
        }
        RetroAudio.unlock('normal');
        RetroAudio.playClick();
        startGame();
      });
    }

    if (el.btnBackMenu) {
      el.btnBackMenu.addEventListener('click', () => {
        RetroAudio.unlock('menu');
        RetroAudio.playClick();
        showStartScreen();
      });
    }

    if (el.btnSaveJpg) {
      el.btnSaveJpg.addEventListener('click', () => {
        trackEvent('share_jpg_open', { score: (lastRoundSummary && lastRoundSummary.score) || 0 });
        RetroAudio.unlock();
        RetroAudio.playClick();
        if (global.CosmeticsUI) global.CosmeticsUI.openShareJpgModal(lastRoundSummary);
      });
    }

    if (el.btnShare) {
      el.btnShare.addEventListener('click', async () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        let url = (global.location && global.location.href && !global.location.href.startsWith('about:') && !global.location.href.startsWith('file:'))
          ? global.location.href
          : '';
        if (url && isEnLang()) {
          try {
            const u = new URL(url);
            u.searchParams.set('lang', 'en');
            url = u.toString();
          } catch (_e) {}
        }
        const text = tr('share_text_copy', {
          player: lastRoundSummary.playerName || getDisplayName(),
          cat: catLoc(lastRoundSummary.catId, 'name', lastRoundSummary.catName),
          sec: lastRoundSummary.survivalSec || 0,
          score: lastRoundSummary.score,
          rank: GameStorage.getRankTitle(lastRoundSummary.score),
          url
        });
        const copied = await copyToClipboard(text);
        trackEvent('share_text_click', { score: (lastRoundSummary && lastRoundSummary.score) || 0, copied: copied ? 1 : 0 });
        showToast(copied ? tr('toast_copied') : tr('toast_copy_fail'), 2000);
      });
    }
  }

  async function copyToClipboard(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_e) {}
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return Boolean(ok);
    } catch (_e) {
      return false;
    }
  }

  function isTypingInInput() {
    const active = document.activeElement;
    return active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA');
  }

  function bindControls() {
    const unlockOnce = (e) => {
      if (e && e.target && e.target.closest && e.target.closest('#btn-intro-start, #btn-start, #btn-replay, #btn-back-menu, #btn-mute, #audio-tap-hint, #btn-pause')) {
        return;
      }
      if (!RetroAudio.isMuted() && (!RetroAudio.isPlaying || !RetroAudio.isPlaying())) {
        RetroAudio.unlock(mode === 'playing' && !isPaused ? getDesiredPlayBgm() : 'menu');
      }
    };
    window.addEventListener('touchend', unlockOnce, { passive: true });
    window.addEventListener('pointerup', unlockOnce, { passive: true });
    window.addEventListener('click', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });

    window.addEventListener('keydown', (e) => {
      if (isTypingInInput()) return;
      if ((e.code === 'Escape' || e.code === 'KeyP') && mode === 'playing') {
        e.preventDefault();
        setPaused(!isPaused);
      } else if (e.code === 'KeyQ' && mode === 'playing' && !isPaused) {
        e.preventDefault();
        triggerToySkill();
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        keysHeld.left = true;
        if (mode === 'playing') e.preventDefault();
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        keysHeld.right = true;
        if (mode === 'playing') e.preventDefault();
      } else if ((e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyE') && mode === 'playing' && !isPaused) {
        e.preventDefault();
        triggerTurbo();
      } else if ((e.code === 'Enter' || e.code === 'Space') && mode === 'gameover') {
        e.preventDefault();
        RetroAudio.unlock('normal');
        startGame();
      }
    });
    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keysHeld.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') keysHeld.right = false;
    });

    const setTargetFromClientX = (clientX) => {
      if (!el.canvas || stunTimer > 0 || isPaused) return;
      const rect = el.canvas.getBoundingClientRect();
      const rawX = clientX - rect.left;
      const mappedX = reverseTimer > 0 ? (viewW - rawX) : rawX;
      catTargetX = clamp(mappedX, 34, viewW - 34);
    };

    if (el.canvas) {
      el.canvas.addEventListener('pointerdown', (e) => {
        if (mode !== 'playing') return;
        pointerDragging = true;
        hideDragHintSoon();
        setTargetFromClientX(e.clientX);
        if (el.canvas.setPointerCapture) {
          try { el.canvas.setPointerCapture(e.pointerId); } catch (_err) {}
        }
      });

      el.canvas.addEventListener('touchstart', (e) => {
        if (mode === 'playing' && e.touches && e.touches[0]) {
          pointerDragging = true;
          hideDragHintSoon();
          setTargetFromClientX(e.touches[0].clientX);
        }
      }, { passive: true });

      el.canvas.addEventListener('pointermove', (e) => {
        if (mode !== 'playing' || !pointerDragging) return;
        setTargetFromClientX(e.clientX);
      });

      const unlockFromCanvasGesture = () => {
        if (!RetroAudio.isMuted() && (!RetroAudio.isPlaying || !RetroAudio.isPlaying())) {
          RetroAudio.unlock(mode === 'playing' ? getDesiredPlayBgm() : 'menu');
        }
      };

      const stopDrag = () => {
        pointerDragging = false;
        unlockFromCanvasGesture();
      };
      el.canvas.addEventListener('pointerup', stopDrag);
      el.canvas.addEventListener('touchend', unlockFromCanvasGesture, { passive: true });
      el.canvas.addEventListener('pointercancel', () => { pointerDragging = false; });

      el.canvas.addEventListener('touchmove', (e) => {
        if (mode === 'playing') {
          e.preventDefault();
          if (e.touches && e.touches[0]) {
            pointerDragging = true;
            hideDragHintSoon();
            setTargetFromClientX(e.touches[0].clientX);
          }
        }
      }, { passive: false });
    }

    const bindTamaBtn = (btnEl, dir) => {
      if (!btnEl) return;
      const press = (e) => {
        if (e && e.preventDefault) e.preventDefault();
        if (e && e.stopPropagation) e.stopPropagation();
        if (mode !== 'playing') return;
        padHeld[dir] = true;
        pointerDragging = false;
        if (btnEl.classList) btnEl.classList.add('pressed');
        if (!RetroAudio.isMuted() && (!RetroAudio.isPlaying || !RetroAudio.isPlaying())) {
          RetroAudio.unlock(getDesiredPlayBgm());
        }
      };
      const release = (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        padHeld[dir] = false;
        if (btnEl.classList) btnEl.classList.remove('pressed');
      };
      btnEl.addEventListener('pointerdown', press);
      btnEl.addEventListener('pointerup', release);
      btnEl.addEventListener('pointercancel', release);
      btnEl.addEventListener('pointerleave', release);
      btnEl.addEventListener('touchstart', press, { passive: false });
      btnEl.addEventListener('touchend', release, { passive: true });
      btnEl.addEventListener('touchcancel', release, { passive: true });
      btnEl.addEventListener('contextmenu', (e) => { if (e && e.preventDefault) e.preventDefault(); });
    };
    bindTamaBtn(el.btnMoveLeft, 'left');
    bindTamaBtn(el.btnMoveRight, 'right');
  }

  function resetPadInput() {
    padHeld.left = false;
    padHeld.right = false;
    keysHeld.left = false;
    keysHeld.right = false;
    if (el.btnMoveLeft && el.btnMoveLeft.classList) el.btnMoveLeft.classList.remove('pressed');
    if (el.btnMoveRight && el.btnMoveRight.classList) el.btnMoveRight.classList.remove('pressed');
  }

  function hideDragHintSoon() {
    if (dragHintShown && el.dragHint) {
      el.dragHint.style.opacity = '0';
    }
  }

  function getDesiredPlayBgm() {
    if (isPaused) return 'menu';
    if (calmSnapTimer > 0) return 'normal';
    if (survivalSec >= 35) return 'sprint';
    if (turboActiveTimer > 0) return 'hype';
    return 'normal';
  }

  function showStartScreen() {
    mode = 'start';
    isIntroRound = false;
    isPaused = false;
    resetPadInput();
    reverseTimer = 0;
    stunTimer = 0;
    heartSpawnTimer = 0;
    wasLowHpForHeart = false;
    calmSnapTimer = 0;
    lunaPushActive = false;
    lunaPushVisible = false;
    lunaPushRemaining = 0;
    lunaPushElapsed = 0;
    lunaPushTargetItem = null;
    shadowClones = [];
    catnipBeam = null;
    passiveBannerTimer = 0;
    passiveBannerSkill = '';
    introPassivePhase = 'idle';
    introPassiveTimer = 0;
    introTrapDemoTimer = 0;
    introTrapDemoStepIdx = -1;
    introPendingTrapBuff = null;
    introPendingTrapStepObj = null;
    introComboPhase = 'wait_turbo';
    introComboGiantTimer = 0;
    introComboGiantSpawned = false;
    introStartHoldTimer = 0;
    introParadeSpawned = false;
    introPrompt0Shown = false;
    introParadePaceMult = 1.0;
    postIntroHoldTimer = 0;
    clearPhaseSweepBanner();
    turboDrainVfx = [];
    railDrainPulseTimer = 0;
    if (homeInteract.timer <= 0) hideHomeCatBubble();
    maineImmuneCount = 0;
    catBlinkTimer = 0;
    passiveCallouts = [];
    if (calmSnapTimeoutId) {
      clearTimeout(calmSnapTimeoutId);
      calmSnapTimeoutId = null;
    }
    if (el.gameScreen && el.gameScreen.querySelectorAll) {
      el.gameScreen.querySelectorAll('.hud-status-flyer').forEach((n) => n.remove());
    }
    if (el.lowHpAlarm) el.lowHpAlarm.classList.remove('active');
    heartDamageBannerTimer = 0;
    if (el.heartDamageBanner) el.heartDamageBanner.classList.add('hidden');
    if (el.passiveCalloutBanner) {
      el.passiveCalloutBanner.classList.add('hidden');
      el.passiveCalloutBanner.classList.remove('above-explain');
    }
    if (el.btnPause) el.btnPause.classList.add('hidden');
    if (el.pauseModal) el.pauseModal.classList.add('hidden');
    if (el.btnToySkill) el.btnToySkill.classList.add('hidden');
    if (el.introStartOverlay) el.introStartOverlay.classList.add('hidden');
    if (el.introTrapCard) el.introTrapCard.classList.add('hidden');
    if (el.btnTurbo) el.btnTurbo.classList.add('hidden');
    if (el.btnLunaPush) el.btnLunaPush.classList.add('hidden');
    if (el.tamagotchiPad) el.tamagotchiPad.classList.add('hidden');
    closeHomeGuide(false);
    closeCatShop();
    closeToyShop();
    closeTitlesModal();
    if (!moodPendingDisplay) {
      rollNextMood();
      moodPendingDisplay = true;
    }
    const st = GameStorage.getState();
    viewingCatId = (st && st.selectedCat) || 'milo';
    if (global.CosmeticsUI) {
      global.CosmeticsUI.closeWardrobe();
      global.CosmeticsUI.closeGacha(true);
      global.CosmeticsUI.closeJpgModal();
    }
    el.startScreen.classList.remove('hidden');
    el.gameScreen.classList.add('hidden');
    el.gameoverModal.classList.add('hidden');
    if (el.sprintBorder) el.sprintBorder.classList.remove('sprint-active');
    if (el.reverseBorder) el.reverseBorder.classList.remove('reverse-active');
    syncBgmMode('menu', true);
    syncStartScreenUI();
    updatePreviewCanvases();
    if (!st.playerName) {
      openWelcomeModal(false);
    } else if (!st.hasSeenHomeGuide) {
      openHomeGuide(0);
    }
  }

  function showIntroReadyScreen() {
    mode = 'intro_ready';
    isIntroRound = false;
    isPaused = false;
    resetPadInput();
    combo = 0;
    isFever = false;
    rushTimer = 0;
    turboActiveTimer = 0;
    turboCharge = 0;
    calmSnapTimer = 0;
    reverseTimer = 0;
    stunTimer = 0;
    heartSpawnTimer = 0;
    wasLowHpForHeart = false;
    introTrapDemoTimer = 0;
    introTrapDemoStepIdx = -1;
    introPendingTrapBuff = null;
    introPendingTrapStepObj = null;
    introStartHoldTimer = 0;
    introParadeSpawned = false;
    introPrompt0Shown = false;
    introParadePaceMult = 1.0;
    postIntroHoldTimer = 0;
    clearPhaseSweepBanner();
    maineImmuneCount = 0;
    lunaPushActive = false;
    lunaPushVisible = false;
    lunaPushRemaining = 0;
    lunaPushElapsed = 0;
    lunaPushTargetItem = null;
    currentSeason = 'sunny';
    initSeasonPetals();
    items = [];
    warnings = [];
    particles = [];
    shockwaves = [];
    afterimages = [];
    popups = [];
    passiveCallouts = [];
    turboOrbs = [];
    turboDrainVfx = [];
    railDrainPulseTimer = 0;

    if (el.startScreen) el.startScreen.classList.add('hidden');
    if (el.gameoverModal) el.gameoverModal.classList.add('hidden');
    if (el.btnPause) el.btnPause.classList.add('hidden');
    if (el.pauseModal) el.pauseModal.classList.add('hidden');
    if (el.btnToySkill) el.btnToySkill.classList.add('hidden');
    closeHomeGuide(false);
    closeCatShop();
    closeToyShop();
    closeTitlesModal();
    closeWelcomeModal();
    if (el.gameScreen) el.gameScreen.classList.remove('hidden');
    if (el.introStartOverlay) el.introStartOverlay.classList.remove('hidden');
    if (el.gameHud) el.gameHud.classList.add('hidden');
    if (el.turboMeterRail) el.turboMeterRail.classList.add('hidden');
    if (el.btnTurbo) el.btnTurbo.classList.add('hidden');
    if (el.btnLunaPush) el.btnLunaPush.classList.add('hidden');
    if (el.tamagotchiPad) el.tamagotchiPad.classList.add('hidden');
    if (el.introTrapCard) el.introTrapCard.classList.add('hidden');
    if (el.sprintBorder) el.sprintBorder.classList.remove('sprint-active');
    if (el.reverseBorder) el.reverseBorder.classList.remove('reverse-active');
    heartDamageBannerTimer = 0;
    if (el.heartDamageBanner) el.heartDamageBanner.classList.add('hidden');

    resizeCanvas();
    catX = viewW / 2;
    catTargetX = viewW / 2;
    catPose = 'idle_0';
    syncBgmMode('menu', true);
  }

  function clearPhaseSweepBanner() {
    phaseSweepQueue = [];
    phaseSweepActive = null;
    if (el.phaseSweepBanner) {
      el.phaseSweepBanner.classList.add('hidden');
      el.phaseSweepBanner.classList.remove('sweeping', 'paused', 'theme-start', 'theme-clear', 'theme-go');
    }
  }

  function launchNextPhaseSweep() {
    if (!phaseSweepQueue.length) {
      phaseSweepActive = null;
      return;
    }
    const next = phaseSweepQueue.shift();
    phaseSweepActive = { ...next, elapsed: 0 };
    if (el.phaseSweepText) el.phaseSweepText.textContent = next.text;
    if (el.phaseSweepSub) el.phaseSweepSub.textContent = next.sub || '';
    if (el.phaseSweepBanner) {
      el.phaseSweepBanner.classList.remove('hidden', 'sweeping', 'paused', 'theme-start', 'theme-clear', 'theme-go');
      el.phaseSweepBanner.style.setProperty('--sweep-dur', `${next.duration}s`);
      void el.phaseSweepBanner.offsetWidth;
      el.phaseSweepBanner.classList.add(`theme-${next.theme}`, 'sweeping');
      if (isPaused) el.phaseSweepBanner.classList.add('paused');
    }
    if (next.theme === 'clear') RetroAudio.playGoldenRush();
    else RetroAudio.playTurboActivate();
  }

  function queuePhaseSweepBanners(list) {
    if (!Array.isArray(list) || !list.length) return;
    list.forEach((entry) => phaseSweepQueue.push(entry));
    if (!phaseSweepActive) launchNextPhaseSweep();
  }

  function updatePhaseSweep(dt) {
    if (!phaseSweepActive) return;
    phaseSweepActive.elapsed += dt;
    if (phaseSweepActive.elapsed >= phaseSweepActive.duration) {
      phaseSweepActive = null;
      if (el.phaseSweepBanner) {
        el.phaseSweepBanner.classList.add('hidden');
        el.phaseSweepBanner.classList.remove('sweeping', 'paused', 'theme-start', 'theme-clear', 'theme-go');
      }
      if (phaseSweepQueue.length > 0) {
        launchNextPhaseSweep();
      }
    }
  }

  function getIntroParadeGeometry() {
    const catRect = getCatRect();
    const catchTop = catRect.drawY + 6;
    const itemSize = 16 * 2.6;
    const spawnTopY = -itemSize * 0.65;
    const catchContactY = catchTop - itemSize * 0.42;
    const dropDist = Math.max(260, catchContactY - spawnTopY);
    const speed = dropDist / INTRO_PARADE_DROP_SEC;
    return { spawnTopY, catchTop, catchContactY, dropDist, speed };
  }

  function spawnIntroSimultaneousParade() {
    if (introParadeSpawned) return;
    introParadeSpawned = true;
    const geom = getIntroParadeGeometry();
    const V = geom.speed;
    if (!phaseSweepActive || phaseSweepActive.elapsed >= INTRO_START_SWEEP_SEC - 0.45) {
      introPrompt0Shown = true;
      showIntroStepPrompt(0);
    }
    // Exact live-time offsets (explain modal pauses simulation = 0s live time; buff demos = 2.0s each):
    // #0 chicken (0.00s) + #0 salmon (0.14s) -> #1 onion (+0.70s) -> #2 chocolate (+2.0s stun + 0.55s = 3.25s)
    // -> #3 hairball (+2.0s rev + 0.55s = 5.80s) -> #4 golden (+2.0s slow + 0.55s = 8.35s) -> #5 bad_can (+0.80s = 9.15s)
    const parade = [
      { type: 'chicken',   x: clamp(catX - 20, 48, viewW - 48), offsetSec: 0.00, tag: (introStepLoc(0) && introStepLoc(0).tag) || '👆', step: 0, offsetX: -18 },
      { type: 'salmon',    x: clamp(catX + 20, 48, viewW - 48), offsetSec: 0.14, tag: '',         step: 0, offsetX: 18 },
      { type: 'onion',     x: getLaneX(1, 5),                   offsetSec: 0.70, tag: '🧅',       step: 1, offsetX: 0 },
      { type: 'chocolate', x: getLaneX(3, 5),                   offsetSec: 3.25, tag: '🍫',       step: 2, offsetX: 0 },
      { type: 'hairball',  x: getLaneX(0, 5),                   offsetSec: 5.80, tag: '🟣',       step: 3, offsetX: 0 },
      { type: 'golden',    x: getLaneX(4, 5),                   offsetSec: 8.35, tag: '🥫',       step: 4, offsetX: 0 },
      { type: 'bad_can',   x: getLaneX(2, 5),                   offsetSec: 9.15, tag: '☠️',       step: 5, offsetX: 0 }
    ];
    parade.forEach((p) => {
      spawnItem(p.type, p.x, p.offsetSec * V, {
        introExactSpeed: V,
        introOffsetX: p.offsetX,
        introTag: p.tag,
        introQueueStep: p.step
      });
    });
    introFoodFlip = 2;
    introSpawnTimer = 0.5;
  }

  function showIntroBanner(cfg) {
    if (!cfg || !el.introTrapCard) return;
    const isExp = Boolean(cfg.isExplain);
    if (el.introTrapIcon && global.PixelSprites && cfg.sprite) {
      PixelSprites.renderToCanvas(el.introTrapIcon, cfg.sprite, isExp ? 3 : 2);
    }
    if (el.introTrapIcon2) {
      const hasSecond = Boolean(cfg.sprite2);
      el.introTrapIcon2.classList.toggle('hidden', !hasSecond);
      if (hasSecond && global.PixelSprites) {
        PixelSprites.renderToCanvas(el.introTrapIcon2, cfg.sprite2, isExp ? 3 : 2);
      }
    }
    if (el.introTrapSubicons) {
      el.introTrapSubicons.classList.add('hidden');
    }
    if (el.introStepPill) el.introStepPill.textContent = cfg.stepLabel || tr('intro_step_default');
    if (el.introTrapName) el.introTrapName.textContent = cfg.name || '';
    if (el.introTrapEffect) {
      if (isExp && Array.isArray(cfg.explainLines) && cfg.explainLines.length > 0 && typeof document !== 'undefined' && document.createElement) {
        el.introTrapEffect.innerHTML = '';
        const list = document.createElement('div');
        list.className = 'intro-explain-lines';
        cfg.explainLines.forEach((line) => {
          const row = document.createElement('div');
          if (line.heartDelta) {
            row.className = 'intro-explain-line intro-heart-row';
            const hc = document.createElement('canvas');
            hc.className = 'intro-inline-heart';
            if (global.PixelSprites) {
              PixelSprites.renderToCanvas(hc, 'icon_heart', 2);
            }
            const span = document.createElement('span');
            span.className = 'intro-heart-delta';
            span.textContent = line.heartDelta;
            row.appendChild(hc);
            row.appendChild(span);
          } else {
            row.className = `intro-explain-line${line.tone ? ` tone-${line.tone}` : ''}`;
            row.textContent = line.text || '';
          }
          list.appendChild(row);
        });
        el.introTrapEffect.appendChild(list);
      } else {
        el.introTrapEffect.textContent = cfg.text || '';
      }
    }
    if (el.introCountdownPill) {
      el.introCountdownPill.classList.toggle('hidden', !isExp);
      if (isExp) el.introCountdownPill.textContent = `${Math.ceil(Math.max(0, introExplainTimer || INTRO_EXPLAIN_DURATION))}s`;
    }
    if (el.btnIntroNext) {
      el.btnIntroNext.classList.toggle('hidden', !isExp);
      if (isExp) {
        const secs = Math.ceil(Math.max(0, introExplainTimer || INTRO_EXPLAIN_DURATION));
        el.btnIntroNext.textContent = introStep >= 8
          ? tr('intro_continue_game', { s: secs })
          : tr('intro_continue', { s: secs });
      }
    }
    el.introTrapCard.classList.toggle('explain', isExp);
    el.introTrapCard.classList.toggle('prompt-mode', !isExp);
    el.introTrapCard.classList.remove('hidden');
  }

  function showIntroStepPrompt(stepIdx) {
    const step = introStepLoc(stepIdx);
    if (!step) return;
    const spr = step.sprite || (ITEM_DEFS[step.targetType] ? ITEM_DEFS[step.targetType].sprite : 'item_golden');
    showIntroBanner({
      stepLabel: step.stepLabel,
      name: step.name,
      text: step.prompt,
      sprite: spr,
      sprite2: step.sprite2 || null,
      isExplain: false
    });
  }

  function beginIntroStepPrompt(stepIdx) {
    if (!isIntroRound) return;
    introExplainTimer = 0;
    introTrapDemoTimer = 0;
    introTrapDemoStepIdx = -1;
    stunTimer = 0;
    dizzyTimer = 0;
    reverseTimer = 0;
    slowTimer = 0;
    if (el.reverseBorder) el.reverseBorder.classList.remove('reverse-active');
    if (stepIdx >= 8) {
      // v17: Tutorial Step 8 seamlessly continues directly into live normal 3-heart gameplay!
      if (GameStorage.markIntroRoundCompleted) GameStorage.markIntroRoundCompleted();
      trackEvent('tutorial_complete', { score });
      if (GameStorage.addFish) GameStorage.addFish(23);
      isIntroRound = false;
      introDone = true;
      introStep = 8;
      introExplainTimer = 0;
      introTrapDemoTimer = 0;
      introTrapDemoStepIdx = -1;
      introPendingTrapBuff = null;
      introPendingTrapStepObj = null;
      introPassivePhase = 'idle';
      introPassiveTimer = 0;
      introComboPhase = 'wait_turbo';
      introComboGiantTimer = 0;
      introComboGiantSpawned = false;
      catBlinkTimer = 0;
      hp = maxBaseHp;
      heartSpawnTimer = 0;
      wasLowHpForHeart = false;
      survivalSec = 0;
      trapsHitThisRound = 0;
      phase15Announced = false;
      phase35Announced = false;
      phase45Announced = false;
      phase60Announced = false;
      phase75Announced = false;
      miloSnacksEaten = 0;
      miloFatStage = 0;
      maineImmuneCount = 0;
      turboCharge = 0;
      turboReadyNotified = false;
      turboActiveTimer = 0;
      combo = 0;
      comboTimer = 0;
      isFever = false;
      stunTimer = 0;
      dizzyTimer = 0;
      reverseTimer = 0;
      slowTimer = 0;
      items = [];
      warnings = [];
      spawnTimer = 0.35;
      goldenSpawnTimer = 3.0;
      if (el.introTrapCard) el.introTrapCard.classList.add('hidden');
      if (el.reverseBorder) el.reverseBorder.classList.remove('reverse-active');
      renderHudHearts();
      syncToyButtonIcon();
      postIntroHoldTimer = INTRO_COMPLETE_SWEEP_SEC + INTRO_GO_SWEEP_SEC - 0.45;
      queuePhaseSweepBanners([
        { text: tr('sweep_intro_done'), sub: tr('sweep_intro_done_sub'), theme: 'clear', duration: INTRO_COMPLETE_SWEEP_SEC },
        { text: tr('sweep_live_start'), sub: tr('sweep_live_start_sub'), theme: 'go',    duration: INTRO_GO_SWEEP_SEC }
      ]);
      syncBgmMode(getDesiredPlayBgm(), true);
      updateHud();
    } else if (stepIdx === 7) {
      // Resume live play: clear leftover Combo rain so player clearly eats 7 fresh snacks (+2 vs v25) before 布丁 fattens!
      turboActiveTimer = 0;
      miloSnacksEaten = 0;
      miloFatStage = 0;
      introPassivePhase = 'eat';
      introPassiveTimer = 0;
      catBlinkTimer = 0;
      introSpawnTimer = 0.02;
      spawnTimer = 0.25;
      showIntroStepPrompt(7);
      items = [];
      for (let k = 0; k < INTRO_PASSIVE_SNACK_TARGET; k++) {
        const sx = clamp(catX + (k % 2 === 0 ? -18 : 18), 48, viewW - 48);
        spawnItem(k % 2 === 0 ? 'chicken' : 'salmon', sx, k * 46, {
          forcedSpeed: 280,
          speedScale: 1.95,
          introTag: ''
        });
      }
    } else if (stepIdx <= 6) {
      introSpawnTimer = 0.02;
      if (stepIdx === 6) {
        items = items.filter((it) => !(it.introQueueStep >= 0));
        introComboPhase = 'wait_turbo';
        introComboGiantTimer = 0;
        introComboGiantSpawned = false;
        if (turboCharge < 100) {
          turboCharge = 100;
          turboReadyNotified = true;
          railChargePulseTimer = 0.34;
          RetroAudio.playTurboReady();
        }
      }
      if (stepIdx >= 1 && stepIdx <= 5) {
        const nextStepObj = introStepLoc(stepIdx);
        if (nextStepObj) {
          const queued = items.find((it) => it.introQueueStep === stepIdx);
          if (queued) {
            queued.introTag = nextStepObj.tag;
          } else {
            const sx = clamp(catX + (Math.random() - 0.5) * 48, 56, viewW - 56);
            spawnItem(nextStepObj.targetType, sx, 0, {
              introExactSpeed: getIntroParadeGeometry().speed * 1.45,
              introTag: nextStepObj.tag,
              introQueueStep: stepIdx
            });
          }
          introSpawnTimer = 0.36;
        }
      }
      showIntroStepPrompt(stepIdx);
      updateHud();
    } else if (el.introTrapCard) {
      el.introTrapCard.classList.add('hidden');
    }
  }

  function advanceIntroExplain() {
    if (!isIntroRound) return;
    introExplainTimer = 0;
    if (introPendingTrapBuff) {
      const buffType = introPendingTrapBuff;
      const stepObj = introPendingTrapStepObj || introStepLoc(introStep - 1);
      introPendingTrapBuff = null;
      introPendingTrapStepObj = null;
      stunTimer = 0;
      dizzyTimer = 0;
      reverseTimer = 0;
      slowTimer = 0;
      let demoName = tr('demo_title_default');
      let demoText = tr('demo_text_default');
      let popupText = tr('demo_popup_default');
      if (buffType === 'onion') {
        stunTimer = INTRO_TRAP_DEMO_DURATION;
        dizzyTimer = INTRO_TRAP_DEMO_DURATION;
        catPose = 'dizzy';
        demoName = tr('demo_onion_title');
        demoText = tr('demo_onion_text');
        popupText = tr('demo_onion_popup');
      } else if (buffType === 'chocolate') {
        reverseTimer = INTRO_TRAP_DEMO_DURATION;
        demoName = tr('demo_choco_title');
        demoText = tr('demo_choco_text');
        popupText = tr('demo_choco_popup');
      } else if (buffType === 'hairball') {
        slowTimer = INTRO_TRAP_DEMO_DURATION;
        demoName = tr('demo_hair_title');
        demoText = tr('demo_hair_text');
        popupText = tr('demo_hair_popup');
      } else if (buffType === 'bad_can') {
        const drainRes = drainOneGoldenCanTurbo(GameStorage.getState(), catX, getFloorY() - 36);
        demoName = tr('demo_badcan_title');
        demoText = drainRes.drained > 0
          ? tr('demo_badcan_text_drained')
          : tr('demo_badcan_text_info');
        popupText = tr('demo_badcan_popup');
      }
      for (let i = items.length - 1; i >= 0; i--) {
        if (isHazardDef(items[i].def) && !(typeof items[i].introQueueStep === 'number' && items[i].introQueueStep >= introStep)) {
          items.splice(i, 1);
        }
      }
      const demoDur = buffType === 'bad_can' ? 1.5 : INTRO_TRAP_DEMO_DURATION;
      introTrapDemoTimer = demoDur;
      introTrapDemoStepIdx = introStep;
      spawnPopup(catX, Math.max(84, getFloorY() - 128), popupText, '#E11D48', true, 2.1);
      showIntroBanner({
        stepLabel: (stepObj && stepObj.stepLabel) || tr('demo_step_fallback'),
        name: demoName,
        text: demoText,
        sprite: (stepObj && stepObj.sprite) || 'trap_onion',
        isExplain: false
      });
      updateHud();
      return;
    }
    beginIntroStepPrompt(introStep);
  }

  function startGame(opts) {
    mode = 'playing';
    isIntroRound = Boolean(opts && opts.intro);
    if (!isIntroRound) moodPendingDisplay = false;
    isPaused = false;
    introStep = 0;
    introStepElapsed = 0;
    introExplainTimer = 0;
    introSpawnTimer = 0.02;
    introFoodFlip = 0;
    introDone = false;
    introPassivePhase = 'idle';
    introPassiveTimer = 0;
    introTrapDemoTimer = 0;
    introTrapDemoStepIdx = -1;
    introPendingTrapBuff = null;
    introPendingTrapStepObj = null;
    introComboPhase = 'wait_turbo';
    introComboGiantTimer = 0;
    introComboGiantSpawned = false;
    introStartHoldTimer = 0;
    introParadeSpawned = false;
    introPrompt0Shown = false;
    introParadePaceMult = 1.0;
    postIntroHoldTimer = 0;
    clearPhaseSweepBanner();
    maineImmuneCount = 0;
    phase45Announced = false;
    phase75Announced = false;
    catBlinkTimer = 0;
    goldenSpawnTimer = 2.8;
    goldenSpawnedCount = 0;
    lastGoldenSpeedTier = -1;
    giantTrapTimer = 0;
    lunaPushActive = false;
    lunaPushMode = 'first';
    lunaPushElapsed = 0;
    lunaPushVisible = false;
    lunaPushRemaining = 0;
    lunaPushTargetItem = null;
    lunaSuctionNotified = false;
    shadowClones = [];
    catnipBeam = null;
    passiveBannerTimer = 0;
    passiveBannerSkill = '';
    if (el.lowHpAlarm) el.lowHpAlarm.classList.remove('active');
    heartDamageBannerTimer = 0;
    if (el.heartDamageBanner) el.heartDamageBanner.classList.add('hidden');
    if (el.passiveCalloutBanner) {
      el.passiveCalloutBanner.classList.add('hidden');
      el.passiveCalloutBanner.classList.remove('above-explain');
    }
    hudCache = {};

    closeHomeGuide(false);

    closeCatShop();
    closeToyShop();
    closeTitlesModal();
    if (el.pauseModal) el.pauseModal.classList.add('hidden');
    if (global.CosmeticsUI) {
      global.CosmeticsUI.closeWardrobe();
      global.CosmeticsUI.closeGacha(true);
      global.CosmeticsUI.closeJpgModal();
    }

    if (calmSnapTimeoutId) {
      clearTimeout(calmSnapTimeoutId);
      calmSnapTimeoutId = null;
    }

    // Rotate calm season backdrop each round: sunny -> sakura -> autumn
    currentSeason = SEASONS[seasonIndex % SEASONS.length];
    seasonIndex += 1;
    initSeasonPetals();

    const state = GameStorage.getState();
    const catStats = CAT_STATS[state.selectedCat] || CAT_STATS.milo;
    if (isIntroRound) {
      trackEvent('tutorial_start', { cat_id: state.selectedCat });
    } else {
      trackEvent('game_start', { cat_id: state.selectedCat, cat_name: catStats.name });
    }
    activeSkills = GameStorage.getEquippedSkillSummary
      ? GameStorage.getEquippedSkillSummary(state)
      : { extraHp: 0, speedBonusPct: 0, scoreBonusPct: 0, turboChargeBonusPct: 0, shieldIntervalSec: 0, comboTimeBonus: 0, magnetBonusPct: 0, hazardDmgReducePct: 0, bonusEndFish: 0, tags: [] };

    score = 0;
    hp = BASE_HP;
    maxBaseHp = BASE_HP;
    heartSpawnTimer = 0;
    wasLowHpForHeart = false;
    survivalSec = 0;
    trapsHitThisRound = 0;
    phase15Announced = false;
    phase35Announced = false;
    phase60Announced = false;
    combo = 0;
    maxCombo = 0;
    comboTimer = 0;
    comboFloodTimer = 0;
    comboFloodBurstCount = 0;
    comboMaxTime = COMBO_TIME_BASE + (catStats.extraComboTime || 0) + (activeSkills.comboTimeBonus || 0) + (mood.comboTimeExtra || 0);
    calmSnapTimer = 0;
    isFever = false;
    currentChickenStreak = 0;
    maxChickenStreak = 0;
    rushTimer = 0;
    slowTimer = 0;
    stunTimer = 0;
    reverseTimer = 0;
    dizzyTimer = 0;
    happyTimer = 0;
    shakeTimer = 0;
    goldenCooldown = 0;
    spawnTimer = 0.25;
    catPose = 'idle_0';
    runFrameTimer = 0;
    runFrame = 0;
    pointerDragging = false;
    resetPadInput();

    toyUsedThisRound = false;
    toyCooldown = 0;
    toySlowTrapsTimer = 0;
    toyShieldTimer = 0;
    toyScoreBoostTimer = 0;

    miloSnacksEaten = 0;
    miloFatStage = 0;
    catStamina = 100;
    pantTimer = 0;
    extraHp = activeSkills.extraHp || 0;
    shieldActive = (activeSkills.shieldIntervalSec || 0) > 0;
    shieldCooldown = 0;
    prevStatusKeys.clear();
    landingStatusKeys.clear();
    if (el.gameScreen && el.gameScreen.querySelectorAll) {
      el.gameScreen.querySelectorAll('.hud-status-flyer').forEach((n) => n.remove());
    }
    if (el.lowHpAlarm) el.lowHpAlarm.classList.remove('active');
    heartDamageBannerTimer = 0;
    if (el.heartDamageBanner) el.heartDamageBanner.classList.add('hidden');
    if (el.passiveCalloutBanner) el.passiveCalloutBanner.classList.add('hidden');
    renderHudHearts();
    syncToyButtonIcon();

    turboCharge = 0;
    turboReadyNotified = false;
    turboActiveTimer = 0;
    turboBonusSpawnTimer = 0;
    turboOrbs = [];
    turboDrainVfx = [];
    railChargePulseTimer = 0;
    railDrainPulseTimer = 0;
    homeFedCatMap = {};
    homeInteract = { type: 'none', timer: 0, maxTimer: 0, catId: null };
    homeParticles = [];
    hideHomeCatBubble();

    hitStopTimer = 0;
    screenFlashAlpha = 0;
    catScaleX = 1;
    catScaleY = 1;
    comboSlamTimer = 0;
    comboSlamText = '';
    afterimageAcc = 0;

    items = [];
    warnings = [];
    particles = [];
    shockwaves = [];
    afterimages = [];
    popups = [];
    passiveCallouts = [];

    el.startScreen.classList.add('hidden');
    el.gameoverModal.classList.add('hidden');
    closeWelcomeModal();
    el.gameScreen.classList.remove('hidden');
    if (el.btnPause) el.btnPause.classList.toggle('hidden', false);
    if (el.introStartOverlay) el.introStartOverlay.classList.add('hidden');
    if (el.introTrapCard) el.introTrapCard.classList.add('hidden');
    if (el.gameHud) el.gameHud.classList.remove('hidden');
    if (el.turboMeterRail) el.turboMeterRail.classList.remove('hidden');
    if (el.btnTurbo) el.btnTurbo.classList.add('hidden');
    if (el.btnLunaPush) el.btnLunaPush.classList.add('hidden');
    if (el.tamagotchiPad) el.tamagotchiPad.classList.remove('hidden');
    if (el.sprintBorder) el.sprintBorder.classList.remove('sprint-active');
    if (el.reverseBorder) el.reverseBorder.classList.remove('reverse-active');
    resizeCanvas();

    catX = viewW / 2;
    catTargetX = viewW / 2;

    syncBgmMode('normal', true);

    if (isIntroRound) {
      introStartHoldTimer = Math.max(0.2, INTRO_START_SWEEP_SEC - INTRO_PARADE_START_LEAD_SEC);
      introParadeSpawned = false;
      introPrompt0Shown = false;
      introParadePaceMult = 1.0;
      queuePhaseSweepBanners([
        { text: tr('sweep_intro_start'), sub: tr('sweep_intro_start_sub'), theme: 'start', duration: INTRO_START_SWEEP_SEC }
      ]);
    } else {
      spawnItem('chicken');
    }

    updateHud();
  }

  function triggerTurbo() {
    if (mode !== 'playing' || isPaused) return false;
    if (isIntroRound && (introStep !== 6 || introComboPhase !== 'wait_turbo')) return false;
    if (turboCharge < 100 || turboActiveTimer > 0) return false;

    const state = GameStorage.getState();
    const catStats = CAT_STATS[state.selectedCat] || CAT_STATS.milo;
    const fxColor = catStats.turboColor || '#FFD93D';
    const dur = TURBO_DURATION + (mood.turboDurationBonus || 0);

    turboCharge = 0;
    turboReadyNotified = false;
    turboActiveTimer = dur;
    turboBonusSpawnTimer = 0.20;
    giantTrapTimer = 0.85;
    comboFloodTimer = 0.05;
    lunaPushActive = false;
    lunaPushVisible = false;
    lunaPushRemaining = 0;
    lunaPushElapsed = 0;
    lunaPushTargetItem = null;
    lunaSuctionNotified = false;
    slowTimer = 0;
    stunTimer = 0;
    reverseTimer = 0;
    dizzyTimer = 0;
    pantTimer = 0;
    catStamina = 100;

    // 煤球 (Black Cat): Combo Time summons 3 Shadow Clones (6.0s life; trap kills clone instead of hurting!)
    if (state.selectedCat === 'shadow') {
      shadowClones = [
        { id: 0, offsetX: -86, alive: true, life: 6.0, maxLife: 6.0 },
        { id: 1, offsetX: 0,   alive: true, life: 6.0, maxLife: 6.0 },
        { id: 2, offsetX: 86,  alive: true, life: 6.0, maxLife: 6.0 }
      ];
      spawnPassiveCallout(tr('passive_shadow_clones'));
    } else {
      shadowClones = [];
    }

    if (el.btnTurbo) el.btnTurbo.classList.add('hidden');
    if (el.btnLunaPush) el.btnLunaPush.classList.add('hidden');
    if (el.reverseBorder) el.reverseBorder.classList.remove('reverse-active');
    hitStopTimer = 0.05;
    screenFlashAlpha = 0.48;
    screenFlashColor = fxColor;
    shakeTimer = 0.22;
    shakeIntensity = 8;
    catScaleX = 1.32;
    catScaleY = 0.74;

    // Clear old small hazards so Giant 3× Combo Traps take center stage!
    for (let i = items.length - 1; i >= 0; i--) {
      const other = items[i];
      if (isHazardDef(other.def) && !other.isGiant) {
        if (state.selectedCat === 'maine') {
          other.type = 'salmon';
          other.def = ITEM_DEFS.salmon;
        } else {
          items.splice(i, 1);
        }
      }
    }

    RetroAudio.playTurboActivate();
    vibrate([30, 20, 50]);
    if (!isIntroRound) showFlashBanner(tr('banner_combo_time'), 'pink', 2600);
    spawnShockwave(catX, getFloorY() - 28, fxColor, 118);
    spawnBurst(catX, getFloorY() - 32, ['#FFD93D', fxColor, '#FFFFFF', '#FF5BB2'], 14, true);

    if (isIntroRound && introStep === 6) {
      introComboPhase = 'active_giant';
      introComboGiantTimer = 0.35;
      introComboGiantSpawned = false;
      comboFloodTimer = 0.04;
      const st7 = introStepLoc(6);
      showIntroBanner({
        stepLabel: st7.stepLabel,
        name: st7.name,
        text: tr('intro_combo_active_text'),
        sprite: 'item_onion',
        isExplain: false
      });
      const burstLanes = [0, 1, 2, 3, 4];
      for (let k = 0; k < burstLanes.length; k++) {
        const stype = k % 2 === 0 ? 'salmon' : 'chicken';
        spawnItem(stype, getLaneX(burstLanes[k], 5), k * 24, { isBonusRain: true, speedScale: 1.05 });
      }
    }

    syncBgmMode(getDesiredPlayBgm());
    updateHud();
    return true;
  }

  function triggerLunaPush() {
    if (mode !== 'playing' || isPaused || turboActiveTimer <= 0 || !lunaPushActive || !lunaPushVisible) return false;
    let pushedAny = false;
    items.forEach((it) => {
      if (isHazardDef(it.def) && it.isGiant && !it.pushedAway) {
        it.pushedAway = true;
        it.pushVx = (it.x >= catX ? 1 : -1) * 700;
        it.pushVy = -420;
        pushedAny = true;
      }
    });
    lunaPushActive = false;
    lunaPushVisible = false;
    lunaPushRemaining = 0;
    lunaPushTargetItem = null;
    if (el.btnLunaPush) el.btnLunaPush.classList.add('hidden');
    hudCache.showLunaPush = false;
    RetroAudio.playTrapBounce();
    vibrate([25, 15, 35]);
    shakeTimer = 0.20;
    shakeIntensity = 7;
    spawnShockwave(catX, getFloorY() - 34, '#FF5BB2', 110);
    spawnPopup(catX, getFloorY() - 88, pushedAny ? tr('popup_pushed_giant') : 'PUSH!', '#FF5BB2', true, 2.2);
    return true;
  }

  function triggerToySkill() {
    if (mode !== 'playing' || isPaused || isIntroRound) return false;
    const state = GameStorage.getState();
    const eqId = state && state.toys ? state.toys.equippedToy : null;
    if (!eqId) return false;
    const uses = GameStorage.getToyUses ? GameStorage.getToyUses(eqId, state) : 0;
    if (uses <= 0) {
      showToast(tr('toast_toy_empty'), 1800);
      return false;
    }

    if (eqId === 'teaser') {
      if (toyCooldown > 0) {
        showToast(tr('toast_toy_cd', { s: Math.ceil(toyCooldown) }), 1400);
        return false;
      }
      if (turboActiveTimer > 0) {
        showToast(tr('toast_toy_combo_active'), 1400);
        return false;
      }
      const res = GameStorage.consumeEquippedToy();
      if (!res.ok) return false;
      toyCooldown = TEASER_COOLDOWN_SEC;
      turboCharge = 100;
      triggerTurbo();
      spawnPopup(catX, getFloorY() - 96, tr('popup_teaser_combo'), '#FF5BB2', true, 2.2);
      updateHud();
      return true;
    }

    if (toyCooldown > 0) return false;
    if (toyUsedThisRound) {
      showToast(tr('toast_toy_limit'), 1800);
      return false;
    }

    if (eqId === 'catnip') {
      // Eliminate the CLOSEST trap inside the straight vertical corridor above the cat
      const floorY = getFloorY();
      let bestIdx = -1;
      let bestY = -Infinity;
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (isHazardDef(it.def) && !it.pushedAway && Math.abs(it.x - catX) <= 72 && it.y > -40 && it.y < floorY + 12) {
          if (it.y > bestY) {
            bestY = it.y;
            bestIdx = i;
          }
        }
      }
      if (bestIdx < 0) {
        showToast(tr('toast_toy_no_trap'), 1600);
        return false;
      }
      const res = GameStorage.consumeEquippedToy();
      if (!res.ok) return false;
      const target = items[bestIdx];
      items.splice(bestIdx, 1);
      toyUsedThisRound = true;
      catnipBeam = { x: catX, yTop: Math.max(0, target.y), yBottom: floorY - 28, life: 0.45, maxLife: 0.45 };
      RetroAudio.playTrapBounce();
      spawnShockwave(target.x, target.y, '#34D399', 88);
      spawnBurst(target.x, target.y, ['#B8F566', '#34D399', '#FFFFFF'], 12, false);
      spawnPopup(catX, getFloorY() - 94, tr('popup_catnip_purge'), '#16A34A', true, 2.2);
      syncStartScreenUI();
      updateHud();
      return true;
    }

    if (eqId === 'silvervine') {
      // Immediately drop 3 Golden Cans!
      const res = GameStorage.consumeEquippedToy();
      if (!res.ok) return false;
      toyUsedThisRound = true;
      const lanesX = [viewW * 0.22, viewW * 0.50, viewW * 0.78];
      lanesX.forEach((lx, idx) => {
        spawnItem('golden', lx, idx * 48, { fromToy: true, noBadCan: true });
      });
      RetroAudio.playGoldenRush();
      spawnShockwave(catX, getFloorY() - 28, '#FFD93D', 112);
      spawnBurst(catX, getFloorY() - 32, ['#FFD93D', '#FF5BB2', '#FFFFFF'], 14, true);
      spawnPopup(catX, getFloorY() - 96, tr('popup_silvervine_drop'), '#D97706', true, 2.2);
      syncStartScreenUI();
      updateHud();
      return true;
    }
    return false;
  }

  function getFeverThreshold() {
    return mood.feverThreshold || BASE_FEVER_THRESHOLD;
  }

  function getRushDuration() {
    return mood.rushDuration || BASE_RUSH_DURATION;
  }

  function lerp(a, b, t) {
    return a + (b - a) * clamp(t, 0, 1);
  }

  function getTimeSpeedBoost(t) {
    if (t < 45) return 1.0;
    const tiers = 1 + Math.floor((t - 45) / 30);
    return 1 + 0.5 * tiers;
  }

  function getDifficultyParams() {
    const t = Math.max(0, survivalSec);
    const timeSpeedBoost = getTimeSpeedBoost(t);
    let level = 1;
    if (t >= 60) level = 5;
    else if (t >= 35) level = 4;
    else if (t >= 20) level = 3;
    else if (t >= 10) level = 2;

    if (t < 15) {
      const p = t / 15;
      return {
        level,
        timeSpeedBoost,
        difficultyPct: Math.round(lerp(20, 38, p)),
        interval: lerp(0.92, 0.74, p),
        speedMult: lerp(0.80, 1.04, p),
        hazardProb: lerp(0.30, 0.37, p),
        doubleWaveChance: lerp(0.08, 0.24, p),
        tripleWaveChance: 0,
        swayMult: lerp(0.9, 1.25, p),
        goldenProb: 0.132
      };
    }

    if (t < 35) {
      const p = (t - 15) / 20;
      return {
        level,
        timeSpeedBoost,
        difficultyPct: Math.round(lerp(38, 56, p)),
        interval: lerp(0.74, 0.55, p),
        speedMult: lerp(1.04, 1.40, p),
        hazardProb: lerp(0.37, 0.44, p),
        doubleWaveChance: lerp(0.24, 0.38, p),
        tripleWaveChance: 0,
        swayMult: lerp(1.25, 1.55, p),
        goldenProb: 0.156
      };
    }

    // 35s+ endless survival ramps up smoothly toward 60s+ max intensity
    const p = clamp((t - 35) / 25, 0, 1);
    return {
      level,
      timeSpeedBoost,
      difficultyPct: Math.round(lerp(56, 78, p)),
      interval: lerp(0.55, 0.42, p),
      speedMult: lerp(1.42, 1.82, p),
      hazardProb: lerp(0.44, 0.50, p),
      doubleWaveChance: lerp(0.38, 0.48, p),
      tripleWaveChance: lerp(0.00, 0.16, p),
      swayMult: lerp(1.55, 1.85, p),
      goldenProb: 0.180
    };
  }

  function pickHazardType() {
    const hr = Math.random();
    if (hr < 0.35) return 'onion';
    if (hr < 0.68) return 'chocolate';
    return 'hairball';
  }

  function pickItemType(diff) {
    const state = GameStorage.getState();
    const catStats = CAT_STATS[state.selectedCat] || CAT_STATS.milo;
    let goldenProb = diff.goldenProb + (mood.goldenChanceBonus || 0) + (catStats.goldenBonus || 0);
    if (goldenCooldown > 0 || turboCharge >= 100 || turboActiveTimer > 0) goldenProb = 0;

    const r = Math.random();
    if (r < goldenProb) {
      goldenCooldown = 4.4;
      return 'golden';
    }
    const rem = (r - goldenProb) / (1 - goldenProb);
    const hazProb = Math.min(0.68, diff.hazardProb * 0.72 * 1.08); // v12: +8% trap rate!
    if (rem < hazProb) {
      return pickHazardType();
    }
    const sr = (rem - hazProb) / (1 - hazProb);
    return sr < 0.62 ? 'chicken' : 'salmon';
  }

  function getLaneX(laneIndex, laneCount) {
    const margin = 28;
    const usable = Math.max(60, viewW - margin * 2);
    const step = usable / laneCount;
    return clamp(margin + step * (laneIndex + 0.5) + (Math.random() - 0.5) * step * 0.38, margin, viewW - margin);
  }

  function spawnItem(forcedType, forcedX, forcedDelayY, opts) {
    const isGiant = Boolean(opts && opts.isGiant);
    const isHeart = forcedType === 'heart';
    if (!isGiant && !isHeart && items.length >= MAX_ITEMS) return;
    const diff = getDifficultyParams();
    let type = forcedType || pickItemType(diff);
    if (!ITEM_DEFS[type]) type = 'onion';
    const def = ITEM_DEFS[type];
    const scale = isHeart ? 4.8 : (isGiant ? (2.6 * 3) : 2.6); // Giant traps are literally 3× food size!
    const size = isHeart ? Math.round(11 * scale) : (16 * scale);
    const margin = isGiant ? Math.min(viewW * 0.32, size * 0.5 + 10) : 28;
    const x = typeof forcedX === 'number'
      ? clamp(forcedX, margin, viewW - margin)
      : margin + Math.random() * Math.max(40, viewW - margin * 2);
    const isHazard = isHazardDef(def);
    const diveBoost = (!isGiant && (type === 'onion' || type === 'chocolate') && survivalSec >= 15) ? 1.15 : 1.0;
    const foodGlobalBoost = (!isHazard && !isHeart) ? 1.10 : 1.0; // v12: +10% global food falling speed!
    const speedScale = (opts && opts.speedScale) ? opts.speedScale : (isGiant ? 0.80 : 1.0);

    let rawSpeed;
    if (opts && typeof opts.forcedSpeed === 'number') {
      rawSpeed = opts.forcedSpeed;
    } else if (isHeart) {
      rawSpeed = def.speedMin + Math.random() * (def.speedMax - def.speedMin);
    } else if (type === 'golden' || type === 'bad_can') {
      // Non-repeating 4 speed tiers so every Golden Can & Bad Can drops at a noticeably different speed!
      let tier = Math.floor(Math.random() * 4);
      if (tier === lastGoldenSpeedTier) tier = (tier + 1 + Math.floor(Math.random() * 3)) % 4;
      lastGoldenSpeedTier = tier;
      const span = def.speedMax - def.speedMin;
      const seg = span / 4;
      rawSpeed = def.speedMin + tier * seg + Math.random() * seg;
    } else if (!isHazard) {
      // Varied 3 speed bands for snacks (slow / normal / fast)
      const band = Math.floor(Math.random() * 3);
      const span = def.speedMax - def.speedMin;
      const seg = span / 3;
      rawSpeed = def.speedMin + band * seg + Math.random() * seg;
    } else {
      rawSpeed = def.speedMin + Math.random() * (def.speedMax - def.speedMin);
    }

    const baseSpeed = isHeart ? (rawSpeed * speedScale) : (rawSpeed * diveBoost * speedScale * foodGlobalBoost);
    const speedRatio = (!isHazard && !isHeart)
      ? clamp((rawSpeed - def.speedMin) / Math.max(1, def.speedMax - def.speedMin), 0, 1)
      : 0;
    const speedScoreMult = (!isHazard && !isHeart) ? (1 + speedRatio * 1.0) : 1.0;

    const rawWobbleAmp = (isHeart || isGiant)
      ? (isHeart ? 0 : 4)
      : (type === 'hairball'
        ? Math.min(34, 18 * diff.swayMult)
        : (type === 'golden' || type === 'bad_can' ? 4 : (isHazard ? Math.min(22, 11 * diff.swayMult) : 5)));
    const isIntroParadeItem = Boolean(opts && typeof opts.introQueueStep === 'number' && opts.introQueueStep >= 0);
    const wobbleAmp = isIntroParadeItem ? Math.min(4, rawWobbleAmp) : rawWobbleAmp;
    const vx = (type === 'golden' || type === 'bad_can')
      ? ((Math.random() < 0.5 ? -1 : 1) * (155 + Math.random() * 55))
      : 0;

    items.push({
      type,
      def,
      x,
      y: -size * 0.65 - (forcedDelayY || 0),
      vx,
      size,
      scale,
      isGiant,
      baseSpeed,
      speedRatio,
      speedScoreMult,
      wobblePhase: Math.random() * Math.PI * 2,
      wobbleAmp,
      isBonusRain: Boolean(opts && opts.isBonusRain),
      introTag: (opts && opts.introTag) || '',
      introQueueStep: (opts && typeof opts.introQueueStep === 'number') ? opts.introQueueStep : -1,
      introExactSpeed: (opts && typeof opts.introExactSpeed === 'number') ? opts.introExactSpeed : null,
      introOffsetX: (opts && typeof opts.introOffsetX === 'number') ? opts.introOffsetX : 0,
      pushedAway: false,
      pushVx: 0,
      pushVy: 0,
      pushRot: 0,
      lunaPushOffered: false,
      mochiChecked: false,
      mochiTransformed: false
    });

    if (isHeart) {
      warnings.push({ x, life: 0.50, maxLife: 0.50, kind: 'heart' });
    } else if (isGiant) {
      warnings.push({ x, life: 0.55, maxLife: 0.55, kind: 'giant' });
    } else if (isHazard && (survivalSec >= 10 || baseSpeed > 220)) {
      warnings.push({ x, life: 0.34, maxLife: 0.34, kind: 'warn' });
    }

    // Rule: Every 2 natural Golden Cans drops 1 spoiled Bad Can trap with the same moving glide!
    if (type === 'golden' && !isIntroRound && !(opts && opts.fromToy) && !(opts && opts.noBadCan)) {
      goldenSpawnedCount += 1;
      if (goldenSpawnedCount % 2 === 0) {
        const badX = clamp(x + (x > viewW / 2 ? -110 : 110), 36, viewW - 36);
        spawnItem('bad_can', badX, 85, { noBadCan: true });
      }
    }
  }

  function spawnSnackCurtain(count) {
    const total = Math.max(3, Math.min(6, count || 5));
    const margin = 28;
    const usable = Math.max(60, viewW - margin * 2);
    for (let i = 0; i < total; i++) {
      if (items.length >= MAX_ITEMS) break;
      const frac = total > 1 ? i / (total - 1) : 0.5;
      const x = margin + frac * usable;
      const arcDelay = Math.abs(frac - 0.5) * 70;
      const type = i % 2 === 0 ? 'salmon' : 'chicken';
      spawnItem(type, x, arcDelay, { isBonusRain: true, speedScale: 0.85 });
    }
  }

  function spawnShockwave(x, y, color, maxR) {
    shockwaves.push({
      x,
      y,
      r: 8,
      maxR: maxR || 58,
      life: 0.34,
      maxLife: 0.34,
      color
    });
  }

  function spawnBurst(x, y, colors, count, includeHearts) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const spd = 80 + Math.random() * 190;
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 80,
        life: 0.45 + Math.random() * 0.4,
        maxLife: 0.85,
        size: 5 + Math.floor(Math.random() * 5),
        color: colors[i % colors.length],
        sprite: (includeHearts && i % 3 === 0) ? (i % 6 === 0 ? 'icon_heart' : 'icon_star') : null
      });
    }
  }

  function spawnPopup(x, y, text, color, big, customLife, isScore) {
    // ALL gameplay pop-out text stays >= 2.0 seconds!
    const life = Math.max(2.0, typeof customLife === 'number' ? customLife : 2.15);
    const scoreFlag = Boolean(isScore);
    let safeY = y;

    // Non-score effect texts NEVER overlap each other or the center passive/flash banner bands!
    if (!scoreFlag) {
      const floorY = getFloorY();
      const minY = 104;
      const maxY = Math.max(minY + 32, floorY - 64);
      const passiveLo = viewH * 0.34;
      const passiveHi = viewH * 0.56;
      const flashLo = viewH * 0.17;
      const flashHi = viewH * 0.29;
      safeY = clamp(safeY, minY, maxY);

      const collides = (cy) => {
        if (cy > flashLo && cy < flashHi) return true;
        if (cy > passiveLo && cy < passiveHi) return true;
        return popups.some((p) => !p.isScore && Math.abs(p.y - cy) < 32);
      };

      if (collides(safeY)) {
        let resolved = false;
        for (let step = 1; step <= 14; step++) {
          const down = safeY + step * 34;
          if (down <= maxY && !collides(down)) { safeY = down; resolved = true; break; }
          const up = safeY - step * 34;
          if (up >= minY && !collides(up)) { safeY = up; resolved = true; break; }
        }
        if (!resolved) {
          safeY = safeY >= viewH * 0.44 ? maxY : minY;
        }
      }
    }

    if (popups.length >= MAX_POPUPS) {
      popups.shift();
    }
    popups.push({
      x: clamp(x, 60, viewW - 60),
      y: safeY,
      text,
      color,
      big: Boolean(big),
      isScore: scoreFlag,
      life,
      maxLife: life
    });
  }

  function spawnPassiveCallout(skillName) {
    const cleanSkill = String(skillName || tr('passive_default_skill')).trim();
    passiveBannerSkill = cleanSkill;
    passiveBannerTimer = 2.2;
    if (el.passiveCalloutSkill) {
      el.passiveCalloutSkill.textContent = cleanSkill;
      if (el.passiveCalloutSkill.classList) {
        el.passiveCalloutSkill.classList.toggle('long-skill', isEnLang() ? cleanSkill.length >= 11 : cleanSkill.length >= 6);
      }
    }
    if (el.passiveCalloutBanner) {
      el.passiveCalloutBanner.classList.remove('hidden');
      try {
        el.passiveCalloutBanner.style.animation = 'none';
        void el.passiveCalloutBanner.offsetWidth;
        el.passiveCalloutBanner.style.animation = '';
      } catch (_e) {}
    }
    if (passiveCallouts.length >= 2) {
      passiveCallouts.shift();
    }
    passiveCallouts.push({
      skillName: cleanSkill,
      title: cleanSkill,
      sub: tr('passive_sub'),
      detail: cleanSkill,
      life: 2.2,
      maxLife: 2.2
    });
  }

  function getMiloFatStage(snacks) {
    let stage = 0;
    for (let i = 0; i < MILO_FAT_STAGES.length; i++) {
      if (snacks >= MILO_FAT_STAGES[i].snacks) stage = i + 1;
    }
    return stage;
  }

  function vibrate(pattern) {
    try {
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(pattern);
      }
    } catch (_e) {}
  }

  function getFloorY() {
    return viewH >= 680 ? viewH - 112 : viewH - 96;
  }

  function getCatRect() {
    const scale = 3.2;
    const drawW = 18 * scale;
    const drawH = 18 * scale;
    const footY = getFloorY();
    return {
      cx: catX,
      drawX: catX - drawW / 2,
      drawY: footY - drawH + 2,
      drawW,
      drawH,
      scale,
      footY
    };
  }

  function computeSnackPoints(itemType, item) {
    const state = GameStorage.getState();
    const catStats = CAT_STATS[state.selectedCat] || CAT_STATS.milo;
    const base = ITEM_DEFS[itemType].baseScore;

    let moodMult = 1.0;
    if (mood.allSnackMult) moodMult *= mood.allSnackMult;
    if (itemType === 'salmon' && mood.salmonMult) moodMult *= mood.salmonMult;
    if (itemType === 'chicken' && mood.chickenMult) moodMult *= mood.chickenMult;
    if (mood.fastBonusExtra && item && (item.speedRatio || 0) >= 0.65) {
      moodMult *= (1 + mood.fastBonusExtra);
    }

    const baseMult = isFever ? 2.0 : 1.0;
    const miloBonus = (catStats.comboExtraMult > 0 && combo >= 2) ? catStats.comboExtraMult : 0;
    const turboScoreMult = turboActiveTimer > 0
      ? (catStats.turboScoreMult || 1.5)
      : 1.0;
    const skillScoreMult = 1 + (activeSkills.scoreBonusPct || 0) / 100;
    const speedScoreMult = (item && typeof item.speedScoreMult === 'number') ? item.speedScoreMult : 1.0;
    const toyScoreMult = toyScoreBoostTimer > 0 ? 1.5 : 1.0;
    const totalMult = (baseMult + miloBonus) * turboScoreMult * skillScoreMult * speedScoreMult * toyScoreMult;

    return Math.round(base * moodMult * totalMult);
  }

  function getTurboRailTargetPoint(pctOverride) {
    const pct = clamp(typeof pctOverride === 'number' ? pctOverride : turboCharge, 0, 100) / 100;
    if (el.turboMeterRail && el.gameCanvas && el.turboMeterRail.getBoundingClientRect && el.gameCanvas.getBoundingClientRect) {
      const rRect = el.turboMeterRail.getBoundingClientRect();
      const cRect = el.gameCanvas.getBoundingClientRect();
      if (rRect.width > 0 && rRect.height > 0 && cRect.width > 0 && cRect.height > 0) {
        const tx = (rRect.left + rRect.width * 0.5) - cRect.left;
        const ty = (rRect.bottom - 18) - Math.max(0, rRect.height - 36) * pct - cRect.top;
        return { x: clamp(tx, 24, viewW - 10), y: clamp(ty, 48, viewH - 48) };
      }
    }
    return { x: viewW - 24, y: viewH * 0.5 - (pct - 0.5) * 140 };
  }

  function spawnTurboDrainVfx(prevPct, nextPct, didDrain) {
    const origin = getTurboRailTargetPoint(prevPct);
    const dest = getTurboRailTargetPoint(nextPct);
    const count = didDrain ? 8 : 4;
    for (let i = 0; i < count; i++) {
      const ang = Math.PI * 0.65 + (Math.random() - 0.5) * 1.45;
      const spd = 95 + Math.random() * 145;
      turboDrainVfx.push({
        kind: i === 0 ? 'streak' : 'shard',
        x: origin.x,
        y: origin.y,
        x0: origin.x,
        y0: origin.y,
        yEnd: Math.max(origin.y + 38, dest.y + 24),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        size: 5 + Math.random() * 5,
        color: i % 2 === 0 ? '#84CC16' : '#A855F7',
        life: i === 0 ? 0.48 : (0.52 + Math.random() * 0.25),
        maxLife: i === 0 ? 0.48 : 0.77
      });
    }
    spawnShockwave(origin.x, origin.y, '#7C3AED', didDrain ? 68 : 42);
  }

  function addTurboCharge(amount, fromX, fromY, opts) {
    if (turboActiveTimer > 0) return;
    const skipSkillMult = Boolean(opts && opts.skipSkillMult);
    const suppressToast = Boolean(opts && opts.suppressToast);
    const moodTurboMult = 1 + (mood.turboGainBonusPct || 0) / 100;
    const mult = skipSkillMult ? 1 : ((1 + (activeSkills.turboChargeBonusPct || 0) / 100) * moodTurboMult);
    const gained = amount * mult;
    turboCharge = Math.min(100, turboCharge + gained);
    if (turboCharge >= 99.5) turboCharge = 100;
    railChargePulseTimer = 0.42;

    if (gained > 0 && turboOrbs.length < 18) {
      const sx = typeof fromX === 'number' ? fromX : catX;
      const sy = typeof fromY === 'number' ? fromY : (getFloorY() - 32);
      const target = getTurboRailTargetPoint(turboCharge);
      const cometSpecs = [
        { isMain: true, dur: 0.56, arcX: -72, arcY: -128, delay: 0 },
        { isMain: false, dur: 0.62, arcX: -32, arcY: -165, delay: 0.05 },
        { isMain: false, dur: 0.50, arcX: -108, arcY: -86, delay: 0.09 }
      ];
      cometSpecs.forEach((sp) => {
        turboOrbs.push({
          x0: sx,
          y0: sy,
          cx: clamp((sx + target.x) * 0.5 + sp.arcX, 24, viewW - 24),
          cy: clamp((sy + target.y) * 0.5 + sp.arcY, 36, viewH - 36),
          tx: target.x,
          ty: target.y,
          x: sx,
          y: sy,
          t: -sp.delay,
          dur: sp.dur,
          trail: [],
          isMain: sp.isMain
        });
      });
    }

    if (turboCharge >= 100 && !turboReadyNotified && !suppressToast) {
      turboReadyNotified = true;
      RetroAudio.playTurboReady();
      showToast(tr('toast_turbo_ready'), 2200);
    }
  }

  function triggerComboCalmBreak(hitX, hitY) {
    const hadHype = combo >= 3 || isFever || turboActiveTimer > 0;
    const prevCombo = combo;
    combo = 0;
    comboTimer = 0;
    isFever = false;
    rushTimer = 0;
    comboSlamTimer = 0;
    comboSlamText = '';
    comboFloodTimer = 0.45;
    comboFloodBurstCount = 0;
    afterimages = [];
    currentChickenStreak = 0;
    items.forEach((other) => {
      other.isDrifting = false;
      other.driftDir = 0;
    });
    if (el.gameScreen) {
      const activeBanner = el.gameScreen.querySelector('.flash-banner');
      if (activeBanner) activeBanner.remove();
    }
    if (hadHype) {
      calmSnapTimer = 1.1;
      hitStopTimer = 0.055;
      syncBgmMode('normal');
      if (calmSnapTimeoutId) clearTimeout(calmSnapTimeoutId);
      calmSnapTimeoutId = setTimeout(() => {
        calmSnapTimeoutId = null;
        if (mode === 'playing' && RetroAudio.playCalmSnap) RetroAudio.playCalmSnap();
      }, 140);
      spawnPopup(
        hitX,
        hitY - 34,
        prevCombo >= 3 ? tr('popup_combo_break', { n: prevCombo }) : tr('popup_calm'),
        '#475569',
        false
      );
    }
  }

  function showHeartDamageFeedback(dmg, remainingHp, isMochiCrit, absorbedByExtra) {
    if (el.heartDamageBanner) {
      if (el.heartDmgIcon && global.PixelSprites) {
        const useHalf = !Number.isInteger(remainingHp) && remainingHp > 0;
        PixelSprites.renderToCanvas(el.heartDmgIcon, useHalf ? 'icon_heart_half' : 'icon_heart', 2);
      }
      if (el.heartDmgDelta) {
        el.heartDmgDelta.textContent = `-${formatHp(dmg)}${isMochiCrit ? tr('dmg_crit_suffix') : ''}`;
      }
      if (el.heartDmgSub) {
        let subText = '';
        if (remainingHp <= 0) {
          subText = tr('dmg_sub_zero');
        } else if (absorbedByExtra && isMochiCrit) {
          subText = tr('dmg_sub_blue');
        } else if (remainingHp <= 1) {
          subText = tr('dmg_sub_left', { n: formatHp(remainingHp) });
        } else if (isMochiCrit) {
          subText = tr('dmg_sub_mochi');
        }
        el.heartDmgSub.textContent = subText;
        el.heartDmgSub.classList.toggle('hidden', !subText);
      }
      el.heartDamageBanner.classList.remove('hidden');
      heartDamageBannerTimer = 0.95;
    }

    if (el.hudHearts) {
      el.hudHearts.classList.remove('hud-hearts-hit');
      // Force reflow so rapid consecutive hits replay shake cleanly
      void el.hudHearts.offsetWidth;
      el.hudHearts.classList.add('hud-hearts-hit');
    }
  }

  function applyHeartDamage(hitX, hitY, forceDmg) {
    trapsHitThisRound += 1;
    const state = GameStorage.getState();
    const catStats = CAT_STATS[state.selectedCat] || CAT_STATS.milo;
    const isMochiCrit = typeof forceDmg === 'number'
      ? forceDmg >= 1.5
      : ((catStats.extraHalfHeartChance || 0) > 0 && Math.random() < catStats.extraHalfHeartChance);
    const dmg = typeof forceDmg === 'number' ? forceDmg : (isMochiCrit ? 1.5 : 1.0);

    screenFlashColor = '#EF4444';
    screenFlashAlpha = Math.max(screenFlashAlpha, isMochiCrit ? 0.32 : 0.24);
    shakeTimer = Math.max(shakeTimer, 0.22);
    shakeIntensity = Math.max(shakeIntensity, isMochiCrit ? 9 : 7);
    hitStopTimer = Math.max(hitStopTimer, 0.03);

    if (extraHp > 0) {
      const absorbed = Math.min(extraHp, dmg);
      extraHp = Math.max(0, Math.round((extraHp - absorbed) * 2) / 2);
      const remDmg = Math.max(0, Math.round((dmg - absorbed) * 2) / 2);
      if (remDmg <= 0) {
        renderHudHearts();
        spawnPopup(hitX, hitY - 40, tr('popup_blue_absorbed', { n: formatHp(absorbed) }), '#0284C7', true, 2.0);
        return false;
      }
      const prevHp = hp;
      hp = Math.max(0, Math.round((hp - remDmg) * 2) / 2);
      renderHudHearts(prevHp);
      showHeartDamageFeedback(remDmg, hp, isMochiCrit, true);
      if (hp <= 0) {
        endRound();
        return true;
      }
      return false;
    }

    const prevHp = hp;
    hp = Math.max(0, Math.round((hp - dmg) * 2) / 2);
    renderHudHearts(prevHp);
    showHeartDamageFeedback(dmg, hp, isMochiCrit, false);
    if (hp <= 0) {
      endRound();
      return true;
    }
    return false;
  }

  function drainOneGoldenCanTurbo(stateObj, hitX, hitY) {
    const drainAmt = (stateObj && stateObj.selectedCat === 'shadow')
      ? 50
      : ((stateObj && stateObj.selectedCat === 'maine') ? (100 / getMaineRequiredCans()) : (ITEM_DEFS.golden.turboGain || 34));
    const prevCharge = turboCharge;
    const drained = Math.min(turboCharge, drainAmt);
    turboCharge = Math.max(0, turboCharge - drainAmt);
    if (turboCharge < 100) turboReadyNotified = false;
    railDrainPulseTimer = 0.65;
    if (drained > 0) railChargePulseTimer = 0;
    spawnTurboDrainVfx(prevCharge, turboCharge, drained > 0);
    return { drainAmt, drained, prevCharge, nextCharge: turboCharge };
  }

  function handleCatch(item) {
    const state = GameStorage.getState();
    const catStats = CAT_STATS[state.selectedCat] || CAT_STATS.milo;
    const type = item.type;

    if (type === 'heart') {
      hp = Math.min(maxBaseHp, Math.round((hp + 1) * 2) / 2);
      if (hp > 1) {
        wasLowHpForHeart = false;
        heartSpawnTimer = 0;
      }
      renderHudHearts();
      updateHud();
      RetroAudio.playGoldenRush();
      vibrate([20, 15, 30]);
      happyTimer = 0.45;
      catScaleX = 1.3;
      catScaleY = 0.78;
      screenFlashAlpha = 0.32;
      screenFlashColor = '#FF5BB2';
      spawnShockwave(item.x, item.y, '#FF5BB2', 78);
      spawnBurst(item.x, item.y, ['#FF5BB2', '#FFD93D', '#FFFFFF'], 12, true);
      spawnPopup(item.x, item.y - 20, tr('popup_heal'), '#E11D48', true, 2.2);
      return;
    }

    if (type === 'chicken' || type === 'salmon' || type === 'golden') {
      const wasFever = isFever;
      combo += 1;
      if (combo > maxCombo) maxCombo = combo;
      isFever = combo >= getFeverThreshold();
      const extraCT = (catStats.extraComboTime || 0) + (activeSkills.comboTimeBonus || 0) + (mood.comboTimeExtra || 0);
      comboMaxTime = (turboActiveTimer > 0 ? COMBO_TIME_BOOST : COMBO_TIME_BASE) + extraCT;
      comboTimer = comboMaxTime;
      happyTimer = 0.28;

      catScaleX = 1.24;
      catScaleY = 0.80;

      // 布丁 (Orange Cat) 3 very distinct fat/slowdown stages (5 / 11 / 18 snacks: -63% / -68% / -73%, width 1.35 / 1.68 / 2.05)
      // Works continuously OUTSIDE & INSIDE Combo Time; during tutorial Step 8 waits for INTRO_PASSIVE_SNACK_TARGET (7) snacks!
      if (isIntroRound && introStep === 7 && introPassivePhase === 'eat') {
        miloSnacksEaten += 1;
        if (miloSnacksEaten >= INTRO_PASSIVE_SNACK_TARGET) {
          // v23/v26: Visibly fatten 布丁 to stage 2 after eating 7 snacks, blink 3 times, and pause 2.4s BEFORE popping Step 8 explain!
          miloFatStage = 2;
          const stInfo = MILO_FAT_STAGES[miloFatStage - 1];
          catBlinkTimer = INTRO_CAT_BLINK_DURATION;
          catScaleX = 1.65;
          catScaleY = 0.68;
          spawnPassiveCallout(tr('passive_milo_fat'));
          spawnPopup(catX, getFloorY() - 96, tr('popup_fat_slow', { pct: stInfo.slowPct }), '#C2410C', true, 2.2);
          RetroAudio.playTrapBounce();
          spawnShockwave(catX, getFloorY() - 28, '#FFD93D', 92);
          spawnBurst(catX, getFloorY() - 28, ['#FFD93D', '#FF9F43', '#FFFFFF'], 12, false);
          introPassivePhase = 'blink';
          introPassiveTimer = INTRO_PASSIVE_BLINK_WAIT;
          const st8 = introStepLoc(7);
          showIntroBanner({
            stepLabel: (st8 && st8.stepLabel) || tr('intro_step_default'),
            name: tr('intro_milo_fat_title'),
            text: tr('intro_milo_fat_text'),
            sprite: 'milo_happy',
            isExplain: false
          });
          for (let i = items.length - 1; i >= 0; i--) {
            if (items[i] !== item) items.splice(i, 1);
          }
          return;
        }
      } else if (state.selectedCat === 'milo' && !isIntroRound) {
        miloSnacksEaten += 1;
        const newStage = getMiloFatStage(miloSnacksEaten);
        if (newStage > miloFatStage) {
          miloFatStage = newStage;
          const stInfo = MILO_FAT_STAGES[newStage - 1];
          catScaleX = 1.48;
          catScaleY = 0.72;
          spawnPassiveCallout(tr('passive_milo_fat'));
          spawnPopup(catX, getFloorY() - 96, tr('popup_fat_slow', { pct: stInfo.slowPct }), '#C2410C', true, 2.2);
        }
      }

      if (type === 'chicken') {
        currentChickenStreak += 1;
        if (currentChickenStreak > maxChickenStreak) {
          maxChickenStreak = currentChickenStreak;
        }
      }

      const gained = computeSnackPoints(type, item);
      score += gained;
      const fastSuffix = (!isHazardDef(item.def) && (item.speedRatio || 0) >= 0.65) ? '💨' : '';

      // Tutorial Step 1: Catching a snack opens centered icon lesson 1 (dual icons!)
      if (isIntroRound && introStep === 0 && (type === 'chicken' || type === 'salmon')) {
        RetroAudio.playCatch(combo);
        const st1 = introStepLoc(0);
        introStep = 1;
        introStepElapsed = 0;
        introExplainTimer = INTRO_EXPLAIN_DURATION;
        showIntroBanner({
          stepLabel: st1.stepLabel,
          name: st1.name,
          explainLines: st1.explainLines,
          text: st1.explain,
          sprite: st1.sprite,
          sprite2: st1.sprite2 || null,
          isExplain: true
        });
        for (let i = items.length - 1; i >= 0; i--) {
          if (items[i] !== item && (items[i].type === 'chicken' || items[i].type === 'salmon')) {
            items.splice(i, 1);
          }
        }
        spawnPopup(item.x, item.y - 12, `+${gained}${fastSuffix}`, '#16A34A', true, 2.2, true);
        return;
      }

      // ONLY Golden Can charges Turbo! 煤球 auto-triggers Combo on 2 cans; 毛毛 needs 3 + maineImmuneCount cans; others take 3 cans!
      if (type === 'golden') {
        const isKuro = state.selectedCat === 'shadow';
        const isMaine = state.selectedCat === 'maine';
        const maineReq = isMaine ? getMaineRequiredCans() : 3;
        const gainAmt = isIntroRound ? 100 : (isKuro ? 50 : (isMaine ? (100 / maineReq) : (ITEM_DEFS.golden.turboGain || 34)));
        const willAutoCombo = !isIntroRound && isKuro && (turboCharge + gainAmt >= 100) && turboActiveTimer <= 0;
        addTurboCharge(gainAmt, item.x, item.y, {
          skipSkillMult: (isKuro || isMaine) && !isIntroRound,
          suppressToast: willAutoCombo || isIntroRound
        });
        hitStopTimer = 0.045;
        screenFlashAlpha = 0.42;
        screenFlashColor = '#FFD93D';
        shakeTimer = 0.18;
        shakeIntensity = 6;
        RetroAudio.playGoldenRush();
        vibrate([25, 20, 40]);
        const maineStepLabel = (isMaine && !isIntroRound && turboCharge < 100)
          ? ` ⚡${Math.min(maineReq, Math.round((turboCharge / 100) * maineReq))}/${maineReq}`
          : '';
        spawnPopup(
          item.x,
          item.y - 18,
          willAutoCombo
            ? tr('popup_kuro_auto')
            : (turboCharge >= 100 ? tr('popup_turbo_full') : (isKuro ? `+${gained}${fastSuffix} ⚡1/2` : `+${gained}${fastSuffix}${maineStepLabel}`)),
          '#D97706',
          true,
          2.2,
          !willAutoCombo && turboCharge < 100
        );
        spawnShockwave(item.x, item.y, '#FFD93D', 92);
        spawnBurst(item.x, item.y, ['#FFD93D', '#FF5BB2', '#FFFFFF'], 12, true);

        if (willAutoCombo) {
          spawnPassiveCallout(tr('passive_kuro_auto'));
          triggerTurbo();
        }

        if (isIntroRound && introStep === 4) {
          const st5 = introStepLoc(4);
          introStep = 5;
          introStepElapsed = 0;
          introExplainTimer = INTRO_EXPLAIN_DURATION;
          showIntroBanner({
            stepLabel: st5.stepLabel,
            name: st5.name,
            explainLines: st5.explainLines,
            text: st5.explain,
            sprite: st5.sprite,
            isExplain: true
          });
          for (let i = items.length - 1; i >= 0; i--) {
            if (items[i] !== item && items[i].type === 'golden') items.splice(i, 1);
          }
          updateHud();
        }
      } else {
        RetroAudio.playCatch(combo);
        vibrate(12);
        spawnPopup(
          item.x,
          item.y - 10,
          `+${gained}${fastSuffix}`,
          turboActiveTimer > 0 ? '#16A34A' : (isFever ? '#FF5BB2' : (type === 'salmon' ? '#FF6F7D' : '#1A1A1A')),
          isFever || type === 'salmon' || turboActiveTimer > 0 || fastSuffix !== '',
          undefined,
          true
        );
        spawnShockwave(item.x, item.y, type === 'salmon' ? '#FF5BB2' : '#FFD93D', turboActiveTimer > 0 ? 58 : 40);
        spawnBurst(
          item.x,
          item.y,
          type === 'salmon' ? ['#FF6F7D', '#FF5BB2', '#FFF1B5'] : ['#FFD93D', '#FF9F43', '#FFFFFF'],
          turboActiveTimer > 0 ? 9 : 5,
          true
        );
      }

      const milestoneText = getComboMilestoneText(combo);
      if (milestoneText && (turboActiveTimer > 0 || combo >= 50)) {
        RetroAudio.playComboMilestone();
        comboSlamText = milestoneText;
        comboSlamColor = combo >= 20 ? '#B8F566' : '#FF5BB2';
        comboSlamTimer = 1.05;
        if (turboActiveTimer > 0) spawnSnackCurtain(5);
      } else if (turboActiveTimer > 0 && combo >= 3) {
        comboSlamText = `${combo} HIT!`;
        comboSlamColor = '#FFD93D';
        comboSlamTimer = 0.45;
      }

      if (!wasFever && isFever && turboActiveTimer > 0) {
        RetroAudio.playFeverEnter();
        showFlashBanner('🔥 FEVER ×2！', 'pink');
      }
      return;
    }

    // Individual Trap Tutorial Lessons (Steps 2/8 onion, 3/8 chocolate, 4/8 hairball, 6/8 bad_can — instant popup first, then live 2s buff demo!)
    if (isIntroRound && (introStep === 1 || introStep === 2 || introStep === 3 || introStep === 5) && isHazardDef(item.def)) {
      if (introExplainTimer > 0) return;
      const expectedStepObj = introStepLoc(introStep);
      if (type === expectedStepObj.targetType) {
        RetroAudio.playTrapHit(type);
        let drained = 0;
        if (type === 'bad_can') {
          // v23: Drain runs live in advanceIntroExplain() right after reading explain modal
        }
        const hitLabel = type === 'onion'
          ? tr('hit_onion')
          : (type === 'chocolate'
            ? tr('hit_choco')
            : (type === 'hairball'
              ? tr('hit_hairball')
              : tr('hit_badcan')));
        spawnPopup(item.x, Math.min(item.y - 14, getFloorY() - 128), hitLabel, '#E11D48', true, 1.8);
        shakeTimer = 0.22;
        shakeIntensity = 7;
        vibrate([30, 20, 30]);
        spawnShockwave(item.x, item.y, '#FF5BB2', 74);
        spawnBurst(item.x, item.y, ['#FFD93D', '#FF5BB2', '#FFFFFF'], 10, false);

        introPendingTrapBuff = type;
        introPendingTrapStepObj = expectedStepObj;
        introTrapDemoStepIdx = -1;
        introTrapDemoTimer = 0;
        introStep = introStep + 1;
        introStepElapsed = 0;
        introExplainTimer = INTRO_EXPLAIN_DURATION;
        showIntroBanner({
          stepLabel: expectedStepObj.stepLabel,
          name: expectedStepObj.name,
          explainLines: expectedStepObj.explainLines,
          text: expectedStepObj.explain,
          sprite: expectedStepObj.sprite,
          isExplain: true
        });
        for (let i = items.length - 1; i >= 0; i--) {
          if (items[i] !== item && isHazardDef(items[i].def) && !(typeof items[i].introQueueStep === 'number' && items[i].introQueueStep >= introStep)) {
            items.splice(i, 1);
          }
        }
        updateHud();
        return;
      }
      return;
    }

    // v25: Tutorial Step 7 (COMBO TIME) forced 3× Giant Trap collision — end COMBO TIME & pop explain modal immediately!
    if (isIntroRound && introStep === 6 && introComboPhase === 'active_giant' && isHazardDef(item.def) && item.isGiant) {
      if (introExplainTimer > 0) return;
      RetroAudio.playTrapHit(type);
      turboActiveTimer = 0;
      shadowClones = [];
      calmSnapTimer = 0.65;
      shakeTimer = 0.28;
      shakeIntensity = 9;
      screenFlashAlpha = 0.40;
      screenFlashColor = '#FFD93D';
      vibrate([35, 20, 35]);
      spawnPopup(item.x, Math.min(item.y - 20, getFloorY() - 128), tr('popup_combo_ended'), '#D97706', true, 2.2);
      spawnShockwave(item.x, item.y, '#FFD93D', 96);
      spawnBurst(item.x, item.y, ['#FFD93D', '#FF5BB2', '#FFFFFF'], 12, false);

      introComboPhase = 'done';
      introStep = 7;
      introStepElapsed = 0;
      introExplainTimer = INTRO_EXPLAIN_DURATION;
      const st7 = introStepLoc(6);
      showIntroBanner({
        stepLabel: st7.stepLabel,
        name: st7.name,
        explainLines: st7.explainLines,
        text: st7.explain,
        sprite: st7.sprite,
        sprite2: 'item_onion',
        isExplain: true
      });
      for (let i = items.length - 1; i >= 0; i--) {
        if (items[i] !== item && isHazardDef(items[i].def)) items.splice(i, 1);
      }
      syncBgmMode(getDesiredPlayBgm());
      updateHud();
      return;
    }

    // Active Toy Skill Shield (legacy guard if ever set)
    if (toyShieldTimer > 0) {
      RetroAudio.playShieldBlock();
      vibrate([20, 15, 25]);
      spawnPopup(item.x, item.y - 14, tr('popup_toy_invuln'), '#D97706', true, 2.2);
      spawnShockwave(catX, getFloorY() - 28, '#FFD93D', 86);
      spawnBurst(item.x, item.y, ['#FFD93D', '#38BDF8', '#FFFFFF'], 12, false);
      return;
    }

    // SR/SSR Cosmetic Skill: Auto-Regenerating Shield absorbs ANY trap!
    if (shieldActive) {
      shieldActive = false;
      shieldCooldown = activeSkills.shieldIntervalSec || 9.0;
      RetroAudio.playShieldBlock();
      vibrate([20, 15, 25]);
      spawnPopup(item.x, item.y - 14, tr('popup_shield_block'), '#0284C7', true, 2.2);
      spawnShockwave(catX, getFloorY() - 28, '#38BDF8', 84);
      spawnBurst(item.x, item.y, ['#38BDF8', '#FFD93D', '#FFFFFF'], 12, false);
      return;
    }

    // 毛毛 (Long-Haired Grey British Shorthair) passive: 50% FULL Trap Immunity INCLUDING Giant 3× Traps!
    // v17/v22: Each immunity costs +1 extra Golden Can to enter Combo (capped at 6 cans max).
    if ((catStats.trapImmuneChance || 0) > 0 && Math.random() < catStats.trapImmuneChance) {
      const prevReq = getMaineRequiredCans();
      if (prevReq < 6) {
        maineImmuneCount += 1;
      }
      const nextReq = getMaineRequiredCans();
      if (nextReq > prevReq && turboActiveTimer <= 0 && turboCharge > 0) {
        turboCharge = Math.min(99, turboCharge * (prevReq / nextReq));
        if (turboCharge < 100) turboReadyNotified = false;
        railChargePulseTimer = 0.34;
      }
      RetroAudio.playShieldBlock();
      vibrate(18);
      spawnPassiveCallout(tr('passive_maine_immune'));
      spawnPopup(
        item.x,
        item.y - 14,
        nextReq >= 6 ? tr('popup_maine_immune_max') : tr('popup_maine_immune_next', { n: nextReq }),
        '#64748B',
        true,
        2.2
      );
      spawnShockwave(catX, getFloorY() - 28, '#CDD5E1', 78);
      spawnBurst(item.x, item.y, ['#CDD5E1', '#FFD93D', '#FFFFFF'], 10, false);
      updateHud();
      return;
    }

    // Trap Hit! Play loud punchy trap SFX FIRST on frame 0 so BGM ducks immediately!
    RetroAudio.playTrapHit(type);

    // During COMBO TIME (turboActiveTimer > 0):
    // - 雪球 hitting a sucked Giant 3× Trap suffers +25% penalty + debuff + LOSES 1 HEART!
    // - All other cats end Combo Time cleanly (no heart loss).
    if (turboActiveTimer > 0) {
      if (state.selectedCat === 'luna' && item.isGiant) {
        turboActiveTimer = 0;
        lunaPushActive = false;
        lunaPushVisible = false;
        lunaPushRemaining = 0;
        lunaPushTargetItem = null;
        if (el.btnLunaPush) el.btnLunaPush.classList.add('hidden');
        hudCache.showLunaPush = false;
        triggerComboCalmBreak(item.x, item.y);

        const basePen = (type === 'chocolate' || type === 'bad_can') ? 30 : (type === 'onion' ? 25 : 15);
        const pMult = (catStats.hazardPenaltyMult || 1.0) * (1 - (activeSkills.hazardDmgReducePct || 0) / 100);
        const sMult = catStats.stunMult || 1.0;
        const penalty = Math.max(1, Math.round(basePen * pMult * 1.25));
        score = Math.max(0, score - penalty);

        let badDrain = 0;
        if (type === 'onion') {
          stunTimer = STUN_ONION_DURATION * sMult * 1.25;
          dizzyTimer = STUN_ONION_DURATION * sMult * 1.25;
          catPose = 'dizzy';
        } else if (type === 'bad_can') {
          badDrain = drainOneGoldenCanTurbo(state, item.x, item.y).drained;
        } else if (type === 'chocolate') {
          reverseTimer = REVERSE_DURATION * sMult * 1.25;
        } else if (type === 'hairball') {
          slowTimer = SLOW_DURATION * sMult * 1.25;
        }

        shakeTimer = 0.34;
        shakeIntensity = 11;
        screenFlashAlpha = 0.45;
        screenFlashColor = '#E11D48';
        vibrate([45, 25, 45]);
        spawnPopup(
          item.x,
          item.y - 22,
          badDrain > 0 ? tr('popup_luna_trap_drain', { p: penalty }) : tr('popup_luna_trap', { p: penalty }),
          '#E11D48',
          true,
          2.3
        );
        spawnShockwave(item.x, item.y, '#E11D48', 96);
        spawnBurst(item.x, item.y, ['#E11D48', '#1A1A1A', '#FF5BB2'], 12, false);
        if (!isIntroRound) applyHeartDamage(item.x, item.y);
        syncBgmMode(getDesiredPlayBgm());
        return;
      }

      turboActiveTimer = 0;
      shadowClones = [];
      shakeTimer = 0.24;
      shakeIntensity = 9;
      screenFlashAlpha = 0.38;
      screenFlashColor = '#FFD93D';
      vibrate([30, 20, 30]);
      spawnPopup(item.x, item.y - 20, tr('popup_combo_ended'), '#D97706', true, 2.2);
      spawnShockwave(item.x, item.y, '#FFD93D', 90);
      spawnBurst(item.x, item.y, ['#FFD93D', '#FFFFFF', '#FF9F43'], 10, false);
      syncBgmMode(getDesiredPlayBgm());
      return;
    }

    // 煤球 (Black Cat) passive 22% Shadow Dodge outside Combo Time
    if ((catStats.dodgeChance || 0) > 0 && Math.random() < catStats.dodgeChance) {
      RetroAudio.playTrapBounce();
      vibrate(15);
      spawnPassiveCallout(tr('passive_shadow_dodge'));
      spawnPopup(item.x, item.y - 12, tr('popup_shadow_dodge'), '#334155', true, 2.1);
      spawnShockwave(item.x, item.y, '#9EA6FF', 52);
      spawnBurst(item.x, item.y, ['#2A2D3E', '#9EA6FF', '#FFFFFF'], 8, false);
      return;
    }

    const penaltyMult = (catStats.hazardPenaltyMult || 1.0) * (1 - (activeSkills.hazardDmgReducePct || 0) / 100);
    const stunMult = catStats.stunMult || 1.0;

    // Spoiled Bad Can Trap (-30, drains 1 Golden Can Turbo with shatter VFX + -1 heart — NO stun/dizzy!)
    if (type === 'bad_can') {
      triggerComboCalmBreak(item.x, item.y);
      const penalty = Math.max(1, Math.round(30 * penaltyMult));
      score = Math.max(0, score - penalty);
      const { drained } = drainOneGoldenCanTurbo(state, item.x, item.y);
      shakeTimer = 0.28;
      shakeIntensity = 9;
      screenFlashAlpha = 0.34;
      screenFlashColor = '#65A30D';
      catScaleX = 0.84;
      catScaleY = 1.20;
      vibrate([35, 25, 45]);
      spawnPopup(
        item.x,
        item.y - 14,
        drained > 0 ? tr('popup_badcan_drain', { p: penalty }) : tr('popup_badcan_hit', { p: penalty }),
        '#4D7C0F',
        true,
        2.2
      );
      spawnShockwave(item.x, item.y, '#84CC16', 74);
      spawnBurst(item.x, item.y, ['#84CC16', '#8E44AD', '#1A1A1A'], 12, false);
      if (!isIntroRound) applyHeartDamage(item.x, item.y);
      return;
    }

    // Reverse Chocolate (-30, inverts Left/Right controls for 2.0s + -1 heart!)
    if (type === 'chocolate') {
      triggerComboCalmBreak(item.x, item.y);
      const penalty = Math.max(1, Math.round(30 * penaltyMult));
      score = Math.max(0, score - penalty);
      reverseTimer = REVERSE_DURATION * stunMult;
      shakeTimer = 0.30;
      shakeIntensity = 9;
      screenFlashAlpha = 0.38;
      screenFlashColor = '#7C3AED';
      catScaleX = 0.84;
      catScaleY = 1.20;
      vibrate([30, 25, 30, 25]);
      spawnPopup(item.x, item.y - 12, tr('popup_reverse_hit', { p: penalty }), '#7C3AED', true, 2.2);
      spawnShockwave(item.x, item.y, '#7C3AED', 80);
      spawnBurst(item.x, item.y, ['#7C3AED', '#FF5BB2', '#1A1A1A'], 12, false);
      if (!isIntroRound) applyHeartDamage(item.x, item.y);
      return;
    }

    // Onion (-25, 2.0s stun + X_X + -1 heart!)
    if (type === 'onion') {
      triggerComboCalmBreak(item.x, item.y);
      const penalty = Math.max(1, Math.round(25 * penaltyMult));
      score = Math.max(0, score - penalty);
      stunTimer = STUN_ONION_DURATION * stunMult;
      dizzyTimer = STUN_ONION_DURATION * stunMult;
      shakeTimer = 0.30;
      shakeIntensity = 10;
      screenFlashAlpha = 0.35;
      screenFlashColor = '#E11D48';
      catPose = 'dizzy';
      catScaleX = 0.80;
      catScaleY = 1.24;
      vibrate([35, 25, 45]);
      spawnPopup(item.x, item.y - 10, `-${penalty} X_X`, '#E11D48', true, 2.2);
      spawnShockwave(item.x, item.y, '#E11D48', 65);
      spawnBurst(item.x, item.y, ['#8E44AD', '#1A1A1A', '#FF6F7D'], 11, false);
      if (!isIntroRound) applyHeartDamage(item.x, item.y);
      return;
    }

    // Soft hazard (hairball: -15, heavy slow 0.29× for 2.0s + -1 heart!)
    if (type === 'hairball') {
      triggerComboCalmBreak(item.x, item.y);
      const penalty = Math.max(1, Math.round(15 * penaltyMult));
      score = Math.max(0, score - penalty);
      slowTimer = SLOW_DURATION * stunMult;
      shakeTimer = 0.22;
      shakeIntensity = 7;
      vibrate(40);
      spawnPopup(item.x, item.y - 10, tr('popup_slow_hit', { p: penalty }), '#6D28D9', false, 2.2);
      spawnBurst(item.x, item.y, ['#9B8FA8', '#C4B5FD', '#FFFFFF'], 9, false);
      if (!isIntroRound) applyHeartDamage(item.x, item.y);
    }
  }

  function triggerStatusPopToHud(key, text, bg, color, staggerIdx) {
    if (!el.gameScreen || typeof document === 'undefined' || !document.createElement) return;
    const flyer = document.createElement('div');
    flyer.className = 'hud-status-flyer popped';
    flyer.dataset.statusKey = key;
    flyer.textContent = text;
    if (flyer.style) {
      flyer.style.background = bg;
      flyer.style.color = color;
      flyer.style.top = `${Math.min(74, 62 + (staggerIdx || 0) * 6)}%`;
    }
    el.gameScreen.appendChild(flyer);

    setTimeout(() => {
      if (!flyer.parentNode) return;
      let dx = 0;
      let dy = -Math.round(viewH * 0.30);
      try {
        const sr = el.hudStatusStrip && el.hudStatusStrip.getBoundingClientRect ? el.hudStatusStrip.getBoundingClientRect() : null;
        const fr = flyer.getBoundingClientRect ? flyer.getBoundingClientRect() : null;
        if (sr && fr && sr.width > 0 && fr.width > 0) {
          dx = Math.round((sr.left + 44) - (fr.left + fr.width / 2));
          dy = Math.round((sr.top + sr.height / 2) - (fr.top + fr.height / 2));
        }
      } catch (_e) {}
      if (flyer.classList) flyer.classList.remove('popped');
      if (flyer.style) {
        flyer.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.68)`;
        flyer.style.opacity = '0.25';
      }
      setTimeout(() => {
        if (flyer.parentNode) flyer.remove();
        landingStatusKeys.set(key, animTime + 0.32);
      }, 390);
    }, 1650);
  }

  function updateHud() {
    const scoreStr = String(score);
    if (el.hudScore && hudCache.score !== scoreStr) {
      hudCache.score = scoreStr;
      el.hudScore.textContent = scoreStr;
    }

    const survStr = `${Math.floor(Math.max(0, survivalSec))}s`;
    if (el.hudSurviveTime && hudCache.survStr !== survStr) {
      hudCache.survStr = survStr;
      el.hudSurviveTime.textContent = survStr;
    }

    const inComboTime = turboActiveTimer > 0;
    const comboStr = `×${combo}`;
    if (el.hudCombo && hudCache.combo !== comboStr) {
      hudCache.combo = comboStr;
      el.hudCombo.textContent = comboStr;
    }
    const showCombo = inComboTime;
    if (el.hudComboWrap && hudCache.showCombo !== showCombo) {
      hudCache.showCombo = showCombo;
      el.hudComboWrap.classList.toggle('hidden', !showCombo);
      el.hudComboWrap.classList.toggle('fever', showCombo);
    }
    if (el.hudComboFill && showCombo) {
      const turboMax = TURBO_DURATION + (mood.turboDurationBonus || 0);
      const cPct = Math.round(Math.max(0, Math.min(100, (turboActiveTimer / turboMax) * 100)));
      if (hudCache.comboFill !== cPct) {
        hudCache.comboFill = cPct;
        el.hudComboFill.style.width = `${cPct}%`;
      }
      const cLow = turboActiveTimer > 0 && turboActiveTimer <= 1.2;
      if (hudCache.comboLow !== cLow) {
        hudCache.comboLow = cLow;
        el.hudComboFill.classList.toggle('low', cLow);
      }
    }

    if (el.hudHearts && (lastRenderedExtraHearts !== Math.max(0, Math.round((extraHp || 0) * 2) / 2) || lastRenderedHp !== hp)) {
      renderHudHearts();
    }

    // Emergency 1-heart red alarm side lights & vignette (normal play only)
    const lowHpOn = mode === 'playing' && !isIntroRound && hp > 0 && hp <= 1;
    if (el.lowHpAlarm && hudCache.lowHpOn !== lowHpOn) {
      hudCache.lowHpOn = lowHpOn;
      el.lowHpAlarm.classList.toggle('active', lowHpOn);
    }

    const sprintOn = survivalSec >= 35 && mode === 'playing' && !isIntroRound;
    if (el.sprintBorder && hudCache.sprintOn !== sprintOn) {
      hudCache.sprintOn = sprintOn;
      el.sprintBorder.classList.toggle('sprint-active', sprintOn);
    }
    const revOn = reverseTimer > 0 && mode === 'playing';
    if (el.reverseBorder && hudCache.revOn !== revOn) {
      hudCache.revOn = revOn;
      el.reverseBorder.classList.toggle('reverse-active', revOn);
    }

    // Active Cat Toy Skill Button (left edge) — strictly 1 use per round!
    if (el.btnToySkill) {
      const state = GameStorage.getState();
      const eqId = state && state.toys ? state.toys.equippedToy : null;
      const toy = eqId && GameStorage.getToyById ? GameStorage.getToyById(eqId) : null;
      const showToy = mode === 'playing' && !isIntroRound && Boolean(toy);
      if (hudCache.showToy !== showToy) {
        hudCache.showToy = showToy;
        el.btnToySkill.classList.toggle('hidden', !showToy);
      }
      if (showToy && toy) {
        const uses = GameStorage.getToyUses(toy.id, state);
        const onCd = toyCooldown > 0;
        const isEmpty = uses <= 0;
        const usedRound = toy.type !== 'permanent' && Boolean(toyUsedThisRound);
        const isReady = !usedRound && !onCd && !isEmpty;
        const toyKey = `${toy.id}|${uses}|${Math.ceil(toyCooldown)}|${usedRound}|${isReady}`;
        if (hudCache.toyKey !== toyKey) {
          hudCache.toyKey = toyKey;
          el.btnToySkill.classList.toggle('ready', isReady);
          el.btnToySkill.classList.toggle('cooldown', !usedRound && onCd && !isEmpty);
          el.btnToySkill.classList.toggle('empty', isEmpty);
          el.btnToySkill.classList.toggle('used-round', usedRound);
          el.btnToySkill.setAttribute('aria-disabled', isReady ? 'false' : 'true');
          if (el.toySkillUses) el.toySkillUses.textContent = usedRound ? '✓' : (uses === Infinity ? '∞' : `×${uses}`);
          if (el.toySkillLabel) {
            el.toySkillLabel.textContent = usedRound
              ? tr('toy_label_used')
              : (onCd ? `${Math.ceil(toyCooldown)}s` : (isEmpty ? tr('toy_label_empty') : toyLoc(toy.id, 'name', toy.name)));
          }
        }
      }
    }

    // Right-edge Vertical Turbo Energy Rail + Center-Screen Trigger Orb (shown only at 100%)
    const isTurboReady = turboCharge >= 100 && turboActiveTimer <= 0;
    const isTurboActive = turboActiveTimer > 0;
    const railCharging = railChargePulseTimer > 0 && !isTurboReady && !isTurboActive;
    const railDraining = railDrainPulseTimer > 0;

    if (el.turboMeterRail) {
      if (hudCache.railCharging !== railCharging) {
        hudCache.railCharging = railCharging;
        el.turboMeterRail.classList.toggle('charging', railCharging);
      }
      if (hudCache.railDraining !== railDraining) {
        hudCache.railDraining = railDraining;
        el.turboMeterRail.classList.toggle('draining', railDraining);
      }
      if (hudCache.railReady !== isTurboReady) {
        hudCache.railReady = isTurboReady;
        el.turboMeterRail.classList.toggle('ready', isTurboReady);
      }
      if (hudCache.railActive !== isTurboActive) {
        hudCache.railActive = isTurboActive;
        el.turboMeterRail.classList.toggle('active', isTurboActive);
      }
    }
    if (el.turboFill) {
      const fillPct = isTurboActive
        ? Math.round(Math.max(0, Math.min(100, (turboActiveTimer / TURBO_DURATION) * 100)))
        : (isTurboReady ? 100 : Math.floor(Math.max(0, Math.min(100, turboCharge))));
      if (hudCache.turboFillPct !== fillPct) {
        hudCache.turboFillPct = fillPct;
        el.turboFill.style.height = `${fillPct}%`;
      }
    }
    if (el.turboPct) {
      const pctText = isTurboActive
        ? `${turboActiveTimer.toFixed(1)}s`
        : (isTurboReady ? 'MAX' : `${Math.floor(turboCharge)}%`);
      if (hudCache.turboPctText !== pctText) {
        hudCache.turboPctText = pctText;
        el.turboPct.textContent = pctText;
      }
    }
    if (el.btnTurbo) {
      const showOrb = mode === 'playing' && isTurboReady && (!isIntroRound || (introStep === 6 && introComboPhase === 'wait_turbo' && introExplainTimer <= 0));
      if (hudCache.showOrb !== showOrb) {
        hudCache.showOrb = showOrb;
        el.btnTurbo.classList.toggle('hidden', !showOrb);
        el.btnTurbo.classList.toggle('ready', showOrb);
        el.btnTurbo.classList.toggle('active', isTurboActive);
        el.btnTurbo.setAttribute('aria-disabled', showOrb ? 'false' : 'true');
        if (el.turboLabel) el.turboLabel.textContent = '⚡';
        if (el.turboSub) el.turboSub.textContent = 'TURBO!';
      }
    }

    // 雪球 3-phase Giant-Trap PUSH button (1st: 3.0s; thereafter: 1.0s visible -> 0.5s hidden -> 1.0s visible)
    if (el.btnLunaPush) {
      const showLunaPush = mode === 'playing' && isTurboActive && lunaPushActive && lunaPushVisible;
      if (hudCache.showLunaPush !== showLunaPush) {
        hudCache.showLunaPush = showLunaPush;
        el.btnLunaPush.classList.toggle('hidden', !showLunaPush);
      }
      if (showLunaPush && el.lunaPushTimer) {
        const lText = tr('luna_push_timer', { s: lunaPushRemaining.toFixed(1) });
        if (hudCache.lunaPushText !== lText) {
          hudCache.lunaPushText = lText;
          el.lunaPushTimer.textContent = lText;
        }
      }
    }

    if (el.hudStatusStrip) {
      const state = GameStorage.getState();
      const catStats = CAT_STATS[state.selectedCat] || CAT_STATS.milo;
      const chipDefs = [];
      const fmtHalf = (v) => (Math.ceil(v * 2) / 2).toFixed(1);

      // v12: LV.X XX% chip removed per user confirmation (A2)!

      if (toyShieldTimer > 0) {
        chipDefs.push({
          key: 'toyShield',
          cls: 'status-chip-shield',
          bg: '#FEF08A',
          color: '#713F12',
          text: tr('chip_toy_shield', { s: fmtHalf(toyShieldTimer) }),
          flyerText: tr('flyer_toy_shield')
        });
      }
      if (toySlowTrapsTimer > 0) {
        chipDefs.push({
          key: 'toySlow',
          cls: 'status-chip-rush',
          bg: '#B8F566',
          color: '#14532D',
          text: tr('chip_toy_slow', { s: fmtHalf(toySlowTrapsTimer) }),
          flyerText: tr('flyer_toy_slow')
        });
      }
      if (shieldActive) {
        chipDefs.push({
          key: 'shield',
          cls: 'status-chip-shield',
          bg: '#BAE6FD',
          color: '#0C4A6E',
          text: tr('chip_shield_ready'),
          flyerText: tr('flyer_shield_ready')
        });
      }
      if (reverseTimer > 0) {
        chipDefs.push({
          key: 'reverse',
          cls: 'status-chip-reverse',
          bg: '#7C3AED',
          color: '#FFFFFF',
          text: tr('chip_reverse', { s: fmtHalf(reverseTimer) }),
          flyerText: tr('flyer_reverse')
        });
      }
      if (stunTimer > 0) {
        chipDefs.push({
          key: 'stun',
          cls: '',
          bg: '#FF2E63',
          color: '#FFFFFF',
          text: tr('chip_stun', { s: fmtHalf(stunTimer) }),
          flyerText: tr('flyer_stun')
        });
      }
      if (pantTimer > 0) {
        chipDefs.push({
          key: 'pant',
          cls: 'status-chip-pant',
          bg: '#FED7AA',
          color: '#9A3412',
          text: tr('chip_pant', { s: fmtHalf(pantTimer) }),
          flyerText: tr('flyer_pant')
        });
      }
      if (turboActiveTimer > 0) {
        chipDefs.push({
          key: 'turbo',
          cls: 'status-chip-turbo',
          bg: '#FFD93D',
          color: '#1A1A1A',
          text: `🌈 COMBO ${fmtHalf(turboActiveTimer)}s`,
          flyerText: catLoc(state.selectedCat, 'turboName', catStats.turboName)
        });
      }
      const aliveCloneCount = shadowClones.filter((c) => c.alive).length;
      if (aliveCloneCount > 0) {
        chipDefs.push({
          key: 'shadowClones',
          cls: 'status-chip-turbo',
          bg: '#312E81',
          color: '#E0E7FF',
          text: tr('chip_clones', { n: aliveCloneCount }),
          flyerText: tr('flyer_clones')
        });
      }
      if (calmSnapTimer > 0) {
        chipDefs.push({
          key: 'calm',
          cls: '',
          bg: '#CBD5E1',
          color: '#1E293B',
          text: tr('chip_calm'),
          flyerText: tr('flyer_calm')
        });
      }
      if (slowTimer > 0) {
        chipDefs.push({
          key: 'slow',
          cls: 'status-chip-slow',
          bg: '#C4B5FD',
          color: '#1A1A1A',
          text: tr('chip_slow', { s: fmtHalf(slowTimer) }),
          flyerText: tr('flyer_slow')
        });
      }
      if (state.selectedCat === 'milo' && miloFatStage >= 1) {
        const stInfo = MILO_FAT_STAGES[miloFatStage - 1];
        const fatLbl = fatLabelLoc(miloFatStage - 1);
        chipDefs.push({
          key: `fat${miloFatStage}`,
          cls: 'status-chip-fat',
          bg: '#FFEDD5',
          color: '#9A3412',
          text: `🍊 ${fatLbl} -${stInfo.slowPct}%`,
          flyerText: tr('flyer_fat', { label: fatLbl, pct: stInfo.slowPct })
        });
      }
      if (state.selectedCat === 'maine' && maineImmuneCount > 0) {
        const reqCans = getMaineRequiredCans();
        chipDefs.push({
          key: `maineImm${maineImmuneCount}`,
          cls: '',
          bg: '#E2E8F0',
          color: '#334155',
          text: tr('chip_maine_immune', { n: maineImmuneCount, req: reqCans }),
          flyerText: tr('flyer_maine_immune', { req: reqCans })
        });
      }
      const spdBoost = !isIntroRound ? getTimeSpeedBoost(survivalSec) : 1.0;
      if (spdBoost > 1) {
        chipDefs.push({
          key: `spdBoost${spdBoost}`,
          cls: '',
          bg: '#FFE4E6',
          color: '#BE123C',
          text: tr('chip_speed_boost', { m: spdBoost }),
          flyerText: tr('flyer_speed_boost', { m: spdBoost })
        });
      }

      const currentKeys = new Set();
      let newCount = 0;
      const htmlParts = [];
      chipDefs.forEach((d) => {
        currentKeys.add(d.key);
        if (mode === 'playing' && !prevStatusKeys.has(d.key)) {
          triggerStatusPopToHud(d.key, d.flyerText, d.bg, d.color, newCount);
          newCount += 1;
        }
        const landUntil = landingStatusKeys.get(d.key) || 0;
        const landCls = animTime < landUntil ? ' chip-land' : '';
        if (animTime >= landUntil) landingStatusKeys.delete(d.key);
        const styleAttr = d.cls ? '' : ` style="background:${d.bg};color:${d.color}"`;
        htmlParts.push(`<span class="status-chip ${d.cls}${landCls}"${styleAttr}>${d.text}</span>`);
      });

      prevStatusKeys.forEach((k) => {
        if (!currentKeys.has(k)) prevStatusKeys.delete(k);
      });
      currentKeys.forEach((k) => prevStatusKeys.add(k));

      const nextHtml = htmlParts.join('');
      if (hudCache.statusHtml !== nextHtml) {
        hudCache.statusHtml = nextHtml;
        hudStatusWrites += 1;
        el.hudStatusStrip.innerHTML = nextHtml;
      }
    }
  }

  function updateTurboVfx(dt) {
    if (railDrainPulseTimer > 0) railDrainPulseTimer = Math.max(0, railDrainPulseTimer - dt);
    // Update curved Bezier golden shooting-star comets toward live right-edge Turbo rail
    for (let i = turboOrbs.length - 1; i >= 0; i--) {
      const orb = turboOrbs[i];
      orb.t += dt / Math.max(0.18, orb.dur || 0.56);
      if (orb.t < 0) continue;
      if (orb.t >= 1) {
        if (orb.isMain) {
          spawnShockwave(orb.tx, orb.ty, '#FFD93D', 54);
          spawnBurst(orb.tx, orb.ty, ['#FFD93D', '#FF5BB2', '#FFFFFF'], 8, true);
        }
        turboOrbs.splice(i, 1);
        continue;
      }
      const u = 1 - (1 - orb.t) * (1 - orb.t); // smooth ease-out curve
      const inv = 1 - u;
      orb.x = inv * inv * orb.x0 + 2 * inv * u * orb.cx + u * u * orb.tx;
      orb.y = inv * inv * orb.y0 + 2 * inv * u * orb.cy + u * u * orb.ty;
      orb.trail.push({ x: orb.x, y: orb.y });
      if (orb.trail.length > (orb.isMain ? 14 : 9)) orb.trail.shift();
    }
    // Update toxic drain shards & downward streak out of Turbo rail
    for (let i = turboDrainVfx.length - 1; i >= 0; i--) {
      const d = turboDrainVfx[i];
      d.life -= dt;
      if (d.life <= 0) { turboDrainVfx.splice(i, 1); continue; }
      if (d.kind === 'shard') {
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.vy += 420 * dt;
      }
    }
  }

  function updateGameplay(dt) {
    if (isPaused) return;

    // Micro hit-stop freeze for arcade impact feel
    if (hitStopTimer > 0) {
      hitStopTimer = Math.max(0, hitStopTimer - dt);
      screenFlashAlpha = Math.max(0, screenFlashAlpha - dt * 1.4);
      return;
    }

    if (heartDamageBannerTimer > 0) {
      heartDamageBannerTimer = Math.max(0, heartDamageBannerTimer - dt);
      if (heartDamageBannerTimer <= 0 && el.heartDamageBanner) {
        el.heartDamageBanner.classList.add('hidden');
      }
    }

    updatePhaseSweep(dt);

    // While reading vertical tutorial explanation card, freeze hazards/spawns calmly!
    if (isIntroRound && introExplainTimer > 0) {
      if (catBlinkTimer > 0) {
        catBlinkTimer = Math.max(0, catBlinkTimer - dt);
      }
      updateTurboVfx(dt);
      introExplainTimer = Math.max(0, introExplainTimer - dt);
      const secs = Math.ceil(Math.max(0, introExplainTimer));
      if (el.introCountdownPill) el.introCountdownPill.textContent = `${secs}s`;
      if (el.btnIntroNext) {
        el.btnIntroNext.textContent = introStep >= 8
          ? tr('intro_continue_game', { s: secs })
          : tr('intro_continue', { s: secs });
      }
      if (passiveBannerTimer > 0) {
        if (el.passiveCalloutBanner) el.passiveCalloutBanner.classList.add('above-explain');
        passiveBannerTimer = Math.max(0, passiveBannerTimer - dt);
        if (passiveBannerTimer <= 0 && el.passiveCalloutBanner) {
          el.passiveCalloutBanner.classList.add('hidden');
          el.passiveCalloutBanner.classList.remove('above-explain');
        }
      }
      if (introExplainTimer <= 0) {
        advanceIntroExplain();
      }
      // Keep popups/callouts/shockwaves gently animating during pause
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.life -= dt;
        sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 8);
        if (sw.life <= 0) shockwaves.splice(i, 1);
      }
      for (let i = popups.length - 1; i >= 0; i--) {
        popups[i].life -= dt;
        if (popups[i].life <= 0) popups.splice(i, 1);
      }
      for (let i = passiveCallouts.length - 1; i >= 0; i--) {
        passiveCallouts[i].life -= dt;
        if (passiveCallouts[i].life <= 0) passiveCallouts.splice(i, 1);
      }
      updateHud();
      return;
    }

    if (catBlinkTimer > 0) {
      catBlinkTimer = Math.max(0, catBlinkTimer - dt);
    }
    if (passiveBannerTimer > 0) {
      passiveBannerTimer = Math.max(0, passiveBannerTimer - dt);
      if (passiveBannerTimer <= 0 && el.passiveCalloutBanner) {
        el.passiveCalloutBanner.classList.add('hidden');
        el.passiveCalloutBanner.classList.remove('above-explain');
      }
    }
    if (catnipBeam) {
      catnipBeam.life -= dt;
      if (catnipBeam.life <= 0) catnipBeam = null;
    }

    const state = GameStorage.getState();
    const catStats = CAT_STATS[state.selectedCat] || CAT_STATS.milo;

    // v12 Endless Survival Timer (NO 45s countdown cutoff!)
    if (!isIntroRound) {
      if (postIntroHoldTimer > 0) {
        postIntroHoldTimer = Math.max(0, postIntroHoldTimer - dt);
      } else {
        survivalSec += dt;
      }
      if (survivalSec >= 15 && !phase15Announced) {
        phase15Announced = true;
        showFlashBanner(tr('banner_diff_up'), '', 2200);
      }
      if (survivalSec >= 35 && !phase35Announced) {
        phase35Announced = true;
        showFlashBanner(tr('banner_high_speed'), 'pink', 2300);
      }
      if (survivalSec >= 45 && !phase45Announced) {
        phase45Announced = true;
        showFlashBanner(tr('banner_45s'), 'pink', 2600);
      }
      if (survivalSec >= 60 && !phase60Announced) {
        phase60Announced = true;
        showFlashBanner(tr('banner_60s'), 'pink', 2600);
      }
      if (survivalSec >= 75 && !phase75Announced) {
        phase75Announced = true;
        showFlashBanner(tr('banner_75s'), 'pink', 2600);
      }
    }

    if (toyCooldown > 0) toyCooldown = Math.max(0, toyCooldown - dt);
    if (toySlowTrapsTimer > 0) toySlowTrapsTimer = Math.max(0, toySlowTrapsTimer - dt);
    if (toyShieldTimer > 0) toyShieldTimer = Math.max(0, toyShieldTimer - dt);
    if (toyScoreBoostTimer > 0) toyScoreBoostTimer = Math.max(0, toyScoreBoostTimer - dt);
    if (railChargePulseTimer > 0) railChargePulseTimer = Math.max(0, railChargePulseTimer - dt);

    // Streak countdown (decays gently outside Combo Time)
    if (combo > 0 && turboActiveTimer <= 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) {
        comboTimer = 0;
        combo = 0;
        isFever = false;
        currentChickenStreak = 0;
      }
    }

    if (calmSnapTimer > 0) calmSnapTimer = Math.max(0, calmSnapTimer - dt);
    if (rushTimer > 0) rushTimer = Math.max(0, rushTimer - dt);
    if (turboActiveTimer > 0) {
      turboActiveTimer = Math.max(0, turboActiveTimer - dt);
      if (isIntroRound && introStep === 6 && introComboPhase === 'active_giant' && turboActiveTimer < 1.8) {
        turboActiveTimer = 1.8;
      }
      if (turboActiveTimer === 0) {
        calmSnapTimer = 0.85;
        shadowClones = [];
      }
    }
    if (shadowClones.length > 0) {
      let anyAlive = false;
      for (let ci = 0; ci < shadowClones.length; ci++) {
        const cl = shadowClones[ci];
        if (!cl.alive) continue;
        cl.life -= dt;
        if (cl.life <= 0) {
          cl.alive = false;
          const cx = clamp(catX + cl.offsetX, 24, viewW - 24);
          spawnBurst(cx, getFloorY() - 28, ['#312E81', '#9EA6FF', '#FFFFFF'], 6, false);
        } else {
          anyAlive = true;
        }
      }
      if (!anyAlive) shadowClones = [];
    }
    if (slowTimer > 0) slowTimer = Math.max(0, slowTimer - dt);
    if (stunTimer > 0) stunTimer = Math.max(0, stunTimer - dt);
    if (reverseTimer > 0) reverseTimer = Math.max(0, reverseTimer - dt);
    if (dizzyTimer > 0) dizzyTimer = Math.max(0, dizzyTimer - dt);
    if (happyTimer > 0) happyTimer = Math.max(0, happyTimer - dt);
    if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);
    if (goldenCooldown > 0) goldenCooldown = Math.max(0, goldenCooldown - dt);
    if (screenFlashAlpha > 0) screenFlashAlpha = Math.max(0, screenFlashAlpha - dt * 1.9);
    if (comboSlamTimer > 0) comboSlamTimer = Math.max(0, comboSlamTimer - dt);

    // SR/SSR Shield auto-regeneration
    if ((activeSkills.shieldIntervalSec || 0) > 0 && !shieldActive) {
      shieldCooldown -= dt;
      if (shieldCooldown <= 0) {
        shieldActive = true;
        shieldCooldown = 0;
        RetroAudio.playShieldBlock();
        spawnPopup(catX, getFloorY() - 78, tr('popup_shield_ready'), '#0284C7', false, 2.2);
      }
    }

    // 雪球 panting recovery
    if (pantTimer > 0) {
      pantTimer = Math.max(0, pantTimer - dt);
      if (pantTimer === 0) {
        catStamina = 100;
      }
    }

    // Throttled adaptive BGM sync (only calls RetroAudio when mode actually changes!)
    syncBgmMode(getDesiredPlayBgm());

    // Spring cat squash/stretch back to 1.0
    catScaleX += (1 - catScaleX) * Math.min(1, dt * 14);
    catScaleY += (1 - catScaleY) * Math.min(1, dt * 14);

    // Move cat smoothly (keyboard OR Tamagotchi ◀/▶ pad OR touch drag; inverted while reverse-cursed!)
    const prevX = catX;
    if (stunTimer <= 0) {
      const skillSpeedMult = 1 + (activeSkills.speedBonusPct || 0) / 100;
      // 布丁 3 very distinct slowdown stages: -63% / -68% / -73% (v17: extra 35% heavier slows)
      const miloFatMult = (state.selectedCat === 'milo' && turboActiveTimer <= 0 && miloFatStage > 0)
        ? (1 - MILO_FAT_STAGES[miloFatStage - 1].slowPct / 100)
        : 1.0;
      const pantMult = (pantTimer > 0 && turboActiveTimer <= 0) ? PANT_SLOW_MULT : 1.0;
      const turboSpeedMult = turboActiveTimer > 0
        ? (state.selectedCat === 'milo' ? 1.45 : (state.selectedCat === 'munchkin' ? 1.25 : 1.15))
        : 1.0;
      const speedFactor = Math.max(0.08, (slowTimer > 0 ? HAIRBALL_SLOW_MULT : 1.0) * skillSpeedMult * miloFatMult * pantMult * turboSpeedMult);
      const rawKeyMove = ((keysHeld.right || padHeld.right) ? 1 : 0) - ((keysHeld.left || padHeld.left) ? 1 : 0);
      const keyMove = reverseTimer > 0 ? -rawKeyMove : rawKeyMove;
      if (keyMove !== 0) {
        pointerDragging = false;
        catX += keyMove * catStats.keySpeed * speedFactor * dt;
        catTargetX = catX;
      } else if (pointerDragging) {
        const lerpAmt = 1 - Math.pow(1 - Math.min(0.85, catStats.dragLerp * speedFactor), dt * 60);
        catX += (catTargetX - catX) * lerpAmt;
      }
    } else {
      catTargetX = catX;
    }
    catX = clamp(catX, 34, viewW - 34);
    const vx = (catX - prevX) / Math.max(dt, 0.001);
    if (Math.abs(vx) > 25) {
      catFlipX = vx < 0;
    }

    // 雪球 (American Shorthair) high burst speed drains stamina; hitting 0 triggers panting!
    if (catStats.usesStamina && turboActiveTimer <= 0 && pantTimer <= 0) {
      if (Math.abs(vx) > 55) {
        catStamina = Math.max(0, catStamina - 42 * dt);
      } else {
        catStamina = Math.min(100, catStamina + 68 * dt);
      }
      if (catStamina <= 0) {
        pantTimer = 1.6;
        spawnPopup(catX, getFloorY() - 76, tr('popup_pant'), '#EA580C', false, 2.1);
      }
    }

    // Lightweight ghost afterimages ONLY during Combo Time (Turbo)
    if (turboActiveTimer > 0 && Math.abs(vx) > 40) {
      afterimageAcc += dt;
      if (afterimageAcc >= 0.065) {
        afterimageAcc = 0;
        if (afterimages.length >= 6) afterimages.shift();
        afterimages.push({
          x: catX,
          pose: catPose,
          flipX: catFlipX,
          life: 0.20,
          maxLife: 0.20
        });
      }
    }

    // Cat pose selection
    if (dizzyTimer > 0 || stunTimer > 0) {
      catPose = 'dizzy';
    } else if (happyTimer > 0) {
      catPose = 'happy';
    } else if (Math.abs(vx) > 30) {
      runFrameTimer += dt;
      if (runFrameTimer > 0.09) {
        runFrameTimer = 0;
        runFrame = 1 - runFrame;
      }
      catPose = runFrame === 0 ? 'run_0' : 'run_1';
    } else {
      catPose = Math.floor(animTime * 2.5) % 2 === 0 ? 'idle_0' : 'idle_1';
    }

    const diff = getDifficultyParams();
    const inComboTime = turboActiveTimer > 0;

    // v16/v22 Interactive 8-Step Self-Ending Intro Director (instant explain popup + live 2s trap buffs!)
    if (isIntroRound && !introDone) {
      if (introParadeSpawned && !introPrompt0Shown && introStep === 0 && (!phaseSweepActive || phaseSweepActive.elapsed >= INTRO_START_SWEEP_SEC - 0.45)) {
        introPrompt0Shown = true;
        showIntroStepPrompt(0);
      }
      if (introStartHoldTimer > 0) {
        introStartHoldTimer = Math.max(0, introStartHoldTimer - dt);
        if (introStartHoldTimer <= 0) {
          spawnIntroSimultaneousParade();
        }
      } else if (introTrapDemoTimer > 0) {
        introTrapDemoTimer = Math.max(0, introTrapDemoTimer - dt);
        if (introTrapDemoTimer <= 0 && introTrapDemoStepIdx >= 0) {
          introTrapDemoStepIdx = -1;
          stunTimer = 0;
          dizzyTimer = 0;
          reverseTimer = 0;
          slowTimer = 0;
          if (el.reverseBorder) el.reverseBorder.classList.remove('reverse-active');
          beginIntroStepPrompt(introStep);
        }
      } else if (introStep <= 5) {
        const stepObj = introStepLoc(introStep);
        introStepElapsed += dt;
        introSpawnTimer -= dt;
        const activeCount = items.filter((it) => (
          introStep === 0
            ? (it.type === 'chicken' || it.type === 'salmon')
            : it.type === stepObj.targetType
        )).length;
        if (activeCount === 0 && introSpawnTimer <= 0) {
          const sx = introStepElapsed >= 0.8
            ? catX
            : clamp(catX + (Math.random() - 0.5) * 48, 56, viewW - 56);
          const spawnType = introStep === 0
            ? (introFoodFlip++ % 2 === 0 ? 'chicken' : 'salmon')
            : stepObj.targetType;
          spawnItem(spawnType, sx, 0, {
            introExactSpeed: getIntroParadeGeometry().speed * 1.45,
            introTag: stepObj.tag,
            introQueueStep: introStep
          });
          introSpawnTimer = 0.36;
        }
      } else if (introStep === 6) {
        if (introComboPhase === 'active_giant') {
          comboFloodTimer -= dt;
          if (comboFloodTimer <= 0 && items.length < MAX_ITEMS) {
            const floodCount = 3;
            const fLanes = [0, 1, 2, 3, 4];
            for (let i = fLanes.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              const tmp = fLanes[i]; fLanes[i] = fLanes[j]; fLanes[j] = tmp;
            }
            for (let k = 0; k < floodCount; k++) {
              if (items.length >= MAX_ITEMS) break;
              const stype = Math.random() < 0.48 ? 'salmon' : 'chicken';
              spawnItem(stype, getLaneX(fLanes[k % fLanes.length], 5), k * 18, { isBonusRain: true, speedScale: 1.05 });
            }
            comboFloodTimer = 0.24;
          }
          const hasActiveGiant = items.some((it) => it.isGiant && !it.pushedAway);
          if (!hasActiveGiant) {
            introComboGiantTimer -= dt;
            if (introComboGiantTimer <= 0) {
              spawnItem('onion', catX, 0, {
                isGiant: true,
                forcedSpeed: 340,
                introTag: tr('intro_giant_tag')
              });
              introComboGiantSpawned = true;
              introComboGiantTimer = 0.25;
            }
          }
        } else {
          // Waiting for player to tap centered ⚡ TURBO! orb
          spawnTimer -= dt;
          if (spawnTimer <= 0) {
            spawnItem(Math.random() < 0.6 ? 'chicken' : 'salmon', undefined, 0, { speedScale: 1.68 });
            spawnTimer = 0.40;
          }
        }
      } else if (introStep === 7) {
        if (introPassivePhase === 'eat') {
          spawnTimer -= dt;
          const activeSnacks = items.filter((it) => !isHazardDef(it.def)).length;
          if (spawnTimer <= 0 && (miloSnacksEaten + activeSnacks) < INTRO_PASSIVE_SNACK_TARGET) {
            const sx = clamp(catX + (Math.random() - 0.5) * 44, 48, viewW - 48);
            spawnItem(Math.random() < 0.6 ? 'chicken' : 'salmon', sx, 0, {
              forcedSpeed: 245,
              speedScale: 1.95,
              introTag: ''
            });
            spawnTimer = 0.14;
          }
        } else if (introPassivePhase === 'blink') {
          introPassiveTimer = Math.max(0, introPassiveTimer - dt);
          if (introPassiveTimer <= 0) {
            introPassivePhase = 'done';
            introStep = 8;
            introDone = true;
            introExplainTimer = INTRO_EXPLAIN_DURATION;
            const st8 = introStepLoc(7);
            showIntroBanner({
              stepLabel: st8.stepLabel,
              name: st8.name,
              explainLines: st8.explainLines,
              text: st8.explain,
              sprite: st8.sprite,
              isExplain: true
            });
          }
        }
      }
    } else if (inComboTime) {
      // COMBO TIME (= Turbo active!): heavy snack downpour + GIANT 3× TRAPS!
      comboFloodTimer -= dt;
      if (comboFloodTimer <= 0 && items.length < MAX_ITEMS) {
        const floodCount = Math.random() < 0.5 ? 3 : 4;
        const fLanes = [0, 1, 2, 3, 4];
        for (let i = fLanes.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = fLanes[i]; fLanes[i] = fLanes[j]; fLanes[j] = tmp;
        }
        for (let k = 0; k < floodCount; k++) {
          if (items.length >= MAX_ITEMS) break;
          const stype = Math.random() < 0.48 ? 'salmon' : 'chicken';
          spawnItem(stype, getLaneX(fLanes[k % fLanes.length], 5), k * 18, { isBonusRain: true, speedScale: 1.05 });
        }
        comboFloodTimer = 0.22;
      }

      giantTrapTimer -= dt;
      const giantCount = items.filter((it) => it.isGiant).length;
      if (giantTrapTimer <= 0 && giantCount < 2) {
        // Choose a fair dodgeable lane so player always has escape room
        const leftHalf = catX < viewW / 2;
        const gx = Math.random() < 0.65
          ? (leftHalf ? viewW * (0.28 + Math.random() * 0.25) : viewW * (0.47 + Math.random() * 0.25))
          : (72 + Math.random() * Math.max(40, viewW - 144));
        // v12: 雪球 Combo Giant 3× Traps fall 15% faster than other cats!
        const giantSpeedScale = state.selectedCat === 'luna' ? (0.80 * 1.15) : 0.80;
        spawnItem(pickHazardType(), gx, 0, { isGiant: true, speedScale: giantSpeedScale });
        giantTrapTimer = 1.25; // +8% trap cadence vs 1.35
      }
    } else {
      // Calm normal waves (3 traps only + periodic moving Golden Can to charge Turbo!)
      if (postIntroHoldTimer <= 0) {
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        const lanes = [0, 1, 2, 3, 4];
        for (let i = lanes.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = lanes[i]; lanes[i] = lanes[j]; lanes[j] = tmp;
        }
        let waveCount = 1;
        const roll = Math.random();
        if (roll < diff.tripleWaveChance) waveCount = 2;
        else if (roll < diff.tripleWaveChance + diff.doubleWaveChance) waveCount = 2;
        let hazardsInWave = 0;
        const maxHazInWave = survivalSec >= 35 ? 2 : 1;
        for (let w = 0; w < waveCount; w++) {
          let t = pickItemType(diff);
          const isH = isHazardDef(ITEM_DEFS[t]);
          if (isH && hazardsInWave >= maxHazInWave) {
            t = Math.random() < 0.62 ? 'chicken' : 'salmon';
          } else if (isH) {
            hazardsInWave += 1;
          }
          spawnItem(t, getLaneX(lanes[w % lanes.length], 5), w * (28 + Math.random() * 24));
        }
        spawnTimer = diff.interval * (0.9 + Math.random() * 0.28);
      }

      // Guarantee moving Golden Cans appear periodically when Turbo isn't full
      goldenSpawnTimer -= dt;
      const hasGolden = items.some((it) => it.type === 'golden');
      if (goldenSpawnTimer <= 0 && turboCharge < 100 && !hasGolden) {
        spawnItem('golden', undefined, 0, { speedScale: 0.90 });
        goldenCooldown = 3.2;
        goldenSpawnTimer = 5.2 + Math.random() * 1.6;
      }
      }
    }

    // v15/v21: When player has <= 1 heart left (incl. 0.5!) in normal play, drop a fast vertical rescue heart every 4–8s!
    if (!isIntroRound && hp > 0 && hp <= 1) {
      if (!wasLowHpForHeart) {
        wasLowHpForHeart = true;
        heartSpawnTimer = nextHeartInterval();
      } else {
        heartSpawnTimer -= dt;
        if (heartSpawnTimer <= 0) {
          const hasHeart = items.some((it) => it.type === 'heart');
          if (!hasHeart) {
            spawnItem('heart', undefined, 0);
          }
          heartSpawnTimer = nextHeartInterval();
        }
      }
    } else if (wasLowHpForHeart || heartSpawnTimer > 0) {
      wasLowHpForHeart = false;
      heartSpawnTimer = 0;
    }

    // Tick 雪球 PUSH timing:
    // - 1st time ever: visible [0, 3.0s)
    // - Thereafter forever: continuously loops 0.14s visible / 0.14s hidden (0.28s cycle) until trap exits or pushed!
    if (lunaPushActive) {
      lunaPushElapsed += dt;
      if (
        !inComboTime ||
        !lunaPushTargetItem ||
        !items.includes(lunaPushTargetItem) ||
        lunaPushTargetItem.pushedAway
      ) {
        lunaPushActive = false;
        lunaPushVisible = false;
        lunaPushRemaining = 0;
        lunaPushTargetItem = null;
      } else if (lunaPushMode === 'first') {
        if (lunaPushElapsed < 3.0) {
          lunaPushVisible = true;
          lunaPushRemaining = Math.max(0, 3.0 - lunaPushElapsed);
        } else {
          lunaPushActive = false;
          lunaPushVisible = false;
          lunaPushRemaining = 0;
          lunaPushTargetItem = null;
        }
      } else {
        const cycle = lunaPushElapsed % 0.28;
        lunaPushVisible = cycle < 0.14;
        lunaPushRemaining = lunaPushVisible ? Math.max(0, 0.14 - cycle) : 0;
      }
    }

    // Update falling items & check collisions
    const catRect = getCatRect();
    const baseCatchHalfW = 24;
    const skillMagnetMult = 1 + (activeSkills.magnetBonusPct || 0) / 100;
    const leonTurboMult = (inComboTime && state.selectedCat === 'maine') ? 1.5 : 1.0;
    const snackCatchHalfW = baseCatchHalfW * catStats.snackHitboxMult * skillMagnetMult * leonTurboMult;
    const hazardCatchHalfW = 22;
    const catchTop = catRect.drawY + 6;
    const catchBottom = catRect.footY - 2;
    const floorY = getFloorY();

    const comboSpeedBoost = inComboTime ? 1.32 : 1.0;
    const fallSpeedMult = diff.speedMult * (diff.timeSpeedBoost || 1.0) * comboSpeedBoost;

    introParadePaceMult = 1.0;
    if (isIntroRound && !introDone && introStep <= 5 && introTrapDemoTimer > 0) {
      const leadIt = items.find((it) => it.introQueueStep === introStep);
      if (leadIt) {
        const geom = getIntroParadeGeometry();
        const baseV = leadIt.introExactSpeed || geom.speed;
        const targetEndY = geom.catchContactY - INTRO_PARADE_APPROACH_SEC * baseV;
        const idealV = (targetEndY - leadIt.y) / Math.max(0.08, introTrapDemoTimer);
        introParadePaceMult = clamp(idealV / Math.max(1, baseV), 0.80, 1.25);
      }
    }

    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      if (!it) continue;

      // Pushed-away Giant 3× Trap flies dramatically off-screen (no collision!)
      if (it.pushedAway) {
        it.x += it.pushVx * dt;
        it.y += it.pushVy * dt;
        it.pushRot = (it.pushRot || 0) + (it.pushVx >= 0 ? 10 : -10) * dt;
        if (it.x < -140 || it.x > viewW + 140 || it.y < -160) {
          items.splice(i, 1);
        }
        continue;
      }

      const isHazard = isHazardDef(it.def);
      if (it.type === 'heart') {
        it.y += it.baseSpeed * dt;
      } else if (isIntroRound && !introDone && it.introQueueStep >= 0 && typeof it.introExactSpeed === 'number') {
        it.y += it.introExactSpeed * introParadePaceMult * dt;
      } else {
        const toySlowMult = (isHazard && toySlowTrapsTimer > 0) ? 0.60 : 1.0;
        it.y += it.baseSpeed * fallSpeedMult * toySlowMult * dt;
      }
      it.wobblePhase += dt * 3.1;

      // Moving Golden Can glides horizontally left-right and bounces off screen edges!
      if (it.vx) {
        it.x += it.vx * dt;
        if (it.x < 30) {
          it.x = 30;
          it.vx = Math.abs(it.vx);
        } else if (it.x > viewW - 30) {
          it.x = viewW - 30;
          it.vx = -Math.abs(it.vx);
        }
      }

      it.isDrifting = false;
      it.driftDir = 0;

      let drawX = it.x + Math.sin(it.wobblePhase) * it.wobbleAmp;

      // v31: Continuous timed tutorial parade — NEVER stops mid-screen; smoothly pre-aligns & homes active target onto cat!
      if (isIntroRound && !introDone) {
        const matchesStep = introStep <= 5 && (
          introStep === 0
            ? (it.type === 'chicken' || it.type === 'salmon')
            : (it.type === INTRO_STEPS[introStep].targetType)
        );
        if (introStep <= 5 && it.introQueueStep === introStep && introTrapDemoTimer > 0 && introTrapDemoTimer <= 0.55 && it.y > 0) {
          it.x += (catRect.cx - it.x) * Math.min(1, dt * 3.5);
          if (it.vx) it.vx *= Math.max(0, 1 - dt * 5.0);
          drawX = it.x + Math.sin(it.wobblePhase) * it.wobbleAmp;
        } else if (matchesStep && introTrapDemoTimer <= 0 && it.y > 0) {
          const stTagObj = introStepLoc(introStep);
          if (it.introQueueStep === introStep && stTagObj && stTagObj.tag) {
            it.introTag = stTagObj.tag;
          }
          const targetX = introStep === 0
            ? clamp(catRect.cx + (it.introOffsetX || 0), 32, viewW - 32)
            : catRect.cx;
          it.x += (targetX - it.x) * Math.min(1, dt * 14.0);
          if (it.vx) it.vx *= Math.max(0, 1 - dt * 14.0);
          if (it.wobbleAmp) it.wobbleAmp *= Math.max(0, 1 - dt * 12.0);
          drawX = it.x + Math.sin(it.wobblePhase) * it.wobbleAmp;
        } else if (introStep === 7 && introPassivePhase === 'eat' && !isHazard && it.y > 0) {
          it.x += (catRect.cx - it.x) * Math.min(1, dt * 8.0);
          drawX = it.x;
        } else if (introStep === 6 && introComboPhase === 'active_giant' && isHazard && it.isGiant && it.y > -it.size * 0.4) {
          const homingRate = it.y > viewH * 0.22 ? 12.0 : 8.0;
          it.x += (catRect.cx - it.x) * Math.min(1, dt * homingRate);
          drawX = it.x;
        }
      }

      // 雪球 Combo Time pulls ALL good snacks AND slowly sucks Giant 3× Traps toward her!
      if (inComboTime && state.selectedCat === 'luna' && it.y >= -20) {
        if (!lunaSuctionNotified && it.y > 0) {
          lunaSuctionNotified = true;
          spawnPassiveCallout(tr('passive_luna_suction'));
        }
        if (!isHazard && it.type !== 'heart' && it.y > 0) {
          const dxPull = catRect.cx - it.x;
          it.x += dxPull * Math.min(1, dt * 7.2);
          it.y += (floorY - 24 - it.y) * Math.min(1, dt * 2.2);
          drawX = it.x;
        } else if (isHazard && it.isGiant) {
          if (it.y > 0) {
            const dxTrap = clamp(catRect.cx - it.x, -145, 145);
            it.x += dxTrap * Math.min(1, dt * 1.45);
            drawX = it.x + Math.sin(it.wobblePhase) * it.wobbleAmp;
          }
          if (it.y >= -20 && !it.lunaPushOffered && !lunaPushActive) {
            it.lunaPushOffered = true;
            const seenBefore = Boolean(GameStorage.getState().hasSeenLunaPushPrompt);
            if (!seenBefore && GameStorage.markLunaPushPromptSeen) {
              GameStorage.markLunaPushPromptSeen();
            }
            lunaPushMode = seenBefore ? 'repeat' : 'first';
            lunaPushActive = true;
            lunaPushElapsed = 0;
            lunaPushVisible = true;
            lunaPushRemaining = seenBefore ? 0.14 : 3.0;
            lunaPushTargetItem = it;
          }
        }
      }

      // 麻糬 (Calico Munchkin) passive: 35% chance to transform incoming small traps into Golden Cans AND eat immediately!
      if (!inComboTime && (catStats.transformRadius || 0) > 0 && isHazard && !it.isGiant && it.y > 0 && it.y < floorY) {
        const dx = drawX - catRect.cx;
        const dy = it.y - (floorY - 28);
        const dist = Math.hypot(dx, dy);
        if (dist < catStats.transformRadius && !it.mochiChecked) {
          it.mochiChecked = true;
          if (Math.random() < (catStats.transformChance || 0.35)) {
            it.type = 'golden';
            it.def = ITEM_DEFS.golden;
            it.mochiTransformed = true;
            it.vx = 0;
            it.x = drawX;
            it.wobbleAmp = 0;
            it.speedRatio = 0.5;
            it.speedScoreMult = 1.5;
            RetroAudio.playTrapBounce();
            spawnShockwave(drawX, it.y, '#FFD93D', 54);
            spawnBurst(drawX, it.y, ['#FFD93D', '#FF5BB2', '#FFFFFF'], 10, true);
            spawnPassiveCallout(tr('passive_mochi_gold'));
            spawnPopup(drawX, it.y - 28, tr('popup_mochi_gold'), '#D97706', true, 2.2);
            handleCatch(it);
            const ci = items.indexOf(it);
            if (ci >= 0) items.splice(ci, 1);
            if (i > items.length) i = items.length;
            continue;
          }
        }
      }

      if (isIntroRound && !introDone && it.introQueueStep >= 0 && (it.introQueueStep > introStep || introTrapDemoTimer > 0)) continue;
      const stillHazard = isHazardDef(it.def);
      const halfW = stillHazard ? (it.isGiant ? Math.round(it.size * 0.34) : hazardCatchHalfW) : snackCatchHalfW;
      const hitY = (it.y + it.size * 0.42) >= catchTop && (it.y - it.size * 0.42) <= catchBottom;

      // 煤球 3-clone collision handling during Combo Time:
      // - Snack hit by any alive clone is caught normally!
      // - v17: ANY clone hitting a trap immediately ends Combo Time (bursts all clones, zero heart loss).
      if (state.selectedCat === 'shadow' && inComboTime && shadowClones.length > 0) {
        const aliveClones = shadowClones.filter((c) => c.alive);
        if (aliveClones.length > 0) {
          const hitClones = hitY
            ? aliveClones.filter((c) => Math.abs(drawX - clamp(catRect.cx + c.offsetX, 24, viewW - 24)) <= (halfW + (it.isGiant ? 12 : it.size * 0.28)))
            : [];
          if (hitClones.length > 0) {
            if (!stillHazard) {
              it.x = drawX;
              handleCatch(it);
              const ci = items.indexOf(it);
              if (ci >= 0) items.splice(ci, 1);
              if (i > items.length) i = items.length;
              continue;
            }
            aliveClones.forEach((c) => {
              const cx = clamp(catRect.cx + c.offsetX, 24, viewW - 24);
              spawnBurst(cx, floorY - 28, ['#312E81', '#9EA6FF', '#FFFFFF'], 9, false);
            });
            shadowClones = [];
            it.x = drawX;
            handleCatch(it);
            const ci = items.indexOf(it);
            if (ci >= 0) items.splice(ci, 1);
            if (i > items.length) i = items.length;
            continue;
          }
          if (it.y - it.size * 0.4 > floorY + 8) {
            items.splice(i, 1);
          }
          continue;
        }
      }

      const hitX = Math.abs(drawX - catRect.cx) <= (halfW + (it.isGiant ? 12 : it.size * 0.28));

      if (hitX && hitY) {
        it.x = drawX;
        handleCatch(it);
        const ci = items.indexOf(it);
        if (ci >= 0) items.splice(ci, 1);
        if (isIntroRound && introExplainTimer > 0) break;
        if (i > items.length) i = items.length;
        continue;
      }

      if (it.y - it.size * 0.4 > floorY + 8) {
        items.splice(i, 1);
      }
    }

    // Update warnings
    for (let i = warnings.length - 1; i >= 0; i--) {
      warnings[i].life -= dt;
      if (warnings[i].life <= 0) warnings.splice(i, 1);
    }

    // Update shockwaves
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.life -= dt;
      if (sw.life <= 0) { shockwaves.splice(i, 1); continue; }
      const p = 1 - sw.life / sw.maxLife;
      sw.r = 8 + (sw.maxR - 8) * p;
    }

    // Update afterimages
    for (let i = afterimages.length - 1; i >= 0; i--) {
      afterimages[i].life -= dt;
      if (afterimages[i].life <= 0) afterimages.splice(i, 1);
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      p.vy += 320 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    // Update popups (gentle rise so >= 2.0s popups remain readable; non-score popups never overlap banners/each other!)
    const popupRiseSpeed = 24;
    const flashActive = Boolean(el.flashBanner && el.flashBanner.classList && !el.flashBanner.classList.contains('hidden'));
    const passiveBandActive = passiveBannerTimer > 0;
    const flashLoR = viewH * 0.17;
    const flashHiR = viewH * 0.29;
    const passiveLoR = viewH * 0.34;
    const passiveHiR = viewH * 0.56;
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.life -= dt;
      if (pop.life <= 0) { popups.splice(i, 1); continue; }
      const nextY = pop.y - popupRiseSpeed * dt;
      if (pop.isScore) {
        pop.y = nextY;
      } else {
        let blocked = nextY < 96;
        if (!blocked && flashActive && nextY > flashLoR && nextY < flashHiR) blocked = true;
        if (!blocked && passiveBandActive && nextY > passiveLoR && nextY < passiveHiR) blocked = true;
        if (!blocked) {
          for (let j = 0; j < popups.length; j++) {
            if (j === i) continue;
            const other = popups[j];
            if (!other.isScore && other.y < pop.y && Math.abs(other.y - nextY) < 28) {
              blocked = true;
              break;
            }
          }
        }
        if (!blocked) pop.y = nextY;
      }
    }

    // Update passive callout bubbles beside cat
    for (let i = passiveCallouts.length - 1; i >= 0; i--) {
      const pc = passiveCallouts[i];
      pc.life -= dt;
      if (pc.life <= 0) { passiveCallouts.splice(i, 1); continue; }
      pc.x = clamp(catX + pc.side * 78, 72, viewW - 72);
      pc.y = getFloorY() - 56;
    }

    // Update flying golden Turbo shooting-star comets & toxic drain VFX
    updateTurboVfx(dt);

    bgClouds.forEach((c) => {
      c.x += c.speed * dt;
      if (c.x > 1.2) c.x = -0.2;
    });

    if (currentSeason !== 'sunny') {
      bgPetals.forEach((p) => {
        p.x += (p.vx + Math.sin(animTime * 2 + p.phase) * 0.015) * dt;
        p.y += p.vy * dt;
        if (p.y > 1.05) p.y = -0.05;
        if (p.x > 1.08) p.x = -0.06;
      });
    }

    updateHud();
  }

  function renderGameplay() {
    const ctx = el.ctx;
    if (!ctx) return;
    const state = GameStorage.getState();

    ctx.save();
    if (shakeTimer > 0) {
      const mag = shakeIntensity * Math.min(1.1, shakeTimer / 0.3);
      ctx.translate(
        Math.round((Math.random() * 2 - 1) * mag),
        Math.round((Math.random() * 2 - 1) * mag)
      );
    }

    // 1. Backdrop: Cached Calm Season (1 blit!) vs Psychedelic Rainbow Space (ONLY during Combo Time = Turbo!)
    const psychedelic = mode === 'playing' && turboActiveTimer > 0;
    const floorY = getFloorY();

    if (psychedelic) {
      const hue = (animTime * 95) % 360;
      const sky = ctx.createLinearGradient(0, 0, 0, viewH);
      sky.addColorStop(0, `hsl(${hue}, 92%, 62%)`);
      sky.addColorStop(0.5, `hsl(${(hue + 75) % 360}, 92%, 68%)`);
      sky.addColorStop(1, `hsl(${(hue + 160) % 360}, 90%, 62%)`);
      ctx.fillStyle = sky;
      ctx.fillRect(-16, -16, viewW + 32, viewH + 32);

      // Rotating 8-spoke rainbow starburst rays (lightweight for mobile!)
      const cx = viewW / 2;
      const cy = viewH * 0.40;
      const rayLen = Math.hypot(viewW, viewH);
      const baseHue = (animTime * 110) % 360;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(animTime * 0.72);
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = `hsla(${(baseHue + i * 45) % 360}, 100%, 72%, 0.24)`;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        const a0 = (i * Math.PI) / 4;
        const a1 = a0 + Math.PI / 8;
        ctx.lineTo(Math.cos(a0) * rayLen, Math.sin(a0) * rayLen);
        ctx.lineTo(Math.cos(a1) * rayLen, Math.sin(a1) * rayLen);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 2 expanding concentric neon warp rings
      ctx.save();
      for (let k = 0; k < 2; k++) {
        const rr = ((animTime * 120 + k * 130) % 260) + 20;
        const ringAlpha = Math.max(0, 0.48 * (1 - rr / 280));
        ctx.strokeStyle = `hsla(${(baseHue + k * 150) % 360}, 100%, 92%, ${ringAlpha.toFixed(2)})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, rr, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // Cached neon checkerboard floor strip
      const psyKey = Math.sin(animTime * 10) > 0 ? 'psyFloorA' : 'psyFloorB';
      if (seasonBgCache[psyKey]) {
        ctx.drawImage(seasonBgCache[psyKey], 0, floorY);
      } else {
        ctx.fillStyle = '#FFF1B5';
        ctx.fillRect(0, floorY, viewW, viewH - floorY);
      }
    } else {
      // Single offscreen blit for static sky + hill + checkerboard floor!
      if (seasonBgCache[currentSeason]) {
        ctx.drawImage(seasonBgCache[currentSeason], 0, 0);
      } else {
        ctx.fillStyle = currentSeason === 'sakura' ? '#FFE4F2' : (currentSeason === 'autumn' ? '#FED7AA' : '#BAE6FD');
        ctx.fillRect(0, 0, viewW, viewH);
      }

      if (currentSeason === 'sunny') {
        const sunX = viewW - 64;
        const sunY = 128;
        ctx.save();
        ctx.translate(sunX, sunY);
        ctx.rotate(animTime * 0.22);
        ctx.fillStyle = 'rgba(255, 232, 102, 0.48)';
        for (let r = 0; r < 6; r++) {
          ctx.rotate(Math.PI / 3);
          ctx.fillRect(28, -4, 18, 8);
        }
        ctx.restore();
        ctx.fillStyle = 'rgba(255, 244, 163, 0.45)';
        ctx.fillRect(sunX - 30, sunY - 30, 60, 60);
        ctx.fillStyle = '#FFE066';
        ctx.fillRect(sunX - 22, sunY - 22, 44, 44);
        ctx.fillStyle = '#FFF9C4';
        ctx.fillRect(sunX - 14, sunY - 14, 28, 28);
      }

      // Pre-rendered cloud sprite blits (zero radial gradients per frame!)
      if (cloudCanvas) {
        bgClouds.forEach((c) => {
          const diam = c.r * 2;
          ctx.drawImage(cloudCanvas, Math.round(c.x * viewW - c.r), Math.round(c.y * viewH - c.r), diam, diam);
        });
      }

      // Drifting sakura petals / autumn maple leaves
      if (currentSeason !== 'sunny') {
        bgPetals.forEach((p) => {
          const px = Math.round(p.x * viewW);
          const py = Math.round(p.y * viewH);
          ctx.fillStyle = p.color;
          if (currentSeason === 'autumn') {
            ctx.fillRect(px - p.size / 2, py - p.size / 2, p.size, p.size);
          } else {
            ctx.fillRect(px - p.size / 2, py - p.size * 0.35, p.size, Math.max(2, p.size * 0.7));
          }
        });
      }
    }

    // Subtle twinkling stars
    bgStars.forEach((st) => {
      const alpha = (psychedelic ? 0.55 : 0.22) + (psychedelic ? 0.45 : 0.30) * Math.abs(Math.sin(animTime * st.speed + st.phase));
      ctx.fillStyle = psychedelic
        ? `rgba(255, 255, 255, ${alpha.toFixed(2)})`
        : `rgba(255, 250, 210, ${alpha.toFixed(2)})`;
      const sx = Math.round(st.x * viewW);
      const sy = Math.round(st.y * viewH);
      const s = st.size * 2;
      ctx.fillRect(sx, sy, s, s);
    });

    // Edge neon speed lines during Psychedelic Combo Time or high-intensity survival (35s+)
    if (psychedelic || (mode === 'playing' && !isIntroRound && survivalSec >= 35)) {
      const lineColors = ['#FF5BB2', '#00F5D4', '#FFD93D', '#FFFFFF'];
      ctx.lineWidth = psychedelic ? 4 : 3;
      const lineCount = psychedelic ? 8 : 6;
      for (let i = 0; i < lineCount; i++) {
        const sideLeft = i % 2 === 0;
        const lx = sideLeft ? (4 + (i % 3) * 6) : (viewW - 4 - (i % 3) * 6);
        const ly = ((animTime * 960 + i * 120) % (viewH + 120)) - 60;
        ctx.strokeStyle = psychedelic ? lineColors[i % lineColors.length] : 'rgba(255, 255, 255, 0.55)';
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx, ly + (psychedelic ? 56 : 42));
        ctx.stroke();
      }
    }

    // Top-screen hazard preview warnings (normal & Giant 3× Combo traps!)
    warnings.forEach((w) => {
      const blink = Math.sin(animTime * 34) > -0.25;
      if (!blink) return;
      const wx = Math.round(clamp(w.x, 48, viewW - 48));
      const wy = 98;
      if (w.kind === 'giant') {
        ctx.fillStyle = '#FF2E63';
        ctx.fillRect(wx - 43, wy - 12, 86, 24);
        ctx.strokeStyle = '#FFD93D';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(wx - 43, wy - 12, 86, 24);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 11px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(tr('canvas_giant_warn'), wx, wy + 1, 80);
      } else if (w.kind === 'heart') {
        ctx.fillStyle = '#FF5BB2';
        ctx.fillRect(wx - 32, wy - 13, 64, 26);
        ctx.strokeStyle = '#FFD93D';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(wx - 32, wy - 13, 64, 26);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 12px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('❤️ +1!', wx, wy + 1);
      } else {
        ctx.fillStyle = '#E11D48';
        ctx.fillRect(wx - 9, wy - 9, 18, 18);
        ctx.strokeStyle = '#1A1A1A';
        ctx.lineWidth = 2;
        ctx.strokeRect(wx - 9, wy - 9, 18, 18);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 12px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('!', wx, wy + 1);
      }
    });

    // Giant central Combo Slam graphic (behind items so gameplay stays clear)
    if (comboSlamTimer > 0 && comboSlamText) {
      const progress = Math.min(1, comboSlamTimer / 0.45);
      const scl = 1 + (1 - progress) * 0.22;
      const slamY = passiveBannerTimer > 0 ? viewH * 0.64 : viewH * 0.34;
      ctx.save();
      ctx.translate(Math.round(viewW / 2), Math.round(slamY));
      ctx.scale(scl, scl);
      ctx.globalAlpha = Math.min(0.95, progress);
      ctx.font = '900 26px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#1A1A1A';
      ctx.strokeText(comboSlamText, 0, 0);
      ctx.fillStyle = comboSlamColor;
      ctx.fillText(comboSlamText, 0, 0);
      ctx.restore();
    }

    // 4. Falling items
    const drawCatRect = getCatRect();
    items.forEach((it) => {
      const dx = Math.round(it.x + (it.pushedAway ? 0 : Math.sin(it.wobblePhase) * it.wobbleAmp));
      const dy = Math.round(it.y);
      const drawX = Math.round(dx - it.size / 2);
      const drawY = Math.round(dy - it.size / 2);

      // Luna Combo Time: pulsing pink suction beam connecting Luna to sucked Giant 3× Traps!
      if (psychedelic && state.selectedCat === 'luna' && isHazardDef(it.def) && it.isGiant && !it.pushedAway && it.y > 0) {
        ctx.save();
        ctx.strokeStyle = Math.sin(animTime * 18) > 0 ? 'rgba(255, 91, 178, 0.72)' : 'rgba(255, 217, 61, 0.72)';
        ctx.lineWidth = 4;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(Math.round(drawCatRect.cx), Math.round(drawCatRect.drawY + 12));
        ctx.lineTo(dx, dy);
        ctx.stroke();
        ctx.restore();
      }

      if (it.pushedAway) {
        ctx.save();
        ctx.translate(dx, dy);
        ctx.rotate(it.pushRot || 0);
        PixelSprites.draw(ctx, it.def.sprite, -it.size / 2, -it.size / 2, it.scale, false);
        ctx.restore();
        return;
      }

      if (it.type === 'golden') {
        // Horizontal motion glow & lightning trail so moving Golden Can stands out!
        const dir = it.vx >= 0 ? 1 : -1;
        ctx.fillStyle = 'rgba(255, 217, 61, 0.35)';
        ctx.fillRect(drawX - 6 - dir * 10, drawY - 4, it.size + 12, it.size + 8);
        for (let k = 0; k < 2; k++) {
          const ang = animTime * 7 + k * Math.PI;
          PixelSprites.draw(ctx, 'icon_star', dx + Math.cos(ang) * 26 - 4, dy + Math.sin(ang) * 20 - 4, 1, false);
        }
        ctx.fillStyle = '#1A1A1A';
        ctx.fillRect(dx - 24, drawY - 16, 48, 13);
        ctx.fillStyle = '#FFD93D';
        ctx.font = '900 9px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(dir > 0 ? '⚡ ▶' : '◀ ⚡', dx, drawY - 9);
      } else if (it.type === 'heart') {
        // Fast vertical rescue heart: glowing speed streaks, pulsing pink/white halo, and mini +1 tag!
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 91, 178, 0.85)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(dx, dy - 56);
        ctx.lineTo(dx, dy - 12);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 217, 61, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(dx - 14, dy - 46);
        ctx.lineTo(dx - 14, dy - 14);
        ctx.moveTo(dx + 14, dy - 46);
        ctx.lineTo(dx + 14, dy - 14);
        ctx.stroke();

        const pulse = 0.5 + 0.5 * Math.sin(animTime * 16);
        const haloGrad = ctx.createRadialGradient(dx, dy, 4, dx, dy, it.size * 0.9 + pulse * 6);
        haloGrad.addColorStop(0, 'rgba(255, 255, 255, 0.78)');
        haloGrad.addColorStop(0.55, 'rgba(255, 91, 178, 0.45)');
        haloGrad.addColorStop(1, 'rgba(255, 91, 178, 0)');
        ctx.fillStyle = haloGrad;
        ctx.beginPath();
        ctx.arc(dx, dy, it.size * 0.9 + pulse * 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.fillStyle = '#FF5BB2';
        ctx.fillRect(dx - 23, drawY - 20, 46, 16);
        ctx.strokeStyle = '#1A1A1A';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(dx - 23, drawY - 20, 46, 16);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 10.5px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('❤️ +1', dx, drawY - 12);
      } else if (isHazardDef(it.def)) {
        const isReverse = it.type === 'chocolate';
        const isSlow = it.type === 'hairball';

        if (it.isGiant) {
          // Huge 3× Trap pulsing danger border box + bold 3×! header badge
          const flashOn = Math.sin(animTime * 16) > 0;
          ctx.fillStyle = flashOn ? 'rgba(255, 46, 99, 0.24)' : 'rgba(255, 217, 61, 0.22)';
          ctx.fillRect(drawX - 6, drawY - 6, it.size + 12, it.size + 12);
          ctx.strokeStyle = flashOn ? '#FF2E63' : '#FFD93D';
          ctx.lineWidth = 4;
          ctx.strokeRect(drawX - 6, drawY - 6, it.size + 12, it.size + 12);

          ctx.fillStyle = '#FF2E63';
          ctx.fillRect(dx - 24, drawY - 22, 48, 16);
          ctx.strokeStyle = '#1A1A1A';
          ctx.lineWidth = 2;
          ctx.strokeRect(dx - 24, drawY - 22, 48, 16);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '900 11px "Press Start 2P", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('3×!', dx, drawY - 13);
        } else {
          ctx.fillStyle = isReverse ? 'rgba(124, 58, 237, 0.24)' : (isSlow ? 'rgba(139, 92, 246, 0.20)' : 'rgba(225, 29, 72, 0.20)');
          ctx.fillRect(drawX - 2, drawY - 2, it.size + 4, it.size + 4);
          const pipW = isReverse ? 14 : 12;
          ctx.fillStyle = (isReverse || isSlow) ? '#7C3AED' : '#E11D48';
          ctx.fillRect(dx - pipW / 2, drawY - 12, pipW, 10);
          ctx.strokeStyle = '#1A1A1A';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(dx - pipW / 2, drawY - 12, pipW, 10);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '900 8px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(isReverse ? '?' : '!', dx, drawY - 7);
        }
      }

      // Intro Round clear floating prompt pill (shown on traps AND moving golden can!)
      if (it.introTag) {
        const tagW = Math.max(66, it.introTag.length * 10 + 14);
        const tagH = 18;
        const tagX = clamp(dx, tagW / 2 + 4, viewW - tagW / 2 - 4);
        const tagY = Math.max(6, it.type === 'golden' ? drawY - 36 : drawY - 32);
        ctx.fillStyle = '#1A1A1A';
        ctx.fillRect(tagX - tagW / 2, tagY, tagW, tagH);
        ctx.strokeStyle = '#FFD93D';
        ctx.lineWidth = 2;
        ctx.strokeRect(tagX - tagW / 2, tagY, tagW, tagH);
        ctx.fillStyle = '#FFD93D';
        ctx.font = '900 10.5px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(it.introTag, tagX, tagY + tagH / 2 + 0.5);
      }

      // Fast-snack upward wind-streak cue (faster = higher score!) & Combo rain streaks
      if (!isHazardDef(it.def) && it.type !== 'heart' && (psychedelic || (it.speedRatio || 0) >= 0.6)) {
        const isFast = (it.speedRatio || 0) >= 0.6;
        ctx.strokeStyle = it.type === 'golden'
          ? 'rgba(255, 217, 61, 0.90)'
          : (isFast ? 'rgba(255, 91, 178, 0.78)' : 'rgba(255, 255, 255, 0.72)');
        ctx.lineWidth = (it.type === 'golden' || isFast) ? 3 : 2;
        ctx.beginPath();
        ctx.moveTo(dx, drawY - (isFast ? 28 : 22));
        ctx.lineTo(dx, drawY - 2);
        if (isFast) {
          ctx.moveTo(dx - 8, drawY - 18);
          ctx.lineTo(dx - 8, drawY - 4);
          ctx.moveTo(dx + 8, drawY - 18);
          ctx.lineTo(dx + 8, drawY - 4);
        }
        ctx.stroke();
      }

      PixelSprites.draw(ctx, it.def.sprite, drawX, drawY, it.scale, false);
    });

    // 5. Shockwave rings
    shockwaves.forEach((sw) => {
      const a = Math.max(0, sw.life / sw.maxLife);
      ctx.save();
      ctx.globalAlpha = a * 0.85;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(Math.round(sw.x), Math.round(sw.y), Math.round(sw.r), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    // 6. Player cat + lightweight afterimages + Turbo aura + outfit + headwear + LV evolution
    const catRect = getCatRect();
    const catLoadout = GameStorage.getCatLoadout
      ? GameStorage.getCatLoadout(state.selectedCat, state)
      : { accessory: state.equippedAccessory, outfit: state.equippedOutfit, wings: state.equippedWings };
    const catCosmeticOpts = getCosmeticDrawOpts(state, animTime, state.selectedCat);

    // Lightweight base-cat afterimages (skips multi-layer cosmetics/aura for high FPS!)
    afterimages.forEach((ai) => {
      ctx.save();
      ctx.globalAlpha = (ai.life / ai.maxLife) * 0.28;
      const baseKey = `${state.selectedCat}_${ai.pose}`;
      PixelSprites.draw(
        ctx,
        (PixelSprites.RAW_GRIDS && PixelSprites.RAW_GRIDS[baseKey]) ? baseKey : `${state.selectedCat}_idle_0`,
        ai.x - catRect.drawW / 2,
        catRect.drawY,
        catRect.scale,
        ai.flipX
      );
      ctx.restore();
    });

    const miloChubbyX = (state.selectedCat === 'milo' && miloFatStage > 0)
      ? MILO_FAT_STAGES[miloFatStage - 1].widthScale
      : 1.0;

    // 貓草 vertical purification beam when eliminating closest trap in corridor
    if (catnipBeam) {
      const ba = Math.max(0, Math.min(1, catnipBeam.life / catnipBeam.maxLife));
      const beamW = Math.round(28 * (0.6 + 0.4 * ba));
      const bx = Math.round(catnipBeam.x - beamW / 2);
      const bh = Math.max(12, Math.round(catnipBeam.yBottom - catnipBeam.yTop));
      ctx.save();
      ctx.globalAlpha = ba * 0.72;
      ctx.fillStyle = '#34D399';
      ctx.fillRect(bx, Math.round(catnipBeam.yTop), beamW, bh);
      ctx.fillStyle = '#FEF9C3';
      ctx.fillRect(Math.round(catnipBeam.x - beamW * 0.22), Math.round(catnipBeam.yTop), Math.max(4, Math.round(beamW * 0.44)), bh);
      ctx.restore();
    }

    // Soft pixel ground shadow (widens unmistakably as 布丁 gets chubbier!)
    const shadowW = Math.round(44 * miloChubbyX);
    ctx.fillStyle = 'rgba(26, 26, 26, 0.24)';
    ctx.fillRect(Math.round(catRect.cx - shadowW / 2), Math.round(catRect.footY - 2), shadowW, 6);

    // Active Turbo Vortex / Lightning Aura
    const catStats = CAT_STATS[state.selectedCat] || CAT_STATS.milo;
    if (turboActiveTimer > 0) {
      const pulseR = 46 + Math.sin(animTime * 20) * 8;
      ctx.save();
      ctx.strokeStyle = catStats.turboColor || '#B8F566';
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(Math.round(catRect.cx), Math.round(catRect.drawY + catRect.drawH * 0.5), pulseR, animTime * 4, animTime * 4 + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      if (state.selectedCat === 'luna') {
        ctx.strokeStyle = 'rgba(255, 91, 178, 0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(Math.round(catRect.cx), Math.round(catRect.drawY + catRect.drawH * 0.5), 85, 0, Math.PI * 2);
        ctx.stroke();
      } else if (state.selectedCat === 'munchkin') {
        ctx.strokeStyle = 'rgba(255, 217, 61, 0.5)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(Math.round(catRect.cx), Math.round(catRect.drawY + catRect.drawH * 0.5), 120, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    } else if (state.selectedCat === 'luna') {
      const auraAlpha = 0.2 + Math.sin(animTime * 6) * 0.08;
      ctx.strokeStyle = `rgba(255, 91, 178, ${auraAlpha.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(
        Math.round(catRect.cx - 32),
        Math.round(catRect.drawY + 8),
        64,
        Math.round(catRect.drawH - 12)
      );
      ctx.setLineDash([]);
    } else if (state.selectedCat === 'munchkin') {
      const repAlpha = 0.24 + Math.sin(animTime * 5) * 0.08;
      ctx.save();
      ctx.strokeStyle = `rgba(217, 119, 6, ${repAlpha.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(Math.round(catRect.cx), Math.round(catRect.drawY + catRect.drawH * 0.5), 64, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // SR/SSR Shield Ring OR active 木天蓼 5s Golden Invincibility Ring
    if (shieldActive || toyShieldTimer > 0) {
      const sPulse = 36 + Math.sin(animTime * 7) * 3;
      ctx.save();
      ctx.strokeStyle = toyShieldTimer > 0 ? 'rgba(255, 217, 61, 0.92)' : 'rgba(56, 189, 248, 0.85)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(Math.round(catRect.cx), Math.round(catRect.drawY + catRect.drawH * 0.48), sPulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = toyShieldTimer > 0 ? 'rgba(255, 91, 178, 0.78)' : 'rgba(254, 240, 138, 0.72)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(Math.round(catRect.cx), Math.round(catRect.drawY + catRect.drawH * 0.48), sPulse - 4, animTime * 2, animTime * 2 + Math.PI * 1.4);
      ctx.stroke();
      ctx.restore();
    }

    if (slowTimer > 0) {
      ctx.fillStyle = 'rgba(139, 92, 246, 0.24)';
      ctx.fillRect(Math.round(catRect.drawX - 4), Math.round(catRect.drawY + 6), Math.round(catRect.drawW + 8), Math.round(catRect.drawH - 6));
    }
    if (reverseTimer > 0) {
      ctx.fillStyle = 'rgba(124, 58, 237, 0.22)';
      ctx.fillRect(Math.round(catRect.drawX - 6), Math.round(catRect.drawY + 2), Math.round(catRect.drawW + 12), Math.round(catRect.drawH));
    }

    // Apply squash-and-stretch spring + 毛毛 visual scale + 布丁 3-stage visible chubbiness centered at feet
    const visualScale = catStats.visualScale || 1.0;
    if (state.selectedCat === 'shadow' && shadowClones.length > 0 && shadowClones.some((c) => c.alive)) {
      shadowClones.forEach((c) => {
        if (!c.alive) return;
        const cx = clamp(catRect.cx + c.offsetX, 24, viewW - 24);
        ctx.save();
        ctx.globalAlpha = c.offsetX === 0 ? 1.0 : 0.72;
        ctx.strokeStyle = 'rgba(129, 140, 248, 0.85)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(Math.round(cx), Math.round(catRect.drawY + catRect.drawH * 0.5), 31, 0, Math.PI * 2);
        ctx.stroke();
        ctx.translate(Math.round(cx), Math.round(catRect.footY));
        ctx.scale(catScaleX * visualScale, catScaleY * visualScale);
        PixelSprites.drawCatWithAccessory(
          ctx,
          'shadow',
          catPose,
          catLoadout.accessory,
          -catRect.drawW / 2,
          -catRect.drawH + 2,
          catRect.scale,
          catFlipX,
          catLoadout.outfit,
          catCosmeticOpts
        );
        ctx.restore();
        // Remaining clone life mini bar
        const cw = 32;
        const clx = Math.round(cx - cw / 2);
        const cly = Math.round(catRect.footY + 6);
        ctx.fillStyle = '#1A1A1A';
        ctx.fillRect(clx - 1, cly - 1, cw + 2, 5);
        ctx.fillStyle = '#818CF8';
        ctx.fillRect(clx, cly, Math.round(cw * clamp(c.life / c.maxLife, 0, 1)), 3);
      });
    } else {
      const be = catBlinkTimer > 0 ? (INTRO_CAT_BLINK_DURATION - catBlinkTimer) : -1;
      const blinkOn = catBlinkTimer > 0 && (
        (be >= 0 && be < 0.16) ||
        (be >= 0.30 && be < 0.46) ||
        (be >= 0.60 && be < 0.76)
      );
      if (blinkOn) {
        const fw = Math.round(catRect.drawW * miloChubbyX * 1.18);
        const fh = Math.round(catRect.drawH * 1.14);
        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.beginPath();
        ctx.ellipse(Math.round(catRect.cx), Math.round(catRect.drawY + catRect.drawH * 0.5), fw / 2 + 10, fh / 2 + 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFD93D';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.translate(Math.round(catRect.cx), Math.round(catRect.footY));
      ctx.scale(catScaleX * visualScale * miloChubbyX, catScaleY * visualScale);
      PixelSprites.drawCatWithAccessory(
        ctx,
        state.selectedCat,
        catPose,
        catLoadout.accessory,
        -catRect.drawW / 2,
        -catRect.drawH + 2,
        catRect.scale,
        catFlipX,
        catLoadout.outfit,
        catCosmeticOpts
      );
      if (blinkOn) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
        ctx.fillRect(-catRect.drawW / 2, -catRect.drawH + 2, catRect.drawW, catRect.drawH);
      }
      ctx.restore();
      if (blinkOn) {
        const sxOff = Math.round(catRect.drawW * miloChubbyX * 0.55);
        PixelSprites.draw(ctx, 'icon_star', catRect.cx - sxOff - 6, catRect.drawY - 6, 1.5, false);
        PixelSprites.draw(ctx, 'icon_star', catRect.cx + sxOff - 6, catRect.drawY - 6, 1.5, false);
        PixelSprites.draw(ctx, 'icon_star', catRect.cx - sxOff - 10, catRect.footY - 22, 1.3, false);
        PixelSprites.draw(ctx, 'icon_star', catRect.cx + sxOff - 2, catRect.footY - 22, 1.3, false);
      }
    }

    // 雪球 Stamina Bar below cat feet when draining or panting
    if (catStats.usesStamina && (catStamina < 99 || pantTimer > 0)) {
      const bw = 38;
      const bh = 5;
      const bx = Math.round(catRect.cx - bw / 2);
      const by = Math.round(catRect.footY + 6);
      const pctS = pantTimer > 0 ? (pantTimer / 1.6) : (catStamina / 100);
      ctx.fillStyle = '#1A1A1A';
      ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = pantTimer > 0 ? '#EF4444' : (catStamina < 35 ? '#F97316' : '#22C55E');
      ctx.fillRect(bx, by, Math.round(bw * clamp(pctS, 0, 1)), bh);
    }

    // Dizzy speech bubble "X_X" OR Reverse curse bubble "?! 反向!" OR 雪球 panting bubble
    if (dizzyTimer > 0 || stunTimer > 0) {
      for (let k = 0; k < 3; k++) {
        const ang = animTime * 9 + (k * Math.PI * 2) / 3;
        PixelSprites.draw(ctx, 'icon_star', catRect.cx + Math.cos(ang) * 26 - 4, catRect.drawY - 6 + Math.sin(ang) * 7, 1, false);
      }
      const bx = Math.round(catRect.cx - 24);
      const by = Math.round(catRect.drawY - 34);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(bx, by, 48, 22);
      ctx.strokeStyle = '#1A1A1A';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(bx, by, 48, 22);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(Math.round(catRect.cx - 4), by + 20, 8, 5);
      ctx.strokeStyle = '#1A1A1A';
      ctx.beginPath();
      ctx.moveTo(Math.round(catRect.cx - 5), by + 22);
      ctx.lineTo(Math.round(catRect.cx), by + 27);
      ctx.lineTo(Math.round(catRect.cx + 5), by + 22);
      ctx.stroke();
      ctx.fillStyle = '#E11D48';
      ctx.font = 'bold 12px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('X_X', Math.round(catRect.cx), by + 12);
    } else if (reverseTimer > 0) {
      const bx = Math.round(catRect.cx - 34);
      const by = Math.round(catRect.drawY - 34);
      ctx.fillStyle = '#7C3AED';
      ctx.fillRect(bx, by, 68, 22);
      ctx.strokeStyle = '#1A1A1A';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(bx, by, 68, 22);
      ctx.fillStyle = '#7C3AED';
      ctx.fillRect(Math.round(catRect.cx - 4), by + 20, 8, 5);
      ctx.strokeStyle = '#1A1A1A';
      ctx.beginPath();
      ctx.moveTo(Math.round(catRect.cx - 5), by + 22);
      ctx.lineTo(Math.round(catRect.cx), by + 27);
      ctx.lineTo(Math.round(catRect.cx + 5), by + 22);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 11px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tr('canvas_reverse'), Math.round(catRect.cx), by + 11);
    } else if (pantTimer > 0) {
      const bx = Math.round(catRect.cx - 34);
      const by = Math.round(catRect.drawY - 34);
      ctx.fillStyle = '#FFEDD5';
      ctx.fillRect(bx, by, 68, 22);
      ctx.strokeStyle = '#1A1A1A';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(bx, by, 68, 22);
      ctx.fillStyle = '#FFEDD5';
      ctx.fillRect(Math.round(catRect.cx - 4), by + 20, 8, 5);
      ctx.strokeStyle = '#1A1A1A';
      ctx.beginPath();
      ctx.moveTo(Math.round(catRect.cx - 5), by + 22);
      ctx.lineTo(Math.round(catRect.cx), by + 27);
      ctx.lineTo(Math.round(catRect.cx + 5), by + 22);
      ctx.stroke();
      ctx.fillStyle = '#9A3412';
      ctx.font = '900 11px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tr('canvas_pant'), Math.round(catRect.cx), by + 11);
    }

    // 7. Particles
    particles.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      if (p.sprite) {
        const pScale = p.sprite === 'icon_heart' ? 1.8 : 1.2;
        const pOff = p.sprite === 'icon_heart' ? 10 : 6;
        PixelSprites.draw(ctx, p.sprite, p.x - pOff, p.y - pOff, pScale, false);
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x - p.size / 2), Math.round(p.y - p.size / 2), p.size, p.size);
        ctx.strokeStyle = '#1A1A1A';
        ctx.lineWidth = 1;
        ctx.strokeRect(Math.round(p.x - p.size / 2), Math.round(p.y - p.size / 2), p.size, p.size);
      }
    });
    ctx.globalAlpha = 1;

    // 7b. Flying golden Turbo shooting-star comets heading to right-edge rail
    turboOrbs.forEach((orb) => {
      if (orb.t < 0 || !orb.trail || orb.trail.length === 0) return;
      ctx.save();
      const tr = orb.trail;
      for (let k = 1; k < tr.length; k++) {
        const frac = k / tr.length;
        ctx.globalAlpha = frac * (orb.isMain ? 0.92 : 0.65);
        ctx.strokeStyle = k > tr.length * 0.65 ? '#FFFFFF' : (k > tr.length * 0.35 ? '#FFD93D' : '#FF5BB2');
        ctx.lineWidth = (orb.isMain ? 12 : 6) * frac;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(Math.round(tr[k - 1].x), Math.round(tr[k - 1].y));
        ctx.lineTo(Math.round(tr[k].x), Math.round(tr[k].y));
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      const hx = Math.round(orb.x);
      const hy = Math.round(orb.y);
      const s = orb.isMain ? 1.85 : 1.15;
      if (global.PixelSprites && PixelSprites.RAW_GRIDS && PixelSprites.RAW_GRIDS.icon_star) {
        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(animTime * (orb.isMain ? 12 : 16));
        PixelSprites.draw(ctx, 'icon_star', Math.round(-4.5 * s), Math.round(-4.5 * s), s, false);
        ctx.restore();
      } else {
        ctx.fillStyle = '#FFD93D';
        ctx.fillRect(hx - 6, hy - 6, 12, 12);
      }
      ctx.restore();
    });

    // 7c. Toxic Bad Can Turbo-drain shatter shards & downward streak out of rail
    turboDrainVfx.forEach((d) => {
      const a = Math.max(0, Math.min(1, d.life / Math.max(0.08, d.maxLife)));
      ctx.save();
      ctx.globalAlpha = a;
      if (d.kind === 'streak') {
        const g = ctx.createLinearGradient(d.x0, d.y0, d.x0, d.yEnd);
        g.addColorStop(0, '#A855F7');
        g.addColorStop(0.55, '#84CC16');
        g.addColorStop(1, 'rgba(225, 29, 72, 0)');
        ctx.strokeStyle = g;
        ctx.lineWidth = 10 * a;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(Math.round(d.x0), Math.round(d.y0));
        ctx.lineTo(Math.round(d.x0), Math.round(d.yEnd));
        ctx.stroke();
      } else {
        const sz = Math.round(d.size * (0.6 + 0.5 * a));
        ctx.fillStyle = d.color;
        ctx.fillRect(Math.round(d.x - sz / 2), Math.round(d.y - sz / 2), sz, sz);
        ctx.strokeStyle = '#1A1A1A';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(Math.round(d.x - sz / 2), Math.round(d.y - sz / 2), sz, sz);
      }
      ctx.restore();
    });

    // 8. Floating Score Popups (fade only in final 0.45s so full >= 2.0s duration is crisp!)
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    popups.forEach((pop) => {
      const a = Math.max(0, Math.min(1, pop.life / 0.45));
      ctx.globalAlpha = a;
      ctx.font = pop.big
        ? '900 16px "Press Start 2P", "Noto Sans TC", sans-serif'
        : '900 13px "Press Start 2P", "Noto Sans TC", sans-serif';
      const maxPopW = Math.max(80, viewW - 24);
      const halfPopW = Math.min(viewW * 0.42, (ctx.measureText ? ctx.measureText(pop.text).width : 0) / 2);
      const px = Math.round(clamp(pop.x, halfPopW + 12, viewW - halfPopW - 12));
      const py = Math.round(pop.y);
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#FFFFFF';
      ctx.strokeText(pop.text, px, py, maxPopW);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, px, py, maxPopW);
    });
    ctx.globalAlpha = 1;

    // 8b. Stark Calm-Down muted cool slate veil after Combo break!
    if (calmSnapTimer > 0) {
      const calmAlpha = 0.30 * Math.min(1, calmSnapTimer / 1.25);
      ctx.fillStyle = `rgba(148, 163, 184, ${calmAlpha.toFixed(2)})`;
      ctx.fillRect(-16, -16, viewW + 32, viewH + 32);
    }

    // 9. Full-screen pastel / danger flash overlay
    if (screenFlashAlpha > 0) {
      ctx.fillStyle = screenFlashColor;
      ctx.globalAlpha = screenFlashAlpha;
      ctx.fillRect(-16, -16, viewW + 32, viewH + 32);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  function renderResultCat(isHappy) {
    if (!el.resultCatCanvas) return;
    const state = GameStorage.getState();
    const ld = GameStorage.getCatLoadout
      ? GameStorage.getCatLoadout(state.selectedCat, state)
      : { accessory: state.equippedAccessory, outfit: state.equippedOutfit, wings: state.equippedWings };
    if (el.resultCatCanvas.width !== 60 || el.resultCatCanvas.height !== 58) {
      el.resultCatCanvas.width = 60;
      el.resultCatCanvas.height = 58;
    }
    const rctx = el.resultCatCanvas.getContext('2d');
    rctx.imageSmoothingEnabled = false;
    rctx.clearRect(0, 0, 60, 58);
    PixelSprites.drawCatWithAccessory(
      rctx,
      state.selectedCat,
      isHappy ? 'happy' : 'idle_0',
      ld.accessory,
      6,
      4,
      2.6,
      false,
      ld.outfit,
      getCosmeticDrawOpts(state, animTime, state.selectedCat)
    );
  }

  function endRound() {
    mode = 'gameover';
    isPaused = false;
    pointerDragging = false;
    resetPadInput();
    reverseTimer = 0;
    stunTimer = 0;
    heartSpawnTimer = 0;
    wasLowHpForHeart = false;
    calmSnapTimer = 0;
    lunaPushActive = false;
    lunaPushVisible = false;
    lunaPushRemaining = 0;
    lunaPushTargetItem = null;
    shadowClones = [];
    catnipBeam = null;
    passiveBannerTimer = 0;
    passiveBannerSkill = '';
    introPassivePhase = 'idle';
    introPassiveTimer = 0;
    introTrapDemoTimer = 0;
    introTrapDemoStepIdx = -1;
    introPendingTrapBuff = null;
    introPendingTrapStepObj = null;
    introComboPhase = 'wait_turbo';
    introComboGiantTimer = 0;
    introComboGiantSpawned = false;
    introStartHoldTimer = 0;
    introParadeSpawned = false;
    introPrompt0Shown = false;
    introParadePaceMult = 1.0;
    postIntroHoldTimer = 0;
    clearPhaseSweepBanner();
    turboDrainVfx = [];
    railDrainPulseTimer = 0;
    maineImmuneCount = 0;
    catBlinkTimer = 0;
    if (el.lowHpAlarm) el.lowHpAlarm.classList.remove('active');
    heartDamageBannerTimer = 0;
    if (el.heartDamageBanner) el.heartDamageBanner.classList.add('hidden');
    if (el.passiveCalloutBanner) {
      el.passiveCalloutBanner.classList.add('hidden');
      el.passiveCalloutBanner.classList.remove('above-explain');
    }
    if (calmSnapTimeoutId) {
      clearTimeout(calmSnapTimeoutId);
      calmSnapTimeoutId = null;
    }
    if (el.gameScreen && el.gameScreen.querySelectorAll) {
      el.gameScreen.querySelectorAll('.hud-status-flyer').forEach((n) => n.remove());
    }
    if (el.btnPause) el.btnPause.classList.add('hidden');
    if (el.pauseModal) el.pauseModal.classList.add('hidden');
    if (el.btnToySkill) el.btnToySkill.classList.add('hidden');
    if (el.introTrapCard) el.introTrapCard.classList.add('hidden');
    if (el.btnTurbo) el.btnTurbo.classList.add('hidden');
    if (el.btnLunaPush) el.btnLunaPush.classList.add('hidden');
    if (el.turboMeterRail) el.turboMeterRail.classList.add('hidden');
    if (el.tamagotchiPad) el.tamagotchiPad.classList.add('hidden');
    if (el.sprintBorder) el.sprintBorder.classList.remove('sprint-active');
    if (el.reverseBorder) el.reverseBorder.classList.remove('reverse-active');
    syncBgmMode('menu', true);

    const state = GameStorage.getState();
    const catStats = CAT_STATS[state.selectedCat] || CAT_STATS.milo;
    const playerName = getDisplayName();
    const hpBonusScore = extraHp > 0 ? extraHp * 50 : 0;
    score += hpBonusScore;
    const finalSurvivalSec = Math.floor(Math.max(0, survivalSec));

    // Fallback intro exit (normally Step 8 transitions directly into live play!)
    if (isIntroRound) {
      if (GameStorage.markIntroRoundCompleted) GameStorage.markIntroRoundCompleted();
      trackEvent('tutorial_complete', { score });
      const summary = GameStorage.recordRoundResult({
        score,
        maxCombo,
        trapsHit: 0,
        survivalSec: 0,
        maxChickenStreak,
        bonusFish: (activeSkills.bonusEndFish || 0) + 23,
        isNormalRound: false
      });
      isIntroRound = false;
      RetroAudio.playGameOver(true);
      showStartScreen();
      if (el.welcomeModal && el.welcomeModal.classList.contains('hidden') && !GameStorage.getState().playerName) {
        openWelcomeModal(false, { score, earnedFish: summary.earnedFish });
      }
      return;
    }

    const rankTitle = GameStorage.getRankTitle(score);
    const summary = GameStorage.recordRoundResult({
      score,
      maxCombo,
      trapsHit: trapsHitThisRound,
      survivalSec: finalSurvivalSec,
      maxChickenStreak,
      bonusFish: (activeSkills.bonusEndFish || 0) + (mood.endFishBonus || 0),
      isNormalRound: true
    });
    const newlyTitles = Array.isArray(summary.newlyUnlockedTitles) ? summary.newlyUnlockedTitles : [];
    const highlightTitleObj = newlyTitles.length > 0 ? newlyTitles[0] : null;
    const highlightTitle = highlightTitleObj ? titleLoc(highlightTitleObj, 'name') : '';

    lastRoundSummary = {
      playerName,
      catId: state.selectedCat,
      catName: catLoc(state.selectedCat, 'name', catStats.name),
      score,
      rankTitle,
      maxCombo,
      survivalSec: finalSurvivalSec,
      highlightTitle,
      highlightTitleId: highlightTitleObj ? highlightTitleObj.id : '',
      newlyTitleIds: newlyTitles.map((t) => t.id),
      newlyTitleFallbacks: newlyTitles.reduce((acc, t) => { acc[t.id] = t.name; return acc; }, {}),
      hpBonusScore,
      previousHighScore: summary.previousHighScore,
      bonusFish: summary.bonusFish,
      totalFish: summary.totalFish,
      newlyUnlockedBadges: Array.isArray(summary.newlyUnlockedBadges) ? summary.newlyUnlockedBadges : [],
      newlyUnlockedBadgeIds: Array.isArray(summary.newlyUnlockedBadgeIds) ? summary.newlyUnlockedBadgeIds : [],
      closestBadgeHook: summary.closestBadgeHook || null,
      earnedFish: summary.earnedFish,
      isNewRecord: summary.isNewRecord
    };

    trackEvent('game_over', {
      cat_id: state.selectedCat,
      cat_name: catStats.name,
      score,
      survival_sec: finalSurvivalSec,
      max_combo: maxCombo,
      earned_fish: summary.earnedFish,
      is_new_record: summary.isNewRecord ? 1 : 0
    });

    renderGameOverModalCopy();

    // Prepare a guaranteed-different Mood for the next game or Home visit
    rollNextMood();
    moodPendingDisplay = true;

    RetroAudio.playGameOver(summary.isNewRecord);

    renderResultCat(summary.isNewRecord || score >= 151);

    if (el.btnKofi) {
      el.btnKofi.setAttribute('href', getKofiUrl());
    }

    el.gameoverModal.classList.remove('hidden');
  }

  function renderGameOverModalCopy() {
    if (!lastRoundSummary) return;
    const catName = catLoc(lastRoundSummary.catId, 'name', lastRoundSummary.catName);
    const rankTitle = GameStorage.getRankTitle(lastRoundSummary.score);
    const dispPlayer = lastRoundSummary.playerName || getDisplayName();
    lastRoundSummary.catName = catName;
    lastRoundSummary.rankTitle = rankTitle;
    if (lastRoundSummary.highlightTitleId) {
      const tFallback = (lastRoundSummary.newlyTitleFallbacks && lastRoundSummary.newlyTitleFallbacks[lastRoundSummary.highlightTitleId]) || lastRoundSummary.highlightTitle;
      lastRoundSummary.highlightTitle = titleLoc({ id: lastRoundSummary.highlightTitleId, name: tFallback }, 'name');
    }

    if (el.gameoverTitleText) {
      el.gameoverTitleText.textContent = tr('gameover_title', { cat: catName }, `${catName} Game Over`);
    }
    if (el.resultPlayerLine) {
      el.resultPlayerLine.textContent = (lastRoundSummary.hpBonusScore || 0) > 0
        ? tr('result_player_bonus', { name: dispPlayer, hp: lastRoundSummary.hpBonusScore })
        : tr('result_player', { name: dispPlayer });
    }
    if (el.resultScore) el.resultScore.textContent = String(lastRoundSummary.score);
    if (el.resultSurvivePill) el.resultSurvivePill.textContent = `⏱ ${lastRoundSummary.survivalSec || 0}s`;
    if (el.resultRank) el.resultRank.textContent = rankTitle;
    if (el.resultTitleUnlock) {
      const titleIds = Array.isArray(lastRoundSummary.newlyTitleIds) ? lastRoundSummary.newlyTitleIds : [];
      if (titleIds.length > 0) {
        const names = titleIds.map((id) => {
          const fb = (lastRoundSummary.newlyTitleFallbacks && lastRoundSummary.newlyTitleFallbacks[id]) || id;
          const nm = titleLoc({ id, name: fb }, 'name');
          return isEnLang() ? `"${nm}"` : `「${nm}」`;
        }).join(' ');
        el.resultTitleUnlock.classList.remove('hidden');
        el.resultTitleUnlock.textContent = tr('result_title_unlock', { titles: names });
      } else {
        el.resultTitleUnlock.classList.add('hidden');
      }
    }
    if (el.resultFishEarned) {
      el.resultFishEarned.textContent = (lastRoundSummary.bonusFish || 0) > 0
        ? tr('result_fish_with_bonus', { earned: lastRoundSummary.earnedFish, bonus: lastRoundSummary.bonusFish })
        : `+${lastRoundSummary.earnedFish}`;
    }
    const latestTotalFish = GameStorage.getState ? GameStorage.getState().totalFish : (lastRoundSummary.totalFish || 0);
    if (el.resultFishTotal) el.resultFishTotal.textContent = tr('fish_total', { n: latestTotalFish });

    if (el.nearmissBox) {
      const prevHigh = Number(lastRoundSummary.previousHighScore) || 0;
      const sc = Number(lastRoundSummary.score) || 0;
      if (lastRoundSummary.isNewRecord && prevHigh > 0) {
        el.nearmissBox.textContent = tr('result_new_record');
        el.nearmissBox.classList.add('new-record');
      } else if (lastRoundSummary.isNewRecord) {
        el.nearmissBox.textContent = tr('result_first_record');
        el.nearmissBox.classList.add('new-record');
      } else if (sc === prevHigh) {
        el.nearmissBox.textContent = tr('result_tie_record');
        el.nearmissBox.classList.remove('new-record');
      } else {
        el.nearmissBox.textContent = tr('result_near_miss', { diff: prevHigh - sc });
        el.nearmissBox.classList.remove('new-record');
      }
    }

    if (el.badgeHookBox) {
      const hook = lastRoundSummary.closestBadgeHook;
      if (el.badgeNewTag) {
        const badgeIds = Array.isArray(lastRoundSummary.newlyUnlockedBadgeIds) ? lastRoundSummary.newlyUnlockedBadgeIds : [];
        const badgeNames = Array.isArray(lastRoundSummary.newlyUnlockedBadges) ? lastRoundSummary.newlyUnlockedBadges : [];
        if (badgeIds.length > 0 || badgeNames.length > 0) {
          const bLabel = badgeIds.length > 0 ? badgeLabelLoc(badgeIds[0], badgeNames[0]) : badgeNames[0];
          el.badgeNewTag.textContent = tr('result_badge_unlocked', { label: bLabel });
          el.badgeNewTag.classList.remove('hidden');
        } else {
          el.badgeNewTag.classList.add('hidden');
        }
      }
      if (hook) {
        const hLabel = badgeLabelLoc(hook.id, hook.label);
        if (el.badgeHookLabel) el.badgeHookLabel.textContent = tr('result_badge_label', { label: hLabel });
        if (el.badgeHookCount) el.badgeHookCount.textContent = `${hook.current}/${hook.target}`;
        if (el.badgeHookFill) el.badgeHookFill.style.width = `${hook.percent}%`;
      } else {
        if (el.badgeHookLabel) el.badgeHookLabel.textContent = tr('result_all_badges');
        if (el.badgeHookCount) el.badgeHookCount.textContent = 'MAX';
        if (el.badgeHookFill) el.badgeHookFill.style.width = '100%';
      }
    }
  }

  function refreshLanguageUI() {
    syncStartScreenUI();
    updatePreviewCanvases();
    syncToyButtonIcon();
    updateHud();
    renderHudHearts();
    if (el.catShopModal && !el.catShopModal.classList.contains('hidden')) renderCatShop();
    if (el.toyShopModal && !el.toyShopModal.classList.contains('hidden')) renderToyShop();
    if (el.titlesModal && !el.titlesModal.classList.contains('hidden')) renderTitlesModal();
    if (homeGuideOpen) renderHomeGuide();
    if (el.welcomeModal && !el.welcomeModal.classList.contains('hidden')) {
      if (el.welcomeIntroBanner && welcomePostIntroMode && lastPostIntroInfo) {
        el.welcomeIntroBanner.textContent = tr('welcome_intro_banner', {
          score: lastPostIntroInfo.score,
          fish: lastPostIntroInfo.earnedFish
        });
      }
      if (el.btnWelcomeSubmit) {
        const st = GameStorage.getState();
        el.btnWelcomeSubmit.textContent = welcomePostIntroMode
          ? tr('enter_home_btn')
          : (st.playerName ? tr('save_btn') : tr('confirm_btn'));
      }
    }
    if (el.pauseModal && !el.pauseModal.classList.contains('hidden') && el.pauseStatsLine) {
      el.pauseStatsLine.textContent = `SCORE ${score} ｜ ⏱ ${Math.floor(survivalSec)}s ｜ ❤️ ${hp}/${maxBaseHp}`;
    }
    if (el.gameoverModal && !el.gameoverModal.classList.contains('hidden')) {
      renderGameOverModalCopy();
    }
    if (isIntroRound && el.introTrapCard && !el.introTrapCard.classList.contains('hidden')) {
      if (introExplainTimer > 0) {
        const expIdx = Math.max(0, Math.min(INTRO_STEPS.length - 1, introStep - 1));
        const stObj = introStepLoc(expIdx);
        if (stObj) {
          showIntroBanner({
            stepLabel: stObj.stepLabel,
            name: stObj.name,
            explainLines: stObj.explainLines,
            text: stObj.explain,
            sprite: stObj.sprite,
            sprite2: stObj.sprite2 || (expIdx === 6 ? 'item_onion' : null),
            isExplain: true
          });
        }
      } else if (introTrapDemoTimer <= 0 && introStep >= 0 && introStep < INTRO_STEPS.length) {
        if (introStep === 6 && introComboPhase === 'active_giant') {
          const st7 = introStepLoc(6);
          showIntroBanner({
            stepLabel: st7.stepLabel,
            name: st7.name,
            text: tr('intro_combo_active_text'),
            sprite: 'item_onion',
            isExplain: false
          });
        } else {
          showIntroStepPrompt(introStep);
        }
      }
    }
    if (isIntroRound && Array.isArray(items)) {
      items.forEach((it) => {
        if (it.introQueueStep === introStep) {
          const stCur = introStepLoc(introStep);
          if (stCur && stCur.tag) it.introTag = stCur.tag;
        } else if (it.isGiant && it.introTag) {
          it.introTag = tr('intro_giant_tag');
        }
      });
    }
    if (global.CosmeticsUI && global.CosmeticsUI.refreshLanguage) {
      global.CosmeticsUI.refreshLanguage();
    }
  }

  function frame(now) {
    if (!lastFrameTime) lastFrameTime = now;
    const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
    lastFrameTime = now;
    animTime += dt;

    if (mode === 'start') {
      previewFrameAcc += dt;
      startPreviewAcc += dt;
      let shouldRedraw = tickHomeInteract(dt);
      if (previewFrameAcc >= 0.42) {
        previewFrameAcc = 0;
        previewToggle = 1 - previewToggle;
        shouldRedraw = true;
      } else if (startPreviewAcc >= 0.10) {
        const st = GameStorage.getState();
        const opts = getCosmeticDrawOpts(st, animTime, st.selectedCat);
        const isRestingNow = GameStorage.isCatResting && GameStorage.isCatResting(st.selectedCat, st);
        if (opts.accLevel >= 2 || opts.outfitLevel >= 2 || opts.wingsId || isRestingNow) shouldRedraw = true;
      }
      if (shouldRedraw) {
        startPreviewAcc = 0;
        updatePreviewCanvases();
      }
    } else if (mode === 'intro_ready') {
      bgClouds.forEach((c) => {
        c.x += c.speed * dt;
        if (c.x > 1.2) c.x = -0.2;
      });
      if (currentSeason !== 'sunny') {
        bgPetals.forEach((p) => {
          p.x += (p.vx + Math.sin(animTime * 2 + p.phase) * 0.015) * dt;
          p.y += p.vy * dt;
          if (p.y > 1.05) p.y = -0.05;
          if (p.x > 1.08) p.x = -0.06;
        });
      }
      catPose = Math.floor(animTime * 2.5) % 2 === 0 ? 'idle_0' : 'idle_1';
      renderGameplay();
    } else if (mode === 'playing') {
      if (!isPaused) updateGameplay(dt);
      renderGameplay();
    } else if (mode === 'gameover') {
      resultCatAcc += dt;
      if (resultCatAcc >= 0.10) {
        resultCatAcc = 0;
        renderResultCat(lastRoundSummary.isNewRecord || lastRoundSummary.score >= 151);
      }
    }

    if (global.CosmeticsUI && global.CosmeticsUI.tick) {
      global.CosmeticsUI.tick(animTime);
    }

    requestAnimationFrame(frame);
  }

  function syncAppViewportHeight() {
    const vh = Math.round((window.visualViewport && window.visualViewport.height) || window.innerHeight || 664);
    if (document && document.documentElement && vh > 0) {
      document.documentElement.style.setProperty('--app-h', `${vh}px`);
    }
    if (window.scrollY !== 0 && window.scrollTo) {
      window.scrollTo(0, 0);
    }
  }

  function boot() {
    cacheDom();
    if (global.GameI18n && global.GameI18n.applyDom) global.GameI18n.applyDom();
    initBackdropEntities();
    const state = GameStorage.load();
    viewingCatId = state.selectedCat || 'milo';
    RetroAudio.setMuted(state.muted, { deferPlay: true });
    syncBgmMode('menu', true);
    if (RetroAudio.onStateChange) RetroAudio.onStateChange(syncAudioPromptUI);
    renderStaticIcons();
    if (global.CosmeticsUI && global.CosmeticsUI.init) {
      global.CosmeticsUI.init({
        showToast,
        onCosmeticsChanged: () => {
          const st = GameStorage.getState();
          viewingCatId = st.selectedCat || 'milo';
          syncStartScreenUI();
          updatePreviewCanvases();
          if (mode === 'gameover') {
            if (el.resultFishTotal) el.resultFishTotal.textContent = tr('fish_total', { n: st.totalFish });
            renderResultCat(lastRoundSummary.isNewRecord || lastRoundSummary.score >= 151);
          }
        }
      });
    }
    if (global.GameI18n && global.GameI18n.onChange) {
      global.GameI18n.onChange(refreshLanguageUI);
    }
    bindWelcomeAndHelpEvents();
    bindStartEvents();
    bindGameOverEvents();
    bindControls();
    syncAppViewportHeight();
    resizeCanvas();
    const handleViewportUpdate = () => {
      syncAppViewportHeight();
      resizeCanvas();
      if (homeGuideOpen) positionHomeGuideCard();
    };
    window.addEventListener('resize', handleViewportUpdate);
    window.addEventListener('orientationchange', handleViewportUpdate);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleViewportUpdate);
      window.visualViewport.addEventListener('scroll', handleViewportUpdate);
    }
    document.addEventListener('touchmove', (e) => {
      const target = e.target;
      if (target && target.closest) {
        if (target.closest('.modal-card, .wardrobe-grid, .cat-shop-list, .toy-shop-list, .titles-list, .help-modal-body')) {
          return;
        }
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
          return;
        }
      }
      e.preventDefault();
    }, { passive: false });

    if (!state.hasCompletedIntroRound) {
      showIntroReadyScreen();
    } else {
      showStartScreen();
    }

    requestAnimationFrame(frame);

    // Lightweight non-UI debug hook for automated QA
    global.__GAME_DEBUG__ = {
      lang: () => (global.GameI18n ? global.GameI18n.getLang() : 'zh'),
      setLang: (l) => (global.GameI18n ? global.GameI18n.setLang(l) : 'zh'),
      getState: () => {
        const st = GameStorage.getState();
        return {
          mode,
          isPaused,
          isIntroRound,
          introStep,
          introExplainTimer,
          introExplainDuration: INTRO_EXPLAIN_DURATION,
          introTrapDemoDuration: INTRO_TRAP_DEMO_DURATION,
          introPassiveBlinkWait: INTRO_PASSIVE_BLINK_WAIT,
          introPassiveSnackTarget: INTRO_PASSIVE_SNACK_TARGET,
          heartItemScale: 4.8,
          munchkinTransformChance: CAT_STATS.munchkin.transformChance,
          munchkinHeavyHitChance: CAT_STATS.munchkin.extraHalfHeartChance,
          heartDamageBannerTimer,
          introDone,
          introPassivePhase,
          introPassiveTimer,
          introComboPhase,
          introComboGiantTimer,
          introComboGiantSpawned,
          phaseSweepActive: phaseSweepActive ? { text: phaseSweepActive.text, theme: phaseSweepActive.theme, duration: phaseSweepActive.duration, elapsed: phaseSweepActive.elapsed } : null,
          phaseSweepQueueLength: phaseSweepQueue.length,
          introStartHoldTimer,
          introParadeSpawned,
          introPrompt0Shown,
          introParadePaceMult,
          introParadeDropSec: INTRO_PARADE_DROP_SEC,
          postIntroHoldTimer,
          introParadeItems: items.filter((it) => it.introQueueStep >= 0).map((it) => ({ type: it.type, step: it.introQueueStep, y: Math.round(it.y) })),
          introTrapDemoTimer,
          introTrapDemoStepIdx,
          introPendingTrapBuff,
          maineMaxRequiredCans: 6,
          lunaTurboScoreMult: CAT_STATS.luna.turboScoreMult,
          introSteps: INTRO_STEPS.map((s, idx) => {
            const loc = introStepLoc(idx) || s;
            return {
              id: s.id,
              targetType: s.targetType,
              stepLabel: loc.stepLabel,
              prompt: loc.prompt,
              tag: loc.tag
            };
          }),
          catBlinkTimer,
          teaserCooldownSec: TEASER_COOLDOWN_SEC,
          hp,
          maxBaseHp,
          heartSpawnTimer,
          wasLowHpForHeart,
          trapDurations: {
            onion: STUN_ONION_DURATION,
            chocolate: REVERSE_DURATION,
            hairball: SLOW_DURATION,
            bad_can: BAD_CAN_DURATION
          },
          slowMults: {
            hairball: HAIRBALL_SLOW_MULT,
            pant: PANT_SLOW_MULT,
            miloFat: MILO_FAT_STAGES.map((s) => s.slowPct),
            munchkinKeySpeed: CAT_STATS.munchkin.keySpeed,
            munchkinDragLerp: CAT_STATS.munchkin.dragLerp
          },
          lowHpActive: Boolean(el.lowHpAlarm && el.lowHpAlarm.classList.contains('active')),
          mood,
          moodsCount: GAME_MOODS.length,
          goldenSpawnedCount,
          shadowClones: shadowClones.map((c) => ({ ...c })),
          toyUsedThisRound,
          passiveBanner: {
            skill: passiveBannerSkill,
            timer: passiveBannerTimer,
            visible: Boolean(el.passiveCalloutBanner && !el.passiveCalloutBanner.classList.contains('hidden'))
          },
          restingCatId: st.restingCatId,
          catShopRelayPlay,
          nonScorePopups: popups.filter((p) => !p.isScore).map((p) => ({ text: p.text, y: p.y, life: p.life })),
          survivalSec,
          trapsHitThisRound,
          goldenSpawnTimer,
          lunaPushActive,
          lunaPushMode,
          lunaPushElapsed,
          lunaPushVisible,
          lunaPushRemaining,
          lunaPushRepeatCycle: { visible: 0.14, total: 0.28 },
          maineImmuneCount,
          maineRequiredCans: getMaineRequiredCans(),
          homeGuideOpen,
          homeGuideStep,
          homeGuideSteps: HOME_GUIDE_STEPS.map((s, idx) => ({ targetId: s.targetId, pos: s.pos, title: (homeGuideStepLoc(idx) || s).title })),
          timeSpeedBoost: getTimeSpeedBoost(survivalSec),
          hasSeenLunaPushPrompt: Boolean(st.hasSeenLunaPushPrompt),
          currentSeason,
          inComboTime: turboActiveTimer > 0,
          giantTrapCount: items.filter((it) => it.isGiant && !it.pushedAway).length,
          turboOrbsCount: turboOrbs.length,
          turboDrainVfxCount: turboDrainVfx.length,
          homeInteractType: homeInteract.type,
          homeFedCats: Object.keys(homeFedCatMap),
          grumpyCats: Array.isArray(st.grumpyCats) ? [...st.grumpyCats] : [],
          bgmSetCalls,
          hudStatusWrites,
          dpr,
          maxItems: MAX_ITEMS,
          itemDefs: Object.keys(ITEM_DEFS),
          score,
          combo,
          maxCombo,
          comboTimer,
          isFever,
          calmSnapTimer,
          turboCharge,
          turboActiveTimer,
          rushTimer,
          slowTimer,
          stunTimer,
          reverseTimer,
          dizzyTimer,
          toyCooldown,
          toySlowTrapsTimer,
          toyShieldTimer,
          toyScoreBoostTimer,
          catX,
          viewingCatId,
          miloSnacksEaten,
          miloFatStage,
          miloChubbyX: (st.selectedCat === 'milo' && miloFatStage > 0) ? MILO_FAT_STAGES[miloFatStage - 1].widthScale : 1.0,
          catStamina,
          pantTimer,
          extraHp,
          shieldActive,
          shieldCooldown,
          activeSkills,
          difficulty: getDifficultyParams(),
          popups: popups.map((p) => ({ text: p.text, life: p.life, maxLife: p.maxLife })),
          passiveCalloutsCount: passiveCallouts.length,
          passiveCallouts: passiveCallouts.map((pc) => ({ title: pc.title, detail: pc.detail, life: pc.life, maxLife: pc.maxLife })),
          itemsCount: items.length,
          items: items.map((it) => ({
            type: it.type,
            x: it.x,
            y: it.y,
            vx: it.vx || 0,
            wobbleAmp: it.wobbleAmp || 0,
            baseSpeed: it.baseSpeed,
            speedRatio: it.speedRatio || 0,
            speedScoreMult: it.speedScoreMult || 1,
            scale: it.scale,
            isGiant: Boolean(it.isGiant),
            pushedAway: Boolean(it.pushedAway),
            lunaPushOffered: Boolean(it.lunaPushOffered),
            mochiChecked: Boolean(it.mochiChecked),
            mochiTransformed: Boolean(it.mochiTransformed),
            introQueueStep: it.introQueueStep,
            introExactSpeed: it.introExactSpeed
          })),
          lastRoundSummary,
          bgmMode: RetroAudio.getBgmMode(),
          audio: RetroAudio.getDebugStatus ? RetroAudio.getDebugStatus() : null,
          storage: st
        };
      },
      getDifficultyParams: () => getDifficultyParams(),
      pickHazardType: () => pickHazardType(),
      pickItemType: (d) => pickItemType(d || getDifficultyParams()),
      resetPerfCounters: () => { bgmSetCalls = 0; hudStatusWrites = 0; },
      openCatShop: (opts) => openCatShop(opts),
      closeCatShop: () => closeCatShop(),
      openHomeGuide: (s) => openHomeGuide(s),
      closeHomeGuide: (m) => closeHomeGuide(m),
      getCompletionProgress: () => GameStorage.getCompletionProgress ? GameStorage.getCompletionProgress() : null,
      rollNextMood: () => rollNextMood(),
      isCatResting: (id) => GameStorage.isCatResting(id),
      debugApplyHeartDamage: (forceDmg) => applyHeartDamage(catX, getFloorY() - 40, forceDmg),
      setHp: (val) => { hp = Math.max(0, Math.min(maxBaseHp, Number(val) || 0)); updateHud(); },
      showStartScreen: () => showStartScreen(),
      spawnPassiveCallout: (s) => spawnPassiveCallout(s),
      petHomeCat: (forceOutcome) => triggerHomePetCat(forceOutcome),
      feedHomeCat: () => triggerHomeFeedCat(),
      spawnPopup: (x, y, text, color, big, life, isScore) => spawnPopup(x, y, text, color, big, life, isScore),
      openToyShop: () => openToyShop(),
      closeToyShop: () => closeToyShop(),
      openTitlesModal: () => openTitlesModal(),
      closeTitlesModal: () => closeTitlesModal(),
      setPaused: (b) => setPaused(b),
      advanceIntroExplain: () => advanceIntroExplain(),
      triggerLunaPush: () => triggerLunaPush(),
      triggerToySkill: () => triggerToySkill(),
      buyToy: (id) => {
        const r = GameStorage.buyToy(id);
        syncStartScreenUI();
        return r;
      },
      equipToy: (id) => {
        const ok = GameStorage.equipToy(id);
        syncStartScreenUI();
        syncToyButtonIcon();
        return ok;
      },
      selectCat: (id) => {
        const ok = GameStorage.setSelectedCat(id);
        if (ok) {
          viewingCatId = id;
          syncStartScreenUI();
          updatePreviewCanvases();
        }
        return ok;
      },
      buyCat: (id) => {
        const res = GameStorage.buyCat(id);
        if (res.ok) {
          viewingCatId = id;
          syncStartScreenUI();
          updatePreviewCanvases();
        }
        return res;
      },
      setSurvivalSec: (s) => {
        survivalSec = Math.max(0, Number(s) || 0);
      },
      setSeason: (s) => {
        if (SEASONS.includes(s)) {
          currentSeason = s;
          initSeasonPetals();
        }
      },
      setKey: (dir, held) => {
        if (dir === 'left') keysHeld.left = Boolean(held);
        if (dir === 'right') keysHeld.right = Boolean(held);
      },
      setPad: (dir, held) => {
        if (dir === 'left') padHeld.left = Boolean(held);
        if (dir === 'right') padHeld.right = Boolean(held);
      },
      step: (dt) => {
        if (mode === 'playing') updateGameplay(dt || 0.016);
      },
      startGame: (opts) => startGame(opts),
      startIntroRound: () => startGame({ intro: true }),
      forceCombo: (n) => {
        if (mode !== 'playing') startGame();
        combo = Math.max(0, Math.floor(Number(n) || 0));
        if (combo > maxCombo) maxCombo = combo;
        comboMaxTime = turboActiveTimer > 0 ? COMBO_TIME_BOOST : COMBO_TIME_BASE;
        comboTimer = combo > 0 ? comboMaxTime : 0;
        isFever = combo >= getFeverThreshold();
        syncBgmMode(getDesiredPlayBgm());
      },
      triggerEndRound: (opts) => {
        if (mode !== 'playing') startGame();
        if (opts && typeof opts.score === 'number') score = opts.score;
        if (opts && typeof opts.maxCombo === 'number') maxCombo = opts.maxCombo;
        if (opts && typeof opts.trapsHit === 'number') trapsHitThisRound = opts.trapsHit;
        if (opts && typeof opts.survivalSec === 'number') survivalSec = opts.survivalSec;
        if (opts && typeof opts.maxChickenStreak === 'number') maxChickenStreak = opts.maxChickenStreak;
        endRound();
      },
      spawn: (type, x, delayY, opts) => { if (mode === 'playing') spawnItem(type, x, delayY, opts); },
      fillTurbo: () => { if (mode === 'playing') addTurboCharge(100); },
      triggerTurbo: () => triggerTurbo(),
      setName: (name) => {
        GameStorage.setPlayerName(name);
        closeWelcomeModal();
        syncStartScreenUI();
      },
      grantFish: (amount) => {
        const st = GameStorage.load();
        st.totalFish += Number(amount) || 0;
        GameStorage.save(st);
        syncStartScreenUI();
      }
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(typeof window !== 'undefined' ? window : globalThis);
