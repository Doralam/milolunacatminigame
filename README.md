# Luna & Milo's Snack Catch

一款純前端復古 Y2K 像素風 45 秒接零食網頁小遊戲（HTML5 Canvas + Vanilla JS + CSS），無需後端資料庫或登入系統，專為手機瀏覽器（包括 IG / Threads 內置瀏覽器）及桌面瀏覽器最佳化。

## 特色
- **Y2K 像素美學**：採⽤ ROMANTIC BUBBLE 柔亮撞色盤（`#FFF1B5` / `#9EA6FF` / `#98C1A5` / `#FF6F7D` / `#FF5BB2` / `#B8F566`）與純黑粗邊框像素對話氣泡。
- **雙角色技能 + 今日主子 Mood**：
  - **Luna（灰白虎斑貓女）**：「貪吃磁鐵」—— 接好零食嘅判定寬度比 Milo 大 25%（唔會吸到障礙物）。
  - **Milo（橘白貓仔）**：「身手敏捷」—— 移動更靈敏，且 Combo 倍率額外 +0.5×。
  - **今日 Mood**：根據本機日期自動輪換 6 種加成效果。
- **45 秒微上癮玩法**：
  - 雞肉乾 `+10`、三文魚 `+20`、金罐頭 `+100`（觸發 3 秒 Catnip Rush 貓薄荷狂熱）。
  - 洋蔥／朱古力 `-10`（短暫震動 + `X_X` 暈眩 + 斷 Combo）、毛球 `-5`（減速 1.5 秒）。
  - Web Audio API 五聲音階（Do-Re-Mi-Sol-La）合成 8-bit 音效、Combo ×10 進入 Fever ×2、最後 10 秒衝刺閃框。
- **跨局累積（localStorage）**：最高分、小魚乾、3 款可試戴／解鎖像素飾品（蝴蝶結、小皇冠、Y2K 像素墨鏡）及 3 個徽章進度。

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
1. 將檔案推送到 GitHub Repository（例如 `main` 分支）。
2. 前往 Repo 的 **Settings → Pages**。
3. **Source** 選擇 `Deploy from a branch`，Branch 選 `main` 及 `/ (root)`，按 **Save**。
4. 等待數十秒即可獲得免費 HTTPS 公開連結，方便放上 IG / Threads Bio 分享！
