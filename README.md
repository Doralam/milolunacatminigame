# Luna & Milo's Snack Catch v9

一款專為手機瀏覽器（IG / Threads 內置瀏覽器、iOS Safari、Android Chrome）打造嘅純前端復古 Y2K 像素風 45 秒接零食小遊戲（HTML5 Canvas + Vanilla JS + CSS），無需後端資料庫或登入系統。

## v9 更新亮點
- **大幅優化效能，告別手機 Lag 機**：
  - 鎖定 `dpr = 1`（保持像素邊緣銳利同時減少 75% GPU 填色負荷），使用非透明 Canvas context（`{ alpha: false }`）。
  - 預先快取晴天／櫻花季／楓葉季背景、迷幻地板同柔和白雲 sprite（每幀 1 次 `drawImage` 取代大量漸層同地磚繪製），粒子／物件上限調整至 `32`，殘影改用輕量基礎貓貓圖層。
  - `updateHud()` 全面加上 dirty-check，狀態列 `innerHTML` 同 `RetroAudio.setBgmMode()` 只喺真正改變時先更新（唔再每幀 60fps 重畫同狂呼音樂介面！）。
  - 移除所有 Modal `backdrop-filter: blur(4px)`、能量條捲動背景動畫同大面積模糊 `box-shadow` 脈衝；衣櫃／扭蛋／結算動畫節流至低耗能頻率；分享 JPEG 壓縮品質調整為 `0.85`。
- **發動 Turbo 先係「COMBO TIME」＋ 3 倍巨大陷阱**：
  - 只有撳正中間嘅 `⚡ TURBO!` 按鈕先會進入 **`5.5` 秒 COMBO TIME**（迷幻彩虹空間、旋轉光芒、傾盆零食大雨）。
  - COMBO TIME 期間會同時掉落比平時食物大成 **3 倍**（`scale: 7.8`）嘅巨大陷阱（洋蔥／毛球／朱古力，附紅黃閃爍警示框同 `3×!` 標記）！
  - 喺 COMBO TIME 期間撞中任何陷阱**只會即刻結束 COMBO TIME**（唔扣分、唔斷連擊、唔暈眩／減速／反向）。
- **互動式 5 步頭 45 秒新手教學**：
  - 首次入遊戲會逐個引導玩家親身試玩：`1/5` 撞洋蔥（示範暈眩定身）→ `2/5` 掂毛球（示範變慢）→ `3/5` 掂朱古力（示範左右反轉）→ `4/5` 追左右移動嘅金罐頭（示範充 Turbo）→ `5/5` 撳正中間 ⚡ 發動 COMBO TIME（見識 3 倍大陷阱！）。
  - 每次食中教學目標即刻彈出醒目黃底說明卡，解釋清楚效果；完成頭 45 秒自動保底送 `+23🐟` 並打開改名＋抽扭蛋視窗。
- **全面刪除炸彈（`-80`）同辣椒（`追`）陷阱**：
  - 遊戲現保留 3 種特色陷阱：**洋蔥（暈眩）**、**毛球（減速）**、**朱古力（左右反向）**，介面圖示同說明同步清理。
- **移動金罐頭＝唯一 Turbo 充電來源**：
  - 雞肉乾、三文魚唔再充 Turbo！只有**會左右來回移動彈牆**嘅**金罐頭**先可以充右邊垂直 Turbo 能量條（平時每罐 `+50%`，教學局 1 罐即滿 `100%`）。
- **復古他媽哥池風（Tamagotchi）底部左右箭嘴掣**：
  - 遊戲畫面底部新增經典圓形黃色實體感 **`◀` / `▶`** 大按鈕（支援長按連走、粉紅按下回饋、兼容朱古力反向狀態），同時繼續保留單手觸控拖曳同電腦鍵盤方向鍵操作！
- **完整保留 v8 QR Code 分享戰績 JPEG（零 `"dora"` 文字）、統一配色介面、v7 五隻貓貓與外觀 LV.3 技能、以及 v5 雙引擎手機音樂架構**（全部資源 `?v=9`）。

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
`https://doralam.github.io/milolunacatminigame/?v=9`
