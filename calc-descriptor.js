'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "pl-pcc-buy",
  "revision": "1.2.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "PL",
    "jurisdiction": "Poland (Ministerstwo Finansów / Krajowa Administracja Skarbowa)",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Ministerstwo Finansów / Krajowa Administracja Skarbowa (KAS)",
    "officialUrl": "https://www.podatki.gov.pl/pcc-sd/rozliczenie-podatku-pcc-od-kupna-nieruchomosci/",
    "checkedAt": "2027-01-01",
    "timeZone": "Europe/Warsaw",
    "sources": [
      "ISAP / Sejm RP — Ustawa z dnia 9 września 2000 r. o podatku od czynności cywilnoprawnych (WDU20000860959): Art. 2 pkt 4 (0% VAT-subject primary market), Art. 7 ust. 1 pkt 1 lit. a (2% standard), Art. 7 ust. 1 pkt 7 lit. b (PLN 19 mortgage PCC), Art. 7a (6% on 6th+ bulk residential unit), Art. 9 pkt 17 (0% First Home / Pierwsze Mieszkanie).",
      "Podatki.gov.pl (Ministerstwo Finansów) — Rozliczenie podatku PCC od kupna nieruchomości (2%, 0% pierwsze mieszkanie, 0% rynek pierwotny, 6% od 6. lokalu, hipoteka 19 zł)."
    ],
    "exclusions": [
      "Excludes notary fees (taksa notarialna + 23% VAT), Księga Wieczysta court registry fees, real estate brokerage commissions, and bank mortgage appraisal/origination fees.",
      "Excludes partial co-buyer exemption splits, inherited-share <=50% verification, and commercial/agricultural land VAT election edge cases."
    ],
    "assumptions": [
      "Property market value is entered in PLN (exact integer grosze internally, 1 PLN = 100 gr, ungrouped, <= 2 decimal places).",
      "Per Art. 63 § 1 Ordynacja podatkowa, property PCC tax is rounded HALF_UP to nearest full PLN (50 groszy rounds up to the next full PLN).",
      "Art. 7a 6% bulk purchase rate applies to the 6th and subsequent residential unit on one land plot and takes precedence over 0% primary-market VAT and first-home exemptions."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "pl-pcc-buy-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "pl2026"
    }
  ],
  "format": {
    "currency": "PLN",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "propertyValuePln",
      "type": "money",
      "min": "100",
      "max": "100000000000",
      "default": "500000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "market",
      "type": "enum",
      "options": [
        "secondary",
        "primary"
      ],
      "default": "secondary",
      "privacy": "private",
      "required": true
    },
    {
      "id": "isFirstHome",
      "type": "enum",
      "options": [
        "false",
        "true"
      ],
      "default": "false",
      "privacy": "private",
      "required": true
    },
    {
      "id": "isSixthOrMoreBulkUnit",
      "type": "enum",
      "options": [
        "false",
        "true"
      ],
      "default": "false",
      "privacy": "private",
      "required": true
    },
    {
      "id": "hasBankMortgage",
      "type": "enum",
      "options": [
        "false",
        "true"
      ],
      "default": "false",
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "pl2026": {
      "zero": "0",
      "one": "1",
      "two": "2",
      "six": "6",
      "nineteen": "19",
      "hundred": "100",
      "tenThousand": "10000",
      "validMarketTable": {
        "secondary": "1",
        "primary": "1"
      },
      "isPrimaryTable": {
        "secondary": "0",
        "primary": "1"
      },
      "validBoolTable": {
        "false": "1",
        "true": "1"
      },
      "boolFlagTable": {
        "false": "0",
        "true": "1"
      }
    }
  },
  "nodes": [
    {
      "id": "guardPropertyValue",
      "op": "round.clamp",
      "args": [
        "$in.propertyValuePln"
      ],
      "hardMin": "100",
      "hardMax": "100000000000",
      "errorField": "propertyValuePln"
    },
    {
      "id": "marketValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validMarketTable",
        "$in.market"
      ]
    },
    {
      "id": "guardMarket",
      "op": "round.clamp",
      "args": [
        "$n.marketValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "market"
    },
    {
      "id": "firstHomeValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validBoolTable",
        "$in.isFirstHome"
      ]
    },
    {
      "id": "guardFirstHome",
      "op": "round.clamp",
      "args": [
        "$n.firstHomeValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "isFirstHome"
    },
    {
      "id": "bulkValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validBoolTable",
        "$in.isSixthOrMoreBulkUnit"
      ]
    },
    {
      "id": "guardBulk",
      "op": "round.clamp",
      "args": [
        "$n.bulkValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "isSixthOrMoreBulkUnit"
    },
    {
      "id": "mortgageValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validBoolTable",
        "$in.hasBankMortgage"
      ]
    },
    {
      "id": "guardMortgage",
      "op": "round.clamp",
      "args": [
        "$n.mortgageValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "hasBankMortgage"
    },
    {
      "id": "isPrimaryNum",
      "op": "lookup.exact",
      "args": [
        "$p.isPrimaryTable",
        "$in.market"
      ],
      "requires": [
        "$n.guardMarket"
      ]
    },
    {
      "id": "isPrimaryMarket",
      "op": "logic.eq",
      "args": [
        "$n.isPrimaryNum",
        "$p.one"
      ]
    },
    {
      "id": "isFirstHomeNum",
      "op": "lookup.exact",
      "args": [
        "$p.boolFlagTable",
        "$in.isFirstHome"
      ],
      "requires": [
        "$n.guardFirstHome"
      ]
    },
    {
      "id": "isFirstHomeBool",
      "op": "logic.eq",
      "args": [
        "$n.isFirstHomeNum",
        "$p.one"
      ]
    },
    {
      "id": "isBulkNum",
      "op": "lookup.exact",
      "args": [
        "$p.boolFlagTable",
        "$in.isSixthOrMoreBulkUnit"
      ],
      "requires": [
        "$n.guardBulk"
      ]
    },
    {
      "id": "isBulkSurchargeApplied",
      "op": "logic.eq",
      "args": [
        "$n.isBulkNum",
        "$p.one"
      ]
    },
    {
      "id": "hasMortgageNum",
      "op": "lookup.exact",
      "args": [
        "$p.boolFlagTable",
        "$in.hasBankMortgage"
      ],
      "requires": [
        "$n.guardMortgage"
      ]
    },
    {
      "id": "hasMortgageBool",
      "op": "logic.eq",
      "args": [
        "$n.hasMortgageNum",
        "$p.one"
      ]
    },
    {
      "id": "rateAfterFirstHome",
      "op": "logic.if",
      "args": [
        "$n.isFirstHomeBool",
        "$p.zero",
        "$p.two"
      ]
    },
    {
      "id": "rateAfterPrimary",
      "op": "logic.if",
      "args": [
        "$n.isPrimaryMarket",
        "$p.zero",
        "$n.rateAfterFirstHome"
      ]
    },
    {
      "id": "pccRateRaw",
      "op": "logic.if",
      "args": [
        "$n.isBulkSurchargeApplied",
        "$p.six",
        "$n.rateAfterPrimary"
      ]
    },
    {
      "id": "pccRatePct",
      "op": "math.add",
      "args": [
        "$n.pccRateRaw",
        "$p.zero"
      ]
    },
    {
      "id": "isExemptRate",
      "op": "logic.eq",
      "args": [
        "$n.pccRatePct",
        "$p.zero"
      ]
    },
    {
      "id": "propertyPccPln",
      "op": "math.mulDivRound",
      "args": [
        "$in.propertyValuePln",
        "$n.pccRatePct",
        "$p.tenThousand"
      ],
      "requires": [
        "$n.guardPropertyValue"
      ]
    },
    {
      "id": "mortgagePccRaw",
      "op": "logic.if",
      "args": [
        "$n.hasMortgageBool",
        "$p.nineteen",
        "$p.zero"
      ],
      "requires": [
        "$n.guardPropertyValue"
      ]
    },
    {
      "id": "mortgagePccPln",
      "op": "math.add",
      "args": [
        "$n.mortgagePccRaw",
        "$p.zero"
      ]
    },
    {
      "id": "totalPccPln",
      "op": "math.add",
      "args": [
        "$n.propertyPccPln",
        "$n.mortgagePccPln"
      ]
    },
    {
      "id": "standardSecondaryPccPln",
      "op": "math.mulDivRound",
      "args": [
        "$in.propertyValuePln",
        "$p.two",
        "$p.tenThousand"
      ],
      "requires": [
        "$n.guardPropertyValue"
      ]
    },
    {
      "id": "pccSavingsRaw",
      "op": "logic.if",
      "args": [
        "$n.isExemptRate",
        "$n.standardSecondaryPccPln",
        "$p.zero"
      ]
    },
    {
      "id": "pccSavingsPln",
      "op": "math.add",
      "args": [
        "$n.pccSavingsRaw",
        "$p.zero"
      ]
    },
    {
      "id": "bulkDiffRaw",
      "op": "math.sub",
      "args": [
        "$n.propertyPccPln",
        "$n.standardSecondaryPccPln"
      ]
    },
    {
      "id": "bulkSurchargeRaw",
      "op": "logic.if",
      "args": [
        "$n.isBulkSurchargeApplied",
        "$n.bulkDiffRaw",
        "$p.zero"
      ]
    },
    {
      "id": "bulkSurchargePln",
      "op": "math.add",
      "args": [
        "$n.bulkSurchargeRaw",
        "$p.zero"
      ]
    },
    {
      "id": "totalPccGrosze",
      "op": "math.mul",
      "args": [
        "$n.totalPccPln",
        "$p.hundred"
      ]
    },
    {
      "id": "totalOutlayGrosze",
      "op": "math.add",
      "args": [
        "$in.propertyValuePln",
        "$n.totalPccGrosze"
      ],
      "requires": [
        "$n.guardPropertyValue"
      ]
    },
    {
      "id": "effectivePccBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalPccGrosze",
        "$p.tenThousand",
        "$in.propertyValuePln"
      ],
      "requires": [
        "$n.guardPropertyValue"
      ]
    }
  ],
  "outputs": [
    {
      "id": "pccRatePct",
      "ref": "$n.pccRatePct",
      "type": "integer",
      "primary": false
    },
    {
      "id": "propertyPccPln",
      "ref": "$n.propertyPccPln",
      "type": "integer",
      "primary": false
    },
    {
      "id": "mortgagePccPln",
      "ref": "$n.mortgagePccPln",
      "type": "integer",
      "primary": false
    },
    {
      "id": "totalPccPln",
      "ref": "$n.totalPccPln",
      "type": "integer",
      "primary": true
    },
    {
      "id": "standardSecondaryPccPln",
      "ref": "$n.standardSecondaryPccPln",
      "type": "integer",
      "primary": false
    },
    {
      "id": "pccSavingsPln",
      "ref": "$n.pccSavingsPln",
      "type": "integer",
      "primary": false
    },
    {
      "id": "bulkSurchargePln",
      "ref": "$n.bulkSurchargePln",
      "type": "integer",
      "primary": false
    },
    {
      "id": "totalPccGrosze",
      "ref": "$n.totalPccGrosze",
      "type": "money",
      "primary": false
    },
    {
      "id": "totalOutlayGrosze",
      "ref": "$n.totalOutlayGrosze",
      "type": "money",
      "primary": false
    },
    {
      "id": "effectivePccBps",
      "ref": "$n.effectivePccBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "isExemptRate",
      "ref": "$n.isExemptRate",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "isBulkSurchargeApplied",
      "ref": "$n.isBulkSurchargeApplied",
      "type": "boolean",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
