# Luna & Milo's Snack Catch v5

一款專為手機瀏覽器（IG / Threads 內置瀏覽器、iOS Safari、Android Chrome）打造嘅純前端復古 Y2K 像素風 45 秒接零食小遊戲（HTML5 Canvas + Vanilla JS + CSS），無需後端資料庫或登入系統。

## v5 更新亮點
- **雙引擎手機音樂架構（徹底解決靜音 / 開大聲都無聲！）**：
  - **Engine 1 — 靜態預載 DOM `<audio>`**：改用真實靜態 44100 Hz 16-bit 單聲道 PCM `.wav` 檔（[`audio/bgm-menu.wav`](audio/bgm-menu.wav) 114 BPM、[`audio/bgm-play.wav`](audio/bgm-play.wav) 136 BPM），徹底移除 iOS / IG WebView 容易無聲失效嘅 `blob:` URL；切換曲目只暫停另一條音軌，絕唔覆寫 `src`。
  - **Engine 2 — Web Audio `AudioBufferSourceNode` 自動後備 + 靜音掣解鎖橋**：一旦 `<audio>` 發生格式 / 載入錯誤或 700ms 停擺，立即自動切換去 Web Audio 合成循環背景音樂，並搭配內嵌 `data:audio/wav;base64` 靜音橋繞過舊版 iOS 實體靜音掣（同時設定 `navigator.audioSession.type = 'playback'`）。
  - **手勢解鎖修復 + 狀態指示**：移除無效嘅 `pointerdown` / `touchstart` 解鎖，改為喺 `touchend` / `pointerup` / `click` / `keydown` 內同步觸發；加上 `v5` 版本標記、右上角閃爍脈衝提示同 **`🔊 撳一下開聲`** 膠囊按鈕（音效亦經 `DynamicsCompressorNode` 提升響度）。
  - 所有 CSS / JS / WAV 資源版本號升至 `?v=5`，確保手機唔會載入舊快取。
- **保留 v4 五大陷阱硬核挑戰**：
  - **洋蔥**：`-25` 分、斷 Combo、**暈眩定身 0.65 秒**。
  - **反向朱古力**：`-30` 分、斷 Combo、**左右操控反向 1.8 秒**（紫色閃爍邊框同 `?! 反向!` 氣泡提示）。
  - **毛球**：`-15` 分、斷 Combo、**重度減速 55%（2.2 秒）**。
  - **像素炸彈**（新增）：**扣除至少 80 分（或當前分數 15%）**、斷 Combo、**扣 35% Turbo 氣量**、暈眩 0.7 秒；而且**金罐頭狂熱 / Luna / Milo 絕招都唔會消除炸彈！**
  - **追蹤辣椒**（新增）：**鎖定貓咪位置（頂部 0.35 秒紅線準星預警）** 後以 `1.45×` 高速俯衝，命中 `-35` 分並短暫暈眩 0.4 秒。
  - 陷阱密度由 **34% 遞升至 62%**（5 線道每波最多 3 個陷阱，保留 2 條逃生路），連 **Combo 零食雨** 亦會隔波混入陷阱！
- **純手機版 + 簡潔圖示介面**：
  - 鎖定 `100dvh` 單手拖曳體驗（移除電腦版外框與桌面按鍵提示）。
  - 簡化歡迎視窗與開始畫面，以像素 Icon 一眼睇晒 `✓ 接` 同 `✕ 避`。
- **Turbo 絕招 & 雙分頁衣櫃**：
  - **Luna「黑洞大吸力！」**：磁力吸晒好零食、自動擊碎 85px 內非炸彈陷阱（+10）。
  - **Milo「閃電暴走 ×2.5！」**：移速 +45%、撞碎非炸彈陷阱（+15 ZAP!）、分數 ×2.5。
  - 頭飾：**蝴蝶結 25🐟**、**小皇冠 80🐟**、**Y2K 墨鏡 180🐟**；服裝：**水手服 40🐟**、**超人披風 100🐟**、**Y2K 衛衣 150🐟**。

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
