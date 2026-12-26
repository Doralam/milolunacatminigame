# 罐罐大作戰 / Gold Can Chaos! v36

一款專為手機瀏覽器（IG / Threads 內置瀏覽器、iOS Safari、Android Chrome）打造的復古 Y2K 像素風無盡生存接零食小遊戲（HTML5 Canvas + Vanilla JS + CSS），無需後端資料庫或登入系統。

## v36 更新重點
1. **修正英文版 SVG 遊戲標題超出外框**：改用圓潤比例字體（`Huninn` / `Zen Maru Gothic` / `Arial Rounded MT Bold`）並縮放描邊寬度，加入 `getComputedTextLength()` 動態縮放上限（`204` SVG 單位）與 `document.fonts.ready` 自動重算；同步調整 Welcome 視窗與戰績 JPG 英文標題字體。
2. **英文版貓咪商店標籤對齊與按鈕縮窄**：`Perk` 與 `Trade-off` 標籤固定同寬（`54px`）左右對齊，並將英文版 `#cat-shop-modal` 操作按鈕縮窄至 `62px` 留出文字空間（*不重置玩家現有紀錄*，`SAVE_EPOCH` 維持 `'v33_reset_20261225'`）。

## 保留既有功能
- v35 全面改為繁體中文書面語，並新增中英雙版（`zh` / `en`）、[`js/i18n.js`](js/i18n.js) 雙語模組與右上角 **`EN` / `中`** 即時切換按鈕（`Gold Can Chaos!`／`Pudding`、`Fluffy`、`Mochi`、`Coal`、`Snowball`）。
- v34 接入 Google Analytics 4（`G-JQWP0HGP47`），追蹤 13 項不含個人資料的遊戲事件（`tutorial_start`、`tutorial_complete`、`game_start`、`game_over`、`kofi_click`、`share_jpg_open`、`share_jpg_native`、`share_text_click`、`feed_cat`、`pet_cat`、`buy_cat`、`buy_toy`、`gacha_pull`）。
- v33 一次性全球玩家紀錄重置（`SAVE_EPOCH = 'v33_reset_20261225'`）。
- v32 QR JPG 介面移除長按提示並更新後備分享提示；咕嚕音效壓低背景音樂至 `16%`（`1750ms`），升級 4 層暖中頻泛音（`110–440Hz`）＋ `620Hz` 強化＋呼吸氣音＋收尾顫音。
- v31 教學物品全程順暢連續掉落（`INTRO_PARADE_DROP_SEC = 3.60s`，不再停於半空），配合 2 秒陷阱示範動態微調速度。
- v30 超大斜體設計感掃屏字效（`教學開始` 4.0 秒中央停留約 3.2 秒 ≥ 3 秒、`教學完成` → `正式開始`）、壓縮說明視窗倒數（`2.6s`）與布丁閃爍等待（`2.0s`）。
- v28 主頁右上 `?` 的「介面說明」包含 **6 步（`1/6–6/6`）**，涵蓋貓咪商店、貓玩具、扭蛋機、更換外觀、餵魚乾與撫摸互動。
- v27 貓咪商店採用平衡「`特點`／`代價`」雙行標籤呈現 5 隻貓咪，語氣正面中性。
- v26 COMBO 教學與被動技能教學之間掉落 **7 粒**新零食（`INTRO_PASSIVE_SNACK_TARGET = 7`），接滿後觸發布丁變胖被動技能。
- v25 教學第 7 步 COMBO TIME 新增強制追蹤 3 倍大陷阱（洋蔥），撞上即結束 COMBO TIME 並彈出解釋視窗（不扣愛心）。
- v24 貓咪心情不好後必須餵魚乾（`-10`）才願意讓人撫摸，以每隻貓獨立持久化記錄（`grumpyCats`）。
- v23 更換外觀 5×2 緊湊版面＋LV 並排、麻糬中陷阱扣 1.5 心 35%、被動技能大字單行顯示、金罐儲 3 罐／壞罐倒扣 Turbo、SR／SSR 滿 LV.3 加像素藍心（`+0.5` / `+1.0`）、22/22 全滿級扭蛋視窗、主頁餵魚乾 `-10`、撫摸咕嚕／生氣互動。
- v22 教學洋蔥／巧克力／毛球 2 秒即時 Buff 演示、休息中半透明黑底＋閉眼睡覺像素貓、精簡單行扣心膠囊、Turbo 鈕 1.5× 放大、毛毛金罐上限 6 罐、雪球 Combo `×1.25` 加成、每隻貓獨立外觀＋休息中鎖定卸下、Safari 手機全螢幕視窗適配。
- v21 麻糬 35% 陷阱變金罐、全站魚乾售價（扭蛋單抽 `45🐟`／五連 `191🐟`、貓玩具 `貓草 29🐟`／`木天蓼 68🐟`／`逗貓棒 146🐟`、貓咪 `0 / 146 / 176 / 215 / 351`）。
- 雙引擎手機音樂、QR Code 分享 JPG（不含 `"dora"`）、Ko-fi 收款連結。

## 修改 Ko-fi 打賞連結
打開 [`index.html`](index.html)，在 `<head>` 修改 `KOFI_URL` 變數（目前已設定為 `https://ko-fi.com/wishyouallthebest`）：

```js
const KOFI_URL = "https://ko-fi.com/wishyouallthebest";
```

## 本機預覽
直接用瀏覽器打開 `index.html`，或啟動靜態伺服器：

```bash
python3 -m http.server 8000
```

## v40 更新重點（主畫面 App 圖示升級）
1. **移除金罐頭並升級布丁滿級 SSR 盛裝＋背翼**：置中顯示穿著全套最高等級 LV.3 SSR 外觀的布丁（`星空鑽石后冠`＋`銀河偶像戰衣`＋`熾天使光翼`），移除背景底部雲朵令光翼輪廓更清晰，並將圖示與 `manifest.webmanifest` 快取參數更新為 `?v=40`（遊戲程式碼與存檔紀錄未改動，`SAVE_EPOCH` 維持 `'v33_reset_20261225'`）。

## v39 更新重點（主畫面 App 圖示）
1. **新增 iOS / Android「加至主畫面」App 圖示與 Web App Manifest**：新增 `apple-touch-icon.png`（`180 × 180`）、`icons/icon-192.png`（`192 × 192`）、`icons/icon-512.png`（`512 × 512`）、`icons/favicon-32.png`（`32 × 32`）及 `manifest.webmanifest`，採用不透明滿版 Y2K 像素風布丁＋發光金罐頭圖示（遊戲程式碼與存檔紀錄未改動，`SAVE_EPOCH` 維持 `'v33_reset_20261225'`）。

## v38 更新重點（修正 Vercel 連結預覽）
1. **OG／Twitter 預覽標籤改指 Vercel 網域**：將 `og:url`、`og:image`、`og:image:secure_url` 與 `twitter:image` 由 GitHub Pages 網域改為 `https://milolunacatminigame-lrf8.vercel.app/`（`og-cover.jpg?v=38`），避免跨網域預覽異常與平台快取問題（遊戲程式碼與存檔紀錄未改動，`SAVE_EPOCH` 維持 `'v33_reset_20261225'`）。

## v37 更新重點（連結預覽封面）
1. **新增 `og-cover.jpg`（`1200 × 630` px，漸進式 JPEG，`145.4 KB`）與 Open Graph／Twitter Card 標籤**：分享連結至 WhatsApp、Threads、IG DM、iMessage、Telegram、Facebook 或 X 時可顯示雙語 Y2K 像素風大圖封面（遊戲程式碼與存檔紀錄未改動，`SAVE_EPOCH` 維持 `'v33_reset_20261225'`）。

## 部署連結
- **Vercel（繁中版）**：`https://milolunacatminigame-lrf8.vercel.app/?v=40`
- **Vercel（English）**：`https://milolunacatminigame-lrf8.vercel.app/?v=40&lang=en`
- **GitHub Pages（繁中版）**：`https://doralam.github.io/milolunacatminigame/?v=40`
- **GitHub Pages（English）**：`https://doralam.github.io/milolunacatminigame/?v=40&lang=en`
