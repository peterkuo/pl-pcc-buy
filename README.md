# PL Property PCC & Notary (`pl-pcc-buy`)

Offline-first secondary-market property closing-cost calculator for **Poland (`PL`)**.

## Features

- **PCC 2% & First Home 0% Exemption (Art. 9 pt 17 PCC Act)**: Calculates standard 2% property transfer tax rounded to full PLN (Art. 63 Ordynacja podatkowa), full 0% First Home exemption, or proportional co-buyer exemption shares, alongside side-by-side 0% vs 2% savings.
- **Statutory Maximum Taksa Notarialna (Dz.U. 2026 poz. 1370, eff. 2026-11-05)**: Progressive brackets up to the 25,000 zł net cap, residential 1/2 rate (§ 6), optional negotiated fee discount, § 15c KW court filing fee (300 zł net), § 12 degressive notarial extracts (`wypisy`, 12/10/8 zł per page), and 23% VAT calculated in integer grosze.
- **Księga Wieczysta Court Registry Fees**: Ownership entry (200 zł), optional mortgage entry (+200 zł court fee + 19 zł PCC-3 mortgage tax), and optional new KW setup (+100 zł).
- **100% Local & Offline**: Bilingual `[pl, en]` UI, clean A4 print sheet (`@media print`), URL hash sharing, single-file `offline.html` download, and zero external dependencies or uploads.

## Verification

```powershell
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node ../webapp-kit/tools/stability-lint.mjs . --strict
node ../webapp-kit/tools/stability-smoke.mjs .
node tools/preview.mjs
```

Public app directory: [TaiOne Web Apps](https://peterkuo.github.io/webApps/)
