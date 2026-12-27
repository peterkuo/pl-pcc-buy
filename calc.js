'use strict';

// Poland secondary market PCC 2% tax (with First Home 0% exemption, art. 9 pkt 17)
// + statutory maximum Taksa Notarialna (Dz.U. 2026 poz. 1370, eff. 2026-11-05)
// + 23% VAT + Księga Wieczysta court registry fees (Ustawa o kosztach sądowych).
// All monetary math is performed in integer grosze (1 PLN = 100 gr).

const LAW_META = Object.freeze({
  region: 'PL',
  taxYear: '2025-2026',
  effectiveFrom: '2026-11-05',
  reviewDue: '2027-01-01',
  authority: 'Ministerstwo Sprawiedliwości & Krajowa Administracja Skarbowa (KAS)',
  officialUrl: 'https://www.podatki.gov.pl/pcc-sd/pcc/'
});

const MAX_PRICE_GROSZE = 100_000_000_000; // 1,000,000,000 PLN
const DEFAULT_PRICE_PLN = 650000;
const VAT_NUM = 23;
const VAT_DEN = 100;
const KW_NOTARY_FEE_GROSZE = 30000; // § 15c Rozp. MS (Dz.U. 2026 poz. 1370): 300 PLN net max
const COURT_OWNERSHIP_FEE_GROSZE = 20000; // art. 42 ust. 1: 200 PLN
const COURT_MORTGAGE_FEE_GROSZE = 20000; // art. 42 ust. 1: 200 PLN
const COURT_NEW_KW_FEE_GROSZE = 10000; // art. 44 ust. 1 pkt 1: 100 PLN
const PCC_MORTGAGE_TAX_GROSZE = 1900; // art. 7 ust. 1 pkt 7 lit. b PCC: 19 PLN
const TAKSA_GENERAL_CAP_GROSZE = 2_500_000; // 25,000 PLN net max (Dz.U. 2026 poz. 1370)

function toUtcDayStamp(dateInput) {
  if (dateInput instanceof Date) {
    if (Number.isNaN(dateInput.getTime())) return null;
    return Date.UTC(dateInput.getUTCFullYear(), dateInput.getUTCMonth(), dateInput.getUTCDate());
  }
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateInput || '').trim());
  if (!m) return null;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

function isLawReviewDue(now = new Date()) {
  const nowDay = toUtcDayStamp(now);
  const dueDay = toUtcDayStamp(LAW_META.reviewDue);
  if (nowDay === null || dueDay === null) return false;
  return nowDay > dueDay;
}

function clampInt(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function parsePriceToGrosze(raw, fallbackGrosze = DEFAULT_PRICE_PLN * 100) {
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw)) return fallbackGrosze;
    return clampInt(Math.round(raw * 100), 0, MAX_PRICE_GROSZE, fallbackGrosze);
  }
  let s = String(raw ?? '').replace(/[\s\u00A0]+/g, '').replace(/[^\d.,-]/g, '');
  if (!s || s === '.' || s === ',' || s === '-') return 0;
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) {
    s = s.replaceAll(',', '');
  } else if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) {
    s = s.replaceAll('.', '').replace(',', '.');
  } else if (s.includes(',') && s.includes('.')) {
    const lastComma = s.lastIndexOf(',');
    const lastDot = s.lastIndexOf('.');
    if (lastComma > lastDot) s = s.replaceAll('.', '').replace(',', '.');
    else s = s.replaceAll(',', '');
  } else if (s.includes(',')) {
    const parts = s.split(',');
    if (parts.length > 2) s = s.replaceAll(',', '');
    else s = s.replace(',', '.');
  } else if (s.split('.').length > 2) {
    s = s.replaceAll('.', '');
  }
  const n = Number(s);
  if (!Number.isFinite(n)) return fallbackGrosze;
  return clampInt(Math.round(n * 100), 0, MAX_PRICE_GROSZE, fallbackGrosze);
}

function normalizeConfig(input = {}) {
  const priceGrosze = Number.isInteger(input.priceGrosze)
    ? clampInt(input.priceGrosze, 0, MAX_PRICE_GROSZE, DEFAULT_PRICE_PLN * 100)
    : parsePriceToGrosze(input.pricePln ?? DEFAULT_PRICE_PLN, DEFAULT_PRICE_PLN * 100);

  const firstHome = Boolean(input.firstHome);
  const coBuyerSharePct = clampInt(input.coBuyerSharePct, 1, 100, 100);
  const hasMortgage = Boolean(input.hasMortgage);
  const residentialHalf = input.residentialHalf === undefined ? true : Boolean(input.residentialHalf);
  const notaryDiscountPct = clampInt(input.notaryDiscountPct, 10, 100, 100);
  const includeKwNotaryFee = input.includeKwNotaryFee === undefined ? true : Boolean(input.includeKwNotaryFee);
  const extractCopies = clampInt(input.extractCopies, 0, 15, 3);
  const extractPages = clampInt(input.extractPages, 1, 50, 6);
  const newKw = Boolean(input.newKw);

  return {
    priceGrosze,
    firstHome,
    coBuyerSharePct,
    hasMortgage,
    residentialHalf,
    notaryDiscountPct,
    includeKwNotaryFee,
    extractCopies,
    extractPages,
    newKw
  };
}

// § 3 Rozporządzenie MS w sprawie maksymalnych stawek taksy notarialnej (Dz.U. 2026 poz. 1370)
function calcBaseTaksaGrosze(priceGrosze) {
  const p = clampInt(priceGrosze, 0, MAX_PRICE_GROSZE, 0);
  if (p <= 0) return 0;
  let base = 0;
  if (p <= 300_000) {
    base = 10_000; // 100 PLN
  } else if (p <= 1_000_000) {
    base = 10_000 + Math.round(((p - 300_000) * 3) / 100);
  } else if (p <= 3_000_000) {
    base = 31_000 + Math.round(((p - 1_000_000) * 2) / 100);
  } else if (p <= 6_000_000) {
    base = 71_000 + Math.round((p - 3_000_000) / 100);
  } else if (p <= 100_000_000) {
    base = 101_000 + Math.round(((p - 6_000_000) * 4) / 1000);
  } else if (p <= 200_000_000) {
    base = 477_000 + Math.round(((p - 100_000_000) * 2) / 1000);
  } else if (p <= 500_000_000) {
    base = 677_000 + Math.round(((p - 200_000_000) * 25) / 10000);
  } else {
    base = 1_427_000 + Math.round(((p - 500_000_000) * 15) / 10000);
  }
  return Math.min(TAKSA_GENERAL_CAP_GROSZE, base);
}

// § 12 ust. 1 (Dz.U. 2026 poz. 1370): degressive per-copy rate (1-10: 12 PLN, 11-20: 10 PLN, 21+: 8 PLN)
function calcExtractsNetGrosze(copies, pages) {
  if (copies <= 0 || pages <= 0) return 0;
  const p1 = Math.min(pages, 10);
  const p2 = Math.min(Math.max(pages - 10, 0), 10);
  const p3 = Math.max(pages - 20, 0);
  const perCopy = p1 * 1200 + p2 * 1000 + p3 * 800;
  return copies * perCopy;
}

// Polish tax rounding (art. 63 § 1 Ordynacja podatkowa): round to nearest full PLN (50 gr rounds up).
function roundToFullPlnGrosze(grosze) {
  return Math.round(grosze / 100) * 100;
}

function calcPccGrosze(priceGrosze, firstHome, coBuyerSharePct) {
  const p = clampInt(priceGrosze, 0, MAX_PRICE_GROSZE, 0);
  if (p <= 0) return { standardPccGrosze: 0, pccGrosze: 0, pccSavingsGrosze: 0, taxableSharePct: 100 };
  const standardPccGrosze = roundToFullPlnGrosze(Math.round((p * 2) / 100));
  if (!firstHome) {
    return {
      standardPccGrosze,
      pccGrosze: standardPccGrosze,
      pccSavingsGrosze: 0,
      taxableSharePct: 100
    };
  }
  const exemptShare = clampInt(coBuyerSharePct, 1, 100, 100);
  const taxableSharePct = 100 - exemptShare;
  if (taxableSharePct === 0) {
    return {
      standardPccGrosze,
      pccGrosze: 0,
      pccSavingsGrosze: standardPccGrosze,
      taxableSharePct: 0
    };
  }
  const taxableBase = Math.round((p * taxableSharePct) / 100);
  const pccGrosze = roundToFullPlnGrosze(Math.round((taxableBase * 2) / 100));
  const pccSavingsGrosze = Math.max(0, standardPccGrosze - pccGrosze);
  return { standardPccGrosze, pccGrosze, pccSavingsGrosze, taxableSharePct };
}

function evaluatePurchase(input = {}) {
  const cfg = normalizeConfig(input);
  const p = cfg.priceGrosze;
  const pcc = calcPccGrosze(p, cfg.firstHome, cfg.coBuyerSharePct);

  const baseTaksaNetGrosze = calcBaseTaksaGrosze(p);
  const residentialTaksaNetGrosze = cfg.residentialHalf
    ? Math.round(baseTaksaNetGrosze / 2)
    : baseTaksaNetGrosze;
  const taksaNetGrosze = p > 0
    ? Math.round((residentialTaksaNetGrosze * cfg.notaryDiscountPct) / 100)
    : 0;
  const taksaVatGrosze = Math.round((taksaNetGrosze * VAT_NUM) / VAT_DEN);
  const taksaGrossGrosze = taksaNetGrosze + taksaVatGrosze;

  const kwNotaryNetGrosze = p > 0 && cfg.includeKwNotaryFee ? KW_NOTARY_FEE_GROSZE : 0;
  const kwNotaryVatGrosze = Math.round((kwNotaryNetGrosze * VAT_NUM) / VAT_DEN);
  const kwNotaryGrossGrosze = kwNotaryNetGrosze + kwNotaryVatGrosze;

  const extractsNetGrosze = p > 0 ? calcExtractsNetGrosze(cfg.extractCopies, cfg.extractPages) : 0;
  const extractsVatGrosze = Math.round((extractsNetGrosze * VAT_NUM) / VAT_DEN);
  const extractsGrossGrosze = extractsNetGrosze + extractsVatGrosze;

  const totalNotaryNetGrosze = taksaNetGrosze + kwNotaryNetGrosze + extractsNetGrosze;
  const totalNotaryVatGrosze = taksaVatGrosze + kwNotaryVatGrosze + extractsVatGrosze;
  const totalNotaryGrossGrosze = totalNotaryNetGrosze + totalNotaryVatGrosze;

  const courtOwnershipGrosze = p > 0 ? COURT_OWNERSHIP_FEE_GROSZE : 0;
  const courtMortgageGrosze = p > 0 && cfg.hasMortgage ? COURT_MORTGAGE_FEE_GROSZE : 0;
  const courtNewKwGrosze = p > 0 && cfg.newKw ? COURT_NEW_KW_FEE_GROSZE : 0;
  const pccMortgageGrosze = p > 0 && cfg.hasMortgage ? PCC_MORTGAGE_TAX_GROSZE : 0;
  const totalCourtAndStampGrosze = courtOwnershipGrosze + courtMortgageGrosze + courtNewKwGrosze + pccMortgageGrosze;

  const totalClosingGrosze = pcc.pccGrosze + totalNotaryGrossGrosze + totalCourtAndStampGrosze;
  const totalWithPropertyGrosze = p + totalClosingGrosze;
  const effectiveCostPct = p > 0 ? (totalClosingGrosze / p) * 100 : 0;

  return {
    config: cfg,
    pcc,
    notary: {
      baseTaksaNetGrosze,
      taksaNetGrosze,
      taksaVatGrosze,
      taksaGrossGrosze,
      kwNotaryNetGrosze,
      kwNotaryVatGrosze,
      kwNotaryGrossGrosze,
      extractsNetGrosze,
      extractsVatGrosze,
      extractsGrossGrosze,
      totalNotaryNetGrosze,
      totalNotaryVatGrosze,
      totalNotaryGrossGrosze
    },
    court: {
      courtOwnershipGrosze,
      courtMortgageGrosze,
      courtNewKwGrosze,
      pccMortgageGrosze,
      totalCourtAndStampGrosze
    },
    totalClosingGrosze,
    totalWithPropertyGrosze,
    effectiveCostPct
  };
}

function encodeShareHash(cfg) {
  const c = normalizeConfig(cfg);
  const params = new URLSearchParams();
  params.set('p', String(Math.round(c.priceGrosze / 100)));
  if (c.firstHome) params.set('fh', '1');
  if (c.firstHome && c.coBuyerSharePct !== 100) params.set('sh', String(c.coBuyerSharePct));
  if (c.hasMortgage) params.set('mg', '1');
  if (!c.residentialHalf) params.set('res', '0');
  if (c.notaryDiscountPct !== 100) params.set('nd', String(c.notaryDiscountPct));
  if (!c.includeKwNotaryFee) params.set('kwf', '0');
  if (c.extractCopies !== 3) params.set('ec', String(c.extractCopies));
  if (c.extractPages !== 6) params.set('ep', String(c.extractPages));
  if (c.newKw) params.set('nkw', '1');
  return '#' + params.toString();
}

function decodeShareHash(hashStr) {
  const raw = String(hashStr || '').replace(/^#/, '');
  if (!raw || !raw.includes('=')) return null;
  const params = new URLSearchParams(raw);
  if (!params.has('p')) return null;
  return normalizeConfig({
    pricePln: params.get('p'),
    firstHome: params.get('fh') === '1',
    coBuyerSharePct: params.get('sh') ?? 100,
    hasMortgage: params.get('mg') === '1',
    residentialHalf: params.get('res') !== '0',
    notaryDiscountPct: params.get('nd') ?? 100,
    includeKwNotaryFee: params.get('kwf') !== '0',
    extractCopies: params.get('ec') ?? 3,
    extractPages: params.get('ep') ?? 6,
    newKw: params.get('nkw') === '1'
  });
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    MAX_PRICE_GROSZE,
    DEFAULT_PRICE_PLN,
    KW_NOTARY_FEE_GROSZE,
    COURT_OWNERSHIP_FEE_GROSZE,
    COURT_MORTGAGE_FEE_GROSZE,
    COURT_NEW_KW_FEE_GROSZE,
    PCC_MORTGAGE_TAX_GROSZE,
    TAKSA_GENERAL_CAP_GROSZE,
    toUtcDayStamp,
    isLawReviewDue,
    parsePriceToGrosze,
    normalizeConfig,
    calcBaseTaksaGrosze,
    calcExtractsNetGrosze,
    roundToFullPlnGrosze,
    calcPccGrosze,
    evaluatePurchase,
    encodeShareHash,
    decodeShareHash
  };
}
