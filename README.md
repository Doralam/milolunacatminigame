# Luna & Milo's Snack Catch v2

一款純前端復古 Y2K 像素風 45 秒接零食網頁小遊戲（HTML5 Canvas + Vanilla JS + CSS），無需後端資料庫或登入系統，專為手機瀏覽器（包括 IG / Threads 內置瀏覽器）及桌面瀏覽器最佳化。

## v2 全新功能
- **4 聲道自適應 8-bit Chiptune 背景音樂**：Web Audio API 純合成旋律、琶音、低音與節奏鼓組，隨遊戲階段自動切換：`menu` (114 BPM) → `normal` (136 BPM) → `hype` (156 BPM，Fever／狂熱／Turbo 發動時) → `sprint` (168 BPM 升全音，最後 10 秒衝刺)。
- **Combo Time 倒數條與誇張街機特效**：每次接零食重置 3.0s（強化狀態 3.8s）Combo 倒數條，達成 5/10/15/20/30 連擊觸發閃屏、衝擊波、粒子爆裂、邊緣速度線、貓咪 Q 彈壓縮伸展、殘影及中央 Combo 大字爆擊！
- **三段式升級難度**：
  - `45s → 30s`：暖身節奏
  - `30s → 10s`：加快掉落、障礙物左右搖擺、出現雙道具錯開波次與頂部 `!` 警告提示
  - `10s → 0s`：Hyper Sprint 閃框衝刺，金罐頭機率提升至 18%
- **主動技能 Turbo 絕招**：接零食儲氣至 100%，撳右下角 **⚡ 發動技能!**（或按 `Space` / `↑` / `E`）發動 5 秒絕招：
  - **Luna「超級零食大吸力！」**：磁力旋渦吸晒全場好零食、自動擊碎 110px 內障礙物（+10），零食分數 +50%。
  - **Milo「閃電分身暴走 ×3！」**：移速 +50%、全場障礙物免疫撞碎（+15 ZAP!）、零食分數 ×3 並額外掉落三文魚／雞肉乾！
- **雙分頁貓貓衣櫃（頭飾 + 服裝）**：頭飾（蝴蝶結 10🐟、小皇冠 30🐟、Y2K 像素墨鏡 50🐟）＋ 服裝（粉紅水手服 15🐟、超人披風 25🐟、Y2K 衛衣 40🐟），支援免費試戴／試著預覽與同時穿戴。
- **歡迎姓名輸入與清晰玩法引導**：首次遊玩自動彈出「3 秒睇明點玩」及姓名輸入視窗（可隨時撳左上角姓名或 `?` 重開）；結算畫面與分享挑機文字會顯示玩家專屬姓名。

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
