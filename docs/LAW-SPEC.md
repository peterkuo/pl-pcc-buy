# LAW-SPEC: Poland 2026 Real Estate PCC Purchase Tax (2% / 0% First Home / 6% Bulk) (`pl-pcc-buy`)

## 1. Metadata & Effective Window
- **App Slug**: `pl-pcc-buy`
- **Jurisdiction**: Poland (PL — Ministerstwo Finansów / Krajowa Administracja Skarbowa)
- **Statute / Scheme**: Ustawa z dnia 9 września 2000 r. o podatku od czynności cywilnoprawnych (PCC — Art. 2 pkt 4, Art. 7 ust. 1 pkt 1 & 7, Art. 7a, Art. 9 pkt 17) — 2% Secondary Market Standard, 0% First Residential Home (*Pierwsze Mieszkanie*), 0% Primary Developer (VAT-Taxed), 6% on 6th+ Bulk Residential Unit, & PLN 19 Bank Mortgage PCC
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: PLN (zł); tax rounded to full PLN (`Math.round`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | ISAP / Sejm RP | Ustawa z dnia 9 września 2000 r. o podatku od czynności cywilnoprawnych (Art. 7, Art. 7a, Art. 9 pkt 17) | https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20000860959 |
| S2 | Podatki.gov.pl (Ministerstwo Finansów) | Podatek PCC od kupna nieruchomości — 2 %, zwolnienie na pierwsze mieszkanie (0 %), 6 % od 6. lokalu, hipoteka 19 zł | https://www.podatki.gov.pl/pcc-sd/rozliczenie-podatku-pcc-od-kupna-nieruchomosci/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `propertyValuePln` | number | `> 0` | `500000` | Market value of property in PLN. |
| `market` | enum | `secondary` \| `primary` | `secondary` | `primary` (VAT-taxed developer) = `0%` PCC (unless 6th+ bulk unit). |
| `isFirstHome` | boolean | `true` \| `false` | `false` | `true` on secondary market = `0%` PCC (Art. 9 pkt 17). |
| `isSixthOrMoreBulkUnit` | boolean | `true` \| `false` | `false` | `true` -> `6%` PCC surcharge (Art. 7a). |
| `hasBankMortgage` | boolean | `true` \| `false` | `false` | `true` -> adds `PLN 19` fixed PCC on mortgage establishment (Art. 7 ust. 1 pkt 7). |

### 3.2 Core Statutory Rules (2026)
1. **Secondary Market Standard**: **`2%`** of market value, collected by notary.
2. **First Home Exemption**: **`0%`** PCC for natural person buying their first residential property on secondary market (Art. 9 pkt 17).
3. **Primary Market (Developer)**: **`0%`** PCC because transaction is subject to VAT (Art. 2 pkt 4).
4. **Bulk Purchase Surcharge**: **`6%`** PCC on the 6th and subsequent residential unit on one land plot (Art. 7a).
5. **Mortgage PCC**: **`PLN 19`** fixed for standard bank mortgage securing capped/undetermined claim.

### 3.3 Exact Calculation Algorithm
```text
if isSixthOrMoreBulkUnit: pccRate = 0.06
else if market == 'primary': pccRate = 0
else if isFirstHome: pccRate = 0
else: pccRate = 0.02
propertyPccPln = Math.round(propertyValuePln * pccRate)
mortgagePccPln = hasBankMortgage ? 19 : 0
totalPccPln = propertyPccPln + mortgagePccPln
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Secondary standard PLN 500,000, cash -> 2% = PLN 10,000)**: `propertyValuePln=500000, market=secondary, isFirstHome=false, hasBankMortgage=false, totalPccPln=10000` (S1, S2).
2. **Case 2 (Secondary first home PLN 650,000 -> 0% = PLN 0)**: `propertyValuePln=650000, market=secondary, isFirstHome=true, totalPccPln=0` (S1, S2).
3. **Case 3 (Primary market developer PLN 700,000 -> 0% = PLN 0)**: `propertyValuePln=700000, market=primary, totalPccPln=0` (S1).
4. **Case 4 (Secondary PLN 1,200,000 + bank mortgage -> 24,000 + 19 = PLN 24,019)**: `propertyValuePln=1200000, market=secondary, isFirstHome=false, hasBankMortgage=true, propertyPccPln=24000, totalPccPln=24019` (S1, S2).
5. **Case 5 (6th residential unit bulk PLN 400,000 -> 6% = PLN 24,000)**: `propertyValuePln=400000, isSixthOrMoreBulkUnit=true, propertyPccPln=24000, totalPccPln=24000` (S1, S2).

## 5. Uncertainties & Open Questions
- **Runtime Audit (`MISMATCH`, `MED`)**: Secondary `2%` (`10000`), first-home `0%` (`0`), and mortgage `19 PLN` (`24019`) match Spot Checks 1, 2, 4, but `calc.js`/UI lack primary-market `0%` (Spot Check 3) and `6%` Art. 7a 6th+ bulk unit surcharge (Spot Check 5 returns `8000` instead of `24000`).

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `implementation-bug` | Independent R0 audit found secondary 2%, first-home 0%, and mortgage PLN 19 match, but `calc.js` omits primary-market 0% (Case 3) and 6% Art. 7a bulk surcharge (Case 5). | S1, S2 |
