# Luna & Milo's Snack Catch v4

一款專為手機瀏覽器（IG / Threads 內置瀏覽器、iOS Safari、Android Chrome）打造嘅純前端復古 Y2K 像素風 45 秒接零食小遊戲（HTML5 Canvas + Vanilla JS + CSS），無需後端資料庫或登入系統。

## v4 更新亮點
- **徹底修復手機無音樂問題（HTML5 `<audio>` PCM WAV 引擎）**：
  - 喺記憶體即時合成 22050 Hz 16-bit 單聲道 PCM WAV 像素循環背景音樂（`menu` 114 BPM、`play` 136 BPM），配合單一已解鎖嘅 `<audio loop playsinline>` 播放（並自動設定 `navigator.audioSession.type = 'playback'`），**繞過 iPhone 實體靜音掣限制**，同時支援 `data:audio/wav;base64` 後備。
  - 遊戲途中以 `playbackRate` 即時變速變調（`1.0×` 正常 → `1.14×` Fever/狂熱 → `1.26×` 最後衝刺），唔會中斷解鎖狀態。
  - 音效維持低延遲 Web Audio API，並同時處理 `'suspended'` 同 iOS `'interrupted'` 狀態，加上資源版本號 `?v=4` 防止手機快取舊檔。
- **五大陷阱硬核升級（唔再係隨便玩都高分！）**：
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
