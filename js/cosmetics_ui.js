/* ==========================================================================
   Luna & Milo's Snack Catch v7 — Wardrobe Studio, Blind-Box Gacha & JPG Card
   Supports 5 unlockable cats, +50% prices, MAX LV.3, and SR/SSR skill tags.
   Self-contained UI controller attaching global.CosmeticsUI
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

  function i18nT(key, vars, fallback) {
    return (global.GameI18n && global.GameI18n.t) ? global.GameI18n.t(key, vars) : (fallback || key);
  }
  function i18nCatName(catId, fallback) {
    if (global.GameI18n && global.GameI18n.getCatText) return global.GameI18n.getCatText(catId, 'name') || fallback || '';
    const c = GameStorage.getCatById ? GameStorage.getCatById(catId) : null;
    return (c && c.name) || fallback || '';
  }
  function i18nCosmetic(item) {
    if (!item) return { name: '', desc: '' };
    if (global.GameI18n && global.GameI18n.getCosmeticText) {
      const loc = global.GameI18n.getCosmeticText(item.id);
      if (loc && loc.name) return loc;
    }
    return { name: item.name, desc: item.desc };
  }
  function i18nTier(lv) {
    if (global.GameI18n && global.GameI18n.getLevelTier) return global.GameI18n.getLevelTier(lv);
    return (GameStorage.LEVEL_TIERS && GameStorage.LEVEL_TIERS[lv]) || '';
  }
  function i18nTitleName(titleId, fallback) {
    if (titleId && global.GameI18n && global.GameI18n.getTitleText) {
      const nm = global.GameI18n.getTitleText(titleId, 'name');
      if (nm) return nm;
    }
    return fallback || '';
  }

  let opts = {
    showToast: () => {},
    onCosmeticsChanged: () => {}
  };

  let el = {};
  let wardrobeOpen = false;
  let wardrobeTab = 'headwear';
  let selectedCategory = 'headwear';
  let selectedItemId = null;
  let sparkleFlashTimer = 0;

  let gachaOpen = false;
  let gachaStage = 'idle'; // 'idle' | 'spin' | 'reveal'
  let gachaReturnCtx = 'start'; // 'start' | 'gameover' | 'wardrobe'
  let gachaSpinTimer = null;
  let lastGachaResult = null;
  let lastGachaPullCount = 1;
  let currentJpgDataUrl = '';
  let currentJpgScore = 0;
  let currentJpgSummary = null;
  let lastAnimTime = 0;
  let showcasePoseAcc = 0;
  let showcasePoseToggle = 0;

  function cacheDom() {
    el.wardrobeModal = document.getElementById('wardrobe-modal');
    el.btnCloseWardrobe = document.getElementById('btn-close-wardrobe');
    el.wardrobeFish = document.getElementById('wardrobe-fish-count');
    el.wardrobeCollection = document.getElementById('wardrobe-collection-count');
    el.wardrobeCatToggle = document.getElementById('wardrobe-cat-toggle');
    el.wardrobeShowcase = document.getElementById('wardrobe-showcase');
    el.wardrobeSparkle = document.getElementById('wardrobe-sparkle-overlay');
    el.eqHeadText = document.getElementById('wardrobe-eq-head-text');
    el.unequipHead = document.getElementById('wardrobe-unequip-head');
    el.eqOutfitText = document.getElementById('wardrobe-eq-outfit-text');
    el.unequipOutfit = document.getElementById('wardrobe-unequip-outfit');
    el.eqWingsText = document.getElementById('wardrobe-eq-wings-text');
    el.unequipWings = document.getElementById('wardrobe-unequip-wings');
    el.btnWardrobeGachaHome = document.getElementById('btn-wardrobe-gacha-home');
    el.inspectorIcon = document.getElementById('inspector-icon');
    el.inspectorRarity = document.getElementById('inspector-rarity');
    el.inspectorName = document.getElementById('inspector-name');
    el.inspectorStars = document.getElementById('inspector-stars');
    el.inspectorDesc = document.getElementById('inspector-desc');
    el.inspectorSkill = document.getElementById('inspector-skill');
    el.inspectorTier = document.getElementById('inspector-tier');
    el.inspectorNext = document.getElementById('inspector-next');
    el.btnInspectorEquip = document.getElementById('btn-inspector-equip');
    el.btnInspectorUpgrade = document.getElementById('btn-inspector-upgrade');
    el.inspectorActions = el.btnInspectorEquip ? el.btnInspectorEquip.parentNode : null;
    el.wardrobeTabHead = document.getElementById('wardrobe-tab-headwear');
    el.wardrobeTabOutfit = document.getElementById('wardrobe-tab-outfit');
    el.wardrobeTabWings = document.getElementById('wardrobe-tab-wings');
    el.wardrobeGrid = document.getElementById('wardrobe-grid');

    el.gachaModal = document.getElementById('gacha-modal');
    el.btnCloseGacha = document.getElementById('btn-close-gacha');
    el.gachaFish = document.getElementById('gacha-fish-count');
    el.gachaCollection = document.getElementById('gacha-collection-count');
    el.gachaPity = document.getElementById('gacha-pity-text');
    el.gachaIdleStage = document.getElementById('gacha-idle-stage');
    el.gachaCapsuleCanvas = document.getElementById('gacha-capsule-canvas');
    el.btnGachaSingle = document.getElementById('btn-gacha-single');
    el.btnGachaMulti = document.getElementById('btn-gacha-multi');
    el.gachaSpinStage = document.getElementById('gacha-spin-stage');
    el.gachaSpinCanvas = document.getElementById('gacha-spin-canvas');
    el.gachaSpinLabel = document.getElementById('gacha-spin-label');
    el.gachaRevealStage = document.getElementById('gacha-reveal-stage');
    el.gachaSingleReveal = document.getElementById('gacha-single-reveal');
    el.gachaMultiReveal = document.getElementById('gacha-multi-reveal');
    el.btnGachaEquipNow = document.getElementById('btn-gacha-equip-now');
    el.btnGachaAgainSingle = document.getElementById('btn-gacha-again-single');
    el.btnGachaAgainMulti = document.getElementById('btn-gacha-again-multi');
    el.btnGachaOpenWardrobe = document.getElementById('btn-gacha-open-wardrobe');
    el.btnGachaReturn = document.getElementById('btn-gacha-return');
    el.gachaCompleteStage = document.getElementById('gacha-complete-stage');
    el.btnGachaCompleteWardrobe = document.getElementById('btn-gacha-complete-wardrobe');
    el.btnGachaCompleteClose = document.getElementById('btn-gacha-complete-close');

    el.jpgModal = document.getElementById('jpg-preview-modal');
    el.btnCloseJpg = document.getElementById('btn-close-jpg');
    el.jpgPreviewImg = document.getElementById('jpg-preview-img');
    el.btnDownloadJpg = document.getElementById('btn-download-jpg');
    el.btnNativeShareJpg = document.getElementById('btn-native-share-jpg');
  }

  function rarityRank(r) {
    if (r === 'SSR') return 3;
    if (r === 'SR') return 2;
    return 1;
  }

  function getBestRarity(results) {
    let best = 'R';
    results.forEach((entry) => {
      if (rarityRank(entry.rarity) > rarityRank(best)) best = entry.rarity;
    });
    return best;
  }

  function starsText(lv) {
    const safe = Math.max(0, Math.min(3, lv || 0));
    return '★'.repeat(safe) + '☆'.repeat(3 - safe);
  }

  function notifyChange() {
    if (opts.onCosmeticsChanged) opts.onCosmeticsChanged();
  }

  function toast(msg, ms) {
    if (opts.showToast) opts.showToast(msg, ms);
  }

  function getActiveLoadout(state) {
    const st = state || GameStorage.getState();
    if (GameStorage.getCatLoadout) {
      return GameStorage.getCatLoadout(st.selectedCat, st);
    }
    return {
      accessory: st.equippedAccessory || null,
      outfit: st.equippedOutfit || null,
      wings: st.equippedWings || null
    };
  }

  function getPreviewCombo() {
    const state = GameStorage.getState();
    const ld = getActiveLoadout(state);
    let accId = ld.accessory;
    let outfitId = ld.outfit;
    let wingsId = ld.wings;
    if (selectedCategory === 'headwear' && selectedItemId) {
      accId = selectedItemId;
    } else if (selectedCategory === 'outfit' && selectedItemId) {
      outfitId = selectedItemId;
    } else if (selectedCategory === 'wings' && selectedItemId) {
      wingsId = selectedItemId;
    }
    const accItem = accId ? GameStorage.getAccessoryById(accId) : null;
    const outfitItem = outfitId ? GameStorage.getOutfitById(outfitId) : null;
    const wingsItem = wingsId && GameStorage.getWingsById ? GameStorage.getWingsById(wingsId) : null;
    const accLv = accId ? (GameStorage.getCosmeticLevel('headwear', accId) || 1) : 0;
    const outfitLv = outfitId ? (GameStorage.getCosmeticLevel('outfit', outfitId) || 1) : 0;
    const wingsLv = wingsId ? (GameStorage.getCosmeticLevel('wings', wingsId) || 1) : 0;
    return {
      catId: state.selectedCat,
      accId,
      outfitId,
      wingsId,
      accItem,
      outfitItem,
      wingsItem,
      accLv,
      outfitLv,
      wingsLv
    };
  }

  function drawShowcaseCat(t) {
    if (!el.wardrobeShowcase || !wardrobeOpen) return;
    const canvas = el.wardrobeShowcase;
    const w = 120;
    const h = 112;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);

    // Subtle pixel floor pedestal
    ctx.fillStyle = 'rgba(26,26,26,0.16)';
    ctx.fillRect(28, 97, 64, 7);

    const p = getPreviewCombo();
    const isResting = GameStorage.isCatResting ? GameStorage.isCatResting(p.catId) : false;
    const scale = 4;
    const x = Math.round((w - 18 * scale) / 2);
    const y = Math.round(h - 18 * scale - 10);
    const pose = isResting ? 'sleep' : (showcasePoseToggle ? 'happy' : 'idle_0');
    PixelSprites.drawCatWithAccessory(ctx, p.catId, pose, p.accId, x, y, scale, false, p.outfitId, {
      accLevel: p.accLv,
      outfitLevel: p.outfitLv,
      wingsId: p.wingsId,
      wingsLevel: p.wingsLv,
      accRarity: p.accItem ? p.accItem.rarity : 'R',
      outfitRarity: p.outfitItem ? p.outfitItem.rarity : 'R',
      wingsRarity: p.wingsItem ? p.wingsItem.rarity : 'SSR',
      time: t
    });
  }

  function renderInspector() {
    const state = GameStorage.getState();
    const list = selectedCategory === 'outfit'
      ? GameStorage.OUTFITS
      : (selectedCategory === 'wings' ? (GameStorage.WINGS || []) : GameStorage.ACCESSORIES);
    const item = GameStorage.getCosmeticById(selectedCategory, selectedItemId) || list[0];
    if (!item) return;
    selectedItemId = item.id;

    const lv = GameStorage.getCosmeticLevel(item.category, item.id);
    const owned = lv > 0;
    const ld = getActiveLoadout(state);
    const slot = item.category === 'outfit' ? 'outfit' : (item.category === 'wings' ? 'wings' : 'accessory');
    const curSlotId = ld[slot] || null;
    const isEquipped = curSlotId === item.id;
    const isSelectedResting = GameStorage.isCatResting ? GameStorage.isCatResting(state.selectedCat, state) : false;
    const wearerId = GameStorage.getItemWearer ? GameStorage.getItemWearer(item.category, item.id, state) : null;
    const wearerObj = wearerId && GameStorage.getCatById ? GameStorage.getCatById(wearerId) : null;
    const wearerName = wearerObj ? i18nCatName(wearerId, wearerObj.name) : '';
    const wearerResting = Boolean(wearerId && GameStorage.isCatResting && GameStorage.isCatResting(wearerId, state));
    const itemLoc = i18nCosmetic(item);

    if (el.inspectorIcon) {
      PixelSprites.drawCosmeticIcon(el.inspectorIcon, item.sprite, 2, owned ? lv : 1, item.rarity);
    }
    if (el.inspectorRarity) {
      el.inspectorRarity.textContent = item.rarity;
      el.inspectorRarity.className = `rarity-pill rarity-${item.rarity.toLowerCase()}`;
    }
    if (el.inspectorName) el.inspectorName.textContent = itemLoc.name;
    if (el.inspectorStars) {
      el.inspectorStars.textContent = owned ? `LV.${lv} ${starsText(lv)}` : i18nT('inspector_locked_preview');
    }
    if (el.inspectorDesc) el.inspectorDesc.textContent = itemLoc.desc;
    if (el.inspectorSkill) {
      const skillText = GameStorage.formatCosmeticSkill
        ? GameStorage.formatCosmeticSkill(item, owned ? lv : 1)
        : '';
      if (skillText) {
        el.inspectorSkill.className = `inspector-skill skill-${item.rarity.toLowerCase()}`;
        el.inspectorSkill.textContent = `⚡ ${skillText}`;
      } else {
        el.inspectorSkill.className = 'inspector-skill skill-none';
        el.inspectorSkill.textContent = i18nT('pure_cosmetic');
      }
    }
    if (el.inspectorTier) {
      el.inspectorTier.textContent = owned
        ? `${i18nTier(lv)}`
        : i18nT('max_tier_label', { tier: i18nTier(GameStorage.MAX_COSMETIC_LEVEL) });
    }

    const nextCost = owned ? GameStorage.getUpgradeCost(item.category, item.id) : null;
    if (el.inspectorNext) {
      const hasBlueGoal = item.rarity === 'SR' || item.rarity === 'SSR';
      const blueAmt = item.rarity === 'SSR' ? '1' : '0.5';
      if (!owned) {
        el.inspectorNext.textContent = hasBlueGoal
          ? i18nT('next_blue_hp_locked', { amt: blueAmt })
          : i18nT('next_gacha_hint');
      } else if (lv >= GameStorage.MAX_COSMETIC_LEVEL) {
        el.inspectorNext.textContent = i18nT('next_maxed');
      } else if (hasBlueGoal && lv === GameStorage.MAX_COSMETIC_LEVEL - 1) {
        el.inspectorNext.textContent = i18nT('next_upgrade_blue', { amt: blueAmt });
      } else if (hasBlueGoal) {
        el.inspectorNext.textContent = i18nT('next_lv3_blue', { amt: blueAmt });
      } else {
        el.inspectorNext.textContent = i18nT('next_tier_label', { tier: i18nTier(lv + 1) });
      }
    }

    if (el.inspectorActions && el.inspectorActions.classList) {
      el.inspectorActions.classList.toggle('hidden', !owned);
    }

    if (el.btnInspectorEquip) {
      el.btnInspectorEquip.classList.toggle('hidden', !owned);
      if (owned) {
        let label = i18nT('btn_equip');
        let disabled = false;
        let styleCls = 'pixel-btn-pink';
        if (isEquipped && isSelectedResting) {
          label = i18nT('btn_rest_cant_unequip');
          disabled = true;
          styleCls = 'pixel-btn-white';
        } else if (isEquipped) {
          label = i18nT('btn_unequip');
          styleCls = 'pixel-btn-white';
        } else if (wearerId && wearerId !== state.selectedCat && wearerResting) {
          label = i18nT('btn_other_resting', { cat: wearerName });
          disabled = true;
          styleCls = 'pixel-btn-white';
        } else if (isSelectedResting && curSlotId !== null) {
          label = i18nT('btn_rest_cant_swap');
          disabled = true;
          styleCls = 'pixel-btn-white';
        } else if (wearerId && wearerId !== state.selectedCat) {
          label = i18nT('btn_transfer_from', { cat: wearerName });
          styleCls = 'pixel-btn-gold';
        }
        el.btnInspectorEquip.textContent = label;
        el.btnInspectorEquip.disabled = disabled;
        el.btnInspectorEquip.className = `pixel-btn ${styleCls} inspector-btn`;
      } else {
        el.btnInspectorEquip.disabled = false;
        el.btnInspectorEquip.className = 'hidden';
      }
    }

    if (el.btnInspectorUpgrade) {
      if (owned && nextCost !== null) {
        el.btnInspectorUpgrade.classList.remove('hidden');
        el.btnInspectorUpgrade.textContent = `⬆ LV.${lv + 1} (${nextCost}🐟)`;
        el.btnInspectorUpgrade.disabled = state.totalFish < nextCost;
        el.btnInspectorUpgrade.className = `pixel-btn ${state.totalFish >= nextCost ? 'pixel-btn-gold' : 'pixel-btn-white'} inspector-btn`;
      } else if (owned && lv >= GameStorage.MAX_COSMETIC_LEVEL) {
        el.btnInspectorUpgrade.classList.remove('hidden');
        el.btnInspectorUpgrade.textContent = '★ MAX';
        el.btnInspectorUpgrade.disabled = true;
        el.btnInspectorUpgrade.className = 'pixel-btn pixel-btn-white inspector-btn';
      } else {
        el.btnInspectorUpgrade.classList.add('hidden');
      }
    }
  }

  function renderWardrobe() {
    const state = GameStorage.getState();
    const col = GameStorage.getCollectionStats();
    const ld = getActiveLoadout(state);
    const isSelectedResting = GameStorage.isCatResting ? GameStorage.isCatResting(state.selectedCat, state) : false;

    if (el.wardrobeFish) el.wardrobeFish.textContent = String(state.totalFish);
    if (el.wardrobeCollection) el.wardrobeCollection.textContent = `${col.ownedCount}/${col.totalCount}`;

    if (el.wardrobeCatToggle) {
      el.wardrobeCatToggle.innerHTML = '';
      const unlocked = Array.isArray(state.unlockedCats) && state.unlockedCats.length
        ? state.unlockedCats
        : ['milo'];
      unlocked.forEach((id) => {
        const catObj = GameStorage.getCatById ? GameStorage.getCatById(id) : { id, name: id };
        const catNm = i18nCatName(id, catObj.name);
        const catRest = GameStorage.isCatResting ? GameStorage.isCatResting(id, state) : false;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `cat-mini-btn${state.selectedCat === id ? ' active' : ''}${catRest ? ' resting-cat' : ''}`;
        btn.textContent = catRest ? `${catNm} 💤` : catNm;
        btn.setAttribute('aria-label', i18nT('aria_view_cat', { cat: catNm, rest: catRest ? i18nT('rest_paren') : '' }));
        btn.addEventListener('click', () => {
          RetroAudio.unlock();
          RetroAudio.playClick();
          GameStorage.setSelectedCat(id);
          renderWardrobe();
          notifyChange();
        });
        el.wardrobeCatToggle.appendChild(btn);
      });
    }

    if (el.wardrobeTabHead) {
      el.wardrobeTabHead.textContent = i18nT('tab_headwear', { owned: col.headwearOwned, total: col.headwearTotal });
      el.wardrobeTabHead.classList.toggle('active', wardrobeTab === 'headwear');
      el.wardrobeTabHead.setAttribute('aria-selected', wardrobeTab === 'headwear' ? 'true' : 'false');
    }
    if (el.wardrobeTabOutfit) {
      el.wardrobeTabOutfit.textContent = i18nT('tab_outfit', { owned: col.outfitOwned, total: col.outfitTotal });
      el.wardrobeTabOutfit.classList.toggle('active', wardrobeTab === 'outfit');
      el.wardrobeTabOutfit.setAttribute('aria-selected', wardrobeTab === 'outfit' ? 'true' : 'false');
    }
    if (el.wardrobeTabWings) {
      el.wardrobeTabWings.textContent = i18nT('tab_wings', { owned: col.wingsOwned || 0, total: col.wingsTotal || 2 });
      el.wardrobeTabWings.classList.toggle('active', wardrobeTab === 'wings');
      el.wardrobeTabWings.setAttribute('aria-selected', wardrobeTab === 'wings' ? 'true' : 'false');
    }
    if (el.wardrobeModal && el.wardrobeModal.querySelectorAll) {
      el.wardrobeModal.querySelectorAll('.wardrobe-gacha-cost').forEach((n) => {
        n.textContent = `${GameStorage.GACHA_COST_SINGLE}🐟`;
      });
    }

    const eqAcc = ld.accessory ? GameStorage.getAccessoryById(ld.accessory) : null;
    const eqAccLv = eqAcc ? GameStorage.getCosmeticLevel('headwear', eqAcc.id) : 0;
    if (el.eqHeadText) {
      const val = eqAcc ? `${i18nCosmetic(eqAcc).name} [${eqAcc.rarity} LV.${eqAccLv}]` : i18nT('none_label');
      el.eqHeadText.textContent = i18nT('wardrobe_eq_head', { val });
    }
    if (el.unequipHead) {
      el.unequipHead.classList.toggle('hidden', !eqAcc);
      el.unequipHead.textContent = isSelectedResting ? '🔒' : '✕';
      el.unequipHead.classList.toggle('locked', isSelectedResting);
    }

    const eqOut = ld.outfit ? GameStorage.getOutfitById(ld.outfit) : null;
    const eqOutLv = eqOut ? GameStorage.getCosmeticLevel('outfit', eqOut.id) : 0;
    if (el.eqOutfitText) {
      const val = eqOut ? `${i18nCosmetic(eqOut).name} [${eqOut.rarity} LV.${eqOutLv}]` : i18nT('none_label');
      el.eqOutfitText.textContent = i18nT('wardrobe_eq_outfit', { val });
    }
    if (el.unequipOutfit) {
      el.unequipOutfit.classList.toggle('hidden', !eqOut);
      el.unequipOutfit.textContent = isSelectedResting ? '🔒' : '✕';
      el.unequipOutfit.classList.toggle('locked', isSelectedResting);
    }

    const eqWings = ld.wings && GameStorage.getWingsById ? GameStorage.getWingsById(ld.wings) : null;
    const eqWingsLv = eqWings ? GameStorage.getCosmeticLevel('wings', eqWings.id) : 0;
    if (el.eqWingsText) {
      const val = eqWings ? `${i18nCosmetic(eqWings).name} [${eqWings.rarity} LV.${eqWingsLv}]` : i18nT('none_label');
      el.eqWingsText.textContent = i18nT('wardrobe_eq_wings', { val });
    }
    if (el.unequipWings) {
      el.unequipWings.classList.toggle('hidden', !eqWings);
      el.unequipWings.textContent = isSelectedResting ? '🔒' : '✕';
      el.unequipWings.classList.toggle('locked', isSelectedResting);
    }

    if (el.wardrobeGrid) {
      el.wardrobeGrid.innerHTML = '';
      const list = wardrobeTab === 'outfit'
        ? GameStorage.OUTFITS
        : (wardrobeTab === 'wings' ? (GameStorage.WINGS || []) : GameStorage.ACCESSORIES);
      list.forEach((item) => {
        const itemLoc = i18nCosmetic(item);
        const lv = GameStorage.getCosmeticLevel(item.category, item.id);
        const owned = lv > 0;
        const wearerId = GameStorage.getItemWearer ? GameStorage.getItemWearer(item.category, item.id, state) : null;
        const equipped = wearerId === state.selectedCat;
        const wornByOther = Boolean(wearerId && wearerId !== state.selectedCat);
        const otherResting = Boolean(wornByOther && GameStorage.isCatResting && GameStorage.isCatResting(wearerId, state));
        const otherObj = wornByOther && GameStorage.getCatById ? GameStorage.getCatById(wearerId) : null;
        const otherName = otherObj ? i18nCatName(wearerId, otherObj.name) : '';
        const selected = selectedCategory === item.category && selectedItemId === item.id;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `w-card rarity-border-${item.rarity.toLowerCase()}${owned ? ' owned' : ' locked'}${equipped ? ' equipped' : ''}${wornByOther ? (otherResting ? ' worn-by-resting' : ' worn-by-other') : ''}${selected ? ' selected' : ''}`;
        const wearerInfo = wornByOther && otherName ? i18nT('wearer_paren', { cat: otherName }) : '';
        btn.setAttribute('aria-label', `${itemLoc.name} ${item.rarity} ${owned ? `LV.${lv}` : i18nT('unowned_short')}${wearerInfo}`);

        const rBadge = document.createElement('span');
        rBadge.className = `w-rarity-tag rarity-${item.rarity.toLowerCase()}`;
        rBadge.textContent = item.rarity;
        btn.appendChild(rBadge);

        if (item.skill) {
          const skDot = document.createElement('span');
          skDot.className = `w-skill-dot${equipped ? ' shifted' : ''}`;
          skDot.textContent = '⚡';
          btn.appendChild(skDot);
        }

        if (equipped) {
          const eqTag = document.createElement('span');
          eqTag.className = 'w-eq-tag';
          eqTag.textContent = isSelectedResting ? '🔒' : '✓';
          btn.appendChild(eqTag);
        } else if (wornByOther && otherName) {
          const wTag = document.createElement('span');
          wTag.className = `w-wearer-tag${otherResting ? ' resting' : ''}`;
          wTag.textContent = otherResting ? `💤 ${otherName}` : otherName;
          btn.appendChild(wTag);
        }

        const c = document.createElement('canvas');
        c.className = 'w-card-icon';
        PixelSprites.drawCosmeticIcon(c, item.sprite, 2, owned ? lv : 1, item.rarity);
        btn.appendChild(c);

        const nm = document.createElement('span');
        nm.className = 'w-card-name';
        nm.textContent = itemLoc.name;
        btn.appendChild(nm);

        const lvTag = document.createElement('span');
        lvTag.className = 'w-card-lv';
        lvTag.textContent = owned ? `LV.${lv}` : '🔒';
        btn.appendChild(lvTag);

        btn.addEventListener('click', () => {
          RetroAudio.unlock();
          RetroAudio.playClick();
          selectedCategory = item.category;
          selectedItemId = item.id;
          renderWardrobe();
        });

        el.wardrobeGrid.appendChild(btn);
      });
    }

    renderInspector();
    drawShowcaseCat(lastAnimTime);
  }

  function openWardrobe(initialTab) {
    if (!el.wardrobeModal) return;
    closeGacha(true);
    closeJpgModal();
    if (initialTab === 'outfit' || initialTab === 'headwear' || initialTab === 'wings') {
      wardrobeTab = initialTab;
    }
    selectedCategory = wardrobeTab;
    const state = GameStorage.getState();
    const list = wardrobeTab === 'outfit'
      ? GameStorage.OUTFITS
      : (wardrobeTab === 'wings' ? (GameStorage.WINGS || []) : GameStorage.ACCESSORIES);
    const ld = getActiveLoadout(state);
    const eqId = wardrobeTab === 'outfit'
      ? ld.outfit
      : (wardrobeTab === 'wings' ? ld.wings : ld.accessory);
    selectedItemId = eqId || (list[0] && list[0].id);
    wardrobeOpen = true;
    el.wardrobeModal.classList.remove('hidden');
    renderWardrobe();
  }

  function closeWardrobe() {
    wardrobeOpen = false;
    if (el.wardrobeModal) el.wardrobeModal.classList.add('hidden');
    notifyChange();
  }

  // --- Gacha / Blind-Box Modal ---
  function drawGachaCapsule(canvasEl, rarity, shakeAmount, t) {
    if (!canvasEl) return;
    const w = 132;
    const h = 122;
    if (canvasEl.width !== w || canvasEl.height !== h) {
      canvasEl.width = w;
      canvasEl.height = h;
    }
    const ctx = canvasEl.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2 + (shakeAmount ? Math.sin(t * 58) * shakeAmount : 0);
    const cy = h / 2 + (shakeAmount ? Math.cos(t * 48) * (shakeAmount * 0.4) : Math.sin(t * 3) * 3);

    const glowCol = rarity === 'SSR'
      ? (Math.sin(t * 20) > 0 ? '#FF5BB2' : '#FFD93D')
      : (rarity === 'SR' ? '#A855F7' : '#38BDF8');

    // Glow halo
    ctx.save();
    ctx.globalAlpha = shakeAmount ? 0.55 : 0.25;
    ctx.fillStyle = glowCol;
    ctx.beginPath();
    ctx.arc(Math.round(cx), Math.round(cy), shakeAmount ? 54 : 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Pixel capsule ball (top pink/rarity, bottom cream white)
    const r = 36;
    const bx = Math.round(cx);
    const by = Math.round(cy);

    ctx.fillStyle = '#1A1A1A';
    ctx.fillRect(bx - r - 4, by - r + 8, (r + 4) * 2, r * 2 - 16);
    ctx.fillRect(bx - r + 6, by - r - 4, (r - 6) * 2, (r + 4) * 2);

    // Top dome
    ctx.fillStyle = rarity === 'SSR' ? '#FF5BB2' : (rarity === 'SR' ? '#8B5CF6' : '#38BDF8');
    ctx.fillRect(bx - r, by - r + 8, r * 2, r - 8);
    ctx.fillRect(bx - r + 8, by - r, (r - 8) * 2, r);
    // Shine
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(bx - r + 12, by - r + 8, 10, 6);
    ctx.fillRect(bx - r + 10, by - r + 14, 6, 6);

    // Bottom dome
    ctx.fillStyle = '#FFFDF0';
    ctx.fillRect(bx - r, by + 4, r * 2, r - 12);
    ctx.fillRect(bx - r + 8, by + 4, (r - 8) * 2, r - 4);

    // Belt + center button
    ctx.fillStyle = '#1A1A1A';
    ctx.fillRect(bx - r - 4, by - 4, (r + 4) * 2, 10);
    ctx.fillStyle = '#FFD93D';
    ctx.fillRect(bx - 12, by - 10, 24, 22);
    ctx.strokeStyle = '#1A1A1A';
    ctx.lineWidth = 4;
    ctx.strokeRect(bx - 12, by - 10, 24, 22);

    ctx.fillStyle = '#1A1A1A';
    ctx.font = '900 13px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', bx, by + 2);

    // Orbiting stars
    for (let i = 0; i < 4; i++) {
      const ang = t * (shakeAmount ? 8 : 2.2) + (i * Math.PI) / 2;
      PixelSprites.draw(ctx, 'icon_star', bx + Math.cos(ang) * 48 - 4, by + Math.sin(ang) * 40 - 4, 1, false);
    }
  }

  function updateGachaHeader() {
    const state = GameStorage.getState();
    const col = GameStorage.getCollectionStats();
    const singleCost = GameStorage.GACHA_COST_SINGLE;
    const multiCost = GameStorage.GACHA_COST_MULTI;
    if (el.gachaFish) el.gachaFish.textContent = String(state.totalFish);
    if (el.gachaCollection) el.gachaCollection.textContent = `${col.ownedCount}/${col.totalCount}`;
    const rem = Math.max(0, GameStorage.SSR_PITY_LIMIT - state.gachaPitySSR);
    if (el.gachaPity) {
      el.gachaPity.textContent = rem === 0
        ? i18nT('gacha_pity_ssr')
        : i18nT('gacha_pity_rem', { rem });
    }
    if (el.btnGachaSingle) {
      el.btnGachaSingle.textContent = `🎲 ${singleCost}🐟`;
      el.btnGachaSingle.disabled = state.totalFish < singleCost;
    }
    if (el.btnGachaMulti) {
      el.btnGachaMulti.textContent = `✨ ×5 (${multiCost}🐟)`;
      el.btnGachaMulti.disabled = state.totalFish < multiCost;
    }
    if (el.btnGachaAgainSingle) {
      el.btnGachaAgainSingle.textContent = `🎲 ${singleCost}🐟`;
      el.btnGachaAgainSingle.disabled = state.totalFish < singleCost;
    }
    if (el.btnGachaAgainMulti) {
      el.btnGachaAgainMulti.textContent = `✨ ×5 (${multiCost}🐟)`;
      el.btnGachaAgainMulti.disabled = state.totalFish < multiCost;
    }
  }

  function setGachaStage(nextStage) {
    gachaStage = nextStage;
    if (el.gachaIdleStage) el.gachaIdleStage.classList.toggle('hidden', nextStage !== 'idle');
    if (el.gachaSpinStage) el.gachaSpinStage.classList.toggle('hidden', nextStage !== 'spin');
    if (el.gachaRevealStage) el.gachaRevealStage.classList.toggle('hidden', nextStage !== 'reveal');
    if (el.gachaCompleteStage) el.gachaCompleteStage.classList.toggle('hidden', nextStage !== 'complete');
  }

  function finishGachaReveal() {
    if (gachaSpinTimer) {
      clearTimeout(gachaSpinTimer);
      gachaSpinTimer = null;
    }
    if (!lastGachaResult || !lastGachaResult.ok) {
      setGachaStage('idle');
      return;
    }
    const results = lastGachaResult.results;
    if (results.length === 0 && lastGachaResult.allMaxed) {
      RetroAudio.playGachaReveal('SSR');
      updateGachaHeader();
      setGachaStage('complete');
      notifyChange();
      return;
    }
    const bestRarity = getBestRarity(results);
    RetroAudio.playGachaReveal(bestRarity);
    updateGachaHeader();
    setGachaStage('reveal');

    if (results.length === 1) {
      const r = results[0];
      const rLoc = i18nCosmetic(r.item);
      const isOut = r.item.category === 'outfit';
      const isWing = r.item.category === 'wings';
      if (el.gachaSingleReveal) {
        el.gachaSingleReveal.classList.remove('hidden');
        el.gachaSingleReveal.className = `gacha-hero-card reveal-${r.rarity.toLowerCase()}`;
        el.gachaSingleReveal.innerHTML = '';

        const tag = document.createElement('div');
        tag.className = `gacha-big-rarity rarity-${r.rarity.toLowerCase()}`;
        tag.textContent = r.pityTriggered ? i18nT('gacha_pity_tag', { rarity: r.rarity }) : r.rarity;
        el.gachaSingleReveal.appendChild(tag);

        const row = document.createElement('div');
        row.className = 'gacha-hero-row';

        const catC = document.createElement('canvas');
        catC.width = 96;
        catC.height = 90;
        const cctx = catC.getContext('2d');
        cctx.imageSmoothingEnabled = false;
        const st = GameStorage.getState();
        const ld = getActiveLoadout(st);
        const eqAccItem = ld.accessory ? GameStorage.getAccessoryById(ld.accessory) : null;
        const eqOutItem = ld.outfit ? GameStorage.getOutfitById(ld.outfit) : null;
        const eqWingsItem = ld.wings && GameStorage.getWingsById ? GameStorage.getWingsById(ld.wings) : null;
        PixelSprites.drawCatWithAccessory(
          cctx,
          st.selectedCat,
          'happy',
          (!isOut && !isWing) ? r.item.id : ld.accessory,
          12,
          10,
          4,
          false,
          isOut ? r.item.id : ld.outfit,
          {
            accLevel: (!isOut && !isWing) ? r.newLevel : GameStorage.getCosmeticLevel('headwear', ld.accessory),
            outfitLevel: isOut ? r.newLevel : GameStorage.getCosmeticLevel('outfit', ld.outfit),
            wingsId: isWing ? r.item.id : ld.wings,
            wingsLevel: isWing ? r.newLevel : GameStorage.getCosmeticLevel('wings', ld.wings),
            accRarity: (!isOut && !isWing) ? r.rarity : (eqAccItem ? eqAccItem.rarity : 'R'),
            outfitRarity: isOut ? r.rarity : (eqOutItem ? eqOutItem.rarity : 'R'),
            wingsRarity: isWing ? r.rarity : (eqWingsItem ? eqWingsItem.rarity : 'SSR'),
            time: lastAnimTime
          }
        );
        if (r.rarity === 'SSR') {
          const ssrWrap = document.createElement('div');
          ssrWrap.className = 'gacha-ssr-stage';
          ssrWrap.dataset.ssrVfx = 'true';
          ssrWrap.appendChild(catC);
          for (let s = 1; s <= 8; s++) {
            const stNode = document.createElement('span');
            stNode.className = `ssr-star-vfx ssr-s${s}`;
            stNode.textContent = s % 2 === 1 ? '★' : '✦';
            stNode.setAttribute('aria-hidden', 'true');
            ssrWrap.appendChild(stNode);
          }
          row.appendChild(ssrWrap);
        } else {
          row.appendChild(catC);
        }

        const info = document.createElement('div');
        info.className = 'gacha-hero-info';
        const nm = document.createElement('div');
        nm.className = 'gacha-item-name';
        nm.textContent = rLoc.name;
        const catTag = document.createElement('div');
        catTag.className = 'gacha-item-cat';
        const catLabel = isWing ? i18nT('cat_wings') : (isOut ? i18nT('cat_outfit') : i18nT('cat_headwear'));
        catTag.textContent = `${catLabel}・${rLoc.desc}`;
        info.appendChild(nm);
        info.appendChild(catTag);

        const skillLabel = GameStorage.formatCosmeticSkill
          ? GameStorage.formatCosmeticSkill(r.item, r.newLevel)
          : '';
        if (skillLabel) {
          const skPill = document.createElement('div');
          skPill.className = `gacha-skill-pill skill-${r.rarity.toLowerCase()}`;
          skPill.textContent = `⚡ ${skillLabel}`;
          info.appendChild(skPill);
        }

        const outPill = document.createElement('div');
        outPill.className = `gacha-outcome outcome-${r.outcome}`;
        if (r.outcome === 'new') outPill.textContent = '✨ NEW!';
        else if (r.outcome === 'level_up') outPill.textContent = `⬆ LV.${r.oldLevel}→${r.newLevel}`;
        else outPill.textContent = i18nT('gacha_refund', { amt: r.refund });

        info.appendChild(outPill);
        row.appendChild(info);
        el.gachaSingleReveal.appendChild(row);
      }
      if (el.gachaMultiReveal) el.gachaMultiReveal.classList.add('hidden');
      if (el.btnGachaEquipNow) {
        el.btnGachaEquipNow.classList.remove('hidden');
        el.btnGachaEquipNow.textContent = i18nT('gacha_equip_named', { name: rLoc.name });
      }
    } else {
      if (el.gachaSingleReveal) el.gachaSingleReveal.classList.add('hidden');
      if (el.btnGachaEquipNow) el.btnGachaEquipNow.classList.add('hidden');
      if (el.gachaMultiReveal) {
        el.gachaMultiReveal.classList.remove('hidden');
        el.gachaMultiReveal.innerHTML = '';
        results.forEach((r) => {
          const rLoc = i18nCosmetic(r.item);
          const card = document.createElement('button');
          card.type = 'button';
          const isSSR = r.rarity === 'SSR';
          card.className = `gacha-mini-card rarity-border-${r.rarity.toLowerCase()}${isSSR ? ' ssr-sparkle-card' : ''}`;
          if (isSSR) {
            card.dataset.ssrVfx = 'true';
            for (let s = 1; s <= 4; s++) {
              const sm = document.createElement('span');
              sm.className = `ssr-mini-star sm${s}`;
              sm.textContent = s % 2 === 1 ? '★' : '✦';
              sm.setAttribute('aria-hidden', 'true');
              card.appendChild(sm);
            }
          }
          const miniSkill = GameStorage.formatCosmeticSkill
            ? GameStorage.formatCosmeticSkill(r.item, r.newLevel)
            : '';
          if (miniSkill) {
            card.setAttribute('title', `${rLoc.name}｜${miniSkill}`);
          }

          const rt = document.createElement('span');
          rt.className = `w-rarity-tag rarity-${r.rarity.toLowerCase()}`;
          rt.textContent = r.rarity;
          card.appendChild(rt);

          if (miniSkill) {
            const skDot = document.createElement('span');
            skDot.className = 'w-skill-dot';
            skDot.textContent = '⚡';
            card.appendChild(skDot);
          }

          const ic = document.createElement('canvas');
          PixelSprites.drawCosmeticIcon(ic, r.item.sprite, 2, r.newLevel, r.rarity);
          card.appendChild(ic);

          const nm = document.createElement('span');
          nm.className = 'gacha-mini-name';
          nm.textContent = rLoc.name;
          card.appendChild(nm);

          const stEl = document.createElement('span');
          stEl.className = 'gacha-mini-outcome';
          if (r.outcome === 'new') stEl.textContent = 'NEW!';
          else if (r.outcome === 'level_up') stEl.textContent = `LV.${r.newLevel}↑`;
          else stEl.textContent = `+${r.refund}🐟`;
          card.appendChild(stEl);

          card.addEventListener('click', () => {
            RetroAudio.unlock();
            RetroAudio.playClick();
            const res = GameStorage.equipCosmetic
              ? GameStorage.equipCosmetic(r.item.category, r.item.id)
              : (r.item.category === 'outfit' ? GameStorage.equipOutfit(r.item.id) : (r.item.category === 'wings' && GameStorage.equipWings ? GameStorage.equipWings(r.item.id) : GameStorage.equipAccessory(r.item.id)));
            if (res && res.ok === false) {
              const lockName = res.lockedByCat ? i18nCatName(res.lockedByCat) : '';
              toast(lockName ? i18nT('toast_rest_lock_item', { cat: lockName, name: rLoc.name }) : i18nT('toast_rest_lock_generic'), 2200);
              return;
            }
            notifyChange();
            if (res && res.transferredFrom) {
              toast(i18nT('toast_transferred', { cat: i18nCatName(res.transferredFrom), name: rLoc.name }), 2000);
            } else {
              toast(miniSkill ? i18nT('toast_equipped_skill', { name: rLoc.name, skill: miniSkill }) : i18nT('toast_equipped', { name: rLoc.name }), 2000);
            }
          });

          el.gachaMultiReveal.appendChild(card);
        });
      }
    }
    const allMaxed = Boolean(lastGachaResult.allMaxed || (GameStorage.isAllCosmeticsMaxed && GameStorage.isAllCosmeticsMaxed()));
    if (el.btnGachaAgainSingle) el.btnGachaAgainSingle.classList.toggle('hidden', allMaxed);
    if (el.btnGachaAgainMulti) el.btnGachaAgainMulti.classList.toggle('hidden', allMaxed);
    notifyChange();
    if (allMaxed) {
      toast(
        lastGachaResult.unusedRefund > 0
          ? i18nT('toast_all_maxed_refund', { refund: lastGachaResult.unusedRefund })
          : i18nT('toast_all_maxed'),
        3400
      );
      if (gachaSpinTimer) clearTimeout(gachaSpinTimer);
      gachaSpinTimer = setTimeout(() => {
        if (gachaOpen && gachaStage === 'reveal') {
          setGachaStage('complete');
        }
      }, 1600);
    } else if (lastGachaResult && lastGachaResult.unlockedMasterTitle) {
      toast(i18nT('toast_master_title'), 3200);
    }
  }

  function startGachaPull(count) {
    RetroAudio.unlock();
    const res = GameStorage.pullGacha(count);
    if (!res.ok) {
      if (res.reason === 'all_maxed') {
        RetroAudio.playGachaReveal('SSR');
        updateGachaHeader();
        setGachaStage('complete');
        return;
      }
      RetroAudio.playClick();
      toast(i18nT('toast_fish_short', { missing: res.missing }), 2200);
      return;
    }
    lastGachaResult = res;
    lastGachaPullCount = count;
    updateGachaHeader();
    RetroAudio.playGachaSpin();
    const best = res.results.length > 0 ? getBestRarity(res.results) : 'SSR';
    trackEvent('gacha_pull', { pull_count: count, best_rarity: best });
    if (el.gachaSpinLabel) {
      el.gachaSpinLabel.textContent = best === 'SSR'
        ? i18nT('gacha_spin_ssr')
        : (best === 'SR' ? i18nT('gacha_spin_sr') : i18nT('gacha_spin_r'));
    }
    setGachaStage('spin');
    drawGachaCapsule(el.gachaSpinCanvas, best, 6, lastAnimTime);
    if (gachaSpinTimer) clearTimeout(gachaSpinTimer);
    gachaSpinTimer = setTimeout(finishGachaReveal, 820);
  }

  function openGacha(returnCtx) {
    if (!el.gachaModal) return;
    gachaReturnCtx = returnCtx || 'start';
    if (gachaReturnCtx !== 'wardrobe') {
      wardrobeOpen = false;
      if (el.wardrobeModal) el.wardrobeModal.classList.add('hidden');
    }
    closeJpgModal();
    gachaOpen = true;
    el.gachaModal.classList.remove('hidden');
    updateGachaHeader();
    if (GameStorage.isAllCosmeticsMaxed && GameStorage.isAllCosmeticsMaxed()) {
      setGachaStage('complete');
    } else {
      if (el.btnGachaAgainSingle) el.btnGachaAgainSingle.classList.remove('hidden');
      if (el.btnGachaAgainMulti) el.btnGachaAgainMulti.classList.remove('hidden');
      setGachaStage('idle');
      drawGachaCapsule(el.gachaCapsuleCanvas, 'SR', 0, lastAnimTime);
    }
  }

  function closeGacha(silent) {
    gachaOpen = false;
    if (gachaSpinTimer) {
      clearTimeout(gachaSpinTimer);
      gachaSpinTimer = null;
    }
    if (el.gachaModal) el.gachaModal.classList.add('hidden');
    if (!silent) {
      if (gachaReturnCtx === 'wardrobe' && wardrobeOpen) {
        renderWardrobe();
      }
      notifyChange();
    }
  }

  // --- Shareable Result JPG Card (720x960 Portrait Y2K Pixel Card) ---
  function generateShareJpg(summary) {
    const state = GameStorage.getState();
    const catId = (summary && summary.catId) || state.selectedCat || 'milo';
    const catObj = GameStorage.getCatById ? GameStorage.getCatById(catId) : { name: '布丁' };
    const catName = i18nCatName(catId, (summary && summary.catName) || catObj.name);
    const playerName = (summary && summary.playerName) || state.playerName || i18nT('default_player_name');
    const score = Math.max(0, Math.floor((summary && summary.score) || 0));
    const rankTitle = GameStorage.getRankTitle(score);
    const maxCombo = Math.max(0, Math.floor((summary && summary.maxCombo) || 0));
    const survivalSec = Math.max(0, Math.floor((summary && summary.survivalSec) || 0));
    const highlightTitle = summary && summary.highlightTitleId
      ? i18nTitleName(summary.highlightTitleId, summary.highlightTitle || '')
      : ((summary && summary.highlightTitle) || '');
    const earnedFish = (summary && summary.earnedFish) || GameStorage.computeEarnedFish(score);
    const isNewRecord = Boolean(summary && summary.isNewRecord);
    const appTitle = i18nT('app_name');

    const jpgLoadout = GameStorage.getCatLoadout
      ? GameStorage.getCatLoadout(catId, state)
      : { accessory: state.equippedAccessory, outfit: state.equippedOutfit, wings: state.equippedWings };
    const accId = jpgLoadout.accessory;
    const outfitId = jpgLoadout.outfit;
    const wingsId = jpgLoadout.wings;
    const accItem = accId ? GameStorage.getAccessoryById(accId) : null;
    const outfitItem = outfitId ? GameStorage.getOutfitById(outfitId) : null;
    const wingsItem = wingsId && GameStorage.getWingsById ? GameStorage.getWingsById(wingsId) : null;
    const accLv = accId ? GameStorage.getCosmeticLevel('headwear', accId) : 0;
    const outfitLv = outfitId ? GameStorage.getCosmeticLevel('outfit', outfitId) : 0;
    const wingsLv = wingsId ? GameStorage.getCosmeticLevel('wings', wingsId) : 0;

    const W = 720;
    const H = 960;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    // 1. Pastel Y2K Sky Gradient
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#9EA6FF');
    sky.addColorStop(0.38, '#D5DAFF');
    sky.addColorStop(0.72, '#FFF1B5');
    sky.addColorStop(1, '#98C1A5');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Pixel clouds & stars
    ctx.fillStyle = 'rgba(255,255,255,0.62)';
    [[80, 120, 120, 34], [520, 160, 140, 38], [140, 300, 100, 28], [580, 340, 110, 30]].forEach(([cx, cy, cw, ch]) => {
      ctx.fillRect(cx, cy, cw, ch);
      ctx.fillRect(cx + 18, cy - 16, cw - 36, 18);
    });
    [[70, 220], [640, 260], [110, 420], [610, 440], [360, 105]].forEach(([sx, sy]) => {
      PixelSprites.draw(ctx, 'icon_star', sx, sy, 3, false);
    });

    // 2. Checkerboard picnic floor
    const floorY = 810;
    ctx.fillStyle = '#1A1A1A';
    ctx.fillRect(0, floorY, W, 6);
    const tile = 36;
    for (let y = floorY + 6, r = 0; y < H; y += tile, r++) {
      for (let x = 0, col = 0; x < W; x += tile, col++) {
        ctx.fillStyle = (r + col) % 2 === 0 ? '#FFFDF0' : '#B8DEC2';
        ctx.fillRect(x, y, tile, tile);
      }
    }

    // 3. Outer bold Y2K window frame
    ctx.fillStyle = '#1A1A1A';
    ctx.fillRect(28, 28, W - 56, H - 56);
    ctx.fillStyle = '#FFFDF2';
    ctx.fillRect(24, 24, W - 56, H - 56);
    ctx.strokeStyle = '#1A1A1A';
    ctx.lineWidth = 8;
    ctx.strokeRect(24, 24, W - 56, H - 56);

    // Titlebar ribbon
    const tbGrad = ctx.createLinearGradient(28, 28, W - 36, 28);
    tbGrad.addColorStop(0, '#FF5BB2');
    tbGrad.addColorStop(1, '#9EA6FF');
    ctx.fillStyle = tbGrad;
    ctx.fillRect(28, 28, W - 64, 72);
    ctx.fillStyle = '#1A1A1A';
    ctx.fillRect(28, 96, W - 64, 6);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const isEn = global.GameI18n && global.GameI18n.isEn ? global.GameI18n.isEn() : false;
    ctx.font = isEn
      ? '900 30px "Huninn", "Zen Maru Gothic", "Noto Sans TC", sans-serif'
      : '900 32px "Huninn", "Zen Maru Gothic", "Noto Sans TC", sans-serif';
    ctx.fillStyle = '#1A1A1A';
    ctx.fillText(appTitle, W / 2 + 2, 66, W - 110);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(appTitle, W / 2, 64, W - 110);

    // Game Over + Player + Date
    const now = new Date();
    const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;
    ctx.font = '900 26px "Huninn", "Zen Maru Gothic", "Noto Sans TC", sans-serif';
    ctx.fillStyle = '#FF5BB2';
    ctx.fillText(i18nT('gameover_title', { cat: catName }), W / 2, 138);

    ctx.font = '900 24px "Noto Sans TC", sans-serif';
    ctx.fillStyle = '#1A1A1A';
    ctx.fillText(`👤 ${playerName}  •  ${catName}  •  ${dateStr}`, W / 2, 180, W - 96);

    // 4. Hero Cat Showcase Box
    ctx.fillStyle = '#1A1A1A';
    ctx.fillRect(148, 212, 432, 326);
    const frameGrad = ctx.createLinearGradient(0, 206, 0, 532);
    frameGrad.addColorStop(0, '#DDE2FF');
    frameGrad.addColorStop(0.65, '#FFF1B5');
    frameGrad.addColorStop(1, '#DCFCE7');
    ctx.fillStyle = frameGrad;
    ctx.fillRect(140, 204, 432, 326);
    ctx.strokeStyle = '#1A1A1A';
    ctx.lineWidth = 6;
    ctx.strokeRect(140, 204, 432, 326);

    const catScale = 8;
    const catX = Math.round(W / 2 - (18 * catScale) / 2);
    const catY = 304;
    PixelSprites.drawCatWithAccessory(
      ctx,
      catId,
      (score >= 151 || isNewRecord) ? 'happy' : 'idle_0',
      accId,
      catX,
      catY,
      catScale,
      false,
      outfitId,
      {
        accLevel: accLv,
        outfitLevel: outfitLv,
        wingsId,
        wingsLevel: wingsLv,
        accRarity: accItem ? accItem.rarity : 'R',
        outfitRarity: outfitItem ? outfitItem.rarity : 'R',
        wingsRarity: wingsItem ? wingsItem.rarity : 'SSR',
        time: 0.4
      }
    );

    if (isNewRecord) {
      ctx.save();
      ctx.translate(520, 250);
      ctx.rotate(0.14);
      ctx.fillStyle = '#B8F566';
      ctx.fillRect(-74, -22, 148, 44);
      ctx.strokeStyle = '#1A1A1A';
      ctx.lineWidth = 5;
      ctx.strokeRect(-74, -22, 148, 44);
      ctx.font = '900 18px "Noto Sans TC", sans-serif';
      ctx.fillStyle = '#1A1A1A';
      ctx.fillText(i18nT('jpg_new_record'), 0, 1, 138);
      ctx.restore();
    }

    // Equipped look caption inside box bottom
    const lookParts = [];
    if (accItem) lookParts.push(`${i18nCosmetic(accItem).name} LV.${accLv}`);
    if (outfitItem) lookParts.push(`${i18nCosmetic(outfitItem).name} LV.${outfitLv}`);
    if (wingsItem) lookParts.push(`${i18nCosmetic(wingsItem).name} LV.${wingsLv}`);
    const lookText = lookParts.length ? lookParts.join(' ・ ') : i18nT('jpg_default_look');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(160, 480, 392, 36);
    ctx.strokeStyle = '#1A1A1A';
    ctx.lineWidth = 4;
    ctx.strokeRect(160, 480, 392, 36);
    ctx.font = '900 18px "Noto Sans TC", sans-serif';
    ctx.fillStyle = '#1A1A1A';
    ctx.fillText(lookText, W / 2, 499, 372);

    // 5. Big Score & Rank Panel
    ctx.font = '900 68px "Press Start 2P", monospace';
    ctx.fillStyle = '#1A1A1A';
    ctx.fillText(`${score}`, W / 2 + 4, 608);
    ctx.fillStyle = '#FF5BB2';
    ctx.fillText(`${score}`, W / 2, 604);

    // Rank badge
    const rankW = highlightTitle ? 280 : 320;
    const rankX = highlightTitle ? 72 : 198;
    ctx.fillStyle = '#1A1A1A';
    ctx.fillRect(rankX + 6, 656, rankW, 50);
    ctx.fillStyle = '#FFD93D';
    ctx.fillRect(rankX, 650, rankW, 50);
    ctx.strokeStyle = '#1A1A1A';
    ctx.lineWidth = 5;
    ctx.strokeRect(rankX, 650, rankW, 50);
    ctx.font = '900 24px "Noto Sans TC", sans-serif';
    ctx.fillStyle = '#1A1A1A';
    ctx.fillText(`【${rankTitle}】`, rankX + rankW / 2, 676, rankW - 18);

    if (highlightTitle) {
      const tx = 368;
      const tw = 280;
      ctx.fillStyle = '#1A1A1A';
      ctx.fillRect(tx + 6, 656, tw, 50);
      ctx.fillStyle = '#FF5BB2';
      ctx.fillRect(tx, 650, tw, 50);
      ctx.strokeStyle = '#1A1A1A';
      ctx.lineWidth = 5;
      ctx.strokeRect(tx, 650, tw, 50);
      ctx.font = '900 20px "Noto Sans TC", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(`🏆 ${highlightTitle}`, tx + tw / 2, 676, tw - 18);
    }

    // Stats strip
    const chips = survivalSec > 0
      ? [
          { label: `⏱ ${survivalSec}s`, bg: '#E0F2FE', w: 162 },
          { label: `COMBO ×${maxCombo}`, bg: '#FFFDF0', w: 204 },
          { label: i18nT('jpg_fish_earned', { fish: earnedFish }), bg: '#FFF1B5', w: 186 }
        ]
      : [
          { label: `MAX COMBO ×${maxCombo}`, bg: '#FFFDF0', w: 230 },
          { label: i18nT('jpg_fish_earned', { fish: earnedFish }), bg: '#FFF1B5', w: 230 }
        ];
    let chipX = survivalSec > 0 ? 72 : 116;
    chips.forEach((ch) => {
      ctx.fillStyle = ch.bg;
      ctx.fillRect(chipX, 712, ch.w, 46);
      ctx.strokeStyle = '#1A1A1A';
      ctx.lineWidth = 4;
      ctx.strokeRect(chipX, 712, ch.w, 46);
      ctx.font = '900 20px "Noto Sans TC", sans-serif';
      ctx.fillStyle = '#1A1A1A';
      ctx.fillText(ch.label, chipX + ch.w / 2, 736, ch.w - 16);
      chipX += ch.w + (survivalSec > 0 ? 12 : 28);
    });

    // 6. Footer Challenge Panel with Scannable QR Code
    let shareUrl = 'https://doralam.github.io/milolunacatminigame/';
    try {
      if (
        global.location &&
        /^https?:\/\//.test(global.location.href) &&
        !/localhost|127\.0\.0\.1/.test(global.location.href)
      ) {
        shareUrl = `${global.location.origin}${global.location.pathname}`;
      }
    } catch (_e) {}
    if (isEn) {
      shareUrl += shareUrl.includes('?') ? '&lang=en' : '?lang=en';
    }

    ctx.fillStyle = '#1A1A1A';
    ctx.fillRect(62, 782, 608, 144);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(56, 776, 608, 144);
    ctx.strokeStyle = '#1A1A1A';
    ctx.lineWidth = 5;
    ctx.strokeRect(56, 776, 608, 144);

    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = isEn ? '900 26px "Noto Sans TC", sans-serif' : '900 32px "Noto Sans TC", sans-serif';
    ctx.fillStyle = '#FF5BB2';
    ctx.fillText(i18nT('jpg_challenge_line1'), 84, 824, 412);
    ctx.font = '900 22px "Noto Sans TC", sans-serif';
    ctx.fillStyle = '#1A1A1A';
    ctx.fillText(i18nT('jpg_challenge_line2'), 84, 864, 412);
    ctx.font = '800 20px "Noto Sans TC", sans-serif';
    ctx.fillStyle = '#57534E';
    ctx.fillText(i18nT('jpg_challenge_line3'), 84, 896, 412);
    ctx.restore();

    // Pure white 128x128 QR code frame with crisp black border
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(516, 784, 128, 128);
    ctx.strokeStyle = '#1A1A1A';
    ctx.lineWidth = 4;
    ctx.strokeRect(516, 784, 128, 128);
    if (global.PixelQRCode && global.PixelQRCode.drawToCanvas) {
      global.PixelQRCode.drawToCanvas(ctx, shareUrl, 520, 788, 120, { color: '#1A1A1A', pad: 16 });
    }

    return c.toDataURL('image/jpeg', 0.85);
  }

  function dataUrlToBlob(dataUrl) {
    const parts = dataUrl.split(',');
    const mime = (parts[0].match(/:(.*?);/) || [])[1] || 'image/jpeg';
    const bstr = atob(parts[1]);
    const u8 = new Uint8Array(bstr.length);
    for (let i = 0; i < bstr.length; i++) u8[i] = bstr.charCodeAt(i);
    return new Blob([u8], { type: mime });
  }

  function openShareJpgModal(summary) {
    if (!el.jpgModal) return;
    currentJpgSummary = summary || {};
    currentJpgScore = Math.max(0, Math.floor(currentJpgSummary.score || 0));
    try {
      currentJpgDataUrl = generateShareJpg(currentJpgSummary);
    } catch (_e) {
      toast(i18nT('toast_jpg_fail'), 2000);
      return;
    }
    if (el.jpgPreviewImg) {
      el.jpgPreviewImg.src = currentJpgDataUrl;
    }
    if (el.btnDownloadJpg) {
      el.btnDownloadJpg.setAttribute('href', currentJpgDataUrl);
      el.btnDownloadJpg.setAttribute('download', `can-catch-score-${currentJpgScore}.jpg`);
    }
    el.jpgModal.classList.remove('hidden');
  }

  function closeJpgModal() {
    if (el.jpgModal) el.jpgModal.classList.add('hidden');
  }

  function bindEvents() {
    if (el.btnCloseWardrobe) {
      el.btnCloseWardrobe.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        closeWardrobe();
      });
    }
    if (el.wardrobeTabHead) {
      el.wardrobeTabHead.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        wardrobeTab = 'headwear';
        selectedCategory = 'headwear';
        const st = GameStorage.getState();
        selectedItemId = getActiveLoadout(st).accessory || GameStorage.ACCESSORIES[0].id;
        renderWardrobe();
      });
    }
    if (el.wardrobeTabOutfit) {
      el.wardrobeTabOutfit.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        wardrobeTab = 'outfit';
        selectedCategory = 'outfit';
        const st = GameStorage.getState();
        selectedItemId = getActiveLoadout(st).outfit || GameStorage.OUTFITS[0].id;
        renderWardrobe();
      });
    }
    if (el.wardrobeTabWings) {
      el.wardrobeTabWings.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        wardrobeTab = 'wings';
        selectedCategory = 'wings';
        const st = GameStorage.getState();
        const wList = GameStorage.WINGS || [];
        selectedItemId = getActiveLoadout(st).wings || (wList[0] && wList[0].id);
        renderWardrobe();
      });
    }
    if (el.unequipHead) {
      el.unequipHead.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        const res = GameStorage.equipAccessory(null);
        if (res && res.ok === false) {
          const st = GameStorage.getState();
          toast(i18nT('toast_rest_lock_head', { cat: i18nCatName(st.selectedCat, '貓咪') }), 2000);
          return;
        }
        renderWardrobe();
        notifyChange();
      });
    }
    if (el.unequipOutfit) {
      el.unequipOutfit.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        const res = GameStorage.equipOutfit(null);
        if (res && res.ok === false) {
          const st = GameStorage.getState();
          toast(i18nT('toast_rest_lock_outfit', { cat: i18nCatName(st.selectedCat, '貓咪') }), 2000);
          return;
        }
        renderWardrobe();
        notifyChange();
      });
    }
    if (el.unequipWings) {
      el.unequipWings.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        const res = GameStorage.equipWings ? GameStorage.equipWings(null) : { ok: true };
        if (res && res.ok === false) {
          const st = GameStorage.getState();
          toast(i18nT('toast_rest_lock_wings', { cat: i18nCatName(st.selectedCat, '貓咪') }), 2000);
          return;
        }
        renderWardrobe();
        notifyChange();
      });
    }
    if (el.btnWardrobeGachaHome) {
      el.btnWardrobeGachaHome.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        openGacha('wardrobe');
      });
    }
    if (el.btnInspectorEquip) {
      el.btnInspectorEquip.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        const item = GameStorage.getCosmeticById(selectedCategory, selectedItemId);
        if (!item) return;
        const itemName = i18nCosmetic(item).name;
        const st = GameStorage.getState();
        const ld = getActiveLoadout(st);
        const isOut = item.category === 'outfit';
        const isWing = item.category === 'wings';
        const cur = isOut ? ld.outfit : (isWing ? ld.wings : ld.accessory);
        const next = cur === item.id ? null : item.id;
        const res = GameStorage.equipCosmetic
          ? GameStorage.equipCosmetic(item.category, next)
          : (isOut ? GameStorage.equipOutfit(next) : (isWing && GameStorage.equipWings ? GameStorage.equipWings(next) : GameStorage.equipAccessory(next)));
        if (res && res.ok === false) {
          const lockName = res.lockedByCat ? i18nCatName(res.lockedByCat, '貓咪') : '';
          toast(
            res.reason === 'worn_by_resting_cat'
              ? i18nT('toast_rest_lock_unequip_item', { cat: lockName, name: itemName })
              : i18nT('toast_rest_lock_unequip_any', { cat: lockName }),
            2200
          );
          renderWardrobe();
          return;
        }
        renderWardrobe();
        notifyChange();
        if (res && res.transferredFrom) {
          toast(i18nT('toast_transferred', { cat: i18nCatName(res.transferredFrom), name: itemName }), 1800);
        } else {
          toast(next ? i18nT('toast_equipped', { name: itemName }) : i18nT('toast_unequipped'), 1400);
        }
      });
    }
    if (el.btnInspectorUpgrade) {
      el.btnInspectorUpgrade.addEventListener('click', () => {
        RetroAudio.unlock();
        const res = GameStorage.upgradeCosmetic(selectedCategory, selectedItemId);
        if (res.ok) {
          if (RetroAudio.playLevelUp) RetroAudio.playLevelUp();
          else RetroAudio.playUnlock();
          sparkleFlashTimer = 0.7;
          if (el.wardrobeSparkle) {
            el.wardrobeSparkle.classList.remove('hidden');
            el.wardrobeSparkle.textContent = `✨ LV.${res.newLevel}!`;
          }
          renderWardrobe();
          notifyChange();
          toast(
            res.unlockedMasterTitle
              ? i18nT('toast_master_title')
              : i18nT('toast_upgraded', { name: i18nCosmetic(res.item).name, lv: res.newLevel }),
            res.unlockedMasterTitle ? 3200 : 2000
          );
        } else if (res.reason === 'insufficient') {
          RetroAudio.playClick();
          toast(i18nT('toast_fish_short', { missing: res.missing }), 2000);
        }
      });
    }

    // Gacha modal controls
    if (el.btnCloseGacha) {
      el.btnCloseGacha.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        closeGacha(false);
      });
    }
    if (el.btnGachaReturn) {
      el.btnGachaReturn.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        closeGacha(false);
      });
    }
    if (el.btnGachaSingle) el.btnGachaSingle.addEventListener('click', () => startGachaPull(1));
    if (el.btnGachaMulti) el.btnGachaMulti.addEventListener('click', () => startGachaPull(5));
    if (el.btnGachaAgainSingle) el.btnGachaAgainSingle.addEventListener('click', () => startGachaPull(1));
    if (el.btnGachaAgainMulti) el.btnGachaAgainMulti.addEventListener('click', () => startGachaPull(5));
    if (el.gachaSpinStage) {
      el.gachaSpinStage.addEventListener('click', () => {
        if (gachaStage === 'spin') finishGachaReveal();
      });
    }
    if (el.btnGachaEquipNow) {
      el.btnGachaEquipNow.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        if (lastGachaResult && lastGachaResult.results && lastGachaResult.results[0]) {
          const item = lastGachaResult.results[0].item;
          const itemName = i18nCosmetic(item).name;
          const res = GameStorage.equipCosmetic
            ? GameStorage.equipCosmetic(item.category, item.id)
            : (item.category === 'outfit' ? GameStorage.equipOutfit(item.id) : (item.category === 'wings' && GameStorage.equipWings ? GameStorage.equipWings(item.id) : GameStorage.equipAccessory(item.id)));
          if (res && res.ok === false) {
            const lockName = res.lockedByCat ? i18nCatName(res.lockedByCat) : '';
            toast(lockName ? i18nT('toast_rest_lock_item', { cat: lockName, name: itemName }) : i18nT('toast_rest_lock_generic'), 2200);
            return;
          }
          notifyChange();
          if (res && res.transferredFrom) {
            toast(i18nT('toast_transferred', { cat: i18nCatName(res.transferredFrom), name: itemName }), 1800);
          } else {
            toast(i18nT('toast_equipped', { name: itemName }), 1600);
          }
        }
      });
    }
    if (el.btnGachaOpenWardrobe) {
      el.btnGachaOpenWardrobe.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        const first = lastGachaResult && lastGachaResult.results && lastGachaResult.results[0];
        openWardrobe(first ? first.item.category : 'headwear');
      });
    }
    if (el.btnGachaCompleteWardrobe) {
      el.btnGachaCompleteWardrobe.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        closeGacha(true);
        openWardrobe('headwear');
      });
    }
    if (el.btnGachaCompleteClose) {
      el.btnGachaCompleteClose.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        closeGacha(false);
      });
    }

    // JPG preview modal controls
    if (el.btnCloseJpg) {
      el.btnCloseJpg.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        closeJpgModal();
      });
    }
    if (el.btnDownloadJpg) {
      el.btnDownloadJpg.addEventListener('click', () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        toast(i18nT('toast_jpg_start'), 1800);
      });
    }
    if (el.btnNativeShareJpg) {
      el.btnNativeShareJpg.addEventListener('click', async () => {
        RetroAudio.unlock();
        RetroAudio.playClick();
        if (!currentJpgDataUrl) return;
        trackEvent('share_jpg_native', { score: currentJpgScore || 0 });
        try {
          const blob = dataUrlToBlob(currentJpgDataUrl);
          const file = new File([blob], `can-catch-score-${currentJpgScore}.jpg`, { type: 'image/jpeg' });
          if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
            await navigator.share({
              files: [file],
              title: i18nT('app_name'),
              text: i18nT('share_native_text', { score: currentJpgScore })
            });
            return;
          }
        } catch (_e) {}
        if (el.btnDownloadJpg) {
          try { el.btnDownloadJpg.click(); } catch (_err) {}
        }
        toast(i18nT('toast_jpg_done'), 2000);
      });
    }
  }

  let lastTickDraw = 0;

  function tick(animTime) {
    lastAnimTime = animTime || 0;
    if (!wardrobeOpen && !gachaOpen) return;
    if (lastAnimTime - lastTickDraw < 0.05 && lastTickDraw !== 0) return;
    const dt = lastTickDraw === 0 ? 0.05 : Math.min(0.2, lastAnimTime - lastTickDraw);
    lastTickDraw = lastAnimTime;
    if (wardrobeOpen) {
      showcasePoseAcc += dt;
      if (showcasePoseAcc >= 0.45) {
        showcasePoseAcc = 0;
        showcasePoseToggle = 1 - showcasePoseToggle;
      }
      drawShowcaseCat(lastAnimTime);
      if (sparkleFlashTimer > 0) {
        sparkleFlashTimer -= dt;
        if (sparkleFlashTimer <= 0 && el.wardrobeSparkle) {
          el.wardrobeSparkle.classList.add('hidden');
        }
      }
    }
    if (gachaOpen) {
      if (gachaStage === 'idle') {
        drawGachaCapsule(el.gachaCapsuleCanvas, 'SR', 0, lastAnimTime);
      } else if (gachaStage === 'spin') {
        const best = lastGachaResult && lastGachaResult.results ? getBestRarity(lastGachaResult.results) : 'R';
        drawGachaCapsule(el.gachaSpinCanvas, best, 6, lastAnimTime);
      }
    }
  }

  function refreshLanguage() {
    if (wardrobeOpen) renderWardrobe();
    if (gachaOpen) {
      updateGachaHeader();
      if (gachaStage === 'reveal') finishGachaReveal();
      else if (gachaStage === 'spin' && el.gachaSpinLabel) {
        const best = lastGachaResult && lastGachaResult.results ? getBestRarity(lastGachaResult.results) : 'R';
        el.gachaSpinLabel.textContent = best === 'SSR'
          ? i18nT('gacha_spin_ssr')
          : (best === 'SR' ? i18nT('gacha_spin_sr') : i18nT('gacha_spin_r'));
      }
    }
    if (el.jpgModal && el.jpgModal.classList && !el.jpgModal.classList.contains('hidden') && currentJpgSummary) {
      openShareJpgModal(currentJpgSummary);
    }
  }

  function init(config) {
    opts = { ...opts, ...(config || {}) };
    cacheDom();
    bindEvents();
  }

  global.CosmeticsUI = {
    init,
    tick,
    refreshLanguage,
    openWardrobe,
    closeWardrobe,
    renderWardrobe,
    openGacha,
    closeGacha,
    generateShareJpg,
    openShareJpgModal,
    closeJpgModal
  };
})(typeof window !== 'undefined' ? window : globalThis);
