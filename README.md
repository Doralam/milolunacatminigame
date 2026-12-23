# Luna & Milo's Snack Catch v8

一款專為手機瀏覽器（IG / Threads 內置瀏覽器、iOS Safari、Android Chrome）打造嘅純前端復古 Y2K 像素風 45 秒接零食小遊戲（HTML5 Canvas + Vanilla JS + CSS），無需後端資料庫或登入系統。

## v8 更新亮點
- **一入即玩（Instant-Play Intro）＋ 頭 45 秒清晰陷阱教學**：
  - 首次打開遊戲即見陽光草地同待機中嘅 Milo，畫面正中央係圓形 `▶ START` 按鈕，點擊即可直接開玩第一局 45 秒熱身！
  - 頭 45 秒會按節奏逐一介紹全部 5 種陷阱（`41s` 洋蔥、`34s` 毛球、`27s` 朱古力、`20s` 辣椒、`13s` 炸彈）：非阻擋式教學卡＋掉落陷阱頭頂標記標籤清楚講解名稱同效果（暈眩／減速／反向／追擊／炸彈扣 Turbo）。
  - 玩完頭 45 秒後自動保底送 **`+23🐟`** 並彈出「輸入玩家名 ＋ 直接去抽扭蛋（`🎰 23🐟`）」視窗，之後就進入主頁由玩家自由選擇貓咪、外觀同幾時再開局！
- **右邊垂直 Turbo 能量條 ＋ 正中間圓形 Turbo 絕招波波**：
  - 能量條移到畫面右側（`#turbo-meter-rail`），接零食時會有金色能量珠飛向右邊，配合捲動斜紋同發光脈衝，一眼睇清充緊能量。
  - 儲滿 `100%` 時，正中央會彈出醒目圓形 `⚡ TURBO!` 波波掣（未滿時完全隱藏唔阻手！）。
- **基礎節奏減慢 35%**：
  - 整體掉落基礎速度下調約 **35%**（Phase 1：`0.78 → 1.02`、Phase 2：`1.02 → 1.38`、Phase 3：`1.46 → 1.74`），更易上手同閃避。
- **平靜季節 vs 迷幻彩虹 Combo 大雨（超強對比）**：
  - **非 Combo**：每局輪換晴天（☀️ 藍天太陽白雲）、櫻花季（🌸 飄落櫻花瓣）、楓葉季（🍁 飄落楓葉），食物稀疏、速度正常。
  - **Combo（`×3` 以上）／狂熱／Turbo**：即刻切換入彩色旋轉光芒同擴散光環嘅迷幻彩虹空間！食物化為傾盆大雨由天落地（附雨線拖尾）、速度更快，陷阱機率大幅減少（`0.40×`）。
- **Combo 中陷阱新規則**：
  - 進入 Combo（`×3` 以上）期間撞中陷阱**只會結束 Turbo 時間**（或未開 Turbo 時扣 20% 能量），唔再斷 Combo、唔扣分、唔暈眩／減速／反向！
- **統一 Button 配色＋Icon 優先精簡介面**：
  - 統一全場配色：付款／魚乾／Ko-fi／買貓／扭蛋／升級統一用**黃色（Gold）**；主要行動統一用**粉紅（Pink）**；輔助／圖示掣統一用**白色（White）**。
  - 結算視窗標題列加上屋仔首頁掣（`🏠`）同衣櫃掣（`👗`），操作列精簡為 `📸 JPG`／`📤 分享`／`🎰 XX🐟`，用圖示代替冗長文字。
- **戰績分享 JPEG 移除個人名稱，改用可掃描 QR Code**：
  - 全新純 JS ISO/IEC 18004 Byte-mode QR Code 編碼器（[`js/qrcode.js`](js/qrcode.js)，V1–V6，EC Level M），將遊戲網址直接畫入分享 JPEG 右下角白底黑邊框內；圖片完全移除 `"doralam"` / `"dora lam"` 文字！
- **保留 v7 5 隻貓貓、+50% 外觀經濟、LV.3 進化、10 件 SR+/SSR 技能、強化陷阱音效及 v5 雙引擎手機音樂架構**（全部資源 `?v=8`）。

## 修改 Ko-fi 打賞連結
打開 [`index.html`](index.html)，喺 `<head>` 修改 `KOFI_URL` 變數（目前已設定為 `https://ko-fi.com/wishyouallthebest`）：

```js
const KOFI_URL = "https://ko-fi.com/wishyouallthebest";
```

## 本機預覽
直接用瀏覽器打開 `index.html`，或者喺專案目錄啟動靜態伺服器：

```bash
python3 -m http.server 8000
```

## 部署至 GitHub Pages
已於分支 `feat/snack-catch-game`（根目錄 `/`）啟用 GitHub Pages，推送後約 30–60 秒自動更新：
`https://doralam.github.io/milolunacatminigame/?v=8`
