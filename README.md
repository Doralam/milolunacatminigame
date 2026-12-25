# 罐罐大作戰 v26

一款專為手機瀏覽器（IG / Threads 內置瀏覽器、iOS Safari、Android Chrome）打造嘅復古 Y2K 像素風無盡生存接零食小遊戲（HTML5 Canvas + Vanilla JS + CSS），無需後端資料庫或登入系統。

## v26 更新重點
1. **COMBO 教學同被動技能教學之間多食 2 粒新零食**：進入教學第 8 步時會先清走 COMBO TIME 殘留嘅零食大雨，並改為均勻掉落 **7 粒**新零食（比 v25 嘅 5 粒多 **2 粒**，獨立常數 `INTRO_PASSIVE_SNACK_TARGET = 7`，唔影響正式遊玩布丁 `5 / 11 / 18` 變肥門檻），食夠 7 粒先觸發布丁變肥被動技能！（*唔重置玩家現有紀錄*，`SAVE_EPOCH` 維持 `'v23_reset_20261225'`）

## 保留既有功能
- v25 教學第 7 步 COMBO TIME 新增強制追蹤 3 倍大陷阱（洋蔥），撞中即刻結束 COMBO TIME 並即時彈出解釋視窗（零扣愛心）。
- v24 貓咪心情不佳後必須餵魚乾（`-10`）先肯再俾摸，以每隻貓獨立持久化記錄（`grumpyCats`）並顯示紅色提示「`💢 餵魚乾先肯俾摸`」。
- v23 更換外觀 5×2 緊湊版面（含 2 件 SSR 一眼睇晒）＋LV 並排、麻糬中陷阱扣 1.5 心 35%、被動技能大字單行顯示、教學第 8 步布丁變肥 2.4s 完整演示、金罐儲 3 罐／壞罐倒扣 Turbo 移除暈眩、流星充能＋毒綠紫色倒扣 VFX、SR／SSR 滿 LV.3 統一加像素藍心（`+0.5` / `+1.0`）、扭蛋智能防退款迴圈＋22/22 全滿級視窗、主頁餵魚乾 `-10`、移除 `UP!`、摸貓咪咕嚕／嬲嬲互動＋音效。
- v22 教學洋蔥／朱古力／毛球 2 秒即時 Buff 演示、休息中半透明黑底 `rgba(0,0,0,0.35)`＋閉眼瞓覺像素貓、精簡單行扣心膠囊、Turbo 掣 1.5× 放大、毛毛金罐上限 6 罐、雪球 Combo `×1.25` 加成、每隻貓獨立外觀＋休息中鎖定脫裝、Safari 手機全螢幕視窗適配。
- v21 麻糬 35% 陷阱變金罐、全站魚乾售價減 40%（扭蛋單抽 `45🐟`／五連 `191🐟`、貓玩具 `貓草 29🐟`／`木天蓼 68🐟`／`逗貓棒 146🐟`、貓咪 `0 / 146 / 176 / 215 / 351`）。
- 雙引擎手機音樂、QR Code 分享 JPG（零 `"dora"`）、Ko-fi 收款連結。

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
`https://doralam.github.io/milolunacatminigame/?v=26`
