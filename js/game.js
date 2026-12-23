/* ==========================================================================
   Luna & Milo's Snack Catch v7 — Mobile-Only Core Game Engine
   Features: Dual-Engine PCM WAV BGM, 5 Unlockable Cats, Circular Turbo Orb,
   Center-Pop HUD Status Flyers, SR/SSR Cosmetic Skills, -20% Late Traps,
   Punchy Trap SFX with BGM Ducking, 5-Trap Challenge & Combo Food Flood
   ========================================================================== */
(function (global) {
  'use strict';

  const ROUND_DURATION = 45.0;
  const BASE_FEVER_THRESHOLD = 10;
  const BASE_RUSH_DURATION = 2.5;
  const SPRINT_THRESHOLD = 10.0;
  const SLOW_DURATION = 2.2;
  const STUN_ONION_DURATION = 0.65;
  const STUN_CHILI_DURATION = 0.40;
  const STUN_BOMB_DURATION = 0.70;
  const REVERSE_DURATION = 1.80;
  const TURBO_DURATION = 4.0;
  const COMBO_TIME_BASE = 3.0;
  const COMBO_TIME_BOOST = 3.8;
  const MILO_FAT_MAX_SNACKS = 25;
  const COMBO_MILESTONES = {
    5: '5 COMBO!!',
    10: '10 FEVER!!',
    15: '15 SUPER!!',
    20: '20 ULTRA!!',
    30: '30 GODLIKE!!'
  };

  const MAX_ITEMS = 44;

  const CAT_STATS = {
    milo: {
      id: 'milo',
      name: 'Milo',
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
      repelRadius: 0,
      usesStamina: false,
      turboName: '閃電暴走 ×2.5！',
      turboShort: '⚡ 閃電暴走',
      turboScoreMult: 2.5,
      turboColor: '#B8F566'
    },
    luna: {
      id: 'luna',
      name: 'Luna',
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
      repelRadius: 0,
      usesStamina: true,
      turboName: '黑洞大吸力！',
      turboShort: '⚡ 黑洞吸力',
      turboScoreMult: 1.5,
      turboColor: '#FF5BB2'
    },
    shadow: {
      id: 'shadow',
      name: 'Kuro',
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
      repelRadius: 0,
      usesStamina: false,
      turboName: '暗影無敵分身！',
      turboShort: '⚡ 暗影無敵',
      turboScoreMult: 2.0,
      turboColor: '#9EA6FF'
    },
    munchkin: {
      id: 'munchkin',
      name: 'Mochi',
      breed: '短腿曼基貓',
      snackHitboxMult: 1.0,
      keySpeed: 465,
      dragLerp: 0.28,
      comboExtraMult: 0,
      visualScale: 1.0,
      hazardPenaltyMult: 1.0,
      stunMult: 1.0,
      extraComboTime: 0,
      goldenBonus: 0,
      dodgeChance: 0,
      repelRadius: 72,
      usesStamina: false,
      turboName: '彈力滾滾球！',
      turboShort: '⚡ 彈力滾球',
      turboScoreMult: 2.0,
      turboColor: '#FFD93D'
    },
    maine: {
      id: 'maine',
      name: 'Leon',
      breed: '威風緬因貓',
      snackHitboxMult: 1.35,
      keySpeed: 560,
      dragLerp: 0.36,
      comboExtraMult: 0,
      visualScale: 1.12,
      hazardPenaltyMult: 0.60,
      stunMult: 0.50,
      extraComboTime: 0.8,
      goldenBonus: 0,
      dodgeChance: 0,
      repelRadius: 0,
      usesStamina: false,
      turboName: '貓王咆哮清場！',
      turboShort: '⚡ 貓王咆哮',
      turboScoreMult: 2.2,
      turboColor: '#D6B08E'
    }
  };

  // Daily Moods auto-rotated deterministically by local calendar date
  const DAILY_MOODS = [
    { id: 'milo_chicken', text: '今日 Milo 瘋狂愛上雞肉乾（雞肉乾 ×1.5）', targetCat: 'milo', chickenMult: 1.5 },
    { id: 'luna_salmon', text: '今日 Luna 特別鍾意三文魚（三文魚 ×1.5）', targetCat: 'luna', salmonMult: 1.5 },
    { id: 'shadow_golden', text: '今日 Kuro 召喚金罐頭（金罐頭機率 UP!）', targetCat: 'shadow', goldenChanceBonus: 0.05 },
    { id: 'munchkin_all', text: '今日 Mochi 彈力全開（全零食 +20%）', targetCat: 'munchkin', allSnackMult: 1.2 },
    { id: 'maine_rush', text: '今日 Leon 霸氣登場（狂熱延長至 3.5 秒）', targetCat: 'maine', rushDuration: 3.5 },
    { id: 'both_fever', text: '今日全體貓貓大胃口（Fever 門檻 ×8）', targetCat: 'both', feverThreshold: 8 }
  ];

  const ITEM_DEFS = {
    chicken: { key: 'chicken', sprite: 'item_chicken', baseScore: 10, kind: 'snack', speedMin: 165, speedMax: 230, turboGain: 9 },
    salmon: { key: 'salmon', sprite: 'item_salmon', baseScore: 20, kind: 'snack', speedMin: 200, speedMax: 270, turboGain: 14 },
    golden: { key: 'golden', sprite: 'item_golden', baseScore: 100, kind: 'golden', speedMin: 185, speedMax: 245, turboGain: 26 },
    onion: { key: 'onion', sprite: 'item_onion', baseScore: -25, kind: 'onion', speedMin: 190, speedMax: 260, turboGain: 0 },
    chocolate: { key: 'chocolate', sprite: 'item_chocolate', baseScore: -30, kind: 'reverse', speedMin: 195, speedMax: 265, turboGain: 0 },
    hairball: { key: 'hairball', sprite: 'item_hairball', baseScore: -15, kind: 'slow', speedMin: 160, speedMax: 225, turboGain: 0 },
    bomb: { key: 'bomb', sprite: 'item_bomb', baseScore: -80, kind: 'bomb', speedMin: 205, speedMax: 275, turboGain: 0 },
    chili: { key: 'chili', sprite: 'item_chili', baseScore: -35, kind: 'chili', speedMin: 235, speedMax: 295, turboGain: 0 }
  };

  function isHazardDef(def) {
    return def && def.kind !== 'snack' && def.kind !== 'golden';
  }

  function getKofiUrl() {
    if (typeof KOFI_URL !== 'undefined' && KOFI_URL) return KOFI_URL;
    if (global.KOFI_URL) return global.KOFI_URL;
    return 'https://ko-fi.com/wishyouallthebest';
  }

  function getDailyMood() {
    const now = new Date();
    const daySeed = now.getFullYear() * 372 + (now.getMonth() + 1) * 31 + now.getDate();
    return DAILY_MOODS[Math.abs(daySeed) % DAILY_MOODS.length];
  }

  const mood = getDailyMood();

  // DOM References
  const el = {};
  const rosterMiniCanvases = {};
  function cacheDom() {
    el.appShell = document.getElementById('app-shell');
    el.startScreen = document.getElementById('start-screen');
    el.gameScreen = document.getElementById('game-screen');
    el.welcomeModal = document.getElementById('welcome-modal');
    el.gameoverModal = document.getElementById('gameover-modal');

    el.btnHelp = document.getElementById('btn-help');
    el.btnMute = document.getElementById('btn-mute');
    el.muteIconCanvas = document.getElementById('mute-icon-canvas');
    el.audioTapHint = document.getElementById('audio-tap-hint');

    el.btnEditName = document.getElementById('btn-edit-name');
    el.startPlayerName = document.getElementById('start-player-name');
    el.startHighScore = document.getElementById('start-high-score');
    el.startTotalFish = document.getElementById('start-total-fish');
    el.fishIconStart = document.getElementById('fish-icon-start');
    el.moodText = document.getElementById('mood-text');

    el.catFeaturedCard = document.getElementById('cat-featured-card');
    el.featuredMoodBadge = document.getElementById('featured-mood-badge');
    el.previewActiveCat = document.getElementById('preview-active-cat');
    el.featuredCatName = document.getElementById('featured-cat-name');
    el.featuredCatBreed = document.getElementById('featured-cat-breed');
    el.featuredCatPassive = document.getElementById('featured-cat-passive');
    el.featuredCatTurbo = document.getElementById('featured-cat-turbo');
    el.btnBuyCat = document.getElementById('btn-buy-cat');
    el.featuredCatStatus = document.getElementById('featured-cat-status');
    el.catRosterStrip = document.getElementById('cat-roster-strip');

    el.btnOpenWardrobe = document.getElementById('btn-open-wardrobe');
    el.btnOpenGacha = document.getElementById('btn-open-gacha');
    el.startEquippedSummary = document.getElementById('start-equipped-summary');
    el.startSkillSummary = document.getElementById('start-skill-summary');
    el.startCollectionCount = document.getElementById('start-collection-count');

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
    el.ctx = el.canvas ? el.canvas.getContext('2d') : null;
    el.sprintBorder = document.getElementById('sprint-border');
    el.reverseBorder = document.getElementById('reverse-border');
    el.dragHint = document.getElementById('drag-hint');

    el.hudScore = document.getElementById('hud-score');
    el.hudCombo = document.getElementById('hud-combo');
    el.hudComboWrap = document.getElementById('hud-combo-wrap');
    el.hudComboFill = document.getElementById('hud-combo-fill');
    el.hudTimerFill = document.getElementById('hud-timer-fill');
    el.hudTimerText = document.getElementById('hud-timer-text');
    el.hudHearts = document.getElementById('hud-hearts');
    el.hudStatusStrip = document.getElementById('hud-status-strip');

    el.btnTurbo = document.getElementById('btn-turbo');
    el.turboFill = document.getElementById('turbo-fill');
    el.turboLabel = document.getElementById('turbo-label');
    el.turboSub = document.getElementById('turbo-sub');

    // Game Over modal
    el.resultPlayerLine = document.getElementById('result-player-line');
    el.resultCatCanvas = document.getElementById('result-cat-canvas');
    el.resultScore = document.getElementById('result-score');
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
    el.btnGameOverWardrobe = document.getElementById('btn-gameover-wardrobe');
    el.btnGameOverGacha = document.getElementById('btn-gameover-gacha');
    el.btnSaveJpg = document.getElementById('btn-save-jpg');
    el.btnKofi = document.getElementById('btn-kofi');
    el.btnShare = document.getElementById('btn-share');

    el.toast = document.getElementById('pixel-toast');
  }

  // Runtime state
  let mode = 'start'; // 'start' | 'playing' | 'gameover'
  let viewingCatId = 'milo';
  let viewW = 390;
  let viewH = 740;
  let dpr = 1;

  // Preview animation state
  let toastTimer = null;
  let dragHintTimer = null;
  let lastFrameTime = 0;
  let animTime = 0;
  let previewFrameAcc = 0;
  let previewToggle = 0;

  // Gameplay state
  let score = 0;
  let timeLeft = ROUND_DURATION;
  let lastTickSecond = 11;
  let sprintAnnounced = false;
  let phase30Announced = false;
  let phase20Announced = false;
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

  // v7 Cat traits & SR/SSR cosmetic skills runtime state
  let miloSnacksEaten = 0;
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

  // Turbo active skill state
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

  // Dynamic entities
  let items = [];
  let warnings = [];
  let particles = [];
  let shockwaves = [];
  let afterimages = [];
  let popups = [];
  let bgStars = [];
  let bgClouds = [];

  // Last round summary for share copy & JPG card
  let lastRoundSummary = {
    playerName: '玩家',
    catId: 'milo',
    catName: 'Milo',
    score: 0,
    rankTitle: '見習鏟屎官',
    maxCombo: 0,
    earnedFish: 1,
    isNewRecord: false
  };

  function getCosmeticDrawOpts(state, t) {
    const accId = state.equippedAccessory;
    const outfitId = state.equippedOutfit;
    const accItem = accId && GameStorage.getAccessoryById ? GameStorage.getAccessoryById(accId) : null;
    const outfitItem = outfitId && GameStorage.getOutfitById ? GameStorage.getOutfitById(outfitId) : null;
    return {
      accLevel: accId && GameStorage.getCosmeticLevel ? GameStorage.getCosmeticLevel('headwear', accId) : 0,
      outfitLevel: outfitId && GameStorage.getCosmeticLevel ? GameStorage.getCosmeticLevel('outfit', outfitId) : 0,
      accRarity: accItem ? accItem.rarity : 'R',
      outfitRarity: outfitItem ? outfitItem.rarity : 'R',
      time: t || 0
    };
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function initBackdropEntities() {
    bgStars = [];
    for (let i = 0; i < 22; i++) {
      bgStars.push({
        x: Math.random(),
        y: Math.random() * 0.68,
        phase: Math.random() * Math.PI * 2,
        speed: 1.5 + Math.random() * 2.5,
        size: i % 4 === 0 ? 2 : 1
      });
    }
    bgClouds = [
      { x: 0.14, y: 0.16, r: 46, speed: 0.008 },
      { x: 0.62, y: 0.12, r: 58, speed: 0.006 },
      { x: 0.85, y: 0.28, r: 42, speed: 0.01 },
      { x: 0.34, y: 0.34, r: 52, speed: 0.007 }
    ];
  }

  function resizeCanvas() {
    if (!el.canvas || !el.appShell) return;
    const rect = el.appShell.getBoundingClientRect();
    viewW = Math.max(280, Math.round(rect.width));
    viewH = Math.max(400, Math.round(rect.height));
    dpr = Math.min(2, global.devicePixelRatio || 1);
    el.canvas.width = Math.round(viewW * dpr);
    el.canvas.height = Math.round(viewH * dpr);
    el.canvas.style.width = `${viewW}px`;
    el.canvas.style.height = `${viewH}px`;
    if (el.ctx) {
      el.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      el.ctx.imageSmoothingEnabled = false;
    }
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

  function showFlashBanner(text, variant) {
    if (!el.gameScreen) return;
    const existing = el.gameScreen.querySelector('.flash-banner');
    if (existing) existing.remove();
    const div = document.createElement('div');
    div.className = `flash-banner${variant === 'pink' ? ' pink' : ''}`;
    div.textContent = text;
    el.gameScreen.appendChild(div);
    setTimeout(() => {
      if (div.parentNode) div.remove();
    }, 1300);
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
    renderHudHearts();
    renderMuteIcon();
  }

  function renderHudHearts() {
    if (!el.hudHearts) return;
    el.hudHearts.innerHTML = '';
    for (let i = 0; i < 5; i++) {
      const hc = document.createElement('canvas');
      hc.dataset.heartIdx = String(i);
      hc.style.width = '13px';
      hc.style.height = '12px';
      PixelSprites.renderToCanvas(hc, 'icon_heart', 1);
      el.hudHearts.appendChild(hc);
    }
    const extraCount = Math.max(0, Math.floor(extraHp || 0));
    for (let j = 0; j < extraCount; j++) {
      const span = document.createElement('span');
      span.className = 'hp-heart-extra';
      span.textContent = '💚';
      el.hudHearts.appendChild(span);
    }
    lastRenderedExtraHearts = extraCount;
  }

  function drawMiniPortrait(canvasEl, catId, pose) {
    if (!canvasEl) return;
    canvasEl.width = 48;
    canvasEl.height = 48;
    const ctx = canvasEl.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 48, 48);
    PixelSprites.drawCatWithAccessory(ctx, catId, pose, null, 6, 6, 2, false, null);
  }

  function getDisplayName() {
    return GameStorage.getState().playerName || '玩家';
  }

  function buildRosterStrip() {
    if (!el.catRosterStrip || !GameStorage.CATS) return;
    el.catRosterStrip.innerHTML = '';
    GameStorage.CATS.forEach((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'roster-card';
      btn.dataset.catId = cat.id;
      btn.setAttribute('aria-label', `選擇或購買 ${cat.name} (${cat.breed})`);

      const moodDot = document.createElement('span');
      moodDot.className = 'roster-mood-dot hidden';
      moodDot.textContent = 'UP';
      btn.appendChild(moodDot);

      const c = document.createElement('canvas');
      c.width = 48;
      c.height = 48;
      rosterMiniCanvases[cat.id] = c;
      btn.appendChild(c);

      const nm = document.createElement('span');
      nm.className = 'roster-name';
      nm.textContent = cat.name;
      btn.appendChild(nm);

      const bd = document.createElement('span');
      bd.className = 'roster-badge';
      bd.dataset.badgeFor = cat.id;
      btn.appendChild(bd);

      btn.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        const st = GameStorage.getState();
        viewingCatId = cat.id;
        if (st.unlockedCats && st.unlockedCats.includes(cat.id)) {
          GameStorage.setSelectedCat(cat.id);
        }
        syncStartScreenUI();
        updatePreviewCanvases();
      });

      el.catRosterStrip.appendChild(btn);
    });
  }

  function syncStartScreenUI() {
    const state = GameStorage.getState();
    const unlocked = Array.isArray(state.unlockedCats) && state.unlockedCats.length
      ? state.unlockedCats
      : ['milo'];
    if (!CAT_STATS[viewingCatId]) viewingCatId = state.selectedCat || 'milo';

    if (el.startPlayerName) el.startPlayerName.textContent = getDisplayName();
    if (el.startHighScore) el.startHighScore.textContent = String(state.highScore);
    if (el.startTotalFish) el.startTotalFish.textContent = String(state.totalFish);
    if (el.moodText) el.moodText.textContent = mood.text;

    if (el.catRosterStrip && (!el.catRosterStrip.children || el.catRosterStrip.children.length === 0)) {
      buildRosterStrip();
    }

    const viewedCatMeta = GameStorage.getCatById ? GameStorage.getCatById(viewingCatId) : { id: 'milo', name: 'Milo', breed: '橘貓', cost: 0, passive: '', turboShort: '⚡ 閃電暴走' };
    const isViewedUnlocked = unlocked.includes(viewedCatMeta.id);
    const isViewedEquipped = state.selectedCat === viewedCatMeta.id;
    const isViewedMoodUp = mood.targetCat === viewedCatMeta.id || mood.targetCat === 'both';

    if (el.catFeaturedCard) el.catFeaturedCard.classList.toggle('locked', !isViewedUnlocked);
    if (el.featuredMoodBadge) el.featuredMoodBadge.classList.toggle('hidden', !isViewedMoodUp);
    if (el.featuredCatName) el.featuredCatName.textContent = viewedCatMeta.name;
    if (el.featuredCatBreed) el.featuredCatBreed.textContent = viewedCatMeta.breed;
    if (el.featuredCatPassive) el.featuredCatPassive.textContent = viewedCatMeta.passive;
    if (el.featuredCatTurbo) {
      el.featuredCatTurbo.className = `cat-turbo-tag ${viewedCatMeta.id}`;
      el.featuredCatTurbo.textContent = viewedCatMeta.turboShort || '⚡ TURBO';
    }
    if (el.btnBuyCat) {
      if (!isViewedUnlocked) {
        el.btnBuyCat.classList.remove('hidden');
        el.btnBuyCat.textContent = `🐟 購買 ${viewedCatMeta.cost}`;
        el.btnBuyCat.disabled = state.totalFish < viewedCatMeta.cost;
      } else {
        el.btnBuyCat.classList.add('hidden');
      }
    }
    if (el.featuredCatStatus) {
      el.featuredCatStatus.classList.toggle('hidden', !isViewedUnlocked);
      el.featuredCatStatus.textContent = isViewedEquipped ? '✓ 使用中' : '已擁有';
    }

    if (el.catRosterStrip && el.catRosterStrip.children) {
      Array.from(el.catRosterStrip.children).forEach((card) => {
        const cid = card.dataset.catId;
        const meta = GameStorage.getCatById ? GameStorage.getCatById(cid) : { id: cid, cost: 0 };
        const own = unlocked.includes(cid);
        const eq = state.selectedCat === cid;
        card.classList.toggle('locked', !own);
        card.classList.toggle('equipped', eq);
        card.classList.toggle('viewing', viewingCatId === cid);
        const moodDot = card.querySelector ? card.querySelector('.roster-mood-dot') : null;
        if (moodDot) moodDot.classList.toggle('hidden', !(mood.targetCat === cid || mood.targetCat === 'both'));
        const badge = card.querySelector ? card.querySelector('.roster-badge') : null;
        if (badge) badge.textContent = eq ? '✓ 使用中' : (own ? '已解鎖' : `🔒${meta.cost}`);
      });
    }

    if (el.startCollectionCount && GameStorage.getCollectionStats) {
      const col = GameStorage.getCollectionStats();
      el.startCollectionCount.textContent = `${col.ownedCount}/${col.totalCount}`;
    }

    if (el.btnOpenGacha && GameStorage.GACHA_COST_SINGLE) {
      el.btnOpenGacha.textContent = `🎰 扭蛋盲盒 (${GameStorage.GACHA_COST_SINGLE}🐟)`;
    }

    if (el.startEquippedSummary) {
      const acc = state.equippedAccessory ? GameStorage.getAccessoryById(state.equippedAccessory) : null;
      const outfit = state.equippedOutfit ? GameStorage.getOutfitById(state.equippedOutfit) : null;
      const accLv = acc ? GameStorage.getCosmeticLevel('headwear', acc.id) : 0;
      const outLv = outfit ? GameStorage.getCosmeticLevel('outfit', outfit.id) : 0;
      const accStr = acc ? `${acc.name} LV.${accLv}` : '無';
      const outStr = outfit ? `${outfit.name} LV.${outLv}` : '無';
      el.startEquippedSummary.textContent = `頭飾：${accStr} ｜ 服裝：${outStr}`;
    }

    if (el.startSkillSummary && GameStorage.getEquippedSkillSummary) {
      const eqSkills = GameStorage.getEquippedSkillSummary(state);
      if (eqSkills.tags && eqSkills.tags.length > 0) {
        el.startSkillSummary.classList.remove('hidden');
        el.startSkillSummary.textContent = `⚡ 外觀技能：${eqSkills.tags.join(' ｜ ')}`;
      } else {
        el.startSkillSummary.classList.add('hidden');
      }
    }

    if (el.btnGameOverGacha) {
      el.btnGameOverGacha.textContent = `🎰 抽取外觀 (${state.totalFish}🐟)`;
    }
  }

  function drawPreviewCat(canvasEl, catId, pose, accId, outfitId) {
    if (!canvasEl) return;
    const ctx = canvasEl.getContext('2d');
    const w = 92;
    const h = 86;
    if (canvasEl.width !== w || canvasEl.height !== h) {
      canvasEl.width = w;
      canvasEl.height = h;
    }
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);
    const scale = 3.6;
    const x = Math.round((w - 18 * scale) / 2);
    const y = Math.round(h - 18 * scale - 4);
    const state = GameStorage.getState();
    PixelSprites.drawCatWithAccessory(ctx, catId, pose, accId, x, y, scale, false, outfitId, getCosmeticDrawOpts(state, animTime));
  }

  function updatePreviewCanvases() {
    const state = GameStorage.getState();
    const showCatId = CAT_STATS[viewingCatId] ? viewingCatId : (state.selectedCat || 'milo');
    const pose = previewToggle ? 'happy' : 'idle_0';
    drawPreviewCat(el.previewActiveCat, showCatId, pose, state.equippedAccessory, state.equippedOutfit);

    if (GameStorage.CATS) {
      GameStorage.CATS.forEach((cat) => {
        const mc = rosterMiniCanvases[cat.id];
        if (!mc) return;
        const p = state.selectedCat === cat.id ? (previewToggle ? 'happy' : 'idle_0') : 'idle_0';
        drawMiniPortrait(mc, cat.id, p);
      });
    }
  }

  function openWelcomeModal(allowClose) {
    if (!el.welcomeModal) return;
    const state = GameStorage.getState();
    if (el.inputPlayerName) {
      el.inputPlayerName.value = state.playerName || '';
      el.inputPlayerName.classList.remove('shake');
    }
    if (el.nameError) el.nameError.classList.add('hidden');
    if (el.btnCloseWelcome) {
      el.btnCloseWelcome.classList.toggle('hidden', !allowClose && !state.playerName);
    }
    if (el.btnWelcomeSubmit) {
      el.btnWelcomeSubmit.textContent = state.playerName
        ? '✓ 儲存並返回'
        : '▶ 確認開始！';
    }
    el.welcomeModal.classList.remove('hidden');
    setTimeout(() => {
      if (el.inputPlayerName && !el.welcomeModal.classList.contains('hidden')) {
        try { el.inputPlayerName.focus(); } catch (_e) {}
      }
    }, 120);
  }

  function closeWelcomeModal() {
    if (el.welcomeModal) el.welcomeModal.classList.add('hidden');
    if (el.inputPlayerName) {
      try { el.inputPlayerName.blur(); } catch (_e) {}
    }
  }

  function bindWelcomeAndHelpEvents() {
    if (el.welcomeForm) {
      el.welcomeForm.addEventListener('submit', (e) => {
        e.preventDefault();
        RetroAudio.unlock(mode === 'playing' ? getDesiredPlayBgm() : 'menu');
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
          return;
        }
        RetroAudio.playClick();
        RetroAudio.setBgmMode(mode === 'playing' ? getDesiredPlayBgm() : 'menu');
        closeWelcomeModal();
        syncStartScreenUI();
        showToast(`你好 ${getDisplayName()}！準備好就開波啦`, 1800);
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
        openWelcomeModal(Boolean(GameStorage.getState().playerName));
      });
    }
  }

  function bindStartEvents() {
    if (el.btnBuyCat) {
      el.btnBuyCat.addEventListener('click', () => {
        RetroAudio.unlock();
        const res = GameStorage.buyCat(viewingCatId);
        if (res.ok) {
          RetroAudio.playUnlock();
          showToast(res.alreadyUnlocked ? `已切換至 ${res.cat.name}！` : `🎉 解鎖「${res.cat.name}」並已切換！`, 2200);
          syncStartScreenUI();
          updatePreviewCanvases();
        } else if (res.reason === 'insufficient') {
          RetroAudio.playClick();
          showToast(`小魚乾唔夠！仲差 ${res.missing} 條魚乾解鎖 ${res.cat.name}`, 2200);
        }
      });
    }

    // v6 Wardrobe & Blind-Box Gacha launchers
    if (el.btnOpenWardrobe) {
      el.btnOpenWardrobe.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        if (global.CosmeticsUI) global.CosmeticsUI.openWardrobe('headwear');
      });
    }
    if (el.btnOpenGacha) {
      el.btnOpenGacha.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        if (global.CosmeticsUI) global.CosmeticsUI.openGacha('start');
      });
    }

    if (el.btnStart) {
      el.btnStart.addEventListener('click', () => {
        if (!GameStorage.getState().playerName) {
          RetroAudio.unlock('menu');
          openWelcomeModal(false);
          return;
        }
        RetroAudio.unlock('normal');
        RetroAudio.playClick();
        startGame();
      });
    }

    if (el.btnMute) {
      el.btnMute.addEventListener('click', () => {
        const targetMode = mode === 'playing' ? getDesiredPlayBgm() : 'menu';
        if (!RetroAudio.isMuted() && RetroAudio.isPlaying && !RetroAudio.isPlaying()) {
          RetroAudio.unlock(targetMode, { forceRecover: true });
          if (RetroAudio.playSoundCheck) RetroAudio.playSoundCheck();
          syncAudioPromptUI();
          showToast('🔊 音樂已開啟！', 1600);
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
          showToast('🔊 音樂已開啟！', 1600);
        }
      });
    }

    if (el.audioTapHint) {
      el.audioTapHint.addEventListener('click', (e) => {
        e.stopPropagation();
        const targetMode = mode === 'playing' ? getDesiredPlayBgm() : 'menu';
        RetroAudio.setMuted(false, { deferPlay: true });
        GameStorage.setMuted(false);
        RetroAudio.unlock(targetMode, { forceRecover: true });
        if (RetroAudio.playSoundCheck) RetroAudio.playSoundCheck();
        renderMuteIcon();
        showToast('🔊 音樂已開啟！', 1600);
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
  }

  function bindGameOverEvents() {
    if (el.btnKofi) {
      el.btnKofi.setAttribute('href', getKofiUrl());
      el.btnKofi.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
      });
    }

    if (el.btnReplay) {
      el.btnReplay.addEventListener('click', () => {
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

    if (el.btnGameOverWardrobe) {
      el.btnGameOverWardrobe.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        if (global.CosmeticsUI) global.CosmeticsUI.openWardrobe('headwear');
      });
    }

    if (el.btnGameOverGacha) {
      el.btnGameOverGacha.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        if (global.CosmeticsUI) global.CosmeticsUI.openGacha('gameover');
      });
    }

    if (el.btnSaveJpg) {
      el.btnSaveJpg.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        if (global.CosmeticsUI) global.CosmeticsUI.openShareJpgModal(lastRoundSummary);
      });
    }

    if (el.btnShare) {
      el.btnShare.addEventListener('click', async () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        const url = (global.location && global.location.href && !global.location.href.startsWith('about:') && !global.location.href.startsWith('file:'))
          ? global.location.href
          : '';
        const text = `「${lastRoundSummary.playerName}」用 ${lastRoundSummary.catName} 喺 45 秒內攞咗 ${lastRoundSummary.score} 分【${lastRoundSummary.rankTitle}】！夠膽就破我紀錄：${url}`;
        const copied = await copyToClipboard(text);
        showToast(copied ? '已複製！快啲挑機朋友啦' : '複製失敗，請手動分享', 2000);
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
      if (e && e.target && e.target.closest && e.target.closest('#btn-start, #btn-replay, #btn-back-menu, #btn-mute, #audio-tap-hint')) {
        return;
      }
      if (!RetroAudio.isMuted() && (!RetroAudio.isPlaying || !RetroAudio.isPlaying())) {
        RetroAudio.unlock(mode === 'playing' ? getDesiredPlayBgm() : 'menu');
      }
    };
    window.addEventListener('touchend', unlockOnce, { passive: true });
    window.addEventListener('pointerup', unlockOnce, { passive: true });
    window.addEventListener('click', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });

    window.addEventListener('keydown', (e) => {
      if (isTypingInInput()) return;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        keysHeld.left = true;
        if (mode === 'playing') e.preventDefault();
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        keysHeld.right = true;
        if (mode === 'playing') e.preventDefault();
      } else if ((e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyE') && mode === 'playing') {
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
      if (!el.canvas || stunTimer > 0) return;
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
  }

  function hideDragHintSoon() {
    if (dragHintShown && el.dragHint) {
      el.dragHint.style.opacity = '0';
    }
  }

  function getDesiredPlayBgm() {
    if (calmSnapTimer > 0) return 'normal';
    if (timeLeft <= SPRINT_THRESHOLD) return 'sprint';
    if (rushTimer > 0 || turboActiveTimer > 0 || isFever || combo >= 5) return 'hype';
    return 'normal';
  }

  function showStartScreen() {
    mode = 'start';
    reverseTimer = 0;
    stunTimer = 0;
    calmSnapTimer = 0;
    if (calmSnapTimeoutId) {
      clearTimeout(calmSnapTimeoutId);
      calmSnapTimeoutId = null;
    }
    if (el.gameScreen && el.gameScreen.querySelectorAll) {
      el.gameScreen.querySelectorAll('.hud-status-flyer').forEach((n) => n.remove());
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
    RetroAudio.setBgmMode('menu');
    syncStartScreenUI();
    updatePreviewCanvases();
  }

  function startGame() {
    mode = 'playing';
    if (global.CosmeticsUI) {
      global.CosmeticsUI.closeWardrobe();
      global.CosmeticsUI.closeGacha(true);
      global.CosmeticsUI.closeJpgModal();
    }

    if (calmSnapTimeoutId) {
      clearTimeout(calmSnapTimeoutId);
      calmSnapTimeoutId = null;
    }

    const state = GameStorage.getState();
    const catStats = CAT_STATS[state.selectedCat] || CAT_STATS.milo;
    activeSkills = GameStorage.getEquippedSkillSummary
      ? GameStorage.getEquippedSkillSummary(state)
      : { extraHp: 0, speedBonusPct: 0, scoreBonusPct: 0, turboChargeBonusPct: 0, shieldIntervalSec: 0, comboTimeBonus: 0, magnetBonusPct: 0, hazardDmgReducePct: 0, bonusEndFish: 0, tags: [] };

    score = 0;
    timeLeft = ROUND_DURATION;
    lastTickSecond = 11;
    sprintAnnounced = false;
    phase30Announced = false;
    phase20Announced = false;
    combo = 0;
    maxCombo = 0;
    comboTimer = 0;
    comboFloodTimer = 0;
    comboFloodBurstCount = 0;
    comboMaxTime = COMBO_TIME_BASE + (catStats.extraComboTime || 0) + (activeSkills.comboTimeBonus || 0);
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
    keysHeld.left = false;
    keysHeld.right = false;

    miloSnacksEaten = 0;
    catStamina = 100;
    pantTimer = 0;
    extraHp = activeSkills.extraHp || 0;
    shieldActive = (activeSkills.shieldIntervalSec || 0) > 0;
    shieldCooldown = 0;
    prevStatusKeys.clear();
    prevStatusKeys.add('lv1');
    landingStatusKeys.clear();
    if (el.gameScreen && el.gameScreen.querySelectorAll) {
      el.gameScreen.querySelectorAll('.hud-status-flyer').forEach((n) => n.remove());
    }
    renderHudHearts();

    turboCharge = 0;
    turboReadyNotified = false;
    turboActiveTimer = 0;
    turboBonusSpawnTimer = 0;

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

    el.startScreen.classList.add('hidden');
    el.gameoverModal.classList.add('hidden');
    closeWelcomeModal();
    el.gameScreen.classList.remove('hidden');
    if (el.sprintBorder) el.sprintBorder.classList.remove('sprint-active');
    if (el.reverseBorder) el.reverseBorder.classList.remove('reverse-active');
    resizeCanvas();

    catX = viewW / 2;
    catTargetX = viewW / 2;

    RetroAudio.setBgmMode('normal');

    dragHintShown = true;
    if (dragHintTimer) clearTimeout(dragHintTimer);
    if (el.dragHint) {
      el.dragHint.style.opacity = '1';
      dragHintTimer = setTimeout(() => {
        if (mode === 'playing' && el.dragHint) {
          el.dragHint.style.opacity = '0';
        }
      }, 3200);
    }

    updateHud();
    spawnItem('chicken');
  }

  function triggerTurbo() {
    if (mode !== 'playing') return false;
    if (turboCharge < 100 || turboActiveTimer > 0) return false;

    const state = GameStorage.getState();
    const catStats = CAT_STATS[state.selectedCat] || CAT_STATS.milo;
    const fxColor = catStats.turboColor || '#B8F566';

    turboCharge = 0;
    turboReadyNotified = false;
    turboActiveTimer = TURBO_DURATION;
    turboBonusSpawnTimer = 0.15;
    slowTimer = 0;
    stunTimer = 0;
    reverseTimer = 0;
    dizzyTimer = 0;
    pantTimer = 0;
    catStamina = 100;
    if (el.reverseBorder) el.reverseBorder.classList.remove('reverse-active');
    hitStopTimer = 0.055;
    screenFlashAlpha = 0.56;
    screenFlashColor = fxColor;
    shakeTimer = 0.25;
    shakeIntensity = 9;
    catScaleX = 1.35;
    catScaleY = 0.72;

    RetroAudio.playTurboActivate();
    vibrate([30, 20, 50]);
    showFlashBanner(`⚡ ${catStats.turboName}`, (state.selectedCat === 'luna' || state.selectedCat === 'shadow') ? 'pink' : '');
    spawnShockwave(catX, getFloorY() - 28, fxColor, 125);
    spawnBurst(catX, getFloorY() - 32, ['#FFD93D', fxColor, '#FFFFFF', '#FF5BB2'], 18, true);

    // Leon (Maine Coon) Turbo roars and converts all non-bomb hazards to salmon!
    if (state.selectedCat === 'maine') {
      items.forEach((other) => {
        if (isHazardDef(other.def) && other.type !== 'bomb') {
          other.type = 'salmon';
          other.def = ITEM_DEFS.salmon;
          other.isDrifting = false;
          other.driftDir = 0;
          spawnShockwave(other.x, other.y, '#FFD93D', 48);
          spawnBurst(other.x, other.y, ['#FFD93D', '#B8F566'], 6, false);
        }
      });
    } else if (state.selectedCat === 'munchkin') {
      // Mochi rolling ball blasts nearby non-bomb traps on start!
      for (let i = items.length - 1; i >= 0; i--) {
        const other = items[i];
        if (isHazardDef(other.def) && other.type !== 'bomb') {
          const dist = Math.hypot(other.x - catX, other.y - (getFloorY() - 28));
          if (dist < 120) {
            score += 15;
            RetroAudio.playTrapBounce();
            spawnPopup(other.x, other.y - 10, 'BOING! +15', '#D97706', true);
            spawnBurst(other.x, other.y, ['#FFD93D', '#FFFFFF'], 8, false);
            items.splice(i, 1);
          }
        }
      }
    }

    // Refill combo timer gracefully on Turbo activation
    if (combo > 0) {
      comboMaxTime = COMBO_TIME_BOOST + (catStats.extraComboTime || 0) + (activeSkills.comboTimeBonus || 0);
      comboTimer = comboMaxTime;
    }
    return true;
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

  function getDifficultyParams() {
    let level = 1;
    if (timeLeft <= 10) level = 5;
    else if (timeLeft <= 18) level = 4;
    else if (timeLeft <= 26) level = 3;
    else if (timeLeft <= 34) level = 2;

    if (timeLeft > 30) {
      // Phase 1: 45s -> 30s (34% -> 42% hazards)
      const p = (45 - timeLeft) / 15;
      return {
        level,
        difficultyPct: Math.round(lerp(25, 42, p)),
        interval: lerp(0.62, 0.44, p),
        speedMult: lerp(1.20, 1.58, p),
        hazardProb: lerp(0.34, 0.42, p),
        doubleWaveChance: lerp(0.25, 0.45, p),
        tripleWaveChance: lerp(0.00, 0.10, p),
        swayMult: lerp(1.0, 1.45, p),
        goldenProb: 0.10
      };
    }

    if (timeLeft > 15) {
      // Phase 2: 30s -> 15s (42% -> 44% hazards — smoothed for fairer late ramp)
      const p = (30 - timeLeft) / 15;
      return {
        level,
        difficultyPct: Math.round(lerp(42, 56, p)),
        interval: lerp(0.44, 0.28, p),
        speedMult: lerp(1.58, 2.12, p),
        hazardProb: lerp(0.42, 0.44, p),
        doubleWaveChance: lerp(0.45, 0.58, p),
        tripleWaveChance: lerp(0.10, 0.22, p),
        swayMult: lerp(1.45, 1.85, p),
        goldenProb: 0.12
      };
    }

    // Phase 3: 15s -> 0s (44% -> 49% hazards: ~21% reduction vs v6's 56% -> 62%!)
    const p = (15 - timeLeft) / 15;
    return {
      level: timeLeft <= 10 ? 5 : 4,
      difficultyPct: Math.round(lerp(58, 70, p)),
      interval: lerp(0.27, 0.21, p),
      speedMult: lerp(2.25, 2.68, p),
      hazardProb: lerp(0.44, 0.49, p),
      doubleWaveChance: lerp(0.58, 0.52, p),
      tripleWaveChance: lerp(0.22, 0.32, p),
      swayMult: lerp(1.85, 2.15, p),
      goldenProb: 0.15
    };
  }

  function pickHazardType() {
    const hr = Math.random();
    if (timeLeft <= 15) {
      if (hr < 0.28) return 'bomb';
      if (hr < 0.54) return 'chili';
      if (hr < 0.74) return 'chocolate';
      if (hr < 0.88) return 'onion';
      return 'hairball';
    }
    if (timeLeft <= 30) {
      if (hr < 0.22) return 'bomb';
      if (hr < 0.44) return 'chili';
      if (hr < 0.64) return 'chocolate';
      if (hr < 0.82) return 'onion';
      return 'hairball';
    }
    if (hr < 0.14) return 'bomb';
    if (hr < 0.26) return 'chili';
    if (hr < 0.48) return 'chocolate';
    if (hr < 0.78) return 'onion';
    return 'hairball';
  }

  function pickItemType(diff) {
    if (rushTimer > 0) {
      // Even during Catnip Rush, bombs can still ambush you (cut from 16% -> 12% in v7)!
      if (Math.random() < 0.12) return 'bomb';
      return Math.random() < 0.85 ? 'salmon' : 'golden';
    }
    const state = GameStorage.getState();
    const catStats = CAT_STATS[state.selectedCat] || CAT_STATS.milo;
    let goldenProb = diff.goldenProb + (mood.goldenChanceBonus || 0) + (catStats.goldenBonus || 0);
    if (goldenCooldown > 0) goldenProb = 0;

    const r = Math.random();
    if (r < goldenProb) {
      goldenCooldown = 5.5;
      return 'golden';
    }
    const rem = (r - goldenProb) / (1 - goldenProb);
    const hazProb = diff.hazardProb;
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
    if (items.length >= MAX_ITEMS) return;
    const diff = getDifficultyParams();
    const type = forcedType || pickItemType(diff);
    const def = ITEM_DEFS[type];
    const scale = 2.6;
    const size = 16 * scale;
    const margin = 28;
    const isChili = type === 'chili';
    const x = typeof forcedX === 'number'
      ? clamp(forcedX, margin, viewW - margin)
      : (isChili
        ? clamp(catX + (Math.random() - 0.5) * 18, margin, viewW - margin)
        : margin + Math.random() * Math.max(40, viewW - margin * 2));
    const isHazard = isHazardDef(def);
    const diveBoost = isChili ? 1.45 : ((type === 'onion' || type === 'chocolate' || type === 'bomb') && timeLeft <= 30 ? 1.18 : 1.0);
    const speedScale = (opts && opts.speedScale) ? opts.speedScale : 1.0;
    const baseSpeed = (def.speedMin + Math.random() * (def.speedMax - def.speedMin)) * diveBoost * speedScale;
    const wobbleAmp = type === 'hairball'
      ? Math.min(40, 20 * diff.swayMult)
      : (isChili ? 3 : (isHazard ? Math.min(26, 13 * diff.swayMult) : (type === 'golden' ? 8 : 5)));

    // Give aimed chili a brief 0.35s top-screen target lock lead time!
    const fallSpeedMult = (rushTimer > 0 ? 0.72 : 1.0) * diff.speedMult;
    const lockLeadY = isChili ? (baseSpeed * fallSpeedMult * 0.35) : 0;

    items.push({
      type,
      def,
      x,
      y: -size * 0.8 - (forcedDelayY || 0) - lockLeadY,
      size,
      scale,
      baseSpeed,
      wobblePhase: Math.random() * Math.PI * 2,
      wobbleAmp,
      isBonusRain: Boolean(opts && opts.isBonusRain)
    });

    if (isChili) {
      warnings.push({ x, life: 0.35, maxLife: 0.35, kind: 'lock' });
    } else if (isHazard && (type === 'bomb' || timeLeft <= 35 || baseSpeed > 220)) {
      warnings.push({ x, life: 0.34, maxLife: 0.34, kind: type === 'bomb' ? 'bomb' : 'warn' });
    }
  }

  function spawnSnackCurtain(count) {
    const total = Math.max(4, Math.min(8, count || 6));
    const margin = 28;
    const usable = Math.max(60, viewW - margin * 2);
    for (let i = 0; i < total; i++) {
      if (items.length >= MAX_ITEMS) break;
      const frac = total > 1 ? i / (total - 1) : 0.5;
      const x = margin + frac * usable;
      const arcDelay = Math.abs(frac - 0.5) * 90;
      const type = (i === Math.floor(total / 2) && goldenCooldown <= 0)
        ? 'golden'
        : (i % 2 === 0 ? 'salmon' : 'chicken');
      if (type === 'golden') goldenCooldown = 4.5;
      spawnItem(type, x, arcDelay, { isBonusRain: true, speedScale: 0.78 });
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

  function spawnPopup(x, y, text, color, big) {
    popups.push({
      x: clamp(x, 54, viewW - 54),
      y,
      text,
      color,
      big: Boolean(big),
      life: 0.9,
      maxLife: 0.9
    });
  }

  function vibrate(pattern) {
    try {
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(pattern);
      }
    } catch (_e) {}
  }

  function getFloorY() {
    return viewH >= 700 ? viewH - 96 : viewH - 84;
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

  function computeSnackPoints(itemType) {
    const state = GameStorage.getState();
    const catStats = CAT_STATS[state.selectedCat] || CAT_STATS.milo;
    const base = ITEM_DEFS[itemType].baseScore;

    let moodMult = 1.0;
    if (mood.allSnackMult) moodMult *= mood.allSnackMult;
    if (itemType === 'salmon' && mood.salmonMult) moodMult *= mood.salmonMult;
    if (itemType === 'chicken' && mood.chickenMult) moodMult *= mood.chickenMult;

    const baseMult = isFever ? 2.0 : 1.0;
    const miloBonus = (catStats.comboExtraMult > 0 && combo >= 2) ? catStats.comboExtraMult : 0;
    const turboScoreMult = turboActiveTimer > 0
      ? (catStats.turboScoreMult || 1.5)
      : 1.0;
    const skillScoreMult = 1 + (activeSkills.scoreBonusPct || 0) / 100;
    const totalMult = (baseMult + miloBonus) * turboScoreMult * skillScoreMult;

    return Math.round(base * moodMult * totalMult);
  }

  function addTurboCharge(amount) {
    if (turboActiveTimer > 0) return;
    const mult = 1 + (activeSkills.turboChargeBonusPct || 0) / 100;
    turboCharge = Math.min(100, turboCharge + amount * mult);
    if (turboCharge >= 100 && !turboReadyNotified) {
      turboReadyNotified = true;
      RetroAudio.playTurboReady();
      showToast('⚡ 滿氣啦！撳右下角圓形絕招波波！', 2200);
    }
  }

  function triggerComboCalmBreak(hitX, hitY) {
    const hadHype = combo >= 3 || isFever || rushTimer > 0;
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
      calmSnapTimer = 1.25;
      hitStopTimer = 0.065;
      RetroAudio.setBgmMode('normal');
      // Defer calm-down snap slightly so the punchy trap SFX cuts through clearly on frame 0!
      if (calmSnapTimeoutId) clearTimeout(calmSnapTimeoutId);
      calmSnapTimeoutId = setTimeout(() => {
        calmSnapTimeoutId = null;
        if (mode === 'playing' && RetroAudio.playCalmSnap) RetroAudio.playCalmSnap();
      }, 140);
      spawnPopup(
        hitX,
        hitY - 34,
        prevCombo >= 3 ? `靜返晒… COMBO ×${prevCombo} 斷!` : '靜返晒…',
        '#475569',
        false
      );
    }
  }

  function handleCatch(item) {
    const state = GameStorage.getState();
    const catStats = CAT_STATS[state.selectedCat] || CAT_STATS.milo;
    const type = item.type;

    if (type === 'chicken' || type === 'salmon' || type === 'golden') {
      const wasFever = isFever;
      combo += 1;
      if (combo > maxCombo) maxCombo = combo;
      isFever = combo >= getFeverThreshold();
      const extraCT = (catStats.extraComboTime || 0) + (activeSkills.comboTimeBonus || 0);
      comboMaxTime = ((isFever || rushTimer > 0 || turboActiveTimer > 0) ? COMBO_TIME_BOOST : COMBO_TIME_BASE) + extraCT;
      comboTimer = comboMaxTime;
      happyTimer = 0.28;

      // Exaggerated squash-and-stretch bounce on catch
      catScaleX = 1.24;
      catScaleY = 0.80;

      // Milo (Orange Cat) gets chubbier & slower as he eats (up to -15% speed at 25 snacks!)
      if (state.selectedCat === 'milo') {
        miloSnacksEaten += 1;
        if (miloSnacksEaten === 10) {
          spawnPopup(catX, getFloorY() - 80, '愈食愈肥!', '#EA580C', false);
        } else if (miloSnacksEaten === 20) {
          spawnPopup(catX, getFloorY() - 80, '肥嘟嘟 -12%!', '#C2410C', false);
        } else if (miloSnacksEaten === MILO_FAT_MAX_SNACKS) {
          spawnPopup(catX, getFloorY() - 82, '滿肚橘貓 -15%!', '#9A3412', true);
        }
      }

      if (type === 'chicken') {
        currentChickenStreak += 1;
        if (currentChickenStreak > maxChickenStreak) {
          maxChickenStreak = currentChickenStreak;
        }
      }

      const gained = computeSnackPoints(type);
      score += gained;
      addTurboCharge(ITEM_DEFS[type].turboGain + (combo >= 5 ? 4 : 0));

      // Giant central Combo Slam pop + Snack Curtain Food Flood on milestones
      if (COMBO_MILESTONES[combo]) {
        RetroAudio.playComboMilestone();
        comboSlamText = COMBO_MILESTONES[combo];
        comboSlamColor = combo >= 20 ? '#B8F566' : '#FF5BB2';
        comboSlamTimer = 0.95;
        screenFlashAlpha = 0.36;
        screenFlashColor = combo >= 15 ? '#B8F566' : '#FFD93D';
        spawnShockwave(item.x, item.y, '#FF5BB2', 95);
        spawnBurst(catX, getFloorY() - 36, ['#FF5BB2', '#FFD93D', '#B8F566', '#9EA6FF'], 16, true);
        spawnSnackCurtain(combo >= 15 ? 8 : 6);
        if (combo === 10) {
          showFlashBanner('🍗 全屏零食雨！小心陷阱！', 'pink');
        }
      } else if (combo >= 3) {
        comboSlamText = `${combo} HIT!`;
        comboSlamColor = isFever ? '#FF5BB2' : '#FFD93D';
        comboSlamTimer = 0.45;
      }

      if (type === 'golden') {
        rushTimer = getRushDuration();
        hitStopTimer = 0.055;
        screenFlashAlpha = 0.55;
        screenFlashColor = '#FFD93D';
        shakeTimer = 0.24;
        shakeIntensity = 9;
        RetroAudio.playGoldenRush();
        vibrate([25, 20, 40]);
        showFlashBanner('★ CATNIP RUSH! ★', 'pink');
        spawnPopup(item.x, item.y - 16, `+${gained}!`, '#FFD93D', true);
        spawnShockwave(item.x, item.y, '#FFD93D', 110);
        spawnBurst(item.x, item.y, ['#FFD93D', '#FF5BB2', '#B8F566', '#FFFFFF'], 18, true);

        // Convert existing non-bomb hazards into salmon (BOMBS STAY LETHAL!)
        items.forEach((other) => {
          if (other !== item && isHazardDef(other.def) && other.type !== 'bomb') {
            other.type = 'salmon';
            other.def = ITEM_DEFS.salmon;
            other.isDrifting = false;
            other.driftDir = 0;
            spawnBurst(other.x, other.y, ['#B8F566', '#FFD93D'], 5, false);
          }
        });
      } else {
        RetroAudio.playCatch(combo);
        vibrate(15);
        spawnPopup(
          item.x,
          item.y - 10,
          `+${gained}`,
          turboActiveTimer > 0 ? '#16A34A' : (isFever ? '#FF5BB2' : (type === 'salmon' ? '#FF6F7D' : '#1A1A1A')),
          isFever || type === 'salmon' || turboActiveTimer > 0
        );
        spawnShockwave(item.x, item.y, type === 'salmon' ? '#FF5BB2' : '#FFD93D', isFever ? 68 : 44);
        spawnBurst(
          item.x,
          item.y,
          type === 'salmon' ? ['#FF6F7D', '#FF5BB2', '#FFF1B5'] : ['#FFD93D', '#FF9F43', '#FFFFFF'],
          isFever ? 12 : 7,
          true
        );
      }

      if (!wasFever && isFever) {
        RetroAudio.playFeverEnter();
        showFlashBanner('🔥 FEVER ×2！', 'pink');
      }
      return;
    }

    // Kuro (Black Cat) Turbo phases through ALL traps including bombs!
    if (turboActiveTimer > 0 && state.selectedCat === 'shadow') {
      score += 15;
      RetroAudio.playTrapBounce();
      vibrate(18);
      spawnPopup(item.x, item.y - 10, '暗影 +15!', '#4F46E5', true);
      spawnShockwave(item.x, item.y, '#9EA6FF', 62);
      spawnBurst(item.x, item.y, ['#334155', '#9EA6FF', '#FFE066'], 10, false);
      return;
    }

    // Milo Turbo Skill slices non-bomb hazards for +15 ZAP (BOMBS remain lethal!)
    if (turboActiveTimer > 0 && state.selectedCat === 'milo' && type !== 'bomb') {
      score += 15;
      RetroAudio.playZapHazard();
      vibrate(20);
      spawnPopup(item.x, item.y - 10, 'ZAP! +15', '#65A30D', true);
      spawnShockwave(item.x, item.y, '#B8F566', 60);
      spawnBurst(item.x, item.y, ['#B8F566', '#FFD93D', '#FFFFFF'], 9, true);
      return;
    }

    // Mochi (Munchkin) Turbo blasts non-bomb hazards for +15 BOING!
    if (turboActiveTimer > 0 && state.selectedCat === 'munchkin' && type !== 'bomb') {
      score += 15;
      RetroAudio.playTrapBounce();
      vibrate(20);
      spawnPopup(item.x, item.y - 10, 'BOING! +15', '#D97706', true);
      spawnShockwave(item.x, item.y, '#FFD93D', 62);
      spawnBurst(item.x, item.y, ['#FFD93D', '#FFFFFF', '#FF9F43'], 9, false);
      return;
    }

    // Kuro (Black Cat) passive 22% Shadow Dodge vs non-bomb traps
    if (type !== 'bomb' && (catStats.dodgeChance || 0) > 0 && Math.random() < catStats.dodgeChance) {
      RetroAudio.playTrapBounce();
      vibrate(15);
      spawnPopup(item.x, item.y - 12, '閃避!', '#334155', true);
      spawnShockwave(item.x, item.y, '#9EA6FF', 52);
      spawnBurst(item.x, item.y, ['#2A2D3E', '#9EA6FF', '#FFFFFF'], 8, false);
      return;
    }

    // SR/SSR Cosmetic Skill: Auto-Regenerating Shield absorbs ANY trap (incl. bombs!)
    if (shieldActive) {
      shieldActive = false;
      shieldCooldown = activeSkills.shieldIntervalSec || 9.0;
      RetroAudio.playShieldBlock();
      vibrate([20, 15, 25]);
      spawnPopup(item.x, item.y - 14, '🛡️ 護盾擋格!', '#0284C7', true);
      spawnShockwave(catX, getFloorY() - 28, '#38BDF8', 88);
      spawnBurst(item.x, item.y, ['#38BDF8', '#FFD93D', '#FFFFFF'], 14, false);
      return;
    }

    // SR/SSR Cosmetic Skill: Extra HP absorbs ANY trap without breaking Combo!
    if (extraHp > 0) {
      extraHp -= 1;
      renderHudHearts();
      RetroAudio.playShieldBlock();
      vibrate([20, 15, 25]);
      spawnPopup(item.x, item.y - 14, '❤️ 擋住陷阱!', '#16A34A', true);
      spawnShockwave(catX, getFloorY() - 28, '#4ADE80', 84);
      spawnBurst(item.x, item.y, ['#4ADE80', '#FF5BB2', '#FFFFFF'], 12, true);
      return;
    }

    // Trap Hit! Play loud punchy trap SFX FIRST on frame 0 so BGM ducks immediately!
    RetroAudio.playTrapHit(type);
    const penaltyMult = (catStats.hazardPenaltyMult || 1.0) * (1 - (activeSkills.hazardDmgReducePct || 0) / 100);
    const stunMult = catStats.stunMult || 1.0;

    // Bomb (massive penalty, drains 35% Turbo, 0.7s stun)
    if (type === 'bomb') {
      triggerComboCalmBreak(item.x, item.y);
      const rawPenalty = Math.max(80, Math.round(score * 0.15));
      const penalty = Math.max(1, Math.round(rawPenalty * penaltyMult));
      score = Math.max(0, score - penalty);
      turboCharge = Math.max(0, turboCharge - 35);
      if (turboCharge < 100) turboReadyNotified = false;
      stunTimer = STUN_BOMB_DURATION * stunMult;
      dizzyTimer = STUN_BOMB_DURATION * stunMult;
      shakeTimer = 0.42;
      shakeIntensity = 15;
      screenFlashAlpha = 0.65;
      screenFlashColor = '#FF2E63';
      catPose = 'dizzy';
      catScaleX = 1.42;
      catScaleY = 0.62;
      vibrate([60, 30, 80]);
      spawnPopup(item.x, item.y - 16, `💥 BOOM! -${penalty}`, '#FF2E63', true);
      spawnShockwave(item.x, item.y, '#FF2E63', 115);
      spawnBurst(item.x, item.y, ['#FF2E63', '#FFD93D', '#1A1A1A', '#FF9F43'], 18, false);
      return;
    }

    // Aimed Blazing Chili (-35, 0.4s stun)
    if (type === 'chili') {
      triggerComboCalmBreak(item.x, item.y);
      const penalty = Math.max(1, Math.round(35 * penaltyMult));
      score = Math.max(0, score - penalty);
      stunTimer = STUN_CHILI_DURATION * stunMult;
      dizzyTimer = STUN_CHILI_DURATION * stunMult;
      shakeTimer = 0.28;
      shakeIntensity = 11;
      screenFlashAlpha = 0.42;
      screenFlashColor = '#FF6B00';
      catPose = 'dizzy';
      catScaleX = 0.78;
      catScaleY = 1.28;
      vibrate([45, 20, 45]);
      spawnPopup(item.x, item.y - 12, `🔥 -${penalty}`, '#FF2E63', true);
      spawnShockwave(item.x, item.y, '#FF6B00', 76);
      spawnBurst(item.x, item.y, ['#FF2E63', '#FF9F43', '#FFD93D'], 12, false);
      return;
    }

    // Reverse Chocolate (-30, inverts Left/Right controls for 1.8s!)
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
      spawnPopup(item.x, item.y - 12, `?! 反向! -${penalty}`, '#7C3AED', true);
      spawnShockwave(item.x, item.y, '#7C3AED', 80);
      spawnBurst(item.x, item.y, ['#7C3AED', '#FF5BB2', '#1A1A1A'], 12, false);
      return;
    }

    // Onion (-25, 0.65s stun + X_X)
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
      spawnPopup(item.x, item.y - 10, `-${penalty} X_X`, '#E11D48', true);
      spawnShockwave(item.x, item.y, '#E11D48', 65);
      spawnBurst(item.x, item.y, ['#8E44AD', '#1A1A1A', '#FF6F7D'], 11, false);
      return;
    }

    // Soft hazard (hairball: -15, heavy 55% slow for 2.2s)
    if (type === 'hairball') {
      triggerComboCalmBreak(item.x, item.y);
      const penalty = Math.max(1, Math.round(15 * penaltyMult));
      score = Math.max(0, score - penalty);
      slowTimer = SLOW_DURATION * stunMult;
      shakeTimer = 0.22;
      shakeIntensity = 7;
      vibrate(40);
      spawnPopup(item.x, item.y - 10, `-${penalty} 減速!`, '#6D28D9', false);
      spawnBurst(item.x, item.y, ['#9B8FA8', '#C4B5FD', '#FFFFFF'], 9, false);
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
      if (staggerIdx > 0) {
        flyer.style.top = `${Math.min(62, 42 + staggerIdx * 6)}%`;
      }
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
    }, 360);
  }

  function updateHud() {
    if (el.hudScore) el.hudScore.textContent = String(score);
    if (el.hudCombo) el.hudCombo.textContent = `×${combo}`;
    if (el.hudComboWrap) {
      el.hudComboWrap.classList.toggle('fever', isFever);
      el.hudComboWrap.classList.toggle('hidden', combo < 2 && !isFever);
    }
    if (el.hudComboFill) {
      const cPct = comboMaxTime > 0 ? Math.max(0, Math.min(100, (comboTimer / comboMaxTime) * 100)) : 0;
      el.hudComboFill.style.width = `${cPct}%`;
      el.hudComboFill.classList.toggle('low', comboTimer > 0 && comboTimer <= 1.0);
    }

    const pct = Math.max(0, Math.min(100, (timeLeft / ROUND_DURATION) * 100));
    const urgent = timeLeft <= SPRINT_THRESHOLD;
    if (el.hudTimerFill) {
      el.hudTimerFill.style.width = `${pct}%`;
      el.hudTimerFill.classList.toggle('urgent', urgent);
    }
    if (el.hudTimerText) {
      el.hudTimerText.textContent = `${Math.ceil(Math.max(0, timeLeft))}s`;
      el.hudTimerText.classList.toggle('urgent', urgent);
    }
    if (el.hudHearts) {
      if (lastRenderedExtraHearts !== extraHp) renderHudHearts();
      const litHearts = Math.ceil((timeLeft / ROUND_DURATION) * 5);
      Array.from(el.hudHearts.children).forEach((child, idx) => {
        if (idx < 5) child.style.opacity = idx < litHearts ? '1' : '0.2';
      });
    }

    if (el.sprintBorder) {
      el.sprintBorder.classList.toggle('sprint-active', urgent && mode === 'playing');
    }
    if (el.reverseBorder) {
      el.reverseBorder.classList.toggle('reverse-active', reverseTimer > 0 && mode === 'playing');
    }

    // Bottom-right Circular Turbo Orb UI
    if (el.btnTurbo) {
      const isReady = turboCharge >= 100 && turboActiveTimer <= 0;
      const isActive = turboActiveTimer > 0;
      el.btnTurbo.classList.toggle('ready', isReady);
      el.btnTurbo.classList.toggle('active', isActive);
      el.btnTurbo.setAttribute('aria-disabled', isReady ? 'false' : 'true');

      if (isActive) {
        if (el.turboFill) {
          el.turboFill.style.width = '100%';
          el.turboFill.style.height = `${(turboActiveTimer / TURBO_DURATION) * 100}%`;
        }
        if (el.turboLabel) el.turboLabel.textContent = '★';
        if (el.turboSub) el.turboSub.textContent = `${turboActiveTimer.toFixed(1)}s`;
      } else if (isReady) {
        if (el.turboFill) {
          el.turboFill.style.width = '100%';
          el.turboFill.style.height = '100%';
        }
        if (el.turboLabel) el.turboLabel.textContent = '發動!';
        if (el.turboSub) el.turboSub.textContent = '100%';
      } else {
        const pctTurbo = Math.floor(turboCharge);
        if (el.turboFill) {
          el.turboFill.style.width = '100%';
          el.turboFill.style.height = `${pctTurbo}%`;
        }
        if (el.turboLabel) el.turboLabel.textContent = '⚡';
        if (el.turboSub) el.turboSub.textContent = `${pctTurbo}%`;
      }
    }

    if (el.hudStatusStrip) {
      const state = GameStorage.getState();
      const catStats = CAT_STATS[state.selectedCat] || CAT_STATS.milo;
      const diff = getDifficultyParams();
      const chipDefs = [];

      const lvBg = diff.level >= 5 ? '#FF2E63' : (diff.level >= 3 ? '#FFD93D' : '#FFFFFF');
      const lvCol = diff.level >= 5 ? '#FFFFFF' : '#1A1A1A';
      chipDefs.push({
        key: `lv${diff.level}`,
        cls: '',
        bg: lvBg,
        color: lvCol,
        text: `LV.${diff.level} ${diff.difficultyPct}%`,
        flyerText: `LV.${diff.level} 難度 ${diff.difficultyPct}%!`
      });

      if (shieldActive) {
        chipDefs.push({
          key: 'shield',
          cls: 'status-chip-shield',
          bg: '#BAE6FD',
          color: '#0C4A6E',
          text: '🛡️ 護盾就緒',
          flyerText: '🛡️ 護盾就緒!'
        });
      }
      if (reverseTimer > 0) {
        chipDefs.push({
          key: 'reverse',
          cls: 'status-chip-reverse',
          bg: '#7C3AED',
          color: '#FFFFFF',
          text: `混亂反向 ${reverseTimer.toFixed(1)}s`,
          flyerText: '?! 混亂反向!'
        });
      }
      if (stunTimer > 0) {
        chipDefs.push({
          key: 'stun',
          cls: '',
          bg: '#FF2E63',
          color: '#FFFFFF',
          text: `暈眩 ${stunTimer.toFixed(1)}s`,
          flyerText: 'X_X 暈眩中!'
        });
      }
      if (pantTimer > 0) {
        chipDefs.push({
          key: 'pant',
          cls: 'status-chip-pant',
          bg: '#FED7AA',
          color: '#9A3412',
          text: `氣喘 ${pantTimer.toFixed(1)}s`,
          flyerText: '😮‍💨 氣喘減速!'
        });
      }
      if (turboActiveTimer > 0) {
        chipDefs.push({
          key: 'turbo',
          cls: 'status-chip-turbo',
          bg: '#FFD93D',
          color: '#1A1A1A',
          text: `${catStats.turboShort} ${turboActiveTimer.toFixed(1)}s`,
          flyerText: `${catStats.turboName}`
        });
      }
      if (rushTimer > 0) {
        chipDefs.push({
          key: 'rush',
          cls: 'status-chip-rush',
          bg: '#B8F566',
          color: '#1A1A1A',
          text: `★ 狂熱 ${rushTimer.toFixed(1)}s`,
          flyerText: '★ 貓薄荷狂熱!'
        });
      }
      if (isFever) {
        const multLabel = state.selectedCat === 'milo' ? '×2.5' : '×2';
        chipDefs.push({
          key: 'fever',
          cls: 'status-chip-fever',
          bg: '#FF5BB2',
          color: '#FFFFFF',
          text: `🔥 FEVER ${multLabel}`,
          flyerText: `🔥 FEVER ${multLabel}!`
        });
      }
      if (calmSnapTimer > 0) {
        chipDefs.push({
          key: 'calm',
          cls: '',
          bg: '#CBD5E1',
          color: '#1E293B',
          text: '💧 回復平靜',
          flyerText: '💧 回復平靜…'
        });
      }
      if (slowTimer > 0) {
        chipDefs.push({
          key: 'slow',
          cls: 'status-chip-slow',
          bg: '#C4B5FD',
          color: '#1A1A1A',
          text: `毛球減速 ${slowTimer.toFixed(1)}s`,
          flyerText: '毛球減速!'
        });
      }
      if (state.selectedCat === 'milo' && miloSnacksEaten >= 10) {
        const fatRatio = clamp(miloSnacksEaten / MILO_FAT_MAX_SNACKS, 0, 1);
        const slowPct = Math.round(fatRatio * 15);
        chipDefs.push({
          key: 'fat',
          cls: 'status-chip-fat',
          bg: '#FFEDD5',
          color: '#9A3412',
          text: `肥嘟嘟 -${slowPct}%`,
          flyerText: `橘貓肥嘟嘟 -${slowPct}%`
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

      el.hudStatusStrip.innerHTML = htmlParts.join('');
    }
  }

  function updateGameplay(dt) {
    // Micro hit-stop freeze for arcade impact feel
    if (hitStopTimer > 0) {
      hitStopTimer = Math.max(0, hitStopTimer - dt);
      screenFlashAlpha = Math.max(0, screenFlashAlpha - dt * 1.4);
      return;
    }

    const state = GameStorage.getState();
    const catStats = CAT_STATS[state.selectedCat] || CAT_STATS.milo;

    timeLeft -= dt;
    if (timeLeft <= 30 && !phase30Announced) {
      phase30Announced = true;
      showFlashBanner('⚡ 難度提升！', '');
    }
    if (timeLeft <= 20 && !phase20Announced) {
      phase20Announced = true;
      showFlashBanner('🔥 高速警戒！', 'pink');
    }
    if (timeLeft <= SPRINT_THRESHOLD && !sprintAnnounced) {
      sprintAnnounced = true;
      showFlashBanner('🚨 最終衝刺！極限 70%！', 'pink');
    }
    const ceilSec = Math.ceil(Math.max(0, timeLeft));
    if (timeLeft > 0 && timeLeft <= SPRINT_THRESHOLD && ceilSec < lastTickSecond) {
      lastTickSecond = ceilSec;
      RetroAudio.playTick(ceilSec <= 5);
    }

    if (timeLeft <= 0) {
      timeLeft = 0;
      endRound();
      return;
    }

    // Combo Time countdown
    if (combo > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) {
        comboTimer = 0;
        if (combo >= 3) {
          RetroAudio.playComboBreak();
          spawnPopup(catX, getFloorY() - 78, 'COMBO BREAK!', '#57534E', false);
        }
        combo = 0;
        isFever = false;
        currentChickenStreak = 0;
      }
    }

    if (calmSnapTimer > 0) calmSnapTimer = Math.max(0, calmSnapTimer - dt);
    if (rushTimer > 0) rushTimer = Math.max(0, rushTimer - dt);
    if (turboActiveTimer > 0) turboActiveTimer = Math.max(0, turboActiveTimer - dt);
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
        spawnPopup(catX, getFloorY() - 78, '🛡️ 護盾就緒!', '#0284C7', false);
      }
    }

    // Luna panting recovery
    if (pantTimer > 0) {
      pantTimer = Math.max(0, pantTimer - dt);
      if (pantTimer === 0) {
        catStamina = 100;
      }
    }

    // Sync adaptive chiptune BGM mode dynamically
    RetroAudio.setBgmMode(getDesiredPlayBgm());

    // Spring cat squash/stretch back to 1.0
    catScaleX += (1 - catScaleX) * Math.min(1, dt * 14);
    catScaleY += (1 - catScaleY) * Math.min(1, dt * 14);

    // Move cat smoothly (frozen while stunned; inverted while reverse-cursed!)
    const prevX = catX;
    if (stunTimer <= 0) {
      const skillSpeedMult = 1 + (activeSkills.speedBonusPct || 0) / 100;
      const miloFatMult = (state.selectedCat === 'milo' && turboActiveTimer <= 0)
        ? (1 - clamp(miloSnacksEaten / MILO_FAT_MAX_SNACKS, 0, 1) * 0.15)
        : 1.0;
      const pantMult = (pantTimer > 0 && turboActiveTimer <= 0) ? 0.58 : 1.0;
      const turboSpeedMult = turboActiveTimer > 0
        ? (state.selectedCat === 'milo' ? 1.45 : (state.selectedCat === 'munchkin' ? 1.25 : 1.15))
        : 1.0;
      const speedFactor = (slowTimer > 0 ? 0.45 : 1.0) * skillSpeedMult * miloFatMult * pantMult * turboSpeedMult;
      const rawKeyMove = (keysHeld.right ? 1 : 0) - (keysHeld.left ? 1 : 0);
      const keyMove = reverseTimer > 0 ? -rawKeyMove : rawKeyMove;
      if (keyMove !== 0) {
        pointerDragging = false;
        hideDragHintSoon();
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

    // Luna (American Shorthair) high burst speed drains stamina; hitting 0 triggers panting!
    if (catStats.usesStamina && turboActiveTimer <= 0 && pantTimer <= 0) {
      if (Math.abs(vx) > 55) {
        catStamina = Math.max(0, catStamina - 42 * dt);
      } else {
        catStamina = Math.min(100, catStamina + 68 * dt);
      }
      if (catStamina <= 0) {
        pantTimer = 1.6;
        spawnPopup(catX, getFloorY() - 76, '😮‍💨 氣喘!', '#EA580C', false);
      }
    }

    // Neon ghost afterimages during Fever / Rush / Turbo!
    if ((isFever || rushTimer > 0 || turboActiveTimer > 0) && Math.abs(vx) > 40) {
      afterimageAcc += dt;
      if (afterimageAcc >= 0.045) {
        afterimageAcc = 0;
        afterimages.push({
          x: catX,
          pose: catPose,
          flipX: catFlipX,
          life: 0.24,
          maxLife: 0.24,
          tint: turboActiveTimer > 0 ? (catStats.turboColor || '#B8F566') : '#FF5BB2'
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

    // Escalating 5-trap wave spawning (capped at 2 hazards/wave in final 15s for -20% late density)
    const diff = getDifficultyParams();
    let interval = diff.interval;
    if (rushTimer > 0) interval = 0.24;

    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      const lanes = [0, 1, 2, 3, 4];
      for (let i = lanes.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = lanes[i]; lanes[i] = lanes[j]; lanes[j] = tmp;
      }

      let waveCount = 1;
      if (rushTimer <= 0) {
        const roll = Math.random();
        if (roll < diff.tripleWaveChance) waveCount = 3;
        else if (roll < diff.tripleWaveChance + diff.doubleWaveChance) waveCount = 2;
      } else {
        waveCount = 2;
      }

      const maxHazInWave = timeLeft <= 15 ? 2 : 3;
      let hazardsInWave = 0;
      for (let w = 0; w < waveCount; w++) {
        let t = pickItemType(diff);
        const isH = isHazardDef(ITEM_DEFS[t]);
        if (isH && hazardsInWave >= maxHazInWave) {
          t = Math.random() < 0.62 ? 'chicken' : 'salmon';
        } else if (isH) {
          hazardsInWave += 1;
        }
        const laneX = t === 'chili' ? undefined : getLaneX(lanes[w % lanes.length], 5);
        spawnItem(t, laneX, w * (28 + Math.random() * 26));
      }

      spawnTimer = interval * (0.85 + Math.random() * 0.28);
    }

    // Combo Screen-Filling Food Flood — fewer sneaky traps in final 15s (% 3 instead of % 2)
    if (combo >= 3 && items.length < MAX_ITEMS) {
      comboFloodTimer -= dt;
      if (comboFloodTimer <= 0) {
        comboFloodBurstCount += 1;
        let floodCount = 1 + (Math.random() < 0.5 ? 1 : 0);
        let floodInterval = 0.48;
        if (combo >= 10) {
          floodCount = 3 + (Math.random() < 0.5 ? 1 : 0);
          floodInterval = 0.24;
        } else if (combo >= 6) {
          floodCount = 2 + (Math.random() < 0.5 ? 1 : 0);
          floodInterval = 0.36;
        }
        const fLanes = [0, 1, 2, 3, 4];
        for (let i = fLanes.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = fLanes[i]; fLanes[i] = fLanes[j]; fLanes[j] = tmp;
        }
        const sneakyMod = timeLeft <= 15 ? 3 : 2;
        const mixSneakyTrap = rushTimer <= 0 && comboFloodBurstCount % sneakyMod === 0;
        const sneakyPool = ['bomb', 'chili', 'onion', 'chocolate'];
        for (let k = 0; k < floodCount; k++) {
          if (items.length >= MAX_ITEMS) break;
          let stype = Math.random() < 0.58 ? 'chicken' : 'salmon';
          if (mixSneakyTrap && k === floodCount - 1) {
            stype = sneakyPool[Math.floor(Math.random() * sneakyPool.length)];
          } else if (combo >= 10 && k === 0 && goldenCooldown <= 0 && Math.random() < 0.14) {
            stype = 'golden';
            goldenCooldown = 5.0;
          }
          const fx = stype === 'chili' ? undefined : getLaneX(fLanes[k % fLanes.length], 5);
          spawnItem(stype, fx, k * 24, { isBonusRain: true, speedScale: 0.90 });
        }
        comboFloodTimer = floodInterval;
      }
    } else {
      comboFloodTimer = 0.18;
    }

    // Milo & Kuro Turbo spawn extra rapid bonus Salmon / Chicken snacks!
    if (turboActiveTimer > 0 && (state.selectedCat === 'milo' || state.selectedCat === 'shadow')) {
      turboBonusSpawnTimer -= dt;
      if (turboBonusSpawnTimer <= 0) {
        spawnItem(Math.random() < 0.65 ? 'salmon' : 'chicken', undefined, 0, { isBonusRain: true });
        turboBonusSpawnTimer = 0.28;
      }
    }

    // Update falling items & check collisions
    const catRect = getCatRect();
    const baseCatchHalfW = 24;
    const skillMagnetMult = 1 + (activeSkills.magnetBonusPct || 0) / 100;
    const leonTurboMult = (turboActiveTimer > 0 && state.selectedCat === 'maine') ? 1.5 : 1.0;
    const snackCatchHalfW = baseCatchHalfW * catStats.snackHitboxMult * skillMagnetMult * leonTurboMult;
    const hazardCatchHalfW = 22; // Tighter 22px half-width for sharper dodging!
    const catchTop = catRect.drawY + 6;
    const catchBottom = catRect.footY - 2;
    const floorY = getFloorY();

    const fallSpeedMult = (rushTimer > 0 ? 0.72 : 1.0) * diff.speedMult;
    const driftCutoffY = floorY - 145;

    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.y += it.baseSpeed * fallSpeedMult * dt;
      it.wobblePhase += dt * 3.1;
      const isHazard = isHazardDef(it.def);

      // Combo-drifting dodgeable traps: drift toward player while high up, lock straight down near floor!
      if (isHazard && combo >= 3 && it.y > 0 && it.y < driftCutoffY) {
        it.isDrifting = true;
        const baseDrift = combo >= 10
          ? (it.type === 'chili' ? 140 : 122)
          : (it.type === 'chili' ? 92 : 76);
        const dxToCat = catRect.cx - it.x;
        const maxStep = baseDrift * dt;
        it.x = clamp(it.x + clamp(dxToCat, -maxStep, maxStep), 28, viewW - 28);
        it.driftDir = Math.abs(dxToCat) > 6 ? Math.sign(dxToCat) : 0;
      } else {
        it.isDrifting = false;
        it.driftDir = 0;
      }

      let drawX = it.x + Math.sin(it.wobblePhase) * it.wobbleAmp;

      // Luna Turbo Active Skill: pull ALL good snacks + zap non-bomb hazards within 85px!
      if (turboActiveTimer > 0 && state.selectedCat === 'luna') {
        if (!isHazard && it.y > 10) {
          const dxPull = catRect.cx - it.x;
          it.x += dxPull * Math.min(1, dt * 7.2);
          it.y += (floorY - 24 - it.y) * Math.min(1, dt * 2.2);
          drawX = it.x;
        } else if (isHazard && it.type !== 'bomb') {
          const dist = Math.hypot(drawX - catRect.cx, it.y - (floorY - 28));
          if (dist < 85) {
            score += 10;
            RetroAudio.playZapHazard();
            spawnPopup(drawX, it.y, 'ZAP +10', '#FF5BB2', false);
            spawnShockwave(drawX, it.y, '#FF5BB2', 42);
            spawnBurst(drawX, it.y, ['#FF5BB2', '#FFFFFF', '#FFD93D'], 7, false);
            items.splice(i, 1);
            continue;
          }
        }
      }

      // Munchkin Turbo blasts non-bomb hazards within 120px; passive repels nearby hazards within 72px!
      if (turboActiveTimer > 0 && state.selectedCat === 'munchkin' && isHazard && it.type !== 'bomb') {
        const dist = Math.hypot(drawX - catRect.cx, it.y - (floorY - 28));
        if (dist < 120) {
          score += 15;
          RetroAudio.playTrapBounce();
          spawnPopup(drawX, it.y, 'BOING! +15', '#D97706', true);
          spawnShockwave(drawX, it.y, '#FFD93D', 48);
          spawnBurst(drawX, it.y, ['#FFD93D', '#FFFFFF', '#FF9F43'], 8, false);
          items.splice(i, 1);
          continue;
        }
      } else if (catStats.repelRadius > 0 && isHazard && it.y > 0 && it.y < floorY) {
        const dx = drawX - catRect.cx;
        const dy = it.y - (floorY - 28);
        const dist = Math.hypot(dx, dy);
        if (dist < catStats.repelRadius) {
          const pushDir = dx >= 0 ? 1 : -1;
          it.x = clamp(it.x + pushDir * 165 * dt, 22, viewW - 22);
          drawX = it.x + Math.sin(it.wobblePhase) * it.wobbleAmp;
          if (!it.repelledOnce) {
            it.repelledOnce = true;
            RetroAudio.playTrapBounce();
            spawnPopup(drawX, it.y - 12, '彈開!', '#D97706', false);
            spawnShockwave(drawX, it.y, '#FFD93D', 34);
          }
        }
      }

      const halfW = isHazard ? hazardCatchHalfW : snackCatchHalfW;
      const hitX = Math.abs(drawX - catRect.cx) <= (halfW + it.size * 0.28);
      const hitY = (it.y + it.size * 0.42) >= catchTop && (it.y - it.size * 0.42) <= catchBottom;

      if (hitX && hitY) {
        it.x = drawX;
        handleCatch(it);
        items.splice(i, 1);
        continue;
      }

      if (it.y - it.size * 0.4 > floorY + 8) {
        if (!isHazard && !it.isBonusRain) {
          // Missed a primary snack penalizes Combo Time (extra Combo Rain snacks never unfairly drain combo!)
          if (combo > 0) {
            comboTimer = Math.max(0, comboTimer - 1.15);
            spawnPopup(clamp(drawX, 38, viewW - 38), floorY - 18, 'MISS', '#57534E', false);
          }
        }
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

    // Update popups
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.life -= dt;
      if (pop.life <= 0) { popups.splice(i, 1); continue; }
      pop.y -= 48 * dt;
    }

    bgClouds.forEach((c) => {
      c.x += c.speed * dt;
      if (c.x > 1.2) c.x = -0.2;
    });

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

    // 1. Sky gradient (normal Y2K pastel, warm combo glow >= 5, or shimmering neon during Rush / Turbo)
    const hypeSky = rushTimer > 0 || turboActiveTimer > 0;
    const comboEnergy = combo >= 5 || isFever;
    const sky = ctx.createLinearGradient(0, 0, 0, viewH);
    if (hypeSky) {
      const pulse = Math.sin(animTime * 16) * 0.5 + 0.5;
      sky.addColorStop(0, pulse > 0.5 ? '#FF5BB2' : '#9EA6FF');
      sky.addColorStop(0.5, pulse > 0.5 ? '#9EA6FF' : '#FFF1B5');
      sky.addColorStop(1, '#B8F566');
    } else if (comboEnergy) {
      sky.addColorStop(0, '#FF9AD5');
      sky.addColorStop(0.38, '#D8B4FE');
      sky.addColorStop(0.74, '#FFF1B5');
      sky.addColorStop(1, '#B8F566');
    } else {
      sky.addColorStop(0, '#9EA6FF');
      sky.addColorStop(0.32, '#C7CEFF');
      sky.addColorStop(0.68, '#FFF1B5');
      sky.addColorStop(1, '#98C1A5');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(-16, -16, viewW + 32, viewH + 32);

    // 2. Soft blurred clouds & twinkling stars
    bgClouds.forEach((c) => {
      const cx = c.x * viewW;
      const cy = c.y * viewH;
      const grad = ctx.createRadialGradient(cx, cy, c.r * 0.15, cx, cy, c.r);
      grad.addColorStop(0, hypeSky ? 'rgba(255,255,255,0.68)' : 'rgba(255,255,255,0.52)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, c.r, 0, Math.PI * 2);
      ctx.fill();
    });

    bgStars.forEach((st) => {
      const alpha = 0.35 + 0.65 * Math.abs(Math.sin(animTime * st.speed + st.phase));
      ctx.fillStyle = hypeSky
        ? `rgba(255, 255, 255, ${alpha.toFixed(2)})`
        : `rgba(255, 241, 181, ${alpha.toFixed(2)})`;
      const sx = Math.round(st.x * viewW);
      const sy = Math.round(st.y * viewH);
      const s = st.size * 2;
      ctx.fillRect(sx, sy, s, s);
      if (st.size === 2 && alpha > 0.72) {
        ctx.fillRect(sx - 2, sy + 1, s + 4, 2);
        ctx.fillRect(sx + 1, sy - 2, 2, s + 4);
      }
    });

    // Edge anime/Y2K speed lines during Combo >= 5 / Fever / Rush / Turbo / Sprint!
    if (comboEnergy || hypeSky || timeLeft <= SPRINT_THRESHOLD) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 8; i++) {
        const sideLeft = i % 2 === 0;
        const lx = sideLeft ? (4 + (i % 4) * 6) : (viewW - 4 - (i % 4) * 6);
        const ly = ((animTime * 900 + i * 115) % (viewH + 120)) - 60;
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx, ly + 46);
        ctx.stroke();
      }
    }

    const floorY = getFloorY();

    // Rolling soft sage hill silhouette
    ctx.fillStyle = hypeSky ? 'rgba(184, 245, 102, 0.55)' : 'rgba(152, 193, 165, 0.78)';
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    for (let x = 0; x <= viewW; x += 20) {
      const hy = floorY - 28 - Math.sin((x / viewW) * Math.PI * 2 + 0.8) * 14 - Math.cos((x / viewW) * Math.PI * 3) * 8;
      ctx.lineTo(x, Math.round(hy));
    }
    ctx.lineTo(viewW, floorY + 10);
    ctx.lineTo(0, floorY + 10);
    ctx.closePath();
    ctx.fill();

    // 3. Checkerboard picnic floor strip
    ctx.fillStyle = '#1A1A1A';
    ctx.fillRect(0, floorY, viewW, 3);
    const tile = 22;
    for (let y = floorY + 3, row = 0; y < viewH; y += tile, row++) {
      for (let x = 0, col = 0; x < viewW; x += tile, col++) {
        const even = (row + col) % 2 === 0;
        ctx.fillStyle = hypeSky ? (even ? '#FFF1B5' : '#FF94CC') : (even ? '#FFFDF0' : '#B8DEC2');
        ctx.fillRect(x, y, tile, tile);
      }
    }

    // Top-screen hazard preview warnings & aimed chili target locks
    warnings.forEach((w) => {
      const blink = Math.sin(animTime * 34) > -0.25;
      if (!blink) return;
      const wx = Math.round(clamp(w.x, 22, viewW - 22));
      const wy = 94;
      if (w.kind === 'lock') {
        // Aimed Chili laser target lock line + pulsing crosshair
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 46, 99, 0.42)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(wx, wy + 12);
        ctx.lineTo(wx, floorY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        ctx.fillStyle = '#FF2E63';
        ctx.fillRect(wx - 11, wy - 11, 22, 22);
        ctx.strokeStyle = '#FFD93D';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(wx - 11, wy - 11, 22, 22);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 13px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('!', wx, wy + 1);
      } else {
        ctx.fillStyle = w.kind === 'bomb' ? '#1A1A1A' : '#E11D48';
        ctx.fillRect(wx - 9, wy - 9, 18, 18);
        ctx.strokeStyle = w.kind === 'bomb' ? '#FF2E63' : '#1A1A1A';
        ctx.lineWidth = 2;
        ctx.strokeRect(wx - 9, wy - 9, 18, 18);
        ctx.fillStyle = w.kind === 'bomb' ? '#FFD93D' : '#FFFFFF';
        ctx.font = '900 12px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('!', wx, wy + 1);
      }
    });

    // Giant central Combo Slam graphic (behind items so gameplay stays clear)
    if (comboSlamTimer > 0 && comboSlamText) {
      const progress = Math.min(1, comboSlamTimer / 0.45);
      const scl = 1 + (1 - progress) * 0.25;
      ctx.save();
      ctx.translate(Math.round(viewW / 2), Math.round(viewH * 0.36));
      ctx.scale(scl, scl);
      ctx.globalAlpha = Math.min(0.95, progress);
      ctx.font = '900 28px "Press Start 2P", monospace';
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
    items.forEach((it) => {
      const dx = Math.round(it.x + Math.sin(it.wobblePhase) * it.wobbleAmp);
      const dy = Math.round(it.y);
      const drawX = Math.round(dx - it.size / 2);
      const drawY = Math.round(dy - it.size / 2);

      if (it.type === 'golden') {
        for (let k = 0; k < 3; k++) {
          const ang = animTime * 6 + (k * Math.PI * 2) / 3;
          PixelSprites.draw(ctx, 'icon_star', dx + Math.cos(ang) * 25 - 4, dy + Math.sin(ang) * 21 - 4, 1, false);
        }
      } else if (isHazardDef(it.def)) {
        const isBomb = it.type === 'bomb';
        const isChili = it.type === 'chili';
        const isReverse = it.type === 'chocolate';
        const isSlow = it.type === 'hairball';

        // Distinct hazard halo + crisp danger pip right above
        if (isBomb) {
          const pulse = 0.28 + Math.sin(animTime * 22) * 0.14;
          ctx.fillStyle = `rgba(255, 46, 99, ${pulse.toFixed(2)})`;
          ctx.fillRect(drawX - 4, drawY - 4, it.size + 8, it.size + 8);
        } else if (isChili) {
          ctx.fillStyle = 'rgba(255, 107, 0, 0.28)';
          ctx.fillRect(drawX - 2, drawY - 6, it.size + 4, it.size + 8);
        } else {
          ctx.fillStyle = isReverse ? 'rgba(124, 58, 237, 0.24)' : (isSlow ? 'rgba(139, 92, 246, 0.20)' : 'rgba(225, 29, 72, 0.20)');
          ctx.fillRect(drawX - 2, drawY - 2, it.size + 4, it.size + 4);
        }

        const pipW = isReverse ? 14 : 12;
        ctx.fillStyle = isBomb ? '#1A1A1A' : (isChili ? '#FF2E63' : (isReverse || isSlow ? '#7C3AED' : '#E11D48'));
        ctx.fillRect(dx - pipW / 2, drawY - 12, pipW, 10);
        ctx.strokeStyle = isBomb ? '#FFD93D' : '#1A1A1A';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(dx - pipW / 2, drawY - 12, pipW, 10);
        ctx.fillStyle = isBomb ? '#FFD93D' : '#FFFFFF';
        ctx.font = '900 8px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(isReverse ? '?' : '!', dx, drawY - 7);

        // Homing drift telegraph chevron & wind dashes when drifting toward player during Combo!
        if (it.isDrifting && it.driftDir !== 0) {
          const arrowChar = it.driftDir > 0 ? '▶' : '◀';
          const sideX = it.driftDir > 0 ? (drawX + it.size + 8) : (drawX - 8);
          ctx.fillStyle = '#FF2E63';
          ctx.font = '900 10px sans-serif';
          ctx.fillText(arrowChar, sideX, dy);
          ctx.strokeStyle = 'rgba(255, 46, 99, 0.58)';
          ctx.lineWidth = 2;
          const tailStart = it.driftDir > 0 ? drawX - 2 : drawX + it.size + 2;
          const tailEnd = tailStart - it.driftDir * 12;
          ctx.beginPath();
          ctx.moveTo(tailStart, dy - 5);
          ctx.lineTo(tailEnd, dy - 5);
          ctx.moveTo(tailStart, dy + 5);
          ctx.lineTo(tailEnd - it.driftDir * 4, dy + 5);
          ctx.stroke();
        }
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

    // 6. Player cat + afterimages + Turbo aura + outfit + headwear + LV evolution
    const catRect = getCatRect();
    const catCosmeticOpts = getCosmeticDrawOpts(state, animTime);

    // Afterimages
    afterimages.forEach((ai) => {
      ctx.save();
      ctx.globalAlpha = (ai.life / ai.maxLife) * 0.35;
      PixelSprites.drawCatWithAccessory(
        ctx,
        state.selectedCat,
        ai.pose,
        state.equippedAccessory,
        ai.x - catRect.drawW / 2,
        catRect.drawY,
        catRect.scale,
        ai.flipX,
        state.equippedOutfit,
        catCosmeticOpts
      );
      ctx.restore();
    });

    // Soft pixel ground shadow
    ctx.fillStyle = 'rgba(26, 26, 26, 0.24)';
    ctx.fillRect(Math.round(catRect.cx - 22), Math.round(catRect.footY - 2), 44, 6);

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

    // SR/SSR Shield Ring
    if (shieldActive) {
      const sPulse = 36 + Math.sin(animTime * 7) * 3;
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(Math.round(catRect.cx), Math.round(catRect.drawY + catRect.drawH * 0.48), sPulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.72)';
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

    // Apply squash-and-stretch spring + Leon visual scale + Milo chubbiness centered at cat's feet
    const visualScale = catStats.visualScale || 1.0;
    const miloChubbyX = state.selectedCat === 'milo'
      ? (1 + clamp(miloSnacksEaten / MILO_FAT_MAX_SNACKS, 0, 1) * 0.22)
      : 1.0;
    ctx.save();
    ctx.translate(Math.round(catRect.cx), Math.round(catRect.footY));
    ctx.scale(catScaleX * visualScale * miloChubbyX, catScaleY * visualScale);
    PixelSprites.drawCatWithAccessory(
      ctx,
      state.selectedCat,
      catPose,
      state.equippedAccessory,
      -catRect.drawW / 2,
      -catRect.drawH + 2,
      catRect.scale,
      catFlipX,
      state.equippedOutfit,
      catCosmeticOpts
    );
    ctx.restore();

    // Luna Stamina Bar below cat feet when draining or panting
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

    // Dizzy speech bubble "X_X" OR Reverse curse bubble "?! 反向!" OR Luna panting bubble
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
      ctx.fillText('?! 反向!', Math.round(catRect.cx), by + 11);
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
      ctx.fillText('😮‍💨 氣喘!', Math.round(catRect.cx), by + 11);
    }

    // 7. Particles
    particles.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      if (p.sprite) {
        PixelSprites.draw(ctx, p.sprite, p.x - 5, p.y - 5, 1, false);
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x - p.size / 2), Math.round(p.y - p.size / 2), p.size, p.size);
        ctx.strokeStyle = '#1A1A1A';
        ctx.lineWidth = 1;
        ctx.strokeRect(Math.round(p.x - p.size / 2), Math.round(p.y - p.size / 2), p.size, p.size);
      }
    });
    ctx.globalAlpha = 1;

    // 8. Floating Score Popups
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    popups.forEach((pop) => {
      const a = Math.max(0, Math.min(1, pop.life / (pop.maxLife * 0.55)));
      ctx.globalAlpha = a;
      ctx.font = pop.big
        ? '900 17px "Press Start 2P", "Noto Sans TC", sans-serif'
        : '900 13px "Press Start 2P", "Noto Sans TC", sans-serif';
      const px = Math.round(pop.x);
      const py = Math.round(pop.y);
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#FFFFFF';
      ctx.strokeText(pop.text, px, py);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, px, py);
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
    el.resultCatCanvas.width = 60;
    el.resultCatCanvas.height = 58;
    const rctx = el.resultCatCanvas.getContext('2d');
    rctx.imageSmoothingEnabled = false;
    rctx.clearRect(0, 0, 60, 58);
    PixelSprites.drawCatWithAccessory(
      rctx,
      state.selectedCat,
      isHappy ? 'happy' : 'idle_0',
      state.equippedAccessory,
      6,
      4,
      2.6,
      false,
      state.equippedOutfit,
      getCosmeticDrawOpts(state, animTime)
    );
  }

  function endRound() {
    mode = 'gameover';
    pointerDragging = false;
    reverseTimer = 0;
    stunTimer = 0;
    calmSnapTimer = 0;
    if (calmSnapTimeoutId) {
      clearTimeout(calmSnapTimeoutId);
      calmSnapTimeoutId = null;
    }
    if (el.gameScreen && el.gameScreen.querySelectorAll) {
      el.gameScreen.querySelectorAll('.hud-status-flyer').forEach((n) => n.remove());
    }
    if (el.sprintBorder) el.sprintBorder.classList.remove('sprint-active');
    if (el.reverseBorder) el.reverseBorder.classList.remove('reverse-active');
    RetroAudio.setBgmMode('menu');

    const state = GameStorage.getState();
    const catStats = CAT_STATS[state.selectedCat] || CAT_STATS.milo;
    const playerName = getDisplayName();
    const hpBonusScore = extraHp > 0 ? extraHp * 50 : 0;
    score += hpBonusScore;
    const rankTitle = GameStorage.getRankTitle(score);
    const summary = GameStorage.recordRoundResult({
      score,
      maxChickenStreak,
      bonusFish: activeSkills.bonusEndFish || 0
    });

    lastRoundSummary = {
      playerName,
      catId: state.selectedCat,
      catName: catStats.name,
      score,
      rankTitle,
      maxCombo,
      earnedFish: summary.earnedFish,
      isNewRecord: summary.isNewRecord
    };

    RetroAudio.playGameOver(summary.isNewRecord);

    if (el.resultPlayerLine) {
      el.resultPlayerLine.textContent = hpBonusScore > 0
        ? `👤 ${playerName} 嘅戰績（生命+${hpBonusScore}分）`
        : `👤 ${playerName} 嘅戰績`;
    }

    renderResultCat(summary.isNewRecord || score >= 151);

    if (el.resultScore) el.resultScore.textContent = String(score);
    if (el.resultRank) el.resultRank.textContent = rankTitle;
    if (el.resultFishEarned) {
      el.resultFishEarned.textContent = summary.bonusFish > 0
        ? `+${summary.earnedFish} (含技能+${summary.bonusFish})`
        : `+${summary.earnedFish}`;
    }
    if (el.resultFishTotal) el.resultFishTotal.textContent = `總數 ${summary.totalFish}`;
    if (el.btnGameOverGacha) el.btnGameOverGacha.textContent = `🎰 抽取外觀 (${summary.totalFish}🐟)`;

    if (el.nearmissBox) {
      if (summary.isNewRecord && summary.previousHighScore > 0) {
        el.nearmissBox.textContent = '🎉 NEW RECORD！破咗個人最高紀錄！';
        el.nearmissBox.classList.add('new-record');
      } else if (summary.isNewRecord) {
        el.nearmissBox.textContent = '🎉 首次登錄個人紀錄！再挑戰更高分吧！';
        el.nearmissBox.classList.add('new-record');
      } else if (score === summary.previousHighScore) {
        el.nearmissBox.textContent = '平咗個人紀錄！只差 1 分就破紀錄！';
        el.nearmissBox.classList.remove('new-record');
      } else {
        el.nearmissBox.textContent = `只差 ${summary.previousHighScore - score} 分就破你個人紀錄！`;
        el.nearmissBox.classList.remove('new-record');
      }
    }

    if (el.badgeHookBox) {
      const hook = summary.closestBadgeHook;
      if (el.badgeNewTag) {
        if (summary.newlyUnlockedBadges.length > 0) {
          el.badgeNewTag.textContent = `★ 解鎖：${summary.newlyUnlockedBadges[0]}`;
          el.badgeNewTag.classList.remove('hidden');
        } else {
          el.badgeNewTag.classList.add('hidden');
        }
      }
      if (hook) {
        if (el.badgeHookLabel) el.badgeHookLabel.textContent = `徽章：${hook.label}`;
        if (el.badgeHookCount) el.badgeHookCount.textContent = `${hook.current}/${hook.target}`;
        if (el.badgeHookFill) el.badgeHookFill.style.width = `${hook.percent}%`;
      } else {
        if (el.badgeHookLabel) el.badgeHookLabel.textContent = '🏆 全 3 個徽章已解鎖！';
        if (el.badgeHookCount) el.badgeHookCount.textContent = 'MAX';
        if (el.badgeHookFill) el.badgeHookFill.style.width = '100%';
      }
    }

    if (el.btnKofi) {
      el.btnKofi.setAttribute('href', getKofiUrl());
    }

    el.gameoverModal.classList.remove('hidden');
  }

  function frame(now) {
    if (!lastFrameTime) lastFrameTime = now;
    const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
    lastFrameTime = now;
    animTime += dt;

    if (mode === 'start') {
      previewFrameAcc += dt;
      if (previewFrameAcc >= 0.42) {
        previewFrameAcc = 0;
        previewToggle = 1 - previewToggle;
      }
      updatePreviewCanvases();
    } else if (mode === 'playing') {
      updateGameplay(dt);
      renderGameplay();
    } else if (mode === 'gameover') {
      renderResultCat(lastRoundSummary.isNewRecord || lastRoundSummary.score >= 151);
    }

    if (global.CosmeticsUI && global.CosmeticsUI.tick) {
      global.CosmeticsUI.tick(animTime);
    }

    requestAnimationFrame(frame);
  }

  function boot() {
    cacheDom();
    initBackdropEntities();
    const state = GameStorage.load();
    viewingCatId = state.selectedCat || 'milo';
    RetroAudio.setMuted(state.muted, { deferPlay: true });
    RetroAudio.setBgmMode('menu');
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
            if (el.resultFishTotal) el.resultFishTotal.textContent = `總數 ${st.totalFish}`;
            if (el.btnGameOverGacha) el.btnGameOverGacha.textContent = `🎰 抽取外觀 (${st.totalFish}🐟)`;
            renderResultCat(lastRoundSummary.isNewRecord || lastRoundSummary.score >= 151);
          }
        }
      });
    }
    bindWelcomeAndHelpEvents();
    bindStartEvents();
    bindGameOverEvents();
    bindControls();
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    showStartScreen();

    // Auto-open Welcome / Name Entry + guide on first visit
    if (!state.playerName) {
      openWelcomeModal(false);
    }

    requestAnimationFrame(frame);

    // Lightweight non-UI debug hook for automated QA
    global.__GAME_DEBUG__ = {
      getState: () => {
        const st = GameStorage.getState();
        return {
          mode,
          score,
          timeLeft,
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
          catX,
          viewingCatId,
          miloSnacksEaten,
          miloFatRatio: st.selectedCat === 'milo' ? clamp(miloSnacksEaten / MILO_FAT_MAX_SNACKS, 0, 1) : 0,
          catStamina,
          pantTimer,
          extraHp,
          shieldActive,
          shieldCooldown,
          activeSkills,
          difficulty: getDifficultyParams(),
          itemsCount: items.length,
          driftingTrapCount: items.filter((it) => it.isDrifting).length,
          items: items.map((it) => ({ type: it.type, x: it.x, y: it.y, repelledOnce: Boolean(it.repelledOnce) })),
          bgmMode: RetroAudio.getBgmMode(),
          audio: RetroAudio.getDebugStatus ? RetroAudio.getDebugStatus() : null,
          storage: st
        };
      },
      getDifficultyParams: () => getDifficultyParams(),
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
      setTimeLeft: (t) => {
        timeLeft = Number(t);
      },
      setKey: (dir, held) => {
        if (dir === 'left') keysHeld.left = Boolean(held);
        if (dir === 'right') keysHeld.right = Boolean(held);
      },
      step: (dt) => {
        if (mode === 'playing') updateGameplay(dt || 0.016);
      },
      startGame: () => startGame(),
      forceCombo: (n) => {
        if (mode !== 'playing') startGame();
        combo = Math.max(0, Math.floor(Number(n) || 0));
        if (combo > maxCombo) maxCombo = combo;
        comboMaxTime = combo >= getFeverThreshold() ? COMBO_TIME_BOOST : COMBO_TIME_BASE;
        comboTimer = combo > 0 ? comboMaxTime : 0;
        isFever = combo >= getFeverThreshold();
        RetroAudio.setBgmMode(getDesiredPlayBgm());
      },
      triggerEndRound: (opts) => {
        if (mode !== 'playing') startGame();
        if (opts && typeof opts.score === 'number') score = opts.score;
        if (opts && typeof opts.maxCombo === 'number') maxCombo = opts.maxCombo;
        if (opts && typeof opts.maxChickenStreak === 'number') maxChickenStreak = opts.maxChickenStreak;
        timeLeft = 0;
        endRound();
      },
      finishRound: (opts) => {
        if (mode !== 'playing') startGame();
        if (opts && typeof opts.score === 'number') score = opts.score;
        if (opts && typeof opts.maxChickenStreak === 'number') maxChickenStreak = opts.maxChickenStreak;
        timeLeft = 0.01;
      },
      spawn: (type, x, delayY) => { if (mode === 'playing') spawnItem(type, x, delayY); },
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
