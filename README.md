# 罐罐大作戰 v34

一款專為手機瀏覽器（IG / Threads 內置瀏覽器、iOS Safari、Android Chrome）打造嘅復古 Y2K 像素風無盡生存接零食小遊戲（HTML5 Canvas + Vanilla JS + CSS），無需後端資料庫或登入系統。

## v34 更新重點
1. **接入 Google Analytics 4（`G-JQWP0HGP47`）**：自動統計瀏覽人次、來源（例如 IG / Threads）同活躍人數，並加入唔含個人資料（唔會傳送玩家名稱）嘅遊戲事件追蹤：`tutorial_start`、`tutorial_complete`、`game_start`、`game_over`、`kofi_click`、`share_jpg_open`、`share_jpg_native`、`share_text_click`、`feed_cat`、`pet_cat`、`buy_cat`、`buy_toy`、`gacha_pull`。（*唔重置玩家現有紀錄*，`SAVE_EPOCH` 維持 `'v33_reset_20261225'`）

## 保留既有功能
- v33 一次性全球玩家紀錄重置（`SAVE_EPOCH = 'v33_reset_20261225'`）。
- v32 QR JPG 介面刪走長按提示並更新後備分享提示；咕嚕音效壓低背景音樂至 `16%`（`1750ms`），升級 4 層暖中頻泛音（`110–440Hz`）＋ `620Hz` 強化＋呼吸氣音＋收尾顫音。
- v31 教學物品全程順暢連續掉落（`INTRO_PARADE_DROP_SEC = 3.60s`，唔再停喺半空），配合 2 秒陷阱示範動態微調速度，啱啱好逐個跌到落貓貓面前。
- v30 超大斜體設計感掃屏字效（`教學開始` 4.0 秒中央停留約 3.2 秒 ≥ 3 秒、`教學完成` → `正式開始`）、壓縮說明視窗倒數（`2.6s`）同布丁閃爍等待（`2.0s`）、以及同屏登場列隊。
- v29 全遊戲用語統一為地道香港廣東話（外觀／衣櫃、扭蛋機、貓玩具、貓咪店、教學／遊戲提示同結算字眼），保留全部原有指定名稱同按鈕。
- v28 主頁右上 `?` 嘅「介面說明」擴充至 **6 步（`1/6–6/6`）**，新增第 5 步「`🐟 餵貓咪食魚乾`」同第 6 步「`✋ 摸貓咪互動`」。
- v27 收買貓咪介面改用平衡「`特點`／`代價`」雙行標籤呈現 5 隻貓咪，語氣正面中性，主頁角色卡簡介亦同步更新。
- v26 COMBO 教學同被動技能教學之間先清走殘留零食大雨，均勻掉落 **7 粒**新零食（比 v25 多 2 粒，`INTRO_PASSIVE_SNACK_TARGET = 7`）食夠先觸發布丁變肥被動技能。
- v25 教學第 7 步 COMBO TIME 新增強制追蹤 3 倍大陷阱（洋蔥），撞中即刻結束 COMBO TIME 並即時彈出解釋視窗（零扣愛心）。
- v24 貓咪心情不佳後必須餵魚乾（`-10`）先肯再俾摸，以每隻貓獨立持久化記錄（`grumpyCats`）並顯示紅色提示「`💢 餵魚乾先肯俾摸`」。
- v23 更換外觀 5×2 緊湊版面（含 2 件 SSR 一眼睇晒）＋LV 並排、麻糬中陷阱扣 1.5 心 35%、被動技能大字單行顯示、教學第 8 步布丁變肥完整演示、金罐儲 3 罐／壞罐倒扣 Turbo 移除暈眩、流星充能＋毒綠紫色倒扣 VFX、SR／SSR 滿 LV.3 統一加像素藍心（`+0.5` / `+1.0`）、扭蛋智能防退款迴圈＋22/22 全滿級視窗、主頁餵魚乾 `-10`、移除 `UP!`、摸貓咪咕嚕／嬲嬲互動＋音效。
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
`https://doralam.github.io/milolunacatminigame/?v=30`
