# 罐罐大作戰 v19

一款專為手機瀏覽器（IG / Threads 內置瀏覽器、iOS Safari、Android Chrome）打造嘅復古 Y2K 像素風無盡生存接零食小遊戲（HTML5 Canvas + Vanilla JS + CSS），無需後端資料庫或登入系統。

## v19 更新重點
1. **一次性全體玩家紀錄重置（One-Time Save Epoch Reset）**：新增 `SAVE_EPOCH = 'v19_reset_20261225'` 存檔紀元標記。舊版（v1–v18）玩家首次開啟 v19 時會自動清空舊紀錄（最高分、小魚乾、已購貓咪／外觀／玩具、稱號、徽章、玩家名稱及教學／主頁導覽狀態）並寫入新紀元標記；之後建立嘅新紀錄會正常保存，唔會再被清除。
2. **強化壞存檔防護**：若 `localStorage` 內容損毀或非有效物件，會自動清除並回復預設狀態；同時保留無痕／受限 WebView 嘅記憶體暫存支援。
3. **快取更新**：所有靜態資源查詢參數升級為 `?v=19`，確保舊手機瀏覽器即時載入最新版本。

## 保留既有功能
- v18 教學物品加速連續掉落、45s+ 速度減半並按比例遞減（`×1.5 / ×2.0 / ×2.5`）、簡潔 Welcome 彈窗、主頁 4 步聚光燈說明精準錨定箭嘴（收買貓咪／貓玩具／扭蛋機於按鈕上方；更換外觀於按鈕下方）、全面防文字突出方框修正、全站錯別字統一。
- 服裝 LV.2 / LV.3 華麗造型、全部減速再減 35%、教學 8/8 無縫接續正式 3 心挑戰、主頁右上角零重疊排版、麻糬變金罐即食、毛毛免疫加金罐代價、煤球分身中陷阱即斷 COMBO、雪球 `0.14s/0.28s` 快速閃爍 PUSH、終極稱號「爆機王」（11 個稱號）與主頁釘選、全部魚乾價錢 +225%、雙引擎手機音樂、QR Code 分享 JPG（零 `"dora"`）、Ko-fi 收款連結。

## 修改 Ko-fi 打賞連結
打開 [`index.html`](index.html)，喺 `<head>` 修改 `KOFI_URL` 變數（目前已設定為 `https://ko-fi.com/wishyouallthebest`）：

```js
const KOFI_URL = "https://ko-fi.com/wishyouallthebest";
```

## 本機預覽
直接用瀏覽器打開 `index.html`，或者啟動靜態伺服器：

```bash
python3 -m http.server 8000
```

## 部署至 GitHub Pages
已於分支 `feat/snack-catch-game`（根目錄 `/`）啟用 GitHub Pages：
`https://doralam.github.io/milolunacatminigame/?v=19`
