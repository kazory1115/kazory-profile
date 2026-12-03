# JSON 內容維護指南

我將網站內容集中在以下檔案：

- `src/content/projects.json`
- `src/content/writings.json`
- `src/content/site.json`

我修改內容後會先執行：

```bash
npm run validate:content
```

驗證器會檢查必填欄位、資料型別、日期、狀態、URL、重複 ID／slug，以及 content block 結構。

## 新增文章

```json
{
  "slug": "repository-pattern-notes",
  "title": "Repository Pattern 實作筆記",
  "publishedAt": "2026-08-13",
  "category": "系統設計",
  "status": "published",
  "excerpt": "列表使用的一句話摘要。",
  "tags": ["Repository", "API"],
  "readingMinutes": 5,
  "featuredRank": null,
  "content": [
    { "type": "heading", "level": 2, "text": "問題背景" },
    { "type": "paragraph", "text": "文章段落。" },
    { "type": "list", "ordered": false, "items": ["項目一", "項目二"] }
  ]
}
```

- `slug`：唯一且穩定的文章網址識別。
- `publishedAt`：`YYYY-MM-DD`；草稿尚未決定日期時可用 `null`。
- `status`：只能是 `published` 或 `draft`。公開列表預設隱藏草稿；production build 另由 public-content-plugin 排除草稿，避免內文進入公開 JS 資產。
- `featuredRank`：精選排序；不精選填 `null`。
- `readingMinutes`：正整數，由資料層轉成顯示文字。

## 新增專案

```json
{
  "id": "5",
  "slug": "new-project",
  "title": "專案名稱",
  "year": 2026,
  "category": "系統重構",
  "kind": "public",
  "description": "列表使用的專案摘要。",
  "technologies": ["PHP", "Vue 3", "MySQL"],
  "sourceUrl": "https://github.com/example/repository",
  "status": "published",
  "sortOrder": 5,
  "featuredRank": null,
  "content": [
    { "type": "heading", "level": 2, "text": "專案背景" },
    { "type": "paragraph", "text": "案例內容。" }
  ]
}
```

- `id` 與 `slug` 都必須唯一；`id` 一律使用字串。
- `sourceUrl` 只能是 HTTPS URL，沒有連結時填 `null`。
- `sortOrder` 控制完整列表順序，不再把資料庫 ID 當排序規則。

## Content blocks

支援下列 block：

```json
{ "type": "heading", "level": 2, "text": "標題" }
{ "type": "paragraph", "text": "段落" }
{ "type": "quote", "text": "引用" }
{ "type": "list", "ordered": true, "items": ["第一項"] }
{ "type": "code", "language": "js", "code": "console.log('ok')" }
{ "type": "table", "headers": ["欄位", "用途"], "rows": [["id", "識別"]] }
```

所有文字由 Vue escape 後呈現；不要在文字欄位放 HTML。若未來接 CMS，API 也應回傳相同 block shape，避免重新引入未清洗的 HTML。

## 工作案例、公開作品與成果界線

- 專案必填 `kind`：`work`（工作案例）或 `public`（公開作品）。與 `category` 技術分類分開；Repository 支援 `list({ kind })`，摘要保留 kind，facets 提供 kinds。
- `featuredRank` 在來源群組內排序；首頁分別以 `kind + featured` 讀三個工作案例與三個公開作品。工作案例不要因沒有 sourceUrl 就推定，公開作品也可能暫無原始碼連結。
- `status` 僅控制文章／案例是否公開，不表示功能已部署或作品已完成。我在各案例內文記錄交付狀態，不用「工作功能均已上線」的全站概括。原本的問卷分析報告尚在本地開發、未部署，保留為本地實驗；首頁 LLM 主案例改為地圖地址候選分析。個人作品的 MVP、原型及待驗收狀態仍須保留。
- 工作案例沿用既有 blocks，依序寫問題與情境、我的判斷及分工、方案與取捨、驗證、結果及量測條件、限制及未留存資訊。表格保留樣本與指標的對應；code block 的流程／規則需標為自行重述或合成示例。
- API 查詢改善的 36,415 → 1,268 與 13,837 → 3,508 是本機第二輪 40／27 個情境的查詢量；XLSX 的 26.29 → 2.35 秒及 698 → 4 MiB 是 Windows、20,000 筆 × 31 欄、暖機後新舊各三次的寫檔量測。不推廣為全站延遲或整條匯出效能。
- 打包早期約 2 GB 摘要與後續約 3 GB 的單次成功下載缺同條件對照，不能拼成完整實驗。通知僅描述減少輪詢、合併摘要、分散尖峰，未取得成本對照時不宣稱雲端費用改善比例。
- 我以第一人稱描述案例，工作經歷保留正式公司名稱，案例省略產品名稱、模組代號及業務識別字，保留讀者理解問題所需的技術資訊。我不加入內部程式碼、客戶資料、原始輸入、session、金鑰或本機來源路徑，也不把 Agent 回報改寫成親自執行的驗收。
- 我會區分自己的工作與 Agent 執行內容：我主導需求、業務判斷、選型、分工、人工回饋與交付，主要程式改寫及自動測試由 Agent 執行。離線 Codex／Gemini 模式僅為已要求移除的歷史實驗。
- 網站定位以 `site.profile.title`／`intro` 同步首頁、About、頁尾，另維護 `index.html` 網站描述。`profile.summary` 第一段是簡介，第二段為我主導的工作，第三段為 Agent 執行與分工；後兩段也供首頁角色區使用。`focusAreas` 保存五步 Agent 工作方式，`engineeringPrinciples` 保存個人判斷。
- 我保留既有 project ID／slug 與 writing slug 相容；舊識別字僅用於資料查找，不在可見文案、標籤或入口使用。新增地圖分析案例與文章各有獨立 ID／slug，不能直接把報告實驗重新命名為已上線的地圖功能。新文章日期是本站內容整理日期，不拿來代替歷史功能上線日期。資料不足的文章維持 draft；公開頁面不使用 includeDrafts 或 draft status。

修改 kind、摘要或公開邊界後執行 `npm run check`；桌面及手機檢查首頁分組、來源篩選、舊 ID／slug、文章相鄰導航與草稿直連。瀏覽器檢查不替代歷史功能驗收或模型品質評估。

文章內頁只呈現分類、日期、預估閱讀時間與標籤，不顯示「已發布」等管理狀態；status 仍由 Repository 與正式建置用於排除草稿。
