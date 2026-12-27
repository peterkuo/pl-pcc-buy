# pl-pcc-buy 接手紀錄

## 基本識別與地區歸類

- **專案 Slug**：`pl-pcc-buy`
- **顯示名稱**：PL Property PCC & Notary（中文：波蘭二手房 PCC 2% 與公證費）
- **地區分類**：**(A) 類硬法規／硬格式地區限定**，`data-region="PL"`（Poland）
- **當前版本**：`v001 · Beta`（`version.js` 為 `v001`）
- **支援語系**：雙語 `[pl, en]`（Beta 期豁免；`#language` 收折於「？」彈窗頂端，首選不支援回退 `en`）
- **發布狀態**：**已完成本機初始化提交（`main`）與 Local 清單登記，待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（嚴禁個別對話搶跑 `gh repo create`）。

## 2026-12-28 出廠驗證與評審團 2.1 紀錄

- **`node tools/prepare-preview.mjs`**：`Preview v001`（已同步產製 `offline.html` 與自訂房屋＋% 印記圖示 `icons/app-{180,192,512}.png`）。
- **`node --test tools/verify.mjs`**：**20 / 20 通過**（含 `LAW_META`、`isLawReviewDue()`、PCC 2%／首購 0%／共買比例／Art. 63 整數元進位、Dz.U. 2026 poz. 1370 公證費級距＋23% VAT 零尾差、中英千分位解析、`directory-names.json` 18 語驗證、離線白名單、SW 快取與無孤兒控件）。
- **`stability-lint.mjs . --strict`**：**0 error(s), 0 warn(s)**。
- **`stability-smoke.mjs .`**：**8 / 8 gates PASS**（桌機 `1280×800` `shRatio=1.00`、手機 `390×844` Calc `shRatio=1.00` / Breakdown `shRatio=1.37`、`<header>` `44px`、無水平溢位、毀損儲存自癒、`file://offline.html` 零錯誤）。
- **獨立唯讀評審團 2.1 分數**：第 1 輪 `89/100`（修繕 `@media print [hidden]` 防護、英文千分位逗號解析、`shRatio=1.00` 桌機一屏與 Top-Layer Toast 頂部錨定）→ 第 2 輪複驗 **`94 / 100`（零 P0 / 零 P1，R105/R110/R099/R053/R127/R130/R170/R203 八項全綠放行）**；並順手補齊最後兩個微打磨 P2（`#undoBtn` 44×44px 熱區與 `.ms-top` `flex-wrap: wrap`）。

## 18 語系一句話自然簡介草稿（R040，供公開清單與 GH 發布員／公關使用）

- `en`: Calculate Poland secondary-market 2% PCC tax (with First Home 0% exemption), 2026 Taksa Notarialna (+23% VAT), and KW court fees offline. (Poland only)
- `zh-TW`: 離線試算波蘭二手房 PCC 2% 稅（含首購 0% 免稅判斷）、2026 法定上限公證費（含 23% VAT）與土地登記法院規費。（僅適用波蘭）
- `zh-CN`: 离线试算波兰二手房 PCC 2% 税（含首购 0% 免税判断）、2026 法定上限公证费（含 23% VAT）与土地登记法院规费。（仅适用波兰）
- `ja`: ポーランド中古不動産のPCC 2%税（初回購入0%免税判定対応）、2026年上限公証費用（VAT 23%込）、登記裁判所手数料をオフライン試算。（ポーランド限定）
- `ko`: 폴란드 중고 주택 매매 PCC 2% 세금(생애 첫 주택 0% 면제 포함), 2026년 공증비 상한(+23% VAT), 등기 법원 수수료를 오프라인으로 계산합니다.(폴란드 전용)
- `es`: Calcula sin conexión el impuesto PCC del 2% en Polonia (exención 0% primera vivienda), arancel notarial 2026 (+23% IVA) y tasas registrales. (Solo Polonia)
- `pt`: Calcule offline o imposto PCC de 2% na Polônia (isenção 0% no primeiro imóvel), taxas notariais de 2026 (+23% IVA) e custas de registro. (Somente Polônia)
- `fr`: Calculez hors ligne la taxe PCC de 2 % en Pologne (exonération 0 % premier achat), les frais de notaire 2026 (+23 % TVA) et frais judiciaires. (Pologne uniquement)
- `de`: Polens 2-%-PCC-Steuer (inkl. 0-%-Erstkäuferbefreiung), gesetzliche Notarkosten 2026 (+23 % MwSt.) und Grundbuchgebühren offline berechnen. (Nur Polen)
- `it`: Calcola offline l'imposta PCC del 2% in Polonia (esenzione 0% prima casa), onorario notarile 2026 (+23% IVA) e spese di registro. (Solo Polonia)
- `ru`: Офлайн-расчёт налога PCC 2% в Польше (льгота 0% на первое жильё), нотариального тарифа 2026 (+23% НДС) и судебных пошлин KW. (Только Польша)
- `tr`: Polonya ikinci el konut alımında %2 PCC vergisini (ilk ev %0 muafiyeti), 2026 noter ücretini (+%23 KDV) ve tapu harçlarını çevrimdışı hesaplayın. (Yalnızca Polonya)
- `ar`: احسب دون اتصال ضريبة العقار المستعمل PCC 2% في بولندا (مع إعفاء المنزل الأول 0%) ورسوم كاتب العدل 2026 (+23% ضريبة) ورسوم المحكمة. (لبولندا فقط)
- `hi`: पोलैंड में सेकेंडरी-मार्केट 2% PCC कर (पहले घर पर 0% छूट सहित), 2026 नोटरी शुल्क (+23% VAT) और कोर्ट रजिस्ट्री शुल्क की ऑफ़लाइन गणना करें। (केवल पोलैंड)
- `bn`: পোল্যান্ডের সেকেন্ডারি প্রপার্টি ২% PCC কর (প্রথম বাড়িতে ০% ছাড়সহ), ২০২৬ সালের নোটারি ফি (+২৩% ভ্যাট) ও কোর্ট রেজিস্ট্রি খরচ অফলাইনে হিসাব করুন। (শুধুমাত্র পোল্যান্ড)
- `id`: Hitung offline pajak PCC 2% properti sekunder Polandia (cek bebas pajak 0% rumah pertama), biaya notaris 2026 (+23% PPN), dan biaya pengadilan KW. (Khusus Polandia)
- `vi`: Tính ngoại tuyến thuế PCC 2% mua nhà cũ tại Ba Lan (miễn 0% nhà đầu tiên), phí công chứng 2026 (+23% VAT) và lệ phí tòa án KW. (Chỉ dành cho Ba Lan)
- `th`: คำนวณภาษี PCC 2% บ้านมือสองในโปแลนด์ (พร้อมสิทธิ์ยกเว้น 0% บ้านหลังแรก), ค่าธรรมเนียมโนตารี 2026 (+VAT 23%) และค่าธรรมเนียมศาลแบบออฟไลน์ (เฉพาะโปแลนด์)

## 待辦與轉正式版前提

- **GH 發布員接手**：單線執行 `gh repo create`、推送 `main`、啟用 GitHub Pages、並於 `directory-queue` 登記 `data-region="PL"`。
- **未來轉正式版（摘除 `Beta`）**：補齊全 18 語 UI（`locales.js`）並依 `PERSONA-QA.md` 完成假人實測。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T16:53:59.408Z
- **GitHub 儲存庫**：https://github.com/peterkuo/pl-pcc-buy（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/pl-pcc-buy/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs pl-pcc-buy --sync --queue` 投遞至 `webApps` 待合批收錄。
