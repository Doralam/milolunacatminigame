# 罐罐大作戰 v14

一款專為手機瀏覽器（IG / Threads 內置瀏覽器、iOS Safari、Android Chrome）打造嘅復古 Y2K 像素風無盡生存接零食小遊戲（HTML5 Canvas + Vanilla JS + CSS），無需後端資料庫或登入系統。

## v14 更新重點
- **教學更清晰精簡（8 步）**：
  - 教學 1 同步顯示 **雞肉乾＋三文魚** 雙圖案，易睇易明。
  - 所有陷阱統一寫明 **「扣 1 粒心」**，移除「正式玩先……」同壞罐頭比例等繁複字眼。
  - 教學 8（**布丁** 被動技）：改為無標籤零食一口氣掉落，布丁**閃兩野變肥減速**之後，先彈出專屬視窗：「每隻不同的貓貓都有專屬被動技能！教學完成，準備收魚乾扭蛋！」。
- **遊戲介面**：
  - 移除底部左右箭嘴中間嘅白色方框同文字，畫面更乾淨。
  - 被動技能觸發斜向幻彩大字改用 **Pixel 字型風格**（`Press Start 2P` / `DotGothic16`＋階梯動畫＋粗黑像素描邊）。
- **結算／衣櫃／扭蛋／貓玩具**：
  - **Game Over** 嘅 **`玩多場`** 按鈕改為 **黑字黑 icon**。
  - **更換外觀** 移除重複嘅扭蛋機按鈕，只保留右上單一金色扭蛋機掣。
  - **逗貓棒** 新增 **28 秒冷卻時間**（永久持有，冷卻完可再發動）。
  - **扭蛋抽到 SSR** 單抽同 5 抽卡片都會被 **閃星星 VFX ＋ 旋轉幻彩光暈** 圍住。
  - 全面精簡介面文字，清晰易讀唔重複。

## 保留既有功能
- 圓角 fill-over-stroke《罐罐大作戰》Logo、粗體貓名、10 款唔重複隨機 Mood、22 件外觀（含 2 對 SSR 背翼）＋ `R < SR < SSR` 分別、壞罐頭陷阱、5 隻中文名貓咪（布丁／煤球／麻糬／毛毛／雪球）、多貓輪休接力、1 粒心紅燈警報、雙引擎手機音樂、QR Code 分享 JPG（零 `"dora"`）、Ko-fi 收款連結（全部資源 `?v=14`）。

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
`https://doralam.github.io/milolunacatminigame/?v=14`
