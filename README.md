# 當企業不再需要新人，誰來接班？

NTUST EMBA｜競爭優勢與創新策略（梁瓊如 教授）｜第五小組｜報告人：林宜鋒 Lawrence

這是一份 36 頁的互動式 HTML 簡報，內含兩段程式化手繪動畫（故事一約 96 秒，故事二約 118 秒）。只用標準 HTML、CSS、JavaScript 寫成，不需要安裝任何套件。

## 兩種使用方式

1. **單一檔案（推薦課堂使用）**：直接用 Chrome 或 Edge 開啟 `Group5_HBR_Human-AI_Talent_Strategy.html`。圖片已內嵌在檔案裡，離線也能播放。
2. **專案資料夾**：開啟本資料夾的 `index.html`，或部署到 GitHub Pages。

## 部署到 GitHub Pages

1. 在 GitHub 建立新的 repository，建議設為 Private。如需公開，請先與公司確認悠遊卡相關內容是否可以公開。
2. 把本資料夾的全部內容上傳到 repository 根目錄。
3. 到 Settings → Pages，Source 選「Deploy from a branch」，Branch 選 `main`、資料夾選 `/ (root)`，然後儲存。
4. 約 1 分鐘後即可透過 `https://<帳號>.github.io/<repository>/` 開啟。網址加上 `#/12` 可直接跳到第 12 頁。

## 操作

| 按鍵 | 功能 |
| --- | --- |
| ← → ／ PageUp PageDown | 切換投影片 |
| Home ／ End | 跳到首頁／最後一頁 |
| F | 全螢幕 |
| Esc | 退出全螢幕、關閉浮層 |
| M | 靜音 |
| Space | 故事頁播放／暫停 |
| N | 講者備註（面板內可開啟獨立講者視窗） |
| O | 縮圖總覽（標示 30 分鐘版可略過的頁面） |

- 底部控制列提供章節導航、總覽、資料來源、備註、靜音、降低動畫與全螢幕。滑鼠靜止 2.6 秒後會自動隱藏。
- 頁面上的小型來源標籤（A–E）可以點擊，會展開來源、時間、定義與限制。
- 在輸入框或滑桿中操作時，不會觸發快捷鍵。
- 觸控裝置可左右滑動換頁。

## 投票（P04 與 P33）

這兩頁沒有連線後端，票數由報告人依現場舉手人數手動輸入。P04 按下「儲存為開場投票」後，票數會存在這台電腦的瀏覽器中（localStorage），P33 會讀取並與重新投票的結果並排比較。

正式報告前，請在 P04 按「清除」，把排練時輸入的票數歸零。

## 旁白音訊（VoAI）

動畫播放器的「旁白」選單有三種模式：

- **關**：只有配樂與字幕（預設）。
- **瀏覽器語音試聽**：使用瀏覽器內建語音，僅供排練試聽，不是 VoAI 正式聲音。
- **VoAI 音檔**：播放你放在以下位置的 MP3。

```
assets/audio/story1/scene01.mp3 … scene08.mp3
assets/audio/story2/scene01.mp3 … scene09.mp3
```

每場景一個檔案，旁白文字請見 `storyboards.md`。故事二的 scene00 是聲明畫面，沒有旁白。

音檔只在「專案資料夾」版本有效，單一檔案版沒有音檔路徑。如果某句旁白比場景長，請把音檔交給我，我會依實測長度調整場景時間與字幕。

## 字幕與分鏡

- `assets/subtitles/`：兩段故事的 SRT 與 WebVTT 雙語字幕，時間碼與播放器一致。
- `storyboards.md`：分鏡總表與旁白。
- `speaker-notes.md`：36 頁完整講稿、建議時間與 30 分鐘精簡路徑。
- `sources.md`：所有資料來源與 A–E 資訊屬性。

## 影片

本次交付的是瀏覽器即時播放的 SVG 動畫，尚未輸出 MP4。正式旁白音檔到位後，可以用 Chrome 逐格擷取 1920×1080、30fps，再以 ffmpeg 編碼成 H.264 MP4。

## 檔案結構

```
index.html            簡報主頁（36 頁）
styles.css            視覺設計系統
data.js               資料來源登錄、講稿、30 分鐘路徑
app.js                導覽、互動功能、講者模式
stories/engine.js     動畫引擎（統一時間軸、配樂、字幕、旁白）
stories/story01.js    故事一《消失的新人》
stories/story02.js    故事二《2031，誰來接班？》
assets/images/        小組與報告人圖片（原圖，未以 AI 重新生成）
assets/audio/         VoAI 旁白音檔放置處
assets/subtitles/     SRT／VTT
```

## 聲明

悠遊卡公司相關內容是公開業務背景結合第五小組的假設情境與策略建議，不代表公司正式政策或實際成果。報告人照片只移除了舊報告的背景手寫標語，人物本身未經任何修改。
