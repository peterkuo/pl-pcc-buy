# HANDOFF — pl-pcc-buy

- **Status**: `UPGRADED_V003_T2_MEDIUM` (published legacy repo upgraded to `calculator-kit v1.2` + locked `v1.1.0-shell`)
- **Updated**: `2027-01-01`
- **Release**: `v003` (`version.js`)
- **Shell**: `calculator-kit v1.2` / locked `v1.1.0-shell` (`SHELL_VERIFIED: true`)
- **Law Spec**: [docs/LAW-SPEC.md](LAW-SPEC.md) — `R0-VERIFIED` (`check-law-spec.mjs --require-r0-verified` PASS)
- **Test Profile**: [tools/test-profile.json](../tools/test-profile.json) (`R219 confirmed v003`)
- **Statutory Fixes (T2-MEDIUM #24)**: Added primary-market developer VAT-subject 0% PCC (Art. 2 pkt 4, Case 3) and 6th+ residential unit bulk purchase 6% PCC surcharge (Art. 7a, Case 5) alongside 2% secondary standard, 0% First Home (Art. 9 pkt 17), and PLN 19 bank mortgage PCC (Art. 7 ust. 1 pkt 7).
- **Hard Gates**: All 8/8 gates verified via `run-all-gates.mjs pl-pcc-buy`
- **Independent Jury 2.2 Audit**: `PASS` (`98/100`, Round 1, `0 P0 / 0 P1`)
