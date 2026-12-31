'use strict';

const el = id => document.getElementById(id);
const langStorageKey = 'pl-pcc-buy.language';
const stateStorageKey = 'pl-pcc-buy.state';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

let toastTimer = 0;
let undoHandler = null;

function hideToast() {
  clearTimeout(toastTimer);
  undoHandler = null;
  if (!toast) return;
  toast.classList.remove('show', 'has-action');
  if (undoBtn) undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
}

function showToast(message, durationMs = 1900, onUndo = null) {
  if (!toast || !toastText) return;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  undoHandler = typeof onUndo === 'function' ? onUndo : null;
  if (undoBtn) undoBtn.hidden = !undoHandler;
  toast.classList.toggle('has-action', Boolean(undoHandler));
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(hideToast, undoHandler ? 4200 : durationMs);
}

if (undoBtn) {
  undoBtn.onclick = () => {
    const fn = undoHandler;
    hideToast();
    if (fn) fn();
  };
}

function setFormattedStrong(node, text) {
  node.textContent = '';
  const parts = String(text ?? '').split(/(<strong>[\s\S]*?<\/strong>)/g);
  for (const part of parts) {
    if (part.startsWith('<strong>') && part.endsWith('</strong>')) {
      const strong = document.createElement('strong');
      strong.textContent = part.slice(8, -9);
      node.append(strong);
    } else if (part) {
      node.append(document.createTextNode(part));
    }
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(langStorageKey)); } catch {}
if (el('version')) el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function loadInitialState() {
  const fromHash = decodeShareHash(location.hash);
  if (fromHash) return fromHash;
  try {
    const raw = localStorage.getItem(stateStorageKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return normalizeConfig(parsed);
    }
  } catch {}
  return normalizeConfig({ pricePln: DEFAULT_PRICE_PLN, firstHome: false, hasMortgage: true });
}

let state = loadInitialState();

function persistState() {
  try {
    localStorage.setItem(stateStorageKey, JSON.stringify(state));
  } catch {}
}

function formatPln(grosze, lang = currentLang()) {
  const val = grosze / 100;
  const loc = lang === 'pl' ? 'pl-PL' : 'en-GB';
  try {
    return new Intl.NumberFormat(loc, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(val) + ' zł';
  } catch {
    return val.toFixed(2) + ' zł';
  }
}

function formatPlnCompact(grosze, lang = currentLang()) {
  const val = grosze / 100;
  const hasDec = grosze % 100 !== 0;
  const loc = lang === 'pl' ? 'pl-PL' : 'en-GB';
  try {
    return new Intl.NumberFormat(loc, {
      minimumFractionDigits: hasDec ? 2 : 0,
      maximumFractionDigits: 2
    }).format(val) + ' zł';
  } catch {
    return (hasDec ? val.toFixed(2) : String(Math.round(val))) + ' zł';
  }
}

function formatPct(pct, lang = currentLang()) {
  const loc = lang === 'pl' ? 'pl-PL' : 'en-GB';
  try {
    return new Intl.NumberFormat(loc, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(pct);
  } catch {
    return pct.toFixed(2);
  }
}

function makeRow(labelText, netGrosze, vatGrosze, grossGrosze) {
  const tr = document.createElement('tr');
  const th = document.createElement('th');
  th.textContent = labelText;
  const tdNet = document.createElement('td');
  tdNet.className = 'num';
  tdNet.dir = 'ltr';
  tdNet.textContent = formatPln(netGrosze);
  const tdVat = document.createElement('td');
  tdVat.className = 'num';
  tdVat.dir = 'ltr';
  tdVat.textContent = vatGrosze > 0 ? formatPln(vatGrosze) : '—';
  const tdGross = document.createElement('td');
  tdGross.className = 'num';
  tdGross.dir = 'ltr';
  tdGross.textContent = formatPln(grossGrosze);
  tr.append(th, tdNet, tdVat, tdGross);
  return tr;
}

function render() {
  const lang = currentLang();
  const t = messages[lang];
  const res = evaluatePurchase(state);
  const c = res.config;

  // Law expiry check (R130)
  const expiryBanner = el('lawExpiryBanner');
  if (expiryBanner) expiryBanner.hidden = !isLawReviewDue();

  // Sync control states
  const pricePln = Math.round(c.priceGrosze / 100);
  const priceInput = el('priceInput');
  if (priceInput && document.activeElement !== priceInput) {
    priceInput.value = c.priceGrosze % 100 === 0 ? String(pricePln) : (c.priceGrosze / 100).toFixed(2);
  }

  for (const btn of document.querySelectorAll('.preset-btn')) {
    const presetVal = Number(btn.dataset.preset) * 100;
    btn.setAttribute('aria-pressed', String(c.priceGrosze === presetVal));
  }

  el('pccStandardBtn').setAttribute('aria-pressed', String(!c.firstHome));
  el('pccFirstHomeBtn').setAttribute('aria-pressed', String(c.firstHome));
  el('coBuyerField').hidden = !c.firstHome;
  const shareInput = el('coBuyerShareInput');
  if (shareInput && document.activeElement !== shareInput) {
    shareInput.value = String(c.coBuyerSharePct);
  }

  el('finCashBtn').setAttribute('aria-pressed', String(!c.hasMortgage));
  el('finMortgageBtn').setAttribute('aria-pressed', String(c.hasMortgage));

  el('propResBtn').setAttribute('aria-pressed', String(c.residentialHalf));
  el('propOtherBtn').setAttribute('aria-pressed', String(!c.residentialHalf));

  for (const btn of document.querySelectorAll('.rate-btn')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.rate) === c.notaryDiscountPct));
  }

  const copiesInput = el('extractCopiesInput');
  if (copiesInput && document.activeElement !== copiesInput) copiesInput.value = String(c.extractCopies);
  const pagesInput = el('extractPagesInput');
  if (pagesInput && document.activeElement !== pagesInput) pagesInput.value = String(c.extractPages);
  el('kwNotaryCheck').checked = c.includeKwNotaryFee;
  el('newKwCheck').checked = c.newKw;

  // Status badge text
  let badgeText = t.standardBadge;
  const isExemptBadge = c.firstHome && res.pcc.pccSavingsGrosze > 0;
  if (c.firstHome) {
    badgeText = c.coBuyerSharePct < 100
      ? t.partialBadge.replace('{share}', String(c.coBuyerSharePct))
      : t.savingsBadge.replace('{amount}', formatPlnCompact(res.pcc.pccSavingsGrosze, lang));
  }

  const statusBadge = el('statusBadge');
  statusBadge.textContent = badgeText;
  statusBadge.classList.toggle('is-exempt', isExemptBadge);
  const msStatusPill = el('msStatusPill');
  msStatusPill.textContent = badgeText;
  msStatusPill.classList.toggle('is-exempt', isExemptBadge);

  // Hero & mobile summary bar
  const totalFormatted = formatPln(res.totalClosingGrosze, lang);
  const pctFormatted = formatPct(res.effectiveCostPct, lang);
  el('heroTotal').textContent = totalFormatted;
  el('heroPct').textContent = t.heroPctPill.replace('{pct}', pctFormatted);
  el('heroSub').textContent = t.heroSub.replace('{total}', formatPln(res.totalWithPropertyGrosze, lang));

  el('msTotal').textContent = totalFormatted;
  el('msPct').textContent = pctFormatted + '%';
  el('msPcc').textContent = formatPlnCompact(res.pcc.pccGrosze, lang);
  el('msNotary').textContent = formatPlnCompact(res.notary.totalNotaryGrossGrosze, lang);
  el('msCourt').textContent = formatPlnCompact(res.court.totalCourtAndStampGrosze, lang);

  el('tilePccVal').textContent = formatPln(res.pcc.pccGrosze, lang);
  el('tileNotaryVal').textContent = formatPln(res.notary.totalNotaryGrossGrosze, lang);
  el('tileCourtVal').textContent = formatPln(res.court.totalCourtAndStampGrosze, lang);

  // Print header meta
  const pccModeStr = c.firstHome ? t.pccFirstHomeBtn : t.pccStandardBtn;
  const finModeStr = c.hasMortgage ? t.finMortgageBtn : t.finCashBtn;
  el('printHeaderMeta').textContent = t.printHeaderMeta
    .replace('{price}', formatPln(c.priceGrosze, lang))
    .replace('{pccMode}', pccModeStr)
    .replace('{finMode}', finModeStr);

  // Itemized breakdown table
  const tbody = el('breakdownBody');
  tbody.textContent = '';

  const pccRateLabel = !c.firstHome ? '2%' : (c.coBuyerSharePct === 100 ? '0%' : `2% × ${100 - c.coBuyerSharePct}%`);
  tbody.append(makeRow(t.rowPcc.replace('{rate}', pccRateLabel), res.pcc.pccGrosze, 0, res.pcc.pccGrosze));
  tbody.append(makeRow(t.rowTaksa, res.notary.taksaNetGrosze, res.notary.taksaVatGrosze, res.notary.taksaGrossGrosze));
  if (c.includeKwNotaryFee) {
    tbody.append(makeRow(t.rowKwNotary, res.notary.kwNotaryNetGrosze, res.notary.kwNotaryVatGrosze, res.notary.kwNotaryGrossGrosze));
  }
  if (c.extractCopies > 0) {
    const extLabel = t.rowExtracts.replace('{copies}', String(c.extractCopies)).replace('{pages}', String(c.extractPages));
    tbody.append(makeRow(extLabel, res.notary.extractsNetGrosze, res.notary.extractsVatGrosze, res.notary.extractsGrossGrosze));
  }
  tbody.append(makeRow(t.rowCourtOwn, res.court.courtOwnershipGrosze, 0, res.court.courtOwnershipGrosze));
  if (c.hasMortgage) {
    tbody.append(makeRow(t.rowCourtMort, res.court.courtMortgageGrosze, 0, res.court.courtMortgageGrosze));
    tbody.append(makeRow(t.rowPccMort, res.court.pccMortgageGrosze, 0, res.court.pccMortgageGrosze));
  }
  if (c.newKw) {
    tbody.append(makeRow(t.rowNewKw, res.court.courtNewKwGrosze, 0, res.court.courtNewKwGrosze));
  }

  const totalNet = res.pcc.pccGrosze + res.notary.totalNotaryNetGrosze + res.court.totalCourtAndStampGrosze;
  el('footNet').textContent = formatPln(totalNet, lang);
  el('footVat').textContent = formatPln(res.notary.totalNotaryVatGrosze, lang);
  el('footGross').textContent = totalFormatted;
  el('footGrand').textContent = formatPln(res.totalWithPropertyGrosze, lang);

  // Side-by-side 0% vs 2% comparison
  const cmpZero = evaluatePurchase({ ...c, firstHome: true, coBuyerSharePct: 100 });
  const cmpTwo = evaluatePurchase({ ...c, firstHome: false });
  el('cmpZeroVal').textContent = formatPln(cmpZero.totalClosingGrosze, lang);
  el('cmpTwoVal').textContent = formatPln(cmpTwo.totalClosingGrosze, lang);
  el('cmpSaveVal').textContent = formatPln(cmpTwo.pcc.pccGrosze - cmpZero.pcc.pccGrosze, lang);
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    if (el(id)) el(id).setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (t[key] !== undefined) node.textContent = t[key];
  }
  for (const node of document.querySelectorAll('[data-text-html]')) {
    const key = node.dataset.textHtml;
    if (t[key] !== undefined) setFormattedStrong(node, t[key]);
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'pl-pcc-buy', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(langStorageKey, choice);
    else localStorage.removeItem(langStorageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => {
  if (!choice) translate();
});

el('help').onclick = () => dialog.showModal();

// Mobile 2-tab switching
function setActiveTab(tab) {
  const isCalc = tab === 'calc';
  el('tabCalc').setAttribute('aria-selected', String(isCalc));
  el('tabBreakdown').setAttribute('aria-selected', String(!isCalc));
  el('panelCalc').classList.toggle('is-active', isCalc);
  el('panelBreakdown').classList.toggle('is-active', !isCalc);
}

el('tabCalc').onclick = () => setActiveTab('calc');
el('tabBreakdown').onclick = () => setActiveTab('breakdown');

// Input handlers (live update)
function updateState(patch) {
  state = normalizeConfig({ ...state, ...patch });
  persistState();
  render();
}

el('priceInput').oninput = e => {
  const grosze = parsePriceToGrosze(e.target.value, 0);
  updateState({ priceGrosze: grosze });
};
el('priceInput').onblur = () => render();

for (const btn of document.querySelectorAll('.preset-btn')) {
  btn.onclick = () => {
    const pln = Number(btn.dataset.preset);
    el('priceInput').value = String(pln);
    updateState({ priceGrosze: pln * 100 });
  };
}

el('pccStandardBtn').onclick = () => updateState({ firstHome: false });
el('pccFirstHomeBtn').onclick = () => updateState({ firstHome: true });

el('coBuyerShareInput').oninput = e => {
  const n = Number(e.target.value);
  if (e.target.value.trim() !== '' && Number.isFinite(n)) updateState({ coBuyerSharePct: n });
};
el('coBuyerShareInput').onblur = () => render();

el('finCashBtn').onclick = () => updateState({ hasMortgage: false });
el('finMortgageBtn').onclick = () => updateState({ hasMortgage: true });

el('propResBtn').onclick = () => updateState({ residentialHalf: true });
el('propOtherBtn').onclick = () => updateState({ residentialHalf: false });

for (const btn of document.querySelectorAll('.rate-btn')) {
  btn.onclick = () => updateState({ notaryDiscountPct: Number(btn.dataset.rate) });
}

el('extractCopiesInput').oninput = e => {
  const n = Number(e.target.value);
  if (e.target.value.trim() !== '' && Number.isFinite(n)) updateState({ extractCopies: n });
};
el('extractCopiesInput').onblur = () => render();

el('extractPagesInput').oninput = e => {
  const n = Number(e.target.value);
  if (e.target.value.trim() !== '' && Number.isFinite(n)) updateState({ extractPages: n });
};
el('extractPagesInput').onblur = () => render();

el('kwNotaryCheck').onchange = e => updateState({ includeKwNotaryFee: e.target.checked });
el('newKwCheck').onchange = e => updateState({ newKw: e.target.checked });

el('loadSampleBtn').onclick = () => {
  const prev = { ...state };
  const t = messages[currentLang()];
  state = normalizeConfig({ pricePln: DEFAULT_PRICE_PLN, firstHome: true, hasMortgage: true });
  el('priceInput').value = String(DEFAULT_PRICE_PLN);
  persistState();
  render();
  showToast(t.toastSample, 4200, () => {
    state = prev;
    el('priceInput').value = String(Math.round(prev.priceGrosze / 100));
    persistState();
    render();
    showToast(messages[currentLang()].toastRestored);
  });
};

el('resetBtn').onclick = () => {
  const prev = { ...state };
  const t = messages[currentLang()];
  state = normalizeConfig({ pricePln: DEFAULT_PRICE_PLN, firstHome: false, hasMortgage: true });
  el('priceInput').value = String(DEFAULT_PRICE_PLN);
  persistState();
  render();
  showToast(t.toastReset, 4200, () => {
    state = prev;
    el('priceInput').value = String(Math.round(prev.priceGrosze / 100));
    persistState();
    render();
    showToast(messages[currentLang()].toastRestored);
  });
};

function buildPlainSummary() {
  const lang = currentLang();
  const t = messages[lang];
  const res = evaluatePurchase(state);
  const c = res.config;
  const pccLabel = c.firstHome ? t.pccFirstHomeBtn : t.pccStandardBtn;
  const finLabel = c.hasMortgage ? t.finMortgageBtn : t.finCashBtn;
  return [
    `${t.appTitle} (${t.regionBadge})`,
    `${t.priceLabel}: ${formatPln(c.priceGrosze, lang)} | ${pccLabel} | ${finLabel}`,
    `- ${t.tilePcc}: ${formatPln(res.pcc.pccGrosze, lang)}`,
    `- ${t.tileNotary}: ${formatPln(res.notary.totalNotaryGrossGrosze, lang)}`,
    `- ${t.tileCourt}: ${formatPln(res.court.totalCourtAndStampGrosze, lang)}`,
    `${t.rowTotal}: ${formatPln(res.totalClosingGrosze, lang)} (${formatPct(res.effectiveCostPct, lang)}%)`
  ].join('\n');
}

async function copyTextSafe(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

el('copyBtn').onclick = async () => {
  const t = messages[currentLang()];
  const ok = await copyTextSafe(buildPlainSummary());
  showToast(ok ? t.toastCopied : t.toastShareFailed);
};

el('printBtn').onclick = () => {
  const t = messages[currentLang()];
  showToast(t.toastPrint, 2200);
  if (typeof window.print === 'function') window.print();
};

el('shareBtn').onclick = async () => {
  const t = messages[currentLang()];
  const hash = encodeShareHash(state);
  const baseUrl = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
  const shareUrl = baseUrl ? baseUrl + hash : '';
  const summary = buildPlainSummary();
  const textWithUrl = shareUrl ? `${summary}\n${shareUrl}` : summary;
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share(shareUrl ? { title: t.appTitle, text: summary, url: shareUrl } : { title: t.appTitle, text: summary });
      showToast(t.toastShared);
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  const ok = await copyTextSafe(textWithUrl);
  showToast(ok ? t.toastShareCopied : t.toastShareFailed);
};

translate();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
