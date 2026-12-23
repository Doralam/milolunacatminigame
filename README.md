# Luna & Milo's Snack Catch v6

一款專為手機瀏覽器（IG / Threads 內置瀏覽器、iOS Safari、Android Chrome）打造嘅純前端復古 Y2K 像素風 45 秒接零食小遊戲（HTML5 Canvas + Vanilla JS + CSS），無需後端資料庫或登入系統。

## v6 更新亮點
- **Combo 陷阱追蹤飄移（但可移動避開！）**：
  - Combo `≥ 3` 時，高空陷阱會以溫和橫向速度飄向玩家並顯示 `▶`/`◀` 紅箭頭與風線預警；跌到距離地面 `145px` 以下就會**鎖定直線落下**，保留約 `0.4s` 左右橫移閃避空間。
- **Combo 中陷阱即刻「平靜返」強烈反差**：
  - 處於 Combo `≥ 3` / Fever / 貓薄荷狂熱時撞中任何陷阱，會立即終止 Combo、Fever 與狂熱、清空殘影及閃光橫額、音樂即刻拉回 `normal` 並播放 Tape-stop `playCalmSnap()` 音效，畫面罩上灰藍冷色平靜濾鏡並彈出 `靜返晒…` 提示。
- **結束畫面可儲存分享 JPG 戰績卡**：
  - 新增 `📸 儲存戰績 JPG`（生成 `720×960` Y2K 像素風直式 JPG 戰績海報，包含玩家名、大貓咪連同當前頭飾／服裝 LV 特效、總分、稱號、Max Combo、魚乾數與挑戰網址），支援一鍵下載、系統原生分享及手機長按儲存。
- **20 件頭飾＋服裝扭蛋盲盒（R / SR / SSR）與魚乾升 LV**：
  - 總共 **20 件外觀**（頭飾 10 件 + 服裝 10 件）：**R 60%**（10 件）、**SR 30%**（6 件）、**SSR 10%**（4 件，15 抽必中保底；五連抽 65🐟 保底 SR+）。
  - 單抽 `15🐟`、五連抽 `65🐟`；抽中重複外觀會自動 **+1 LV**，亦可喺衣櫃直接用魚乾升級（最高 **LV.5 MAX**），滿級重複退回魚乾。
  - **LV.1–LV.5 華麗進化視覺特效**：LV.2 像素閃光 → LV.3 稀有度光環與環繞星星 → LV.4 流光寶石與上升微粒 → LV.5 傳說旋轉彩虹結界與星芒射線。
- **獨立衣櫃工作室 & 結算返回主頁／抽取外觀**：
  - 獨立 `#wardrobe-modal` 實時試戴預覽、Luna/Milo 切換、查看目前穿戴與升級效果；結算畫面新增 `🏠 返回主頁`、`🎰 抽取外觀` 及 `👗 衣櫃`。
- **保留 v5 雙引擎手機音樂架構（`?v=6`）**：
  - 靜態預載 [`audio/bgm-menu.wav`](audio/bgm-menu.wav) 與 [`audio/bgm-play.wav`](audio/bgm-play.wav)（零 `blob:` URL）+ Web Audio `AudioBufferSourceNode` 自動 failover + 內嵌靜音橋接；新增 `playCalmSnap`、`playGachaSpin`、`playGachaReveal`、`playLevelUp` 音效。
- **保留 v4 五大陷阱硬核挑戰**：
  - **洋蔥**：`-25` 分、斷 Combo、**暈眩定身 0.65 秒**。
  - **反向朱古力**：`-30` 分、斷 Combo、**左右操控反向 1.8 秒**。
  - **毛球**：`-15` 分、斷 Combo、**重度減速 55%（2.2 秒）**。
  - **像素炸彈**：**扣除至少 80 分（或當前分數 15%）**、斷 Combo、**扣 35% Turbo 氣量**、暈眩 0.7 秒；狂熱／絕招都唔會消除炸彈！
  - **追蹤辣椒**：頂部 0.35 秒紅線準星預警後以 `1.45×` 高速俯衝，命中 `-35` 分並短暫暈眩 0.4 秒。
- **Turbo 絕招**：
  - **Luna「黑洞大吸力！」**：磁力吸晒好零食、自動擊碎 85px 內非炸彈陷阱（+10）。
  - **Milo「閃電暴走 ×2.5！」**：移速 +45%、撞碎非炸彈陷阱（+15 ZAP!）、分數 ×2.5。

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
`https://doralam.github.io/milolunacatminigame/`
