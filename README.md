# Luna & Milo's Snack Catch v3

一款純前端復古 Y2K 像素風 45 秒接零食網頁小遊戲（HTML5 Canvas + Vanilla JS + CSS），無需後端資料庫或登入系統，專為手機瀏覽器（包括 IG / Threads 內置瀏覽器）及桌面瀏覽器最佳化。

## v3 更新亮點
- **4 聲道自適應 8-bit Chiptune 背景音樂（已修復解鎖與增強音量）**：採用 `DynamicsCompressor` 混音、非同步 `AudioContext` 狀態監聽及 iOS/Android 首次點擊靜音解鎖，旋律、琶音、低音與鼓組隨階段切換 `menu` (114 BPM) → `normal` (136 BPM) → `hype` (156 BPM) → `sprint` (168 BPM 升全音)，並保留右上角一鍵靜音與分頁切換暫停。
- **Combo 全屏零食雨（Food Flood）**：`combo >= 3` 起額外灑落零食雨，`combo >= 10` 進入「FOOD STORM」每秒鋪滿全屏高分零食；達成 5/10/15/20/30 連擊更會觸發彩虹弧形零食幕簾！額外掉落嘅雨點零食唔會扣減 Combo Time。
- **10% → 70% 遞升難度曲線**：由開局 10%（0.72s / 1.15× 速）平滑攀升至最後 10 秒 70% 極限衝刺（0.18s / 2.65× 速、雙/三連波次、40% 障礙率與俯衝洋蔥/朱古力），採用 5 線道公平防堵設計，每波最多 2 個障礙物。
- **Turbo 主動貓咪絕招**：儲滿 100% 撳右下角 **⚡ 發動技能!**（或按 `Space` / `↑` / `E`）發動 5 秒絕招：
  - **Luna「超級零食大吸力！」**：磁力旋渦吸晒全場好零食、自動擊碎 110px 內障礙物（+10），零食分數 +50%。
  - **Milo「閃電分身暴走 ×3！」**：移速 +50%、全場障礙物免疫撞碎（+15 ZAP!）、零食分數 ×3 並額外掉落零食！
- **雙分頁貓貓衣櫃（合理化小魚乾價位）**：
  - 頭飾：**蝴蝶結 25🐟**、**小皇冠 80🐟**、**Y2K 像素墨鏡 180🐟**
  - 服裝：**粉紅水手服 40🐟**、**超人披風 100🐟**、**Y2K 衛衣 150🐟**
- **歡迎姓名輸入與清晰上手引導**：首次遊玩自動彈出「3 秒睇明點玩」及姓名輸入視窗（可隨時撳左上角姓名或 `?` 重開）；結算畫面與分享挑機文字會顯示玩家專屬姓名。

## 修改 Ko-fi 打賞連結
打開 [`index.html`](index.html)，喺 `<head>` 底部修改 `KOFI_URL` 變數：

```js
const KOFI_URL = "https://ko-fi.com/YOUR_USERNAME";
```

## 本機預覽
直接用瀏覽器打開 `index.html`，或者喺專案目錄啟動靜態伺服器：

```bash
python3 -m http.server 8000
```

然後瀏覽 `http://localhost:8000`。

## 部署至 GitHub Pages
1. 將檔案推送到 GitHub Repository 分支（目前預設分支為 `feat/snack-catch-game`，或可改名為 `main`）。
2. 前往 Repo 的 **Settings → Pages**。
3. **Source** 選擇 `Deploy from a branch`，揀選分支及 `/ (root)`，按 **Save**。
