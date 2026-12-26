/* ==========================================================================
   罐罐大作戰 / Gold Can Chaos! v35 — Bilingual i18n Module
   - Traditional Chinese (Standard Written Chinese / 繁體書面語)
   - English (Gold Can Chaos! / Pudding, Fluffy, Mochi, Coal, Snowball)
   - Resolution order: ?lang=en|zh -> localStorage['can_catch_lang'] -> 'zh'
   ========================================================================== */
(function (global) {
  'use strict';

  const LANG_STORAGE_KEY = 'can_catch_lang';
  const listeners = [];

  function normalizeLang(val) {
    if (!val) return '';
    const s = String(val).trim().toLowerCase();
    if (s.startsWith('en')) return 'en';
    if (s.startsWith('zh')) return 'zh';
    return '';
  }

  function detectInitialLang() {
    try {
      if (global.location && global.location.search) {
        const sp = new URLSearchParams(global.location.search);
        const q = normalizeLang(sp.get('lang'));
        if (q) return q;
      }
    } catch (_e) {}
    try {
      if (global.localStorage) {
        const saved = normalizeLang(global.localStorage.getItem(LANG_STORAGE_KEY));
        if (saved) return saved;
      }
    } catch (_e) {}
    return 'zh';
  }

  let currentLang = detectInitialLang();

  const LEVEL_TIERS = {
    zh: ['', '基礎像素款式', '鑲金飾邊＋寶石胸針', '皇家彩帶＋星芒盛裝'],
    en: ['', 'Classic Pixel Style', 'Gold Trim + Gem Brooch', 'Royal Ribbon + Starlight']
  };

  const CATS = {
    milo: {
      zh: {
        name: '布丁',
        breed: '橘貓',
        passive: '開局敏捷・Combo +0.5×（越吃越圓分 3 段變慢）',
        shopPerk: '開局敏捷・Combo +0.5×・COMBO 暴走 ×2.5',
        shopTradeoff: '越吃越圓會分 3 段變慢（發動 COMBO 即刻回速）',
        turboName: '閃電暴走 ×2.5！',
        turboShort: '⚡ 閃電暴走'
      },
      en: {
        name: 'Pudding',
        breed: 'Orange Tabby',
        passive: 'Agile start・Combo +0.5× (gets chubby & slows in 3 stages)',
        shopPerk: 'Agile start・Combo +0.5×・COMBO Rush ×2.5',
        shopTradeoff: 'Slows in 3 chubby stages (COMBO resets speed)',
        turboName: 'Lightning Rush ×2.5!',
        turboShort: '⚡ Lightning Rush'
      }
    },
    maine: {
      zh: {
        name: '毛毛',
        breed: '長毛灰色英短',
        passive: '接食 +35%・50% 免疫大小陷阱（免疫後需多 1 金罐）',
        shopPerk: '接食 +35%・50% 免疫大小陷阱・負面減半',
        shopTradeoff: '每次免疫後，儲滿 COMBO 需多 1 金罐（上限 6）',
        turboName: '貓王咆哮清場！',
        turboShort: '⚡ 貓王咆哮'
      },
      en: {
        name: 'Fluffy',
        breed: 'Grey Longhair',
        passive: 'Catch +35%・50% trap immunity (+1 Gold Can per block)',
        shopPerk: 'Catch +35%・50% trap immunity・half debuff',
        shopTradeoff: 'Each block adds +1 Gold Can for COMBO (max 6)',
        turboName: 'Lion Roar Clear!',
        turboShort: '⚡ Lion Roar'
      }
    },
    munchkin: {
      zh: {
        name: '麻糬',
        breed: '三色花貓',
        passive: '近身陷阱 35% 變金罐即吃（短腳較慢・中陷阱 35% 扣 1.5 心）',
        shopPerk: '近身陷阱 35% 變金罐即吃，極速儲存 COMBO',
        shopTradeoff: '短腳步速較悠閒，直接中陷阱 35% 多扣半顆心',
        turboName: '彈力滾滾球！',
        turboShort: '⚡ 彈力滾球'
      },
      en: {
        name: 'Mochi',
        breed: 'Calico Munchkin',
        passive: '35% turns close traps to Gold Cans (slow; 35% -1.5 HP)',
        shopPerk: '35% turns nearby traps into instant Gold Cans',
        shopTradeoff: 'Short-leg pace; direct hits have 35% +0.5 HP penalty',
        turboName: 'Bouncy Roll!',
        turboShort: '⚡ Bouncy Roll'
      }
    },
    shadow: {
      zh: {
        name: '煤球',
        breed: '幸運黑貓',
        passive: '2 金罐自動 COMBO・3 分身＋22% 閃避（分身中陷阱即斷）',
        shopPerk: '2 金罐自動 COMBO・3 分身接食＋22% 閃避',
        shopTradeoff: '分身範圍較闊，任一分身觸碰陷阱會提早結束 COMBO',
        turboName: '暗影分身！',
        turboShort: '⚡ 暗影分身'
      },
      en: {
        name: 'Coal',
        breed: 'Lucky Black Cat',
        passive: 'Auto COMBO in 2 Gold Cans・3 clones + 22% dodge',
        shopPerk: 'Auto COMBO in 2 Gold Cans・3 clones + 22% dodge',
        shopTradeoff: 'Wide clone hitbox; any hit ends COMBO early',
        turboName: 'Shadow Clones!',
        turboShort: '⚡ Shadow Clones'
      }
    },
    luna: {
      zh: {
        name: '雪球',
        breed: '灰白虎斑美短',
        passive: '全場最快・COMBO ×1.25 吸零食（會氣喘・大陷阱需 PUSH）',
        shopPerk: '全場最快・COMBO 得分 ×1.25＋黑洞全場吸零食',
        shopTradeoff: '連續衝刺會氣喘休息；COMBO 吸來較快大陷阱需 PUSH',
        turboName: '黑洞大吸力 ×1.25！',
        turboShort: '⚡ 黑洞吸力 ×1.25'
      },
      en: {
        name: 'Snowball',
        breed: 'Silver Tabby',
        passive: 'Fastest・COMBO ×1.25 snack magnet (pants; PUSH giant traps)',
        shopPerk: 'Fastest・COMBO ×1.25 + black-hole snack magnet',
        shopTradeoff: 'Sprinting triggers panting; must PUSH faster giant traps',
        turboName: 'Black Hole ×1.25!',
        turboShort: '⚡ Black Hole ×1.25'
      }
    }
  };

  const COSMETICS = {
    bow: { zh: { name: '粉紅蝴蝶結', desc: '經典可愛千禧蝴蝶結' }, en: { name: 'Pink Bow', desc: 'Classic cute Y2K ribbon bow' } },
    leaf: { zh: { name: '貓草小嫩芽', desc: '活力滿滿頭頂貓草芽' }, en: { name: 'Catnip Sprout', desc: 'Fresh lively head sprout' } },
    beret: { zh: { name: '畫家貝雷帽', desc: '文青紅白奶油貝雷帽' }, en: { name: 'Painter Beret', desc: 'Cozy red and cream beret' } },
    flower: { zh: { name: '小雛菊花飾', desc: '春日清新白色小雛菊' }, en: { name: 'Daisy Clip', desc: 'Fresh spring white daisy' } },
    headphones: { zh: { name: 'Y2K 潮流耳機', desc: '電光藍粉復古耳機' }, en: { name: 'Y2K Headphones', desc: 'Retro electric blue-pink set' } },
    crown: { zh: { name: '小皇冠', desc: '鑲滿寶石的主子皇冠' }, en: { name: 'Mini Crown', desc: 'Jewel-studded royal crown' } },
    shades: { zh: { name: 'Y2K 像素墨鏡', desc: '超帥氣閃綠反光墨鏡' }, en: { name: 'Pixel Shades', desc: 'Glossy lime-tint Y2K sunglasses' } },
    witch: { zh: { name: '星夜魔法帽', desc: '紫色星空魔法師尖帽' }, en: { name: 'Starlight Hat', desc: 'Purple starry wizard hat' } },
    halo: { zh: { name: '聖潔天使光環', desc: '散發柔和聖光的雙翼環' }, en: { name: 'Angel Halo', desc: 'Radiant winged halo' } },
    tiara: { zh: { name: '星空鑽石后冠', desc: '稜彩鑽石頂級皇室后冠' }, en: { name: 'Starlight Tiara', desc: 'Prismatic royal diamond tiara' } },
    sailor: { zh: { name: '粉紅水手服', desc: '經典粉白水手領制服' }, en: { name: 'Pink Sailor Top', desc: 'Classic pink-white sailor collar' } },
    scarf: { zh: { name: '保暖圍巾', desc: '紅白條紋冬日針織圍巾' }, en: { name: 'Cozy Scarf', desc: 'Red-white striped knit scarf' } },
    apron: { zh: { name: '薄荷咖啡圍裙', desc: '愛心點綴咖啡廳圍裙' }, en: { name: 'Mint Cafe Apron', desc: 'Cute heart-patch cafe apron' } },
    overalls: { zh: { name: '牛仔吊帶褲', desc: '金鈕扣醒目工裝吊帶褲' }, en: { name: 'Denim Overalls', desc: 'Gold-button denim overalls' } },
    bell: { zh: { name: '開運金鈴鐺', desc: '紅繩配響亮好運大鈴鐺' }, en: { name: 'Lucky Gold Bell', desc: 'Red cord with shiny lucky bell' } },
    cape: { zh: { name: '超人披風', desc: '珊瑚紅飛揚英雄披風' }, en: { name: 'Hero Cape', desc: 'Flowing coral superhero cape' } },
    hoodie: { zh: { name: 'Y2K 潮流衛衣', desc: '霧藍紫星星街頭衛衣' }, en: { name: 'Y2K Hoodie', desc: 'Periwinkle starry street hoodie' } },
    kimono: { zh: { name: '櫻花和服', desc: '粉櫻金腰帶祭典浴衣' }, en: { name: 'Sakura Kimono', desc: 'Sakura print with gold obi' } },
    angel: { zh: { name: '聖潔天使禮服', desc: '蓬鬆發光冰藍羽毛禮服' }, en: { name: 'Angel Dress', desc: 'Glowing ice-blue feather gown' } },
    galaxy: { zh: { name: '銀河偶像戰衣', desc: '閃亮亮星塵千禧舞台戰衣' }, en: { name: 'Galaxy Idol Fit', desc: 'Sparkling stardust stage outfit' } },
    seraph_wings: { zh: { name: '熾天使光翼', desc: '純白金邊神聖光翼，並附帶星光光環' }, en: { name: 'Seraph Wings', desc: 'Sacred white-gold glowing wings' } },
    demon_wings: { zh: { name: '暗夜幻彩魔翼', desc: '紫金暗夜魔翼，散發幻彩星光' }, en: { name: 'Night Prism Wings', desc: 'Violet-gold prism demon wings' } }
  };

  const TOYS = {
    catnip: {
      zh: { name: '貓草', badge: '1次消耗', skillName: '直線淨化', desc: '清除貓咪正上方最近的陷阱（每局 1 次）' },
      en: { name: 'Catnip', badge: '1 Use', skillName: 'Line Purge', desc: 'Clears the nearest trap directly above (1/round)' }
    },
    silvervine: {
      zh: { name: '木天蓼', badge: '3次消耗', skillName: '召喚金罐頭', desc: '立即掉落 3 個金罐頭（每局 1 次）' },
      en: { name: 'Silvervine', badge: '3 Uses', skillName: 'Gold Can Drop', desc: 'Instantly drops 3 Gold Cans (1/round)' }
    },
    teaser: {
      zh: { name: '逗貓棒', badge: '永久持有', skillName: '隨時 COMBO', desc: '隨時發動 COMBO TIME（冷卻 28 秒）' },
      en: { name: 'Cat Teaser', badge: 'Permanent', skillName: 'Instant COMBO', desc: 'Trigger COMBO TIME anytime (28s CD)' }
    }
  };

  const TITLES = {
    combo_50: { zh: { name: '連擊新星', desc: '單局達成 50 Combo' }, en: { name: 'Combo Rookie', desc: 'Reach 50 Combo in one run' } },
    combo_200: { zh: { name: '連擊狂魔 200+', desc: '單局突破 200 Combo' }, en: { name: 'Combo Maniac 200+', desc: 'Pass 200 Combo in one run' } },
    combo_400: { zh: { name: '神級連擊王 400+', desc: '單局突破 400 Combo' }, en: { name: 'Combo God 400+', desc: 'Pass 400 Combo in one run' } },
    trap_10: { zh: { name: '陷阱吸塵機', desc: '累積踩中陷阱 10 次' }, en: { name: 'Trap Magnet', desc: 'Hit 10 traps total' } },
    trap_30: { zh: { name: '專業踩雷大王', desc: '累積踩中陷阱 30 次' }, en: { name: 'Trap Specialist', desc: 'Hit 30 traps total' } },
    trap_60: { zh: { name: '洋蔥終極品鑑師', desc: '累積踩中陷阱 60 次' }, en: { name: 'Onion Connoisseur', desc: 'Hit 60 traps total' } },
    trap_round_3: { zh: { name: '一局吃滿三連雷', desc: '單局踩中 3 次陷阱出局' }, en: { name: 'Triple Oops', desc: 'Hit 3 traps in a single run' } },
    survive_60: { zh: { name: '一分鐘倖存貓', desc: '單局堅持滿 60 秒' }, en: { name: '60s Survivor', desc: 'Survive 60 seconds in one run' } },
    survive_120: { zh: { name: '不死九命神貓', desc: '單局堅持滿 120 秒' }, en: { name: 'Nine-Lives Legend', desc: 'Survive 120 seconds in one run' } },
    score_1500: { zh: { name: '黃金罐頭大富翁', desc: '單局獲得 1500 分' }, en: { name: 'Gold Can Tycoon', desc: 'Score 1500 in a single run' } },
    all_maxed: { zh: { name: '爆機王', desc: '收齊全部貓咪、玩具與外觀，並全部升至 LV.3' }, en: { name: 'Completionist King', desc: 'Own every cat, toy & LV.3 cosmetic' } }
  };

  const BADGES = {
    chickenStreak10: { zh: '連中 10 塊雞肉乾', en: 'Catch 10 Jerky in a row' },
    score400: { zh: '單局達到 400 分', en: 'Score 400 in one run' },
    gamesPlayed5: { zh: '累積遊玩 5 局', en: 'Play 5 rounds total' }
  };

  const RANKS = {
    r1: { zh: '見習鏟屎官', en: 'Rookie Feeder' },
    r2: { zh: '合格罐頭官', en: 'Snack Steward' },
    r3: { zh: '御前試膳官', en: 'Royal Taster' },
    r4: { zh: '傳說級世一貓奴', en: 'Legendary Cat Servant' }
  };

  const MOODS = {
    milo_chicken: { zh: '布丁：雞肉乾 ×1.5', en: 'Pudding: Jerky ×1.5' },
    luna_salmon: { zh: '雪球：三文魚 ×1.5', en: 'Snowball: Salmon ×1.5' },
    shadow_golden: { zh: '煤球：金罐機率 UP', en: 'Coal: Gold Can Rate UP' },
    munchkin_all: { zh: '麻糬：全零食 +20%', en: 'Mochi: All Snacks +20%' },
    maine_rush: { zh: '毛毛：Turbo +1.2s', en: 'Fluffy: Turbo +1.2s' },
    all_fever: { zh: '全員：Fever 門檻 ×8', en: 'All: Fever at ×8' },
    speed_bonus: { zh: '全員：快零食額外 +50% 分', en: 'All: Fast Snack +50%' },
    turbo_boost: { zh: '全員：金罐充能 +25%', en: 'All: Gold Can Charge +25%' },
    combo_party: { zh: '全員：Combo +1.2s', en: 'All: Combo +1.2s' },
    lucky_fish: { zh: '全員：結算 +3 小魚乾', en: 'All: +3 Fish on Clear' }
  };

  const MILO_FAT_LABELS = {
    zh: ['1段微胖', '2段圓滾滾', '3段巨胖'],
    en: ['Chubby Lv.1', 'Round Lv.2', 'Mega Chubby']
  };

  const INTRO_STEPS = [
    {
      zh: {
        stepLabel: '教學 1/8', name: '🍗 零食計分', prompt: '接住掉落的零食！',
        explain: '雞肉乾 +10｜三文魚 +20',
        explainLines: [{ text: '雞肉乾 +10｜三文魚 +20' }, { text: '掉越快分數越高！', tone: 'gold' }],
        tag: '👆 接住!'
      },
      en: {
        stepLabel: 'Step 1/8', name: '🍗 Snack Points', prompt: 'Catch falling snacks!',
        explain: 'Jerky +10 | Salmon +20',
        explainLines: [{ text: 'Jerky +10 | Salmon +20' }, { text: 'Faster drops score more!', tone: 'gold' }],
        tag: '👆 Catch!'
      }
    },
    {
      zh: {
        stepLabel: '教學 2/8', name: '🧅 洋蔥陷阱', prompt: '接住 🧅 洋蔥！', demoHint: '暈眩 2 秒',
        explain: '暈眩 2 秒｜愛心 -1',
        explainLines: [{ text: '暈眩 2 秒' }, { heartDelta: '-1' }],
        tag: '👆 接住!'
      },
      en: {
        stepLabel: 'Step 2/8', name: '🧅 Onion Trap', prompt: 'Catch 🧅 Onion!', demoHint: 'Stun 2s',
        explain: 'Stun 2s | HP -1',
        explainLines: [{ text: 'Stun 2s' }, { heartDelta: '-1' }],
        tag: '👆 Catch!'
      }
    },
    {
      zh: {
        stepLabel: '教學 3/8', name: '🍫 反向巧克力', prompt: '接住 🍫 巧克力！', demoHint: '左右反向 2 秒',
        explain: '左右反向 2 秒｜愛心 -1',
        explainLines: [{ text: '左右反向 2 秒' }, { heartDelta: '-1' }],
        tag: '👆 接住!'
      },
      en: {
        stepLabel: 'Step 3/8', name: '🍫 Reverse Choco', prompt: 'Catch 🍫 Chocolate!', demoHint: 'Reverse 2s',
        explain: 'Controls reverse 2s | HP -1',
        explainLines: [{ text: 'Controls reverse 2s' }, { heartDelta: '-1' }],
        tag: '👆 Catch!'
      }
    },
    {
      zh: {
        stepLabel: '教學 4/8', name: '🟣 毛球陷阱', prompt: '接住 🟣 毛球！', demoHint: '減速 2 秒',
        explain: '減速 2 秒｜愛心 -1',
        explainLines: [{ text: '減速 2 秒' }, { heartDelta: '-1' }],
        tag: '👆 接住!'
      },
      en: {
        stepLabel: 'Step 4/8', name: '🟣 Hairball Trap', prompt: 'Catch 🟣 Hairball!', demoHint: 'Slow 2s',
        explain: 'Slow 2s | HP -1',
        explainLines: [{ text: 'Slow 2s' }, { heartDelta: '-1' }],
        tag: '👆 Catch!'
      }
    },
    {
      zh: {
        stepLabel: '教學 5/8', name: '🥫 金罐頭', prompt: '接住左右移動的 🥫 金罐頭！',
        explain: '集滿 3 個金罐頭 ➔ 充滿 Turbo！',
        explainLines: [{ text: '集滿 3 個金罐頭 ➔ 充滿 Turbo！', tone: 'gold' }, { text: '能量飛入右側 ⚡ 能量條' }],
        tag: '👆 接住!'
      },
      en: {
        stepLabel: 'Step 5/8', name: '🥫 Gold Can', prompt: 'Catch the moving 🥫 Gold Can!',
        explain: 'Collect 3 Gold Cans ➔ Turbo Ready!',
        explainLines: [{ text: '3 Gold Cans ➔ Turbo Ready!', tone: 'gold' }, { text: 'Energy flies to the right ⚡ bar' }],
        tag: '👆 Catch!'
      }
    },
    {
      zh: {
        stepLabel: '教學 6/8', name: '☠️ 壞罐頭', prompt: '接住 ☠️ 壞罐頭！', demoHint: '倒扣 1 罐 Turbo 能量｜愛心 -1',
        explain: '倒扣 1 個金罐頭的 Turbo｜愛心 -1',
        explainLines: [{ text: '倒扣 1 罐已儲存的 ⚡ Turbo 能量', tone: 'danger' }, { heartDelta: '-1' }],
        tag: '👆 接住!'
      },
      en: {
        stepLabel: 'Step 6/8', name: '☠️ Bad Can', prompt: 'Catch ☠️ Bad Can!', demoHint: 'Drains 1 Gold Can | HP -1',
        explain: 'Drains 1 Gold Can of Turbo | HP -1',
        explainLines: [{ text: 'Drains 1 charged ⚡ Gold Can', tone: 'danger' }, { heartDelta: '-1' }],
        tag: '👆 Catch!'
      }
    },
    {
      zh: {
        stepLabel: '教學 7/8', name: '⚡ COMBO TIME', prompt: '已補滿 Turbo！點擊正中央 ⚡ 發動 COMBO！',
        explain: '零食大雨＋分數暴增',
        explainLines: [{ text: '零食大雨＋分數暴增' }, { text: '撞上 3 倍大陷阱立即結束！', tone: 'danger' }],
        tag: ''
      },
      en: {
        stepLabel: 'Step 7/8', name: '⚡ COMBO TIME', prompt: 'Turbo Full! Tap center ⚡ for COMBO!',
        explain: 'Snack Rain + Score Surge',
        explainLines: [{ text: 'Snack Rain + Score Surge' }, { text: 'Giant 3× trap ends COMBO!', tone: 'danger' }],
        tag: ''
      }
    },
    {
      zh: {
        stepLabel: '教學 8/8', name: '✨ 貓咪被動技能', prompt: '接住掉落的零食！',
        explain: '每隻貓都有專屬被動｜愛心歸零即 Game Over！',
        explainLines: [{ text: '每隻貓都有專屬被動' }, { heartDelta: '歸零即 Game Over！' }],
        tag: ''
      },
      en: {
        stepLabel: 'Step 8/8', name: '✨ Cat Passives', prompt: 'Keep catching snacks!',
        explain: 'Each cat has a unique passive | 0 HP = Game Over!',
        explainLines: [{ text: 'Unique passive per cat' }, { heartDelta: '0 HP = Game Over!' }],
        tag: ''
      }
    }
  ];

  const HOME_GUIDE_STEPS = [
    {
      zh: { title: '🐱 更多貓咪品種（購買貓咪）', desc: '用小魚乾收買 5 隻不同品種的貓咪（布丁、毛毛、麻糬、煤球、雪球），每隻都有專屬被動與 COMBO 絕招！' },
      en: { title: '🐱 Cat Shop (5 Breeds)', desc: 'Unlock 5 unique cats (Pudding, Fluffy, Mochi, Coal, Snowball), each with its own passive & COMBO skill!' }
    },
    {
      zh: { title: '🧶 貓玩具', desc: '購買貓草、木天蓼或永久逗貓棒，裝備後即可在遊戲左側點擊按鈕發動主動技能！' },
      en: { title: '🧶 Cat Toys', desc: 'Buy Catnip, Silvervine, or permanent Cat Teaser. Equip one to trigger its active skill in-game!' }
    },
    {
      zh: { title: '🎰 扭蛋機', desc: '用小魚乾抽取 R / SR / SSR 頭飾、服裝與背翼，重複獲得會自動升級，滿 15 抽必中 SSR！' },
      en: { title: '🎰 Gacha Machine', desc: 'Roll R / SR / SSR headwear, outfits & wings with fish. Dupes auto-upgrade; guaranteed SSR in 15 pulls!' }
    },
    {
      zh: { title: '更換外觀', desc: '自由搭配頭飾、服裝與背翼，升至 LV.3 解鎖超華麗造型，SR / SSR 並附帶實戰技能！' },
      en: { title: 'Wardrobe', desc: 'Mix headwear, outfits & wings. Reach LV.3 for deluxe visuals; SR / SSR items grant real gameplay buffs!' }
    },
    {
      zh: { title: '🐟 餵貓咪吃魚乾', desc: '消耗 10 條魚乾餵主子吃魚乾！主子吃完會開心冒出愛心，並 100% 願意讓你撫摸（心情不好時的安撫好方法）！' },
      en: { title: '🐟 Feed Fish', desc: 'Spend 10 fish to feed your cat! Grants floating hearts and guarantees 100% petting mood!' }
    },
    {
      zh: { title: '✋ 撫摸貓咪互動', desc: '直接點擊主子即可撫摸！心情好會開心「咕嚕咕嚕」；若心情不好會生氣拒絕，記得先餵魚乾安撫再摸！' },
      en: { title: '✋ Pet Your Cat', desc: 'Tap your cat to pet it! Happy cats purr loudly; grumpy cats refuse until you feed them 10 fish.' }
    }
  ];

  const STRINGS = {
    zh: {
      page_title: '罐罐大作戰 | 復古 Y2K 像素手機遊戲',
      app_name: '罐罐大作戰',
      aria_pause: '暫停遊戲',
      title_pause: '暫停',
      aria_help: '介面說明',
      title_help: '介面說明',
      aria_mute: '開關音樂與音效',
      aria_tap_audio: '點擊開啟音樂',
      audio_tap_hint: '🔊 點擊開啟',
      aria_start_screen: '開始畫面',
      title_edit_name: '更改名稱',
      default_player_name: '玩家',
      title_fish: '小魚乾',
      title_high_score: '個人最高分',
      high_score_label: '最高分',
      aria_open_titles: '查看突破稱號',
      title_open_titles: '查看稱號',
      titles_catalog: '稱號圖鑑',
      aria_active_cat: '使用中貓咪',
      aria_wardrobe: '更換外觀',
      wardrobe_btn: '更換外觀',
      aria_feed_cat: '餵貓咪吃魚乾（10 條）',
      feed_btn: '餵魚乾',
      pet_hint_normal: '✋ 摸摸主子',
      pet_hint_grumpy: '💢 先餵魚乾才給摸',
      aria_cat_resting: '貓咪休息中',
      resting_stamp: '休息中',
      resting_sub: '💤 換另一隻貓上場吧',
      aria_pet_cat: '撫摸貓咪',
      aria_home_features: '收買貓咪、貓玩具與扭蛋機',
      cat_shop_btn: '收買貓咪',
      aria_toy_shop: '貓玩具店',
      toy_shop_btn: '貓玩具',
      buy_toy_sub: '購買玩具',
      aria_gacha: '扭蛋機抽外觀',
      gacha_btn: '扭蛋機',
      play_btn: '▶ 開始遊戲',
      aria_home_guide: '主頁功能說明',
      guide_skip: '跳過',
      guide_prev: '◀ 上一步',
      guide_next: '下一步 ▶',
      guide_done: '完成 ✓',
      guide_step_pill: '介面說明 {i}/{n}',
      aria_game_screen: '遊戲畫面',
      low_hp_warn: '⚠️ 剩下最後一顆愛心！',
      passive_sub: '被動觸發',
      intro_start_heading: '開始教學',
      aria_intro_start: '開始教學',
      intro_cue_pill: '🎮 按左右鍵或拖曳貓咪移動',
      aria_survive_time: '生存秒數',
      aria_hp: '生命值',
      intro_continue: '▶ 繼續 ({s}s)',
      intro_continue_game: '▶ 繼續遊戲 ({s}s)',
      intro_step_default: '教學',
      aria_toy_skill: '發動貓玩具主動技能',
      aria_turbo_rail: 'Turbo 能量條',
      aria_turbo_btn: '發動貓咪 Combo Time',
      aria_luna_push: '彈開大陷阱',
      luna_push_timer: '{s}s 彈開!',
      aria_pad: '電子雞左右操作鍵',
      aria_move_left: '向左移動',
      aria_move_right: '向右移動',
      aria_welcome_modal: '輸入玩家名稱',
      aria_close: '關閉',
      welcome_name_placeholder: '輸入你的名字',
      aria_player_name: '玩家姓名',
      name_error: '請輸入你的名字！',
      confirm_btn: '▶ 確認',
      save_btn: '✓ 儲存',
      enter_home_btn: '🏠 進入主頁',
      welcome_intro_banner: '🎉 教學完成！{score} 分 ｜ +{fish}🐟',
      aria_gameover: '遊戲結算',
      gameover_title: '{cat} Game Over',
      hp_zero_pill: '💔 愛心歸零',
      points_unit: '分',
      fish_total: '總數 {n}',
      btn_home_label: '首頁',
      aria_back_menu: '返回主頁',
      btn_replay_label: '再玩一場',
      aria_replay: '再玩一場',
      btn_save_jpg_label: '存圖 JPG',
      aria_save_jpg: '儲存戰績圖片',
      btn_share_label: '分享',
      aria_share_text: '複製挑戰文字',
      btn_kofi: '支持創作者❤️請貓咪吃肉泥',
      modal_cat_shop: '🐱 收買貓咪',
      cat_shop_owned_init: '✓ 已擁有：布丁',
      cat_shop_owned_strip: '✓ 已擁有 {owned}/{total}：{names}',
      cat_shop_owned_strip_rest: '✓ 已擁有 {owned}/{total}：{names}（{rest} 休息中）',
      cat_shop_rest_notice: '💤 {rest} 休息中！請選擇另一隻貓接力上場！',
      perk_tag: '特點',
      tradeoff_tag: '代價',
      btn_resting: '💤 休息中',
      btn_relay_play: '▶ 接力上場',
      btn_in_use: '✓ 使用中',
      btn_switch_cat: '換牠上場',
      toast_switched_cat: '已切換 {cat} 上場！',
      toast_bought_cat: '🎉 已收買 {cat}！',
      toast_missing_fish_cat: '還差 {missing}🐟 才能收買 {cat}',
      toast_master_title: '👑 恭喜解鎖終極稱號「爆機王」！',
      wardrobe_eq_head: '頭飾：{val}',
      wardrobe_eq_outfit: '服裝：{val}',
      wardrobe_eq_wings: '背翼：{val}',
      none_label: '無',
      aria_unequip_head: '卸下頭飾',
      aria_unequip_outfit: '卸下服裝',
      aria_unequip_wings: '卸下背翼',
      pure_cosmetic: '純外觀',
      max_tier_label: '滿級：{tier}',
      next_tier_label: '下一級：{tier}',
      next_blue_hp_locked: 'LV.3 💙+{amt}',
      next_gacha_hint: '從扭蛋獲取',
      next_maxed: '★ 已達滿級',
      next_upgrade_blue: '再升即滿級：💙+{amt}',
      next_lv3_blue: 'LV.3 加 💙+{amt}',
      btn_equip: '✓ 換上',
      btn_unequip: '✕ 卸下',
      btn_rest_cant_unequip: '🔒 休息中無法卸下',
      btn_other_resting: '🔒 {cat}休息中',
      btn_rest_cant_swap: '🔒 休息中無法更換',
      btn_transfer_from: '⇄ 從{cat}換過來',
      inspector_locked_preview: '未解鎖（試戴中）',
      tab_headwear: '頭飾 ({owned}/{total})',
      tab_outfit: '服裝 ({owned}/{total})',
      tab_wings: '背翼 ({owned}/{total})',
      aria_view_cat: '查看貓咪 {cat}{rest}',
      rest_paren: '（休息中）',
      wearer_paren: ' ({cat}穿戴中)',
      unowned_short: '未解鎖',
      aria_gacha_modal: '扭蛋盲盒',
      gacha_pity_ssr: '★ 下一抽必中 SSR!',
      gacha_pity_rem: '保底還差 {rem} 抽',
      gacha_pity_tag: '{rarity} ★ 保底!',
      gacha_hint: '重複自動升級・SR+ 附實戰技能',
      gacha_spin_ssr: '🌈 超級閃光！點擊跳過',
      gacha_spin_sr: '✨ 紫色閃光！點擊跳過',
      gacha_spin_r: '🎁 開箱中…點擊跳過',
      gacha_refund: '🐟 滿級 +{amt}',
      gacha_equip_named: '✓ 換上「{name}」',
      gacha_complete_badge: '👑 22/22 全滿級！',
      gacha_complete_title: '🎉 你已收集齊全所有外觀！',
      gacha_complete_sub: '全部頭飾、服裝與背翼皆已升至 LV.3，快去衣櫃幫主子換新裝！',
      gacha_complete_btn: '前往衣櫃更換外觀',
      btn_return: '返回',
      cat_headwear: '頭飾',
      cat_outfit: '服裝',
      cat_wings: '背翼',
      toast_rest_lock_item: '💤 {cat} 休息中，無法卸下或更換「{name}」！',
      toast_rest_lock_generic: '休息中無法更換外觀！',
      toast_rest_lock_head: '💤 {cat} 休息中，無法卸下頭飾！',
      toast_rest_lock_outfit: '💤 {cat} 休息中，無法卸下服裝！',
      toast_rest_lock_wings: '💤 {cat} 休息中，無法卸下背翼！',
      toast_rest_lock_unequip_item: '💤 {cat} 休息中，無法卸下「{name}」！',
      toast_rest_lock_unequip_any: '💤 {cat} 休息中，無法卸下或更換外觀！',
      toast_transferred: '⇄ 已從{cat}換過來「{name}」！',
      toast_equipped_skill: '已換上「{name}」({skill})',
      toast_equipped: '已換上「{name}」！',
      toast_unequipped: '已卸下',
      toast_upgraded: '「{name}」升至 LV.{lv}！',
      toast_all_maxed_refund: '🎉 全部 22 款外觀已收齊並升至 LV.3！（已退還 {refund}🐟）',
      toast_all_maxed: '🎉 全部 22 款外觀已收齊並升至 LV.3！',
      toast_fish_short: '小魚乾不足！還差 {missing} 條！',
      toast_jpg_start: '開始下載 JPG！',
      toast_jpg_done: '已下載戰績圖！',
      toast_jpg_fail: '產生圖片失敗，請再試一次',
      share_native_text: '我在《罐罐大作戰》獲得了 {score} 分！',
      jpg_new_record: '🎉 新紀錄!',
      jpg_default_look: '原裝可愛貓咪',
      jpg_fish_earned: '+{fish} 小魚乾',
      jpg_challenge_line1: '有膽就來打破我的紀錄！',
      jpg_challenge_line2: '📱 掃描右側 QR Code',
      jpg_challenge_line3: '立即免費開玩！',
      aria_jpg_modal: '戰績 JPG 預覽',
      jpg_img_alt: '罐罐大作戰 戰績圖片',
      jpg_share_btn: '📤 分享',
      aria_pause_modal: '遊戲暫停',
      pause_title: '⏸ 遊戲暫停',
      btn_resume: '▶ 繼續遊戲',
      btn_restart: '↻ 重新開始',
      btn_pause_home: '🏠 返回主頁',
      aria_toy_modal: '貓玩具店',
      toy_modal_title: '🧶 貓玩具店',
      toy_equipped_none: '裝備：無',
      toy_equipped: '裝備：{name}（{uses}）',
      toy_uses_unit: '{n} 次',
      toy_uses_left: '剩 {n} 次',
      toy_owned: '已有',
      toy_buy_btn: '買 {cost}🐟',
      toy_equip_btn: '裝備',
      toy_equipped_btn: '✓ 裝備中',
      toy_hint: '💡 消耗品每局 1 次（用完再買）・逗貓棒冷卻 28 秒',
      toast_toy_bought: '已購買 {name}！',
      toast_toy_stocked: '用完後才能再次購買！',
      toast_toy_empty: '玩具已用完，請回首頁補貨',
      toast_toy_cd: '冷卻中 {s}s',
      toast_toy_combo_active: 'COMBO TIME 進行中',
      toast_toy_limit: '每局限用 1 次',
      toast_toy_no_trap: '正上方沒有陷阱',
      toy_label_used: '已使用',
      toy_label_empty: '已用完',
      aria_titles_modal: '突破稱號',
      titles_modal_title: '🏆 突破稱號',
      stat_max_combo: '最高連擊',
      stat_max_survive: '最長生存',
      stat_total_traps: '累積踩雷',
      master_done: '👑 爆機王已達成！全部貓咪、玩具與外觀 LV.3 皆已解鎖！',
      master_progress: '👑 爆機王進度：貓咪 {c}/{ct}・外觀滿級 {m}/{mt}・玩具 {t}/{tt}',
      title_pin_hint: '{desc}（點擊設為主頁稱號）',
      toast_title_pinned: '已設為主頁稱號「{name}」',
      toast_default: '已複製！',
      toast_feed_short: '小魚乾不足 10 條！',
      bubble_feed_calm: '🐟 好好吃！心情變好了，隨便摸 ♥',
      bubble_feed_happy: '🐟 好好吃！現在隨便摸 ♥',
      bubble_purr_fed: '💕 咕嚕咕嚕～好舒服 ♪',
      bubble_purr: '♪ 咕嚕咕嚕～ ♫',
      bubble_angry_still: '💢 {cat}還在生氣！要先餵魚乾才肯讓摸',
      bubble_angry: '💢 {cat}心情不好！先餵魚乾才肯讓摸',
      toast_welcome_post: '歡迎 {name}！快去抽扭蛋或開局遊玩吧！',
      toast_welcome_hi: '你好 {name}！',
      toast_audio_on: '🔊 已開啟音樂！',
      share_text_copy: '「{player}」使用 {cat} 在《罐罐大作戰》生存了 {sec} 秒，獲得 {score} 分【{rank}】！敢不敢來破我的紀錄：{url}',
      toast_copied: '已複製！快找朋友挑戰吧！',
      toast_copy_fail: '無法複製，請嘗試手動分享',
      sweep_intro_start: '教學開始',
      sweep_intro_start_sub: 'TUTORIAL START',
      sweep_intro_done: '教學完成',
      sweep_intro_done_sub: '+23🐟 教學通關！',
      sweep_live_start: '正式開始',
      sweep_live_start_sub: '3 顆愛心生存挑戰！',
      demo_title_default: '陷阱體驗中',
      demo_text_default: '體驗 2 秒效果！',
      demo_popup_default: '效果 2 秒!',
      demo_onion_title: '洋蔥暈眩中',
      demo_onion_text: '體驗 2 秒無法移動！',
      demo_onion_popup: '暈眩 2 秒 X_X!',
      demo_choco_title: '巧克力反向中',
      demo_choco_text: '體驗 2 秒左右對調！',
      demo_choco_popup: '反向 2 秒 ?!',
      demo_hair_title: '毛球減速中',
      demo_hair_text: '體驗 2 秒移動變慢！',
      demo_hair_popup: '減速 2 秒!',
      demo_badcan_title: '壞罐扣除能量中',
      demo_badcan_text_drained: '看右側！Turbo 倒扣了 1 罐！',
      demo_badcan_text_info: '壞罐會倒扣 1 罐 Turbo 能量！',
      demo_badcan_popup: '☠️ Turbo -1 罐!',
      demo_step_fallback: '陷阱體驗',
      passive_default_skill: '專屬技能',
      passive_shadow_clones: '暗影分身 ×3',
      passive_milo_fat: '貪吃變胖',
      passive_kuro_auto: '雙罐自動 COMBO',
      passive_maine_immune: '厚毛護體',
      passive_shadow_dodge: '暗影閃避',
      passive_luna_suction: '黑洞吸力',
      passive_mochi_gold: '陷阱變金罐',
      banner_combo_time: '🌈 COMBO TIME！避開 3 倍大陷阱！',
      intro_combo_active_text: '零食大雨！注意 3 倍大陷阱！',
      popup_pushed_giant: '💥 PUSH 彈飛大陷阱!',
      popup_teaser_combo: '🪶 逗貓棒 COMBO!',
      popup_catnip_purge: '🌿 貓草淨化!',
      popup_silvervine_drop: '🪵 金罐頭 ×3!',
      toast_turbo_ready: '⚡ 滿氣了！快點擊正中央 TURBO 按鈕！',
      popup_combo_break: 'COMBO ×{n} 中斷!',
      popup_calm: '恢復平靜…',
      dmg_crit_suffix: ' 暴擊',
      dmg_sub_zero: '歸零',
      dmg_sub_blue: '藍心抵傷',
      dmg_sub_left: '剩 {n}',
      dmg_sub_mochi: '麻糬脆皮',
      popup_blue_absorbed: '💙 藍心協助抵擋 -{n}！',
      popup_heal: '❤️ 回復生命 +1！',
      popup_fat_slow: '🍊 變胖減速 -{pct}%!',
      intro_milo_fat_title: '🍊 布丁變胖了！',
      intro_milo_fat_text: '看牠變寬＋移動變慢了！',
      popup_kuro_auto: '⚡ 2罐自動 COMBO!',
      popup_turbo_full: '⚡ TURBO 滿氣!',
      hit_onion: '洋蔥！',
      hit_choco: '巧克力！',
      hit_hairball: '毛球！',
      hit_badcan: '壞罐！',
      popup_combo_ended: '⚡ COMBO TIME 結束！',
      popup_toy_invuln: '🪵 無敵擋下！',
      popup_shield_block: '🛡️ 護盾擋下！',
      popup_maine_immune_max: '🛡️ 厚毛免疫! (已達上限 6 罐)',
      popup_maine_immune_next: '🛡️ 厚毛免疫! 需{n}罐',
      popup_luna_trap_drain: '💥 -{p} (+25%懲罰・⚡-1罐)',
      popup_luna_trap: '💥 -{p} (+25%懲罰!)',
      popup_shadow_dodge: '暗影閃避!',
      popup_badcan_drain: '☠️ 壞罐 -{p} ⚡-1罐',
      popup_badcan_hit: '☠️ 壞罐 -{p}',
      popup_reverse_hit: '?! 反向! -{p}',
      popup_slow_hit: '-{p} 減速!',
      popup_pant: '😮‍💨 氣喘!',
      popup_shield_ready: '🛡️ 護盾就緒!',
      popup_mochi_gold: '✨ 變金罐直接吃下!',
      intro_giant_tag: '⚠️ 3倍大陷阱!',
      canvas_giant_warn: '⚠ 3×大陷阱',
      canvas_reverse: '?! 反向!',
      canvas_pant: '😮‍💨 氣喘!',
      chip_toy_shield: '🪵 木天蓼無敵×1.5 {s}s',
      flyer_toy_shield: '🪵 木天蓼狂喜!',
      chip_toy_slow: '🌿 陷阱減速 {s}s',
      flyer_toy_slow: '🌿 貓草淨化!',
      chip_shield_ready: '🛡️ 護盾就緒',
      flyer_shield_ready: '🛡️ 護盾就緒!',
      chip_reverse: '混亂反向 {s}s',
      flyer_reverse: '?! 混亂反向!',
      chip_stun: '暈眩 {s}s',
      flyer_stun: 'X_X 暈眩中!',
      chip_pant: '氣喘 {s}s',
      flyer_pant: '😮‍💨 氣喘減速!',
      chip_clones: '👤 分身 ×{n}',
      flyer_clones: '👤 暗影分身 ×3!',
      chip_calm: '💧 恢復平靜',
      flyer_calm: '💧 恢復平靜…',
      chip_slow: '毛球減速 {s}s',
      flyer_slow: '毛球減速!',
      flyer_fat: '布丁{label} -{pct}%!',
      chip_maine_immune: '🛡️ 免疫×{n} (需{req}罐)',
      flyer_maine_immune: '厚毛免疫！需 {req} 罐!',
      chip_speed_boost: '🔥 加速 ×{m}',
      flyer_speed_boost: '🔥 掉落速度 ×{m}!',
      banner_diff_up: '⚡ 難度提升！',
      banner_high_speed: '🔥 高速警戒！',
      banner_45s: '🔥 45秒加速！掉落速度 +50%！',
      banner_60s: '👑 一分鐘倖存貓達成！',
      banner_75s: '⚡ 75秒再加速！掉落速度再 +50%！',
      result_player_bonus: '👤 {name} 的戰績（生命+{hp}分）',
      result_player: '👤 {name} 的戰績',
      result_title_unlock: '🏆 新稱號解鎖：{titles}',
      result_fish_with_bonus: '+{earned}（含加成 +{bonus}）',
      result_new_record: '🎉 突破個人紀錄！',
      result_first_record: '🎉 首次創下紀錄！',
      result_tie_record: '追平紀錄！只差 1 分就破紀錄！',
      result_near_miss: '只差 {diff} 分就破紀錄！',
      result_badge_unlocked: '★ 已解鎖：{label}',
      result_badge_label: '徽章：{label}',
      result_all_badges: '🏆 所有徽章已解鎖！',
      skill_blue_hp: '💙 藍心 +{n}',
      skill_shield: '🛡️ 每 {s} 秒補護盾',
      skill_speed: '💨 移速 +{n}%',
      skill_score: '✨ 得分 +{n}%',
      skill_turbo: '⚡ 充能 +{n}%',
      skill_combo_time: '⏱ Combo +{s}s',
      skill_magnet: '🧲 範圍 +{n}%',
      skill_dmg_reduce: '🔰 減傷 {n}%',
      skill_end_fish: '🐟 結算 +{n}'
    },
    en: {
      page_title: 'Gold Can Chaos! | Retro Y2K Pixel Cat Game',
      app_name: 'Gold Can Chaos!',
      aria_pause: 'Pause Game',
      title_pause: 'Pause',
      aria_help: 'UI Guide',
      title_help: 'UI Guide',
      aria_mute: 'Toggle Music & SFX',
      aria_tap_audio: 'Tap to enable audio',
      audio_tap_hint: '🔊 Tap Sound',
      aria_start_screen: 'Home Screen',
      title_edit_name: 'Edit Name',
      default_player_name: 'Player',
      title_fish: 'Fish',
      title_high_score: 'High Score',
      high_score_label: 'BEST',
      aria_open_titles: 'View Titles',
      title_open_titles: 'View Titles',
      titles_catalog: 'Titles',
      aria_active_cat: 'Active Cat',
      aria_wardrobe: 'Wardrobe',
      wardrobe_btn: 'Wardrobe',
      aria_feed_cat: 'Feed Cat (10 Fish)',
      feed_btn: 'Feed',
      pet_hint_normal: '✋ Pet Me',
      pet_hint_grumpy: '💢 Feed Fish First',
      aria_cat_resting: 'Cat is resting',
      resting_stamp: 'RESTING',
      resting_sub: '💤 Pick another cat to play',
      aria_pet_cat: 'Pet Cat',
      aria_home_features: 'Cat Shop, Cat Toys, and Gacha',
      cat_shop_btn: 'Cat Shop',
      aria_toy_shop: 'Cat Toy Shop',
      toy_shop_btn: 'Cat Toys',
      buy_toy_sub: 'Shop Toys',
      aria_gacha: 'Gacha Machine',
      gacha_btn: 'Gacha',
      play_btn: '▶ PLAY',
      aria_home_guide: 'Home UI Guide',
      guide_skip: 'Skip',
      guide_prev: '◀ Prev',
      guide_next: 'Next ▶',
      guide_done: 'Done ✓',
      guide_step_pill: 'UI Guide {i}/{n}',
      aria_game_screen: 'Game Screen',
      low_hp_warn: '⚠️ Last Heart Left!',
      passive_sub: 'PASSIVE TRIGGERED',
      intro_start_heading: 'TUTORIAL',
      aria_intro_start: 'Start Tutorial',
      intro_cue_pill: '🎮 Use arrows or drag cat to move',
      aria_survive_time: 'Survival Time',
      aria_hp: 'Hearts',
      intro_continue: '▶ Next ({s}s)',
      intro_continue_game: '▶ Play Now ({s}s)',
      intro_step_default: 'Tutorial',
      aria_toy_skill: 'Activate Toy Skill',
      aria_turbo_rail: 'Turbo Energy Bar',
      aria_turbo_btn: 'Activate Combo Time',
      aria_luna_push: 'Push Giant Trap Away',
      luna_push_timer: '{s}s PUSH!',
      aria_pad: 'Left and Right Controls',
      aria_move_left: 'Move Left',
      aria_move_right: 'Move Right',
      aria_welcome_modal: 'Enter Player Name',
      aria_close: 'Close',
      welcome_name_placeholder: 'Enter your name',
      aria_player_name: 'Player Name',
      name_error: 'Please enter your name!',
      confirm_btn: '▶ Confirm',
      save_btn: '✓ Save',
      enter_home_btn: '🏠 Home',
      welcome_intro_banner: '🎉 Tutorial Clear! {score} pts | +{fish}🐟',
      aria_gameover: 'Game Over',
      gameover_title: '{cat} Game Over',
      hp_zero_pill: '💔 0 Hearts Left',
      points_unit: 'pts',
      fish_total: 'Total {n}',
      btn_home_label: 'Home',
      aria_back_menu: 'Back to Home',
      btn_replay_label: 'Play Again',
      aria_replay: 'Play Again',
      btn_save_jpg_label: 'Save JPG',
      aria_save_jpg: 'Save Score JPG',
      btn_share_label: 'Share',
      aria_share_text: 'Copy Challenge Text',
      btn_kofi: 'Support ❤️ Buy the Cats a Treat',
      modal_cat_shop: '🐱 Cat Shop',
      cat_shop_owned_init: '✓ Owned: Pudding',
      cat_shop_owned_strip: '✓ Owned {owned}/{total}: {names}',
      cat_shop_owned_strip_rest: '✓ Owned {owned}/{total}: {names} ({rest} resting)',
      cat_shop_rest_notice: '💤 {rest} is resting! Pick another cat to relay!',
      perk_tag: 'Perk',
      tradeoff_tag: 'Trade-off',
      btn_resting: '💤 Resting',
      btn_relay_play: '▶ Relay Play',
      btn_in_use: '✓ Active',
      btn_switch_cat: 'Select',
      toast_switched_cat: 'Switched to {cat}!',
      toast_bought_cat: '🎉 Unlocked {cat}!',
      toast_missing_fish_cat: 'Need {missing} more 🐟 for {cat}',
      toast_master_title: '👑 Unlocked Title: Completionist King!',
      wardrobe_eq_head: 'Head: {val}',
      wardrobe_eq_outfit: 'Outfit: {val}',
      wardrobe_eq_wings: 'Wings: {val}',
      none_label: 'None',
      aria_unequip_head: 'Unequip Headwear',
      aria_unequip_outfit: 'Unequip Outfit',
      aria_unequip_wings: 'Unequip Wings',
      pure_cosmetic: 'Cosmetic Only',
      max_tier_label: 'MAX: {tier}',
      next_tier_label: 'Next: {tier}',
      next_blue_hp_locked: 'LV.3 💙+{amt}',
      next_gacha_hint: 'Pull in Gacha',
      next_maxed: '★ MAX LV',
      next_upgrade_blue: 'Next LV: 💙+{amt}',
      next_lv3_blue: 'LV.3 gives 💙+{amt}',
      btn_equip: '✓ Equip',
      btn_unequip: '✕ Remove',
      btn_rest_cant_unequip: '🔒 Resting (Locked)',
      btn_other_resting: '🔒 {cat} Resting',
      btn_rest_cant_swap: '🔒 Resting (Locked)',
      btn_transfer_from: '⇄ Swap from {cat}',
      inspector_locked_preview: 'Locked (Preview)',
      tab_headwear: 'Head ({owned}/{total})',
      tab_outfit: 'Outfit ({owned}/{total})',
      tab_wings: 'Wings ({owned}/{total})',
      aria_view_cat: 'Preview {cat}{rest}',
      rest_paren: ' (Resting)',
      wearer_paren: ' (on {cat})',
      unowned_short: 'Locked',
      aria_gacha_modal: 'Gacha Machine',
      gacha_pity_ssr: '★ Next Pull: SSR!',
      gacha_pity_rem: 'SSR pity in {rem}',
      gacha_pity_tag: '{rarity} ★ PITY!',
      gacha_hint: 'Dupes upgrade • SR+ grant skills',
      gacha_spin_ssr: '🌈 SSR Glow! Tap to skip',
      gacha_spin_sr: '✨ SR Glow! Tap to skip',
      gacha_spin_r: '🎁 Opening… Tap to skip',
      gacha_refund: '🐟 MAX +{amt}',
      gacha_equip_named: '✓ Equip "{name}"',
      gacha_complete_badge: '👑 22/22 MAXED!',
      gacha_complete_title: '🎉 All Cosmetics Collected!',
      gacha_complete_sub: 'Every headwear, outfit & wing is LV.3! Go dress up your cats!',
      gacha_complete_btn: 'Open Wardrobe',
      btn_return: 'Back',
      cat_headwear: 'Headwear',
      cat_outfit: 'Outfit',
      cat_wings: 'Wings',
      toast_rest_lock_item: '💤 {cat} is resting. Cannot swap "{name}"!',
      toast_rest_lock_generic: 'Resting cats cannot change outfits!',
      toast_rest_lock_head: '💤 {cat} is resting. Cannot remove headwear!',
      toast_rest_lock_outfit: '💤 {cat} is resting. Cannot remove outfit!',
      toast_rest_lock_wings: '💤 {cat} is resting. Cannot remove wings!',
      toast_rest_lock_unequip_item: '💤 {cat} is resting. Cannot remove "{name}"!',
      toast_rest_lock_unequip_any: '💤 {cat} is resting. Outfits are locked!',
      toast_transferred: '⇄ Swapped "{name}" from {cat}!',
      toast_equipped_skill: 'Equipped "{name}" ({skill})',
      toast_equipped: 'Equipped "{name}"!',
      toast_unequipped: 'Removed',
      toast_upgraded: '"{name}" upgraded to LV.{lv}!',
      toast_all_maxed_refund: '🎉 All 22 cosmetics LV.3! (Refunded {refund}🐟)',
      toast_all_maxed: '🎉 All 22 cosmetics collected & LV.3!',
      toast_fish_short: 'Need {missing} more fish!',
      toast_jpg_start: 'Downloading JPG!',
      toast_jpg_done: 'Score card saved!',
      toast_jpg_fail: 'Failed to generate image. Try again.',
      share_native_text: 'I scored {score} in Gold Can Chaos!',
      jpg_new_record: '🎉 NEW BEST!',
      jpg_default_look: 'Classic Cute Cat',
      jpg_fish_earned: '+{fish} Fish',
      jpg_challenge_line1: 'Dare to beat my high score?',
      jpg_challenge_line2: '📱 Scan the QR Code',
      jpg_challenge_line3: 'Play free instantly!',
      aria_jpg_modal: 'Score Card JPG Preview',
      jpg_img_alt: 'Gold Can Chaos! Score Card',
      jpg_share_btn: '📤 Share',
      aria_pause_modal: 'Paused',
      pause_title: '⏸ PAUSED',
      btn_resume: '▶ Resume',
      btn_restart: '↻ Restart',
      btn_pause_home: '🏠 Home',
      aria_toy_modal: 'Cat Toy Shop',
      toy_modal_title: '🧶 Cat Toy Shop',
      toy_equipped_none: 'Equipped: None',
      toy_equipped: 'Equipped: {name} ({uses})',
      toy_uses_unit: '{n} uses',
      toy_uses_left: '{n} left',
      toy_owned: 'Owned',
      toy_buy_btn: 'Buy {cost}🐟',
      toy_equip_btn: 'Equip',
      toy_equipped_btn: '✓ Equipped',
      toy_hint: '💡 Consumables: 1/round (restock when empty) • Teaser: 28s CD',
      toast_toy_bought: 'Bought {name}!',
      toast_toy_stocked: 'Use current stock first!',
      toast_toy_empty: 'Out of stock. Restock on Home!',
      toast_toy_cd: 'Cooldown {s}s',
      toast_toy_combo_active: 'COMBO TIME active',
      toast_toy_limit: '1 use per round',
      toast_toy_no_trap: 'No trap overhead',
      toy_label_used: 'Used',
      toy_label_empty: 'Empty',
      aria_titles_modal: 'Breakthrough Titles',
      titles_modal_title: '🏆 Titles',
      stat_max_combo: 'Best Combo',
      stat_max_survive: 'Best Time',
      stat_total_traps: 'Traps Hit',
      master_done: '👑 Completionist King unlocked! All cats, toys & LV.3 gear owned!',
      master_progress: '👑 King Progress: Cats {c}/{ct} • LV.3 Gear {m}/{mt} • Toys {t}/{tt}',
      title_pin_hint: '{desc} (Tap to pin on Home)',
      toast_title_pinned: 'Pinned title "{name}"',
      toast_default: 'Copied!',
      toast_feed_short: 'Need 10 fish to feed!',
      bubble_feed_calm: '🐟 Yummy! Feeling better, pet me ♥',
      bubble_feed_happy: '🐟 Yummy! Pet me anytime ♥',
      bubble_purr_fed: '💕 Purr purr~ So cozy ♪',
      bubble_purr: '♪ Purr purr~ ♫',
      bubble_angry_still: '💢 {cat} is still grumpy! Feed fish first',
      bubble_angry: '💢 {cat} is grumpy! Feed fish to calm',
      toast_welcome_post: 'Welcome {name}! Try Gacha or hit Play!',
      toast_welcome_hi: 'Hi {name}!',
      toast_audio_on: '🔊 Audio Enabled!',
      share_text_copy: '"{player}" survived {sec}s with {cat} in Gold Can Chaos! and scored {score} [{rank}]! Beat my record: {url}',
      toast_copied: 'Copied! Challenge your friends!',
      toast_copy_fail: 'Copy failed. Share manually!',
      sweep_intro_start: 'TUTORIAL START',
      sweep_intro_start_sub: 'LEARN THE BASICS',
      sweep_intro_done: 'TUTORIAL CLEAR',
      sweep_intro_done_sub: '+23🐟 Bonus Earned!',
      sweep_live_start: 'GAME START!',
      sweep_live_start_sub: '3-Heart Survival!',
      demo_title_default: 'Trap Demo',
      demo_text_default: 'Testing 2s effect!',
      demo_popup_default: 'Effect 2s!',
      demo_onion_title: 'Onion Stun',
      demo_onion_text: 'Frozen for 2s!',
      demo_onion_popup: 'Stun 2s X_X!',
      demo_choco_title: 'Choco Reverse',
      demo_choco_text: 'Controls flipped 2s!',
      demo_choco_popup: 'Reverse 2s ?!',
      demo_hair_title: 'Hairball Slow',
      demo_hair_text: 'Moving slower 2s!',
      demo_hair_popup: 'Slow 2s!',
      demo_badcan_title: 'Bad Can Drain',
      demo_badcan_text_drained: 'Look right! -1 Turbo Can!',
      demo_badcan_text_info: 'Bad Can drains 1 Gold Can!',
      demo_badcan_popup: '☠️ Turbo -1 Can!',
      demo_step_fallback: 'Trap Demo',
      passive_default_skill: 'UNIQUE SKILL',
      passive_shadow_clones: 'SHADOW CLONES ×3',
      passive_milo_fat: 'CHUBBY MODE',
      passive_kuro_auto: '2-CAN AUTO COMBO',
      passive_maine_immune: 'FLUFFY ARMOR',
      passive_shadow_dodge: 'SHADOW DODGE',
      passive_luna_suction: 'BLACK HOLE',
      passive_mochi_gold: 'TRAP TO GOLD CAN',
      banner_combo_time: '🌈 COMBO TIME! Dodge Giant 3× Traps!',
      intro_combo_active_text: 'Snack Rain! Watch the Giant 3× Trap!',
      popup_pushed_giant: '💥 PUSHED AWAY!',
      popup_teaser_combo: '🪶 TEASER COMBO!',
      popup_catnip_purge: '🌿 CATNIP PURGE!',
      popup_silvervine_drop: '🪵 GOLD CAN ×3!',
      toast_turbo_ready: '⚡ Full! Tap the center TURBO orb!',
      popup_combo_break: 'COMBO ×{n} BROKEN!',
      popup_calm: 'Back to calm…',
      dmg_crit_suffix: ' CRIT',
      dmg_sub_zero: 'KO',
      dmg_sub_blue: 'Blue Shield',
      dmg_sub_left: '{n} left',
      dmg_sub_mochi: 'Mochi Crit',
      popup_blue_absorbed: '💙 Blue heart blocked -{n}!',
      popup_heal: '❤️ HP +1!',
      popup_fat_slow: '🍊 Chubby Slow -{pct}%!',
      intro_milo_fat_title: '🍊 Pudding Got Chubby!',
      intro_milo_fat_text: 'Wider and slower now!',
      popup_kuro_auto: '⚡ 2-CAN AUTO COMBO!',
      popup_turbo_full: '⚡ TURBO FULL!',
      hit_onion: 'Onion!',
      hit_choco: 'Choco!',
      hit_hairball: 'Hairball!',
      hit_badcan: 'Bad Can!',
      popup_combo_ended: '⚡ COMBO TIME OVER!',
      popup_toy_invuln: '🪵 BLOCKED!',
      popup_shield_block: '🛡️ SHIELD BLOCK!',
      popup_maine_immune_max: '🛡️ IMMUNE! (Max 6 Cans)',
      popup_maine_immune_next: '🛡️ IMMUNE! Need {n} Cans',
      popup_luna_trap_drain: '💥 -{p} (+25% • ⚡-1 Can)',
      popup_luna_trap: '💥 -{p} (+25%!)',
      popup_shadow_dodge: 'DODGE!',
      popup_badcan_drain: '☠️ Bad Can -{p} ⚡-1 Can',
      popup_badcan_hit: '☠️ Bad Can -{p}',
      popup_reverse_hit: '?! Flip! -{p}',
      popup_slow_hit: '-{p} Slow!',
      popup_pant: '😮‍💨 Panting!',
      popup_shield_ready: '🛡️ Shield Ready!',
      popup_mochi_gold: '✨ Gold Can Eat!',
      intro_giant_tag: '⚠️ Giant 3×!',
      canvas_giant_warn: '⚠ 3× TRAP',
      canvas_reverse: '?! FLIP!',
      canvas_pant: '😮‍💨 PANT!',
      chip_toy_shield: '🪵 Shield ×1.5 {s}s',
      flyer_toy_shield: '🪵 Silvervine Rush!',
      chip_toy_slow: '🌿 Slow Traps {s}s',
      flyer_toy_slow: '🌿 Catnip Purge!',
      chip_shield_ready: '🛡️ Shield Ready',
      flyer_shield_ready: '🛡️ Shield Ready!',
      chip_reverse: 'Reversed {s}s',
      flyer_reverse: '?! Reversed!',
      chip_stun: 'Stunned {s}s',
      flyer_stun: 'X_X Stunned!',
      chip_pant: 'Panting {s}s',
      flyer_pant: '😮‍💨 Panting!',
      chip_clones: '👤 Clones ×{n}',
      flyer_clones: '👤 Clones ×3!',
      chip_calm: '💧 Calm Again',
      flyer_calm: '💧 Calm Again…',
      chip_slow: 'Slowed {s}s',
      flyer_slow: 'Hairball Slow!',
      flyer_fat: 'Pudding {label} -{pct}%!',
      chip_maine_immune: '🛡️ Block ×{n} ({req} Cans)',
      flyer_maine_immune: 'Blocked! Need {req} Cans!',
      chip_speed_boost: '🔥 Speed ×{m}',
      flyer_speed_boost: '🔥 Drop Speed ×{m}!',
      banner_diff_up: '⚡ Speed Up!',
      banner_high_speed: '🔥 High Speed!',
      banner_45s: '🔥 45s! Drop Speed +50%!',
      banner_60s: '👑 60s Survivor!',
      banner_75s: '⚡ 75s! Drop Speed +50%!',
      result_player_bonus: '👤 {name} (+{hp} HP Bonus)',
      result_player: '👤 {name}',
      result_title_unlock: '🏆 New Title: {titles}',
      result_fish_with_bonus: '+{earned} (incl. +{bonus} bonus)',
      result_new_record: '🎉 New High Score!',
      result_first_record: '🎉 First Record Set!',
      result_tie_record: 'Tied best! 1 pt to beat!',
      result_near_miss: 'Only {diff} pts from best!',
      result_badge_unlocked: '★ Unlocked: {label}',
      result_badge_label: 'Badge: {label}',
      result_all_badges: '🏆 All Badges Unlocked!',
      skill_blue_hp: '💙 Blue HP +{n}',
      skill_shield: '🛡️ Shield every {s}s',
      skill_speed: '💨 Speed +{n}%',
      skill_score: '✨ Score +{n}%',
      skill_turbo: '⚡ Charge +{n}%',
      skill_combo_time: '⏱ Combo +{s}s',
      skill_magnet: '🧲 Range +{n}%',
      skill_dmg_reduce: '🔰 DMG -{n}%',
      skill_end_fish: '🐟 End +{n}'
    }
  };

  function interpolate(str, vars) {
    if (!vars) return str;
    return String(str).replace(/\{(\w+)\}/g, (_m, k) => (vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : ''));
  }

  function t(key, vars) {
    const pack = STRINGS[currentLang] || STRINGS.zh;
    const raw = (pack && key in pack) ? pack[key] : (STRINGS.zh[key] !== undefined ? STRINGS.zh[key] : key);
    return interpolate(raw, vars);
  }

  function pick(zhText, enText) {
    return currentLang === 'en' ? enText : zhText;
  }

  function getCatText(id, field) {
    const entry = CATS[id] || CATS.milo;
    const pack = entry[currentLang] || entry.zh;
    return field ? pack[field] : pack;
  }

  function getCosmeticText(id, field) {
    const entry = COSMETICS[id];
    if (!entry) return field ? '' : { name: '', desc: '' };
    const pack = entry[currentLang] || entry.zh;
    return field ? pack[field] : pack;
  }

  function getLevelTier(lv) {
    const arr = LEVEL_TIERS[currentLang] || LEVEL_TIERS.zh;
    return arr[lv] || arr[1] || '';
  }

  function getToyText(id, field) {
    const entry = TOYS[id];
    if (!entry) return field ? '' : { name: '', badge: '', skillName: '', desc: '' };
    const pack = entry[currentLang] || entry.zh;
    return field ? pack[field] : pack;
  }

  function getTitleText(id, field) {
    const entry = TITLES[id];
    if (!entry) return field ? '' : { name: '', desc: '' };
    const pack = entry[currentLang] || entry.zh;
    return field ? pack[field] : pack;
  }

  function getBadgeLabel(id) {
    const entry = BADGES[id];
    if (!entry) return id || '';
    return entry[currentLang] || entry.zh;
  }

  function getRankTitle(score) {
    const s = Math.max(0, Math.floor(Number(score) || 0));
    const entry = s <= 150 ? RANKS.r1 : (s <= 350 ? RANKS.r2 : (s <= 600 ? RANKS.r3 : RANKS.r4));
    return entry[currentLang] || entry.zh;
  }

  function getMoodText(id) {
    const entry = MOODS[id];
    if (!entry) return '';
    return entry[currentLang] || entry.zh;
  }

  function getFatLabel(stageIdx) {
    const arr = MILO_FAT_LABELS[currentLang] || MILO_FAT_LABELS.zh;
    return arr[stageIdx] || arr[0] || '';
  }

  function getIntroStep(idx) {
    const entry = INTRO_STEPS[idx];
    if (!entry) return null;
    return entry[currentLang] || entry.zh;
  }

  function getHomeGuideStep(idx) {
    const entry = HOME_GUIDE_STEPS[idx];
    if (!entry) return null;
    return entry[currentLang] || entry.zh;
  }

  function updateLogoSvgs() {
    if (typeof document === 'undefined' || !document.querySelectorAll) return;
    const isEn = currentLang === 'en';
    const title = isEn ? 'Gold Can Chaos!' : '罐罐大作戰';
    const baseEnSize = 22;
    const maxEnWidth = 204;
    const enStrokes = ['6.2', '5.2', '2.2', 'none'];
    const zhStrokes = ['8.5', '7.5', '3', 'none'];
    document.querySelectorAll('.game-logo-svg').forEach((svg) => {
      svg.setAttribute('aria-label', title);
      const texts = svg.querySelectorAll('text');
      const baseStrokes = isEn ? enStrokes : zhStrokes;
      texts.forEach((node, idx) => {
        node.textContent = title;
        const isShadow = idx === 0;
        const sw = baseStrokes[idx] !== undefined ? baseStrokes[idx] : 'none';
        if (isEn) {
          node.setAttribute('font-size', String(baseEnSize));
          node.setAttribute('letter-spacing', '0.2');
          node.setAttribute('x', isShadow ? '179' : '178');
          node.setAttribute('y', isShadow ? '44' : '42');
          node.setAttribute('font-family', "'Huninn', 'Zen Maru Gothic', 'Arial Rounded MT Bold', 'Noto Sans TC', sans-serif");
        } else {
          node.setAttribute('font-size', '31');
          node.setAttribute('letter-spacing', '2');
          node.setAttribute('x', isShadow ? '177' : '176');
          node.setAttribute('y', isShadow ? '47' : '45');
          node.setAttribute('font-family', "'Huninn', 'Zen Maru Gothic', 'PingFang TC', 'Noto Sans TC', sans-serif");
        }
        if (sw === 'none') {
          node.setAttribute('stroke', 'none');
          if (node.removeAttribute) node.removeAttribute('stroke-width');
        } else {
          node.setAttribute('stroke-width', sw);
        }
      });
      if (isEn && texts.length > 0) {
        const topNode = texts[texts.length - 1];
        try {
          if (topNode && typeof topNode.getComputedTextLength === 'function') {
            const len = topNode.getComputedTextLength();
            if (len > maxEnWidth && isFinite(len)) {
              const fitted = Math.max(11, Math.floor((baseEnSize * (maxEnWidth / len)) * 10) / 10);
              const ratio = fitted / baseEnSize;
              texts.forEach((node, idx) => {
                node.setAttribute('font-size', String(fitted));
                const baseSw = baseStrokes[idx];
                if (baseSw && baseSw !== 'none') {
                  node.setAttribute('stroke-width', String(Math.round(parseFloat(baseSw) * ratio * 10) / 10));
                }
              });
            }
          }
        } catch (_e) {}
      }
    });
  }

  function applyDom() {
    if (typeof document === 'undefined') return;
    const isEn = currentLang === 'en';
    if (document.documentElement) {
      document.documentElement.lang = isEn ? 'en' : 'zh-Hant';
      document.documentElement.dataset.lang = currentLang;
    }
    document.title = t('page_title');

    if (document.querySelectorAll) {
      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        if (key) el.textContent = t(key);
      });
      document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
        const key = el.getAttribute('data-i18n-aria');
        if (key) el.setAttribute('aria-label', t(key));
      });
      document.querySelectorAll('[data-i18n-title]').forEach((el) => {
        const key = el.getAttribute('data-i18n-title');
        if (key) el.setAttribute('title', t(key));
      });
      document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (key) el.setAttribute('placeholder', t(key));
      });
      document.querySelectorAll('[data-i18n-alt]').forEach((el) => {
        const key = el.getAttribute('data-i18n-alt');
        if (key) el.setAttribute('alt', t(key));
      });
    }

    const langBtn = document.getElementById ? document.getElementById('btn-lang-toggle') : null;
    if (langBtn) {
      langBtn.textContent = isEn ? '中' : 'EN';
      langBtn.classList.toggle('is-en', isEn);
      langBtn.setAttribute('aria-label', isEn ? '切換至繁體中文' : 'Switch to English');
      langBtn.setAttribute('title', isEn ? '切換至繁體中文' : 'Switch to English');
    }

    updateLogoSvgs();
  }

  function setLang(nextLang, opts) {
    const resolved = normalizeLang(nextLang) || 'zh';
    currentLang = resolved;
    try {
      if (global.localStorage) {
        global.localStorage.setItem(LANG_STORAGE_KEY, resolved);
      }
    } catch (_e) {}
    applyDom();
    if (!(opts && opts.silent)) {
      try {
        if (typeof global.trackGameEvent === 'function') {
          global.trackGameEvent('language_switch', { lang: resolved });
        }
      } catch (_e) {}
      listeners.forEach((fn) => {
        try { fn(resolved); } catch (_e) {}
      });
    }
    return resolved;
  }

  function toggleLang() {
    return setLang(currentLang === 'en' ? 'zh' : 'en');
  }

  function onChange(fn) {
    if (typeof fn === 'function') listeners.push(fn);
  }

  global.GameI18n = {
    LANG_STORAGE_KEY,
    LEVEL_TIERS,
    CATS,
    COSMETICS,
    TOYS,
    TITLES,
    BADGES,
    RANKS,
    MOODS,
    MILO_FAT_LABELS,
    INTRO_STEPS,
    HOME_GUIDE_STEPS,
    STRINGS,
    getLang: () => currentLang,
    isEn: () => currentLang === 'en',
    setLang,
    toggleLang,
    onChange,
    t,
    pick,
    getCatText,
    getCosmeticText,
    getLevelTier,
    getToyText,
    getTitleText,
    getBadgeLabel,
    getRankTitle,
    getMoodText,
    getFatLabel,
    getIntroStep,
    getHomeGuideStep,
    applyDom
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading' && document.addEventListener) {
      document.addEventListener('DOMContentLoaded', applyDom);
    } else {
      applyDom();
    }
    if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
      document.fonts.ready.then(() => {
        updateLogoSvgs();
      });
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
