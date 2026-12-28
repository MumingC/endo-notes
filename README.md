# 內視鏡筆記（endo-notes）

消化系內視鏡的中文讀書筆記：59 篇筆記，加上 RDI、Paris、NICE／JNET、Kudo、SEL 五個圖解頁和口試準備頁。純靜態網站，有全文搜尋和「指引與文獻」列表。

> **這是讀書筆記，不是臨床指引。** 內容可能過時或有錯，不能取代指引原文、專業判斷或院內規範。照顧病人前請自行核對原文。

## 維護狀態

作者之後不打算繼續更新。歡迎 clone 或 fork 後自己接著改；issue 和 pull request 不一定會有人回。內容大致停在 2026 年 12 月。

## 用之前請先知道

- **有 60 多處還沒查證。** 句尾標「（待查證）」的說法，還沒有核對到指引或文獻原文。找出全部：`grep -rn 待查證 data/notes`。查到出處後，補進該篇的 `sources` 再拿掉標記。
- 沒有標記的內容也不保證正確。每篇最後的「查證註記」寫了指引之間的差異和證據限制。
- 筆記整理過程用了 AI 協助。

## 在自己電腦上看

不需要安裝套件或 build，但要用 HTTP 開，直接點 HTML 檔會載不到資料。

```
python3 -m http.server 8000
```

然後開 http://localhost:8000/

## 部署

把整個資料夾放到任何靜態網站服務（Vercel、Netlify、Cloudflare Pages、GitHub Pages 等）即可，不需要 build 指令，也沒有環境變數或後端。

目前設定成請搜尋引擎不要收錄。想讓人搜尋得到，要一起改三個地方：`robots.txt`、`vercel.json` 的 `X-Robots-Tag`、每個 HTML 檔裡的 `<meta name="robots">`。

## 怎麼改

| 想改什麼 | 改哪裡 |
|---|---|
| 筆記內容 | `data/notes/<主題>.json` |
| 筆記標題與分類 | `data/catalog.json` |
| 圖解頁、口試準備 | 根目錄的 `rdi`、`paris`、`nice`、`kudo`、`sel`、`oral` `.html` |
| 畫面與搜尋 | `app.js`、`app.css`、`loader.js`、`lightbox.js` |
| 圖片 | `img/`，同時更新 `FIGURES.md` |

一篇筆記的欄位：`frame` 摘要、`abbr` 縮寫、`sections` 段落（`h` 標題、`points` 條列、`table` 表格、`figs` 圖、`refs` 文字重點加原文連結、`links` 連結）、`traps` 易錯陷阱、`remarks` 查證註記、`sources` 文獻。

新增一篇：加 `data/notes/<主題>.json`，複製一份 `notes/*.html` 改標題和 `NOTE_THEME`，在 `data/catalog.json` 的 `themes` 和 `topicThemes` 登記，並在 `tools/abbreviations.json` 補上縮寫清單。

改完執行檢查（需要 Node.js）：

```
npm test
```

## 授權

- **程式：** MIT，見 `LICENSE`。
- **筆記文字和兩張自製流程圖：** CC BY-NC 4.0，見 `LICENSE.md`。
- **其他 51 張圖：** 各有自己的授權，見 `FIGURES.md`。其中 6 張不能散布改過的版本，31 張不能商用。
