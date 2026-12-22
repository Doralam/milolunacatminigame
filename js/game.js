/* ==========================================================================
   Luna & Milo's Snack Catch — Core Game Engine & UI Controller
   Pure Vanilla JS + HTML5 Canvas (crisp pixel art, mobile touch-drag ready)
   ========================================================================== */
(function (global) {
  'use strict';

  const ROUND_DURATION = 45.0;
  const BASE_FEVER_THRESHOLD = 10;
  const BASE_RUSH_DURATION = 3.0;
  const SPRINT_THRESHOLD = 10.0;
  const SLOW_DURATION = 1.5;
  const DIZZY_DURATION = 1.1;

  const CAT_STATS = {
    luna: {
      id: 'luna',
      name: 'Luna',
      zhSubtitle: '灰白虎斑貓女',
      skillTitle: '貪吃磁鐵',
      skillDesc: '接零食寬度 +25%',
      snackHitboxMult: 1.25,
      keySpeed: 440,
      dragLerp: 0.26,
      comboExtraMult: 0
    },
    milo: {
      id: 'milo',
      name: 'Milo',
      zhSubtitle: '橘白活力貓仔',
      skillTitle: '身手敏捷',
      skillDesc: '超靈敏＋Combo +0.5×',
      snackHitboxMult: 1.0,
      keySpeed: 590,
      dragLerp: 0.45,
      comboExtraMult: 0.5
    }
  };

  // Daily Moods auto-rotated deterministically by local calendar date
  const DAILY_MOODS = [
    {
      id: 'luna_salmon',
      text: '今日 Luna 特別鍾意三文魚（三文魚分數 ×1.5）',
      targetCat: 'luna',
      salmonMult: 1.5
    },
    {
      id: 'milo_chicken',
      text: '今日 Milo 瘋狂愛上雞肉乾（雞肉乾分數 ×1.5）',
      targetCat: 'milo',
      chickenMult: 1.5
    },
    {
      id: 'both_golden',
      text: '今日雙貓許願金罐頭（金罐頭機率 UP!）',
      targetCat: 'both',
      goldenChanceBonus: 0.05
    },
    {
      id: 'luna_fever',
      text: '今日 Luna 胃口大開（Fever 門檻降至 Combo ×8）',
      targetCat: 'luna',
      feverThreshold: 8
    },
    {
      id: 'milo_rush',
      text: '今日 Milo 活力爆棚（貓薄荷狂熱延長至 4 秒）',
      targetCat: 'milo',
      rushDuration: 4.0
    },
    {
      id: 'both_happy',
      text: '今日主子心情超好（全零食分數 +20%）',
      targetCat: 'both',
      allSnackMult: 1.2
    }
  ];

  const ITEM_DEFS = {
    chicken: { key: 'chicken', sprite: 'item_chicken', baseScore: 10, kind: 'snack', speedMin: 155, speedMax: 215 },
    salmon: { key: 'salmon', sprite: 'item_salmon', baseScore: 20, kind: 'snack', speedMin: 190, speedMax: 255 },
    golden: { key: 'golden', sprite: 'item_golden', baseScore: 100, kind: 'golden', speedMin: 175, speedMax: 230 },
    onion: { key: 'onion', sprite: 'item_onion', baseScore: -10, kind: 'hard', speedMin: 170, speedMax: 235 },
    chocolate: { key: 'chocolate', sprite: 'item_chocolate', baseScore: -10, kind: 'hard', speedMin: 175, speedMax: 240 },
    hairball: { key: 'hairball', sprite: 'item_hairball', baseScore: -5, kind: 'slow', speedMin: 145, speedMax: 205 }
  };

  function getKofiUrl() {
    if (typeof KOFI_URL !== 'undefined' && KOFI_URL) return KOFI_URL;
    if (global.KOFI_URL) return global.KOFI_URL;
    return 'https://ko-fi.com/YOUR_USERNAME';
  }

  function getDailyMood() {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    const d = now.getDate();
    const daySeed = y * 372 + m * 31 + d;
    return DAILY_MOODS[Math.abs(daySeed) % DAILY_MOODS.length];
  }

  const mood = getDailyMood();

  // DOM References
  const el = {};
  function cacheDom() {
    el.appShell = document.getElementById('app-shell');
    el.startScreen = document.getElementById('start-screen');
    el.gameScreen = document.getElementById('game-screen');
    el.gameoverModal = document.getElementById('gameover-modal');

    el.btnMute = document.getElementById('btn-mute');
    el.muteIconCanvas = document.getElementById('mute-icon-canvas');

    el.startHighScore = document.getElementById('start-high-score');
    el.startTotalFish = document.getElementById('start-total-fish');
    el.fishIconStart = document.getElementById('fish-icon-start');
    el.moodText = document.getElementById('mood-text');

    el.catCardLuna = document.getElementById('cat-card-luna');
    el.catCardMilo = document.getElementById('cat-card-milo');
    el.moodBadgeLuna = document.getElementById('mood-badge-luna');
    el.moodBadgeMilo = document.getElementById('mood-badge-milo');
    el.previewLuna = document.getElementById('preview-luna');
    el.previewMilo = document.getElementById('preview-milo');

    el.accGrid = document.getElementById('accessory-grid');
    el.accBtns = {
      none: document.getElementById('acc-none'),
      bow: document.getElementById('acc-bow'),
      crown: document.getElementById('acc-crown'),
      shades: document.getElementById('acc-shades')
    };

    el.btnStart = document.getElementById('btn-start');

    el.canvas = document.getElementById('game-canvas');
    el.ctx = el.canvas ? el.canvas.getContext('2d') : null;
    el.sprintBorder = document.getElementById('sprint-border');
    el.dragHint = document.getElementById('drag-hint');

    el.hudScore = document.getElementById('hud-score');
    el.hudCombo = document.getElementById('hud-combo');
    el.hudComboWrap = document.getElementById('hud-combo-wrap');
    el.hudTimerFill = document.getElementById('hud-timer-fill');
    el.hudTimerText = document.getElementById('hud-timer-text');
    el.hudHearts = document.getElementById('hud-hearts');
    el.hudStatusStrip = document.getElementById('hud-status-strip');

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
    el.btnKofi = document.getElementById('btn-kofi');
    el.btnShare = document.getElementById('btn-share');

    el.toast = document.getElementById('pixel-toast');
  }

  // Runtime state
  let mode = 'start'; // 'start' | 'playing' | 'gameover'
  let viewW = 390;
  let viewH = 740;
  let dpr = 1;

  // Preview animation state
  let previewAccessoryId = null;
  let previewAccTimer = 0;
  let toastTimer = null;
  let lastFrameTime = 0;
  let animTime = 0;
  let previewFrameAcc = 0;
  let previewToggle = 0;

  // Gameplay state
  let score = 0;
  let timeLeft = ROUND_DURATION;
  let lastTickSecond = 11;
  let sprintAnnounced = false;
  let combo = 0;
  let isFever = false;
  let currentChickenStreak = 0;
  let maxChickenStreak = 0;
  let rushTimer = 0;
  let slowTimer = 0;
  let dizzyTimer = 0;
  let happyTimer = 0;
  let shakeTimer = 0;
  let goldenCooldown = 0;
  let spawnTimer = 0.4;
  let catPose = 'idle_0';
  let runFrameTimer = 0;
  let runFrame = 0;
  let dragHintShown = false;

  // Player coordinates in CSS pixels
  let catX = 195;
  let catTargetX = 195;
  let catFlipX = false;
  let pointerDragging = false;
  const keysHeld = { left: false, right: false };

  // Dynamic entities
  let items = [];
  let particles = [];
  let popups = [];
  let bgStars = [];
  let bgClouds = [];

  // Last round summary for share copy
  let lastRoundSummary = { catName: 'Luna', score: 0, rankTitle: '見習鏟屎官' };

  function initBackdropEntities() {
    bgStars = [];
    for (let i = 0; i < 20; i++) {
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

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function showToast(msg, durationMs) {
    if (!el.toast) return;
    el.toast.textContent = msg;
    el.toast.classList.remove('hidden');
    // Restart animation cleanly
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

  function renderMuteIcon() {
    if (!el.muteIconCanvas) return;
    const muted = RetroAudio.isMuted();
    if (el.btnMute) el.btnMute.setAttribute('aria-pressed', muted ? 'true' : 'false');
    PixelSprites.renderToCanvas(el.muteIconCanvas, muted ? 'icon_sound_off' : 'icon_sound_on', 2);
  }

  function renderStaticIcons() {
    if (el.fishIconStart) {
      PixelSprites.renderToCanvas(el.fishIconStart, 'icon_fish', 1);
    }
    // Render legend icons
    document.querySelectorAll('[data-sprite-icon]').forEach((c) => {
      const key = c.getAttribute('data-sprite-icon');
      const scale = Number(c.getAttribute('data-sprite-scale')) || 1;
      PixelSprites.renderToCanvas(c, key, scale);
    });
    // Render 5 pixel timer hearts
    if (el.hudHearts) {
      el.hudHearts.innerHTML = '';
      for (let i = 0; i < 5; i++) {
        const hc = document.createElement('canvas');
        hc.dataset.heartIdx = String(i);
        hc.style.width = '13px';
        hc.style.height = '12px';
        PixelSprites.renderToCanvas(hc, 'icon_heart', 1);
        el.hudHearts.appendChild(hc);
      }
    }
    renderMuteIcon();
  }

  function syncStartScreenUI() {
    const state = GameStorage.getState();
    if (el.startHighScore) el.startHighScore.textContent = String(state.highScore);
    if (el.startTotalFish) el.startTotalFish.textContent = String(state.totalFish);
    if (el.moodText) el.moodText.textContent = mood.text;

    if (el.moodBadgeLuna) {
      el.moodBadgeLuna.classList.toggle('hidden', !(mood.targetCat === 'luna' || mood.targetCat === 'both'));
    }
    if (el.moodBadgeMilo) {
      el.moodBadgeMilo.classList.toggle('hidden', !(mood.targetCat === 'milo' || mood.targetCat === 'both'));
    }

    if (el.catCardLuna) {
      el.catCardLuna.classList.toggle('selected', state.selectedCat === 'luna');
    }
    if (el.catCardMilo) {
      el.catCardMilo.classList.toggle('selected', state.selectedCat === 'milo');
      el.catCardMilo.classList.toggle('selected-milo', state.selectedCat === 'milo');
    }

    // Accessory buttons
    if (el.accBtns.none) {
      el.accBtns.none.classList.toggle('equipped', state.equippedAccessory === null && !previewAccessoryId);
    }
    GameStorage.ACCESSORIES.forEach((acc) => {
      const btn = el.accBtns[acc.id];
      if (!btn) return;
      const isUnlocked = state.unlockedAccessories.includes(acc.id);
      const isEquipped = state.equippedAccessory === acc.id;
      const isPreviewing = previewAccessoryId === acc.id;

      btn.classList.toggle('unlocked', isUnlocked && !isEquipped);
      btn.classList.toggle('equipped', isEquipped && !isPreviewing);
      btn.classList.toggle('locked', !isUnlocked && !isPreviewing);
      btn.classList.toggle('previewing', isPreviewing);

      const statusEl = btn.querySelector('.acc-state-label');
      if (statusEl) {
        if (isPreviewing) {
          statusEl.textContent = '試戴中';
          statusEl.className = 'acc-state-label acc-status-mini';
        } else if (isEquipped) {
          statusEl.textContent = '穿戴中';
          statusEl.className = 'acc-state-label acc-status-mini';
        } else if (isUnlocked) {
          statusEl.textContent = '已擁有';
          statusEl.className = 'acc-state-label acc-status-mini';
        } else {
          statusEl.textContent = `${acc.cost} 魚乾`;
          statusEl.className = 'acc-state-label acc-cost';
        }
      }
    });
  }

  function drawPreviewCat(canvasEl, catId, pose, accId) {
    if (!canvasEl) return;
    const ctx = canvasEl.getContext('2d');
    const w = 78;
    const h = 74;
    if (canvasEl.width !== w || canvasEl.height !== h) {
      canvasEl.width = w;
      canvasEl.height = h;
    }
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);
    const scale = 3;
    const x = Math.round((w - 18 * scale) / 2);
    const y = Math.round(h - 18 * scale - 2);
    PixelSprites.drawCatWithAccessory(ctx, catId, pose, accId, x, y, scale, false);
  }

  function updatePreviewCanvases() {
    const state = GameStorage.getState();
    const shownAcc = previewAccessoryId || state.equippedAccessory;
    const poseLuna = state.selectedCat === 'luna'
      ? (previewToggle ? 'happy' : 'idle_0')
      : (previewToggle ? 'idle_1' : 'idle_0');
    const poseMilo = state.selectedCat === 'milo'
      ? (previewToggle ? 'happy' : 'idle_0')
      : (previewToggle ? 'idle_1' : 'idle_0');
    drawPreviewCat(el.previewLuna, 'luna', poseLuna, shownAcc);
    drawPreviewCat(el.previewMilo, 'milo', poseMilo, shownAcc);
  }

  function bindStartEvents() {
    const selectCat = (catId) => {
      RetroAudio.unlock();
      RetroAudio.playClick();
      GameStorage.setSelectedCat(catId);
      syncStartScreenUI();
      updatePreviewCanvases();
    };

    if (el.catCardLuna) {
      el.catCardLuna.addEventListener('click', () => selectCat('luna'));
    }
    if (el.catCardMilo) {
      el.catCardMilo.addEventListener('click', () => selectCat('milo'));
    }

    if (el.accBtns.none) {
      el.accBtns.none.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        previewAccessoryId = null;
        previewAccTimer = 0;
        GameStorage.equipAccessory(null);
        syncStartScreenUI();
        updatePreviewCanvases();
      });
    }

    GameStorage.ACCESSORIES.forEach((acc) => {
      const btn = el.accBtns[acc.id];
      if (!btn) return;
      btn.addEventListener('click', () => {
        RetroAudio.unlock();
        const state = GameStorage.getState();
        if (state.unlockedAccessories.includes(acc.id)) {
          RetroAudio.playClick();
          previewAccessoryId = null;
          previewAccTimer = 0;
          const next = state.equippedAccessory === acc.id ? null : acc.id;
          GameStorage.equipAccessory(next);
          syncStartScreenUI();
          updatePreviewCanvases();
          showToast(next ? `已戴上「${acc.name}」!` : `已除下飾品`, 1400);
          return;
        }
        const result = GameStorage.unlockAccessory(acc.id);
        if (result.ok) {
          RetroAudio.playUnlock();
          previewAccessoryId = null;
          previewAccTimer = 0;
          syncStartScreenUI();
          updatePreviewCanvases();
          showToast(`成功解鎖「${acc.name}」並已戴上！`, 2200);
        } else {
          RetroAudio.playClick();
          previewAccessoryId = acc.id;
          previewAccTimer = 2.6;
          syncStartScreenUI();
          updatePreviewCanvases();
          showToast(`試戴預覽中！仲差 ${result.missing} 條小魚乾解鎖`, 2400);
        }
      });
    });

    if (el.btnStart) {
      el.btnStart.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        startGame();
      });
    }

    if (el.btnMute) {
      el.btnMute.addEventListener('click', () => {
        RetroAudio.unlock();
        const next = !RetroAudio.isMuted();
        RetroAudio.setMuted(next);
        GameStorage.setMuted(next);
        renderMuteIcon();
        if (!next) RetroAudio.playClick();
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
        RetroAudio.unlock();
        RetroAudio.playClick();
        startGame();
      });
    }

    if (el.btnBackMenu) {
      el.btnBackMenu.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        showStartScreen();
      });
    }

    if (el.btnShare) {
      el.btnShare.addEventListener('click', async () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        const url = (global.location && global.location.href && !global.location.href.startsWith('about:'))
          ? global.location.href
          : '';
        const text = `我用 ${lastRoundSummary.catName} 喺 45 秒內攞咗 ${lastRoundSummary.score} 分【${lastRoundSummary.rankTitle}】！夠膽就破我紀錄：${url}`;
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
    } catch (_e) {
      // Fall through to legacy textarea copy
    }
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

  function bindControls() {
    // First-gesture audio unlock
    const unlockOnce = () => RetroAudio.unlock();
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('touchstart', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });

    // Keyboard controls
    window.addEventListener('keydown', (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        keysHeld.left = true;
        if (mode === 'playing') e.preventDefault();
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        keysHeld.right = true;
        if (mode === 'playing') e.preventDefault();
      } else if ((e.code === 'Enter' || e.code === 'Space') && mode === 'gameover') {
        startGame();
      }
    });
    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keysHeld.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') keysHeld.right = false;
    });

    // Touch / Pointer drag anywhere on game canvas (one-handed thumb drag)
    const setTargetFromClientX = (clientX) => {
      if (!el.canvas) return;
      const rect = el.canvas.getBoundingClientRect();
      catTargetX = clamp(clientX - rect.left, 34, viewW - 34);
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

      el.canvas.addEventListener('pointermove', (e) => {
        if (mode !== 'playing' || !pointerDragging) return;
        setTargetFromClientX(e.clientX);
      });

      const stopDrag = () => { pointerDragging = false; };
      el.canvas.addEventListener('pointerup', stopDrag);
      el.canvas.addEventListener('pointercancel', stopDrag);

      // Extra IG/Threads WebView safeguard against accidental vertical scrolling/zoom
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

  function showStartScreen() {
    mode = 'start';
    previewAccessoryId = null;
    previewAccTimer = 0;
    el.startScreen.classList.remove('hidden');
    el.gameScreen.classList.add('hidden');
    el.gameoverModal.classList.add('hidden');
    el.sprintBorder.classList.remove('sprint-active');
    syncStartScreenUI();
    updatePreviewCanvases();
  }

  function startGame() {
    mode = 'playing';
    previewAccessoryId = null;
    previewAccTimer = 0;

    score = 0;
    timeLeft = ROUND_DURATION;
    lastTickSecond = 11;
    sprintAnnounced = false;
    combo = 0;
    isFever = false;
    currentChickenStreak = 0;
    maxChickenStreak = 0;
    rushTimer = 0;
    slowTimer = 0;
    dizzyTimer = 0;
    happyTimer = 0;
    shakeTimer = 0;
    goldenCooldown = 0;
    spawnTimer = 0.35;
    catPose = 'idle_0';
    runFrameTimer = 0;
    runFrame = 0;
    pointerDragging = false;
    keysHeld.left = false;
    keysHeld.right = false;

    items = [];
    particles = [];
    popups = [];

    el.startScreen.classList.add('hidden');
    el.gameoverModal.classList.add('hidden');
    el.gameScreen.classList.remove('hidden');
    el.sprintBorder.classList.remove('sprint-active');
    resizeCanvas();

    catX = viewW / 2;
    catTargetX = viewW / 2;

    dragHintShown = true;
    if (el.dragHint) {
      el.dragHint.style.opacity = '1';
      setTimeout(() => {
        if (mode === 'playing' && el.dragHint) {
          el.dragHint.style.opacity = '0';
        }
      }, 3000);
    }

    updateHud();
    // Spawn an inviting opening snack right away
    spawnItem('chicken');
  }

  function getFeverThreshold() {
    return mood.feverThreshold || BASE_FEVER_THRESHOLD;
  }

  function getRushDuration() {
    return mood.rushDuration || BASE_RUSH_DURATION;
  }

  function pickItemType() {
    if (rushTimer > 0) {
      // Catnip Rush drops ONLY high-score snacks!
      return Math.random() < 0.86 ? 'salmon' : 'golden';
    }
    const isSprint = timeLeft <= SPRINT_THRESHOLD;
    let goldenProb = isSprint ? 0.18 : 0.10;
    if (mood.goldenChanceBonus) goldenProb += mood.goldenChanceBonus;
    if (goldenCooldown > 0) goldenProb = 0;

    const r = Math.random();
    if (r < goldenProb) {
      goldenCooldown = 5.5;
      return 'golden';
    }
    const rem = (r - goldenProb) / (1 - goldenProb);
    // Remaining weights: chicken 51%, salmon 24.5%, hard hazard 13.5%, hairball 11%
    if (rem < 0.51) return 'chicken';
    if (rem < 0.755) return 'salmon';
    if (rem < 0.89) return Math.random() < 0.5 ? 'onion' : 'chocolate';
    return 'hairball';
  }

  function spawnItem(forcedType) {
    const type = forcedType || pickItemType();
    const def = ITEM_DEFS[type];
    const scale = 2.6;
    const size = 16 * scale; // ~41.6px crisp sprite
    const margin = 26;
    const x = margin + Math.random() * Math.max(40, viewW - margin * 2);
    const baseSpeed = def.speedMin + Math.random() * (def.speedMax - def.speedMin);
    items.push({
      type,
      def,
      x,
      y: -size * 0.8,
      size,
      scale,
      baseSpeed,
      wobblePhase: Math.random() * Math.PI * 2,
      wobbleAmp: type === 'hairball' ? 16 : (type === 'golden' ? 8 : 5)
    });
  }

  function spawnBurst(x, y, colors, count, includeHearts) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 65 + Math.random() * 145;
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 65,
        life: 0.42 + Math.random() * 0.35,
        maxLife: 0.77,
        size: 4 + Math.floor(Math.random() * 4),
        color: colors[i % colors.length],
        sprite: (includeHearts && i % 3 === 0) ? (i % 6 === 0 ? 'icon_heart' : 'icon_star') : null
      });
    }
  }

  function spawnPopup(x, y, text, color, big) {
    popups.push({
      x: clamp(x, 48, viewW - 48),
      y,
      text,
      color,
      big: Boolean(big),
      life: 0.85,
      maxLife: 0.85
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
    return viewH - 54;
  }

  function getCatRect() {
    const scale = 3.2;
    const drawW = 18 * scale; // ~57.6px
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
    const catStats = CAT_STATS[state.selectedCat] || CAT_STATS.luna;
    const base = ITEM_DEFS[itemType].baseScore;

    let moodMult = 1.0;
    if (mood.allSnackMult) moodMult *= mood.allSnackMult;
    if (itemType === 'salmon' && mood.salmonMult) moodMult *= mood.salmonMult;
    if (itemType === 'chicken' && mood.chickenMult) moodMult *= mood.chickenMult;

    const baseMult = isFever ? 2.0 : 1.0;
    const miloBonus = (catStats.comboExtraMult > 0 && combo >= 2) ? catStats.comboExtraMult : 0;
    const totalMult = baseMult + miloBonus;

    return Math.round(base * moodMult * totalMult);
  }

  function handleCatch(item) {
    const state = GameStorage.getState();
    const type = item.type;

    if (type === 'chicken' || type === 'salmon' || type === 'golden') {
      const wasFever = isFever;
      combo += 1;
      isFever = combo >= getFeverThreshold();
      happyTimer = 0.28;

      if (type === 'chicken') {
        currentChickenStreak += 1;
        if (currentChickenStreak > maxChickenStreak) {
          maxChickenStreak = currentChickenStreak;
        }
      }

      const gained = computeSnackPoints(type);
      score += gained;

      if (type === 'golden') {
        rushTimer = getRushDuration();
        RetroAudio.playGoldenRush();
        vibrate([25, 20, 40]);
        showFlashBanner('★ CATNIP RUSH! ★', 'pink');
        spawnPopup(item.x, item.y - 16, `+${gained}!`, '#FFD93D', true);
        spawnBurst(item.x, item.y, ['#FFD93D', '#FF5BB2', '#B8F566', '#FFFFFF'], 14, true);

        // Convert any existing on-screen hazards into bonus salmon slices during rush!
        items.forEach((other) => {
          if (other !== item && (other.def.kind === 'hard' || other.def.kind === 'slow')) {
            other.type = 'salmon';
            other.def = ITEM_DEFS.salmon;
            spawnBurst(other.x, other.y, ['#B8F566', '#FFD93D'], 4, false);
          }
        });
      } else {
        RetroAudio.playCatch(combo);
        vibrate(15);
        spawnPopup(
          item.x,
          item.y - 10,
          `+${gained}`,
          isFever ? '#FF5BB2' : (type === 'salmon' ? '#FF6F7D' : '#1A1A1A'),
          isFever || type === 'salmon'
        );
        spawnBurst(
          item.x,
          item.y,
          type === 'salmon' ? ['#FF6F7D', '#FF5BB2', '#FFF1B5'] : ['#FFD93D', '#FF9F43', '#FFFFFF'],
          isFever ? 9 : 6,
          true
        );
      }

      if (!wasFever && isFever) {
        RetroAudio.playFeverEnter();
        showFlashBanner('🔥 FEVER ×2！', 'pink');
      }
      return;
    }

    if (item.def.kind === 'hard') {
      score = Math.max(0, score - 10);
      combo = 0;
      isFever = false;
      currentChickenStreak = 0;
      dizzyTimer = DIZZY_DURATION;
      shakeTimer = 0.28;
      catPose = 'dizzy';
      RetroAudio.playHazardHard();
      vibrate([30, 30, 40]);
      spawnPopup(item.x, item.y - 10, '-10 X_X', '#E11D48', true);
      spawnBurst(item.x, item.y, ['#8E44AD', '#1A1A1A', '#FF6F7D'], 8, false);
      return;
    }

    if (item.def.kind === 'slow') {
      score = Math.max(0, score - 5);
      combo = 0;
      isFever = false;
      currentChickenStreak = 0;
      slowTimer = SLOW_DURATION;
      RetroAudio.playHazardSlow();
      vibrate(35);
      spawnPopup(item.x, item.y - 10, '-5 減速!', '#6D28D9', false);
      spawnBurst(item.x, item.y, ['#9B8FA8', '#C4B5FD', '#FFFFFF'], 7, false);
      return;
    }
  }

  function updateHud() {
    if (el.hudScore) el.hudScore.textContent = String(score);
    if (el.hudCombo) {
      el.hudCombo.textContent = `×${combo}`;
    }
    if (el.hudComboWrap) {
      el.hudComboWrap.classList.toggle('fever', isFever);
      el.hudComboWrap.classList.toggle('hidden', combo < 2 && !isFever);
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
      const litHearts = Math.ceil((timeLeft / ROUND_DURATION) * 5);
      Array.from(el.hudHearts.children).forEach((child, idx) => {
        child.style.opacity = idx < litHearts ? '1' : '0.2';
      });
    }

    if (el.sprintBorder) {
      el.sprintBorder.classList.toggle('sprint-active', urgent && mode === 'playing');
    }

    if (el.hudStatusStrip) {
      const chips = [];
      if (rushTimer > 0) {
        chips.push(`<span class="status-chip status-chip-rush">★ 貓薄荷狂熱 ${rushTimer.toFixed(1)}s</span>`);
      }
      if (isFever) {
        const state = GameStorage.getState();
        const multLabel = state.selectedCat === 'milo' ? '×2.5' : '×2';
        chips.push(`<span class="status-chip status-chip-fever">🔥 FEVER ${multLabel}</span>`);
      }
      if (slowTimer > 0) {
        chips.push(`<span class="status-chip status-chip-slow">毛球減速 ${slowTimer.toFixed(1)}s</span>`);
      }
      el.hudStatusStrip.innerHTML = chips.join('');
    }
  }

  function updateGameplay(dt) {
    const state = GameStorage.getState();
    const catStats = CAT_STATS[state.selectedCat] || CAT_STATS.luna;

    timeLeft -= dt;
    if (timeLeft <= SPRINT_THRESHOLD && !sprintAnnounced) {
      sprintAnnounced = true;
      showFlashBanner('⚡ 最後 10 秒衝刺！', '');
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

    if (rushTimer > 0) rushTimer = Math.max(0, rushTimer - dt);
    if (slowTimer > 0) slowTimer = Math.max(0, slowTimer - dt);
    if (dizzyTimer > 0) dizzyTimer = Math.max(0, dizzyTimer - dt);
    if (happyTimer > 0) happyTimer = Math.max(0, happyTimer - dt);
    if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);
    if (goldenCooldown > 0) goldenCooldown = Math.max(0, goldenCooldown - dt);

    // Move cat smoothly
    const prevX = catX;
    const speedFactor = slowTimer > 0 ? 0.55 : 1.0;
    const keyMove = (keysHeld.right ? 1 : 0) - (keysHeld.left ? 1 : 0);
    if (keyMove !== 0) {
      pointerDragging = false;
      hideDragHintSoon();
      catX += keyMove * catStats.keySpeed * speedFactor * dt;
      catTargetX = catX;
    } else if (pointerDragging) {
      const lerpAmt = 1 - Math.pow(1 - catStats.dragLerp * (slowTimer > 0 ? 0.65 : 1.0), dt * 60);
      catX += (catTargetX - catX) * lerpAmt;
    }
    catX = clamp(catX, 34, viewW - 34);
    const vx = (catX - prevX) / Math.max(dt, 0.001);
    if (Math.abs(vx) > 25) {
      catFlipX = vx < 0;
    }

    // Cat pose selection
    if (dizzyTimer > 0) {
      catPose = 'dizzy';
    } else if (happyTimer > 0) {
      catPose = 'happy';
    } else if (Math.abs(vx) > 30) {
      runFrameTimer += dt;
      if (runFrameTimer > 0.1) {
        runFrameTimer = 0;
        runFrame = 1 - runFrame;
      }
      catPose = runFrame === 0 ? 'run_0' : 'run_1';
    } else {
      catPose = Math.floor(animTime * 2.5) % 2 === 0 ? 'idle_0' : 'idle_1';
    }

    // Spawning
    const isSprint = timeLeft <= SPRINT_THRESHOLD;
    let interval = 0.94 - (1 - timeLeft / ROUND_DURATION) * 0.12;
    if (isSprint) interval = 0.62;
    if (rushTimer > 0) interval = 0.40;

    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnItem();
      spawnTimer = interval * (0.85 + Math.random() * 0.3);
    }

    // Update falling items & check collision
    const catRect = getCatRect();
    const baseCatchHalfW = 24;
    const snackCatchHalfW = baseCatchHalfW * catStats.snackHitboxMult;
    const hazardCatchHalfW = 19; // Always fair, Luna magnet NEVER enlarges hazard hits!
    const catchTop = catRect.drawY + 6;
    const catchBottom = catRect.footY - 2;
    const floorY = getFloorY();

    const fallSpeedMult = (rushTimer > 0 ? 0.68 : 1.0) * (isSprint ? 1.3 : 1.0);

    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.y += it.baseSpeed * fallSpeedMult * dt;
      it.wobblePhase += dt * 3.0;
      const drawX = it.x + Math.sin(it.wobblePhase) * it.wobbleAmp;

      const isHazard = it.def.kind === 'hard' || it.def.kind === 'slow';
      const halfW = isHazard ? hazardCatchHalfW : snackCatchHalfW;
      const itemBottom = it.y + it.size * 0.42;
      const itemTop = it.y - it.size * 0.42;

      const hitX = Math.abs(drawX - catRect.cx) <= (halfW + it.size * 0.28);
      const hitY = itemBottom >= catchTop && itemTop <= catchBottom;

      if (hitX && hitY) {
        it.x = drawX;
        handleCatch(it);
        items.splice(i, 1);
        continue;
      }

      if (it.y - it.size * 0.4 > floorY + 8) {
        if (!isHazard) {
          // Missed a good snack -> reset combo & chicken streak
          if (combo > 0) {
            spawnPopup(clamp(drawX, 38, viewW - 38), floorY - 18, 'MISS', '#57534E', false);
          }
          combo = 0;
          isFever = false;
          currentChickenStreak = 0;
        }
        items.splice(i, 1);
      }
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.vy += 290 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    // Update popups
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.life -= dt;
      if (pop.life <= 0) {
        popups.splice(i, 1);
        continue;
      }
      pop.y -= 42 * dt;
    }

    // Subtle clouds drift
    bgClouds.forEach((c) => {
      c.x += c.speed * dt;
      if (c.x > 1.2) c.x = -0.2;
    });

    updateHud();
  }

  function renderGameplay() {
    const ctx = el.ctx;
    if (!ctx) return;

    ctx.save();
    // Apply screen shake on Onion/Chocolate hit
    if (shakeTimer > 0) {
      const mag = 7 * (shakeTimer / 0.28);
      ctx.translate(
        Math.round((Math.random() * 2 - 1) * mag),
        Math.round((Math.random() * 2 - 1) * mag)
      );
    }

    // 1. Sky gradient (normal Y2K pastel or shimmering Catnip Rush neon)
    const sky = ctx.createLinearGradient(0, 0, 0, viewH);
    if (rushTimer > 0) {
      const pulse = Math.sin(animTime * 14) * 0.5 + 0.5;
      sky.addColorStop(0, pulse > 0.5 ? '#FF5BB2' : '#9EA6FF');
      sky.addColorStop(0.5, pulse > 0.5 ? '#9EA6FF' : '#FFF1B5');
      sky.addColorStop(1, '#B8F566');
    } else {
      sky.addColorStop(0, '#9EA6FF');
      sky.addColorStop(0.32, '#C7CEFF');
      sky.addColorStop(0.68, '#FFF1B5');
      sky.addColorStop(1, '#98C1A5');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(-16, -16, viewW + 32, viewH + 32);

    // 2. Soft blurred depth-of-field clouds & distant hills
    bgClouds.forEach((c) => {
      const cx = c.x * viewW;
      const cy = c.y * viewH;
      const grad = ctx.createRadialGradient(cx, cy, c.r * 0.15, cx, cy, c.r);
      grad.addColorStop(0, rushTimer > 0 ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.52)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, c.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Twinkling pixel stars
    bgStars.forEach((st) => {
      const alpha = 0.35 + 0.65 * Math.abs(Math.sin(animTime * st.speed + st.phase));
      ctx.fillStyle = rushTimer > 0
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

    const floorY = getFloorY();

    // Rolling soft sage hill silhouette behind floor
    ctx.fillStyle = rushTimer > 0 ? 'rgba(184, 245, 102, 0.55)' : 'rgba(152, 193, 165, 0.78)';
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

    // 3. Crisp Y2K checkerboard picnic floor strip
    ctx.fillStyle = '#1A1A1A';
    ctx.fillRect(0, floorY, viewW, 3);
    const tile = 22;
    for (let y = floorY + 3, row = 0; y < viewH; y += tile, row++) {
      for (let x = 0, col = 0; x < viewW; x += tile, col++) {
        const even = (row + col) % 2 === 0;
        if (rushTimer > 0) {
          ctx.fillStyle = even ? '#FFF1B5' : '#FF94CC';
        } else {
          ctx.fillStyle = even ? '#FFFDF0' : '#B8DEC2';
        }
        ctx.fillRect(x, y, tile, tile);
      }
    }

    // 4. Falling items
    items.forEach((it) => {
      const dx = Math.round(it.x + Math.sin(it.wobblePhase) * it.wobbleAmp);
      const dy = Math.round(it.y);
      const drawX = Math.round(dx - it.size / 2);
      const drawY = Math.round(dy - it.size / 2);

      // Orbiting pixel sparkles on Golden Can
      if (it.type === 'golden') {
        for (let k = 0; k < 3; k++) {
          const ang = animTime * 5 + (k * Math.PI * 2) / 3;
          const ox = dx + Math.cos(ang) * 24;
          const oy = dy + Math.sin(ang) * 20;
          PixelSprites.draw(ctx, 'icon_star', ox - 4, oy - 4, 1, false);
        }
      } else if (it.def.kind === 'hard') {
        // Subtle hazard halo so players read danger immediately
        ctx.fillStyle = 'rgba(225, 29, 72, 0.16)';
        ctx.fillRect(drawX - 2, drawY - 2, it.size + 4, it.size + 4);
      }

      PixelSprites.draw(ctx, it.def.sprite, drawX, drawY, it.scale, false);
    });

    // 5. Player cat + shadow + magnet aura + accessory + dizzy bubble
    const state = GameStorage.getState();
    const catRect = getCatRect();

    // Soft pixel ground shadow
    ctx.fillStyle = 'rgba(26, 26, 26, 0.24)';
    ctx.fillRect(Math.round(catRect.cx - 22), Math.round(catRect.footY - 2), 44, 6);

    // Subtle magnet field hint for Luna
    if (state.selectedCat === 'luna') {
      const auraAlpha = 0.18 + Math.sin(animTime * 6) * 0.08;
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
    }

    // Slow aura hint when hit by hairball
    if (slowTimer > 0) {
      ctx.fillStyle = 'rgba(139, 92, 246, 0.22)';
      ctx.fillRect(Math.round(catRect.drawX - 4), Math.round(catRect.drawY + 6), Math.round(catRect.drawW + 8), Math.round(catRect.drawH - 6));
    }

    PixelSprites.drawCatWithAccessory(
      ctx,
      state.selectedCat,
      catPose,
      state.equippedAccessory,
      catRect.drawX,
      catRect.drawY,
      catRect.scale,
      catFlipX
    );

    // Dizzy pixel speech bubble "X_X" when hit by Onion/Chocolate
    if (dizzyTimer > 0) {
      const bx = Math.round(catRect.cx - 24);
      const by = Math.round(catRect.drawY - 30);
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
    }

    // 6. Particles (pixel squares, hearts, stars)
    particles.forEach((p) => {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = a;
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

    // 7. Floating Score Popups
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

    ctx.restore();
  }

  function endRound() {
    mode = 'gameover';
    pointerDragging = false;
    el.sprintBorder.classList.remove('sprint-active');

    const state = GameStorage.getState();
    const catStats = CAT_STATS[state.selectedCat] || CAT_STATS.luna;
    const rankTitle = GameStorage.getRankTitle(score);
    const summary = GameStorage.recordRoundResult({
      score,
      maxChickenStreak
    });

    lastRoundSummary = {
      catName: catStats.name,
      score,
      rankTitle
    };

    RetroAudio.playGameOver(summary.isNewRecord);

    // Render result cat portrait
    if (el.resultCatCanvas) {
      el.resultCatCanvas.width = 60;
      el.resultCatCanvas.height = 58;
      const rctx = el.resultCatCanvas.getContext('2d');
      rctx.imageSmoothingEnabled = false;
      rctx.clearRect(0, 0, 60, 58);
      PixelSprites.drawCatWithAccessory(
        rctx,
        state.selectedCat,
        summary.isNewRecord ? 'happy' : (score >= 151 ? 'happy' : 'idle_0'),
        state.equippedAccessory,
        6,
        4,
        2.6,
        false
      );
    }

    if (el.resultScore) el.resultScore.textContent = String(score);
    if (el.resultRank) el.resultRank.textContent = rankTitle;
    if (el.resultFishEarned) el.resultFishEarned.textContent = `+${summary.earnedFish}`;
    if (el.resultFishTotal) el.resultFishTotal.textContent = `總數 ${summary.totalFish}`;

    // Near-Miss prompt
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
        const diff = summary.previousHighScore - score;
        el.nearmissBox.textContent = `只差 ${diff} 分就破你個人紀錄！`;
        el.nearmissBox.classList.remove('new-record');
      }
    }

    // Single closest badge progress hook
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

    // Make sure Ko-fi href uses top-level config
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
        updatePreviewCanvases();
      }
      if (previewAccTimer > 0) {
        previewAccTimer -= dt;
        if (previewAccTimer <= 0) {
          previewAccessoryId = null;
          syncStartScreenUI();
          updatePreviewCanvases();
        }
      }
    } else if (mode === 'playing') {
      updateGameplay(dt);
      renderGameplay();
    }

    requestAnimationFrame(frame);
  }

  function boot() {
    cacheDom();
    initBackdropEntities();
    const state = GameStorage.load();
    RetroAudio.setMuted(state.muted);
    renderStaticIcons();
    bindStartEvents();
    bindGameOverEvents();
    bindControls();
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    showStartScreen();
    requestAnimationFrame(frame);

    // Lightweight non-UI debug hook for automated QA of end-of-round states
    global.__GAME_DEBUG__ = {
      getState: () => ({
        mode,
        score,
        timeLeft,
        combo,
        isFever,
        rushTimer,
        slowTimer,
        dizzyTimer,
        catX,
        storage: GameStorage.getState()
      }),
      finishRound: (opts) => {
        if (mode !== 'playing') startGame();
        if (opts && typeof opts.score === 'number') score = opts.score;
        if (opts && typeof opts.maxChickenStreak === 'number') maxChickenStreak = opts.maxChickenStreak;
        timeLeft = 0.01;
      },
      spawn: (type) => {
        if (mode === 'playing') spawnItem(type);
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
