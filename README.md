# 罐罐大作戰 v16

一款專為手機瀏覽器（IG / Threads 內置瀏覽器、iOS Safari、Android Chrome）打造嘅復古 Y2K 像素風無盡生存接零食小遊戲（HTML5 Canvas + Vanilla JS + CSS），無需後端資料庫或登入系統。

## v16 更新重點（教學體驗優化）
1. **開始教學標題**：教學第一個畫面喺圓形 **`START`** 按鈕正上方加上 **`開始教學`** 黃底黑邊膠囊標籤，並更新底部操作提示為 `🎮 撳左右掣或拖曳控制貓咪`。
2. **統一提示字眼**：教學掉落物品標籤與提示全部改為 **「接住」**（`👆 接住!`），完全移除「試下／試吓」。
3. **即時 2 秒陷阱體驗**：教學中洋蔥（暈眩）、朱古力（反向）、毛球（減速）、壞罐頭（暈眩）會先**即時運行滿 2 秒負面效果**，等玩家親身體驗完先彈出 8 秒說明視窗。
4. **先食金罐、後食壞罐**：調整教學順序為 **教學 5/8 金罐頭**（先儲滿右邊 Turbo 條至 100% / MAX）→ **教學 6/8 壞罐頭**（現場示範扣減 1 罐 Turbo 能量 `100% → 66%`＋2 秒暈眩）→ **教學 7/8 COMBO TIME**（自動補滿 100% Turbo，彈出正中間 ⚡ 掣）。

## 保留既有功能
- 全部陷阱 2 秒、壞罐頭扣 1 罐 Turbo 能量、1 粒心每隔 4–8 秒極速垂直救命愛心、全部減速效果再慢 35%（毛球 `0.29×`／氣喘 `0.38×`／布丁 3 段變肥 `-43% / -51% / -58%`／麻糬 `283 px/s`）。
- 8 步自結教學（教學 1 雙圖案、教學 8 布丁閃兩野變肥彈窗）、圓角 fill-over-stroke《罐罐大作戰》Logo、粗體貓名、10 款唔重複隨機 Mood、22 件外觀（含 2 對 SSR 背翼）＋ `R < SR < SSR` 分別、SSR 閃星 VFX、單一金色扭蛋掣、黑字黑 icon「玩多場」、逗貓棒 28s 冷卻、5 隻中文名貓咪（布丁／煤球／麻糬／毛毛／雪球）、多貓輪休接力、1 粒心紅燈警報、雙引擎手機音樂、QR Code 分享 JPG（零 `"dora"`）、Ko-fi 收款連結。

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
`https://doralam.github.io/milolunacatminigame/?v=16`
