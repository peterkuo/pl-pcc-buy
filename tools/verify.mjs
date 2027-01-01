import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const calc = require(path.join(root, 'calc.js'));
const shell = require(path.join(root, 'calc-shell.js'));
const descriptor = require(path.join(root, 'calc-descriptor.js'));
const descriptorJson = JSON.parse(read('tools/calculator-kit/descriptor.json'));
const oracles = JSON.parse(read('tools/oracles/index.json'));
const { messages } = require(path.join(root, 'locales.js'));

const BASE_DEFAULTS = Object.fromEntries(descriptor.inputs.map(f => [f.id, String(f.default)]));

test('R219 test scope is versioned, linked and confirmed', () => {
  const profile = JSON.parse(read('tools/test-profile.json'));
  assert.equal(profile.status, 'confirmed');
  assert.equal(profile.checkedVersion, 'v003');
  assert.ok(Array.isArray(profile.tasks) && profile.tasks.length >= 1);
  assert.match(read('docs/HANDOFF.md'), /test-profile\.json/);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('HTML invariants, zero inline styles, mobile first-screen 3 metrics, manual copy box, and SHA-256 CSP offline bundle', () => {
  const html = read('index.html');
  assert.match(html, /<html\b[^>]*\blang="pl"[^>]*\bdata-region="PL"/);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.match(html, /<dialog\b[^>]*\bid="aboutDialog"[^>]*\baria-labelledby="aboutTitle"/);
  assert.match(html, /id="msTotalPccVal"/);
  assert.match(html, /id="msRateVal"/);
  assert.match(html, /id="msMortgageVal"/);
  assert.match(html, /id="manualCopyBox"/);
  const offline = read('offline.html');
  assert.match(offline, /Content-Security-Policy/);
  assert.match(offline, /sha256-/);
  assert.doesNotMatch(offline, /unsafe-inline/i);
  assert.deepStrictEqual(descriptor, descriptorJson);
});

test('Trilingual pl + en + zh-TW dictionary completeness (including update & recovery keys)', () => {
  const plKeys = Object.keys(messages.pl).sort();
  const enKeys = Object.keys(messages.en).sort();
  const zhKeys = Object.keys(messages['zh-TW']).sort();
  assert.deepStrictEqual(enKeys, plKeys);
  assert.deepStrictEqual(zhKeys, plKeys);
  const html = read('index.html');
  for (const [, field] of html.matchAll(/data-text="([^"]+)"/g)) {
    assert.ok(messages.pl[field], `Missing pl.${field}`);
    assert.ok(messages.en[field], `Missing en.${field}`);
    assert.ok(messages['zh-TW'][field], `Missing zh-TW.${field}`);
  }
  for (const k of ['checking', 'latest', 'updated', 'updateFailed', 'conflictNotice', 'corruptNotice', 'clearFailedNotice', 'clearCorruptOnly', 'manualCopyLabel']) {
    assert.ok(messages.pl[k] && messages.en[k] && messages['zh-TW'][k], `missing key ${k}`);
  }
});

test('T2-MEDIUM statutory regression guards: primary-market 0% (Case 3) & 6% Art. 7a bulk surcharge (Case 5)', () => {
  const primary = calc.computePlPccBuy({ ...BASE_DEFAULTS, propertyValuePln: '700000.00', market: 'primary' }, { evaluationDate: '2026-06-01' });
  assert.equal(primary.ok, true);
  assert.equal(primary.pccRatePct, 0);
  assert.equal(primary.propertyPccPln, 0, 'Primary developer VAT-subject purchase must be 0% PCC (Art. 2 pkt 4)');
  assert.equal(primary.totalPccPln, 0);

  const bulk = calc.computePlPccBuy({ ...BASE_DEFAULTS, propertyValuePln: '400000.00', isSixthOrMoreBulkUnit: 'true' }, { evaluationDate: '2026-06-01' });
  assert.equal(bulk.ok, true);
  assert.equal(bulk.pccRatePct, 6);
  assert.equal(bulk.propertyPccPln, 24000, '6th+ bulk residential unit must incur 6% PCC = 24,000 PLN (Art. 7a)');
  assert.equal(bulk.totalPccPln, 24000);
  assert.equal(bulk.bulkSurchargePln, 16000);

  const bulkPrimary = calc.computePlPccBuy({ ...BASE_DEFAULTS, propertyValuePln: '400000.00', market: 'primary', isSixthOrMoreBulkUnit: 'true' }, { evaluationDate: '2026-06-01' });
  assert.equal(bulkPrimary.ok, true);
  assert.equal(bulkPrimary.pccRatePct, 6, 'Art. 7a 6% surcharge overrides primary-market VAT exemption');
  assert.equal(bulkPrimary.totalPccPln, 24000);
});

test('All 34 independent-hand-calculation Oracles match BOTH computePlPccBuy AND native descriptor engine', () => {
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracles.cases.length >= 34);
  for (const c of oracles.cases) {
    assert.equal(c.origin, 'independent-hand-calculation');
    const opt = { evaluationDate: c.evaluationDate };
    const a = calc.computePlPccBuy(c.input, opt);
    assert.equal(a.ok, true, `calc.js failed on ${c.id}: ${a.reason}`);
    const bRes = engine.evaluate(c.input, opt);
    assert.ok(bRes && bRes.snapshot && bRes.snapshot.outputs, `descriptor engine failed on ${c.id}`);
    const b = bRes.snapshot.outputs;
    for (const [k, exp] of Object.entries(c.expected)) {
      if (typeof exp === 'number') {
        assert.strictEqual(typeof a[k], 'number', `calc.js type mismatch ${c.id}.${k} (got ${typeof a[k]})`);
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(Number(b[k]), exp, `descriptor mismatch ${c.id}.${k}`);
      } else {
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(b[k], exp, `descriptor mismatch ${c.id}.${k}`);
      }
    }
  }
});

test('Dual-layer input validation rejects malformed dates, out-of-window dates, grouped/3-decimal PLN, and invalid enums', () => {
  const engine = createCalculatorEngine(descriptor);

  const badCases = [
    [{ ...BASE_DEFAULTS, propertyValuePln: '0.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, propertyValuePln: '-1.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, propertyValuePln: '1000000000.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, propertyValuePln: '500,000.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, propertyValuePln: '500000.123' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, market: 'developer' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, isFirstHome: 'yes' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, isSixthOrMoreBulkUnit: '6' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, hasBankMortgage: '19' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS }, '2026-02-30'],
    [{ ...BASE_DEFAULTS }, '2025-12-31'],
    [{ ...BASE_DEFAULTS }, '2027-01-01']
  ];

  for (const [inp, dt] of badCases) {
    assert.equal(calc.computePlPccBuy(inp, { evaluationDate: dt }).ok, false, `calc.js should reject ${JSON.stringify(inp)} @ ${dt}`);
    assert.equal(engine.evaluate(inp, { evaluationDate: dt }).actionsAllowed, false, `native engine should reject ${JSON.stringify(inp)} @ ${dt}`);
  }
});

test('Shell CSV formula-injection guard, clean share URL, and V2 storage opt-in/clear invariants', () => {
  assert.equal(shell.escapeCsvCell('=1+1'), `"'=1+1"`);
  assert.equal(shell.escapeCsvCell('+SUM(A1)'), `"'+SUM(A1)"`);
  assert.equal(shell.getCleanShareUrl('pl-pcc-buy', { protocol: 'file:', origin: 'null', pathname: '/x' }), 'https://peterkuo.github.io/pl-pcc-buy/');
  assert.equal(shell.getCleanShareUrl('pl-pcc-buy', { protocol: 'https:', origin: 'https://example.test', pathname: '/pl-pcc-buy/' }), 'https://example.test/pl-pcc-buy/');
  assert.equal(calc.isValidStateV2(null), false);
  assert.equal(calc.isValidStateV2({ ...BASE_DEFAULTS, market: 'invalid' }), false);
  assert.equal(calc.isValidStateV2(BASE_DEFAULTS), true);
  assert.equal(Object.keys(calc.PRESETS).length, 4);
  for (const [k, p] of Object.entries(calc.PRESETS)) {
    assert.equal(calc.computePlPccBuy(p).ok, true, `Preset ${k} must evaluate cleanly`);
  }
});
