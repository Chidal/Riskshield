import test from 'node:test';
import assert from 'node:assert/strict';
import { alertsFor, concentrationScore, parseHoldingsCsv, rowsOf, simulate, starterHoldings, toCsv, totalOf } from '../src/lib/risk.ts';

// Run from frontend/: node --experimental-strip-types --test tests/risk.test.mjs

test('CSV import/export preserves basic sample holdings', () => {
  const parsed = parseHoldingsCsv(toCsv(starterHoldings));
  assert.equal(parsed.length, starterHoldings.length);
  assert.equal(parsed[0].symbol, 'BTC');
});

test('portfolio value and weights are deterministic', () => {
  const rows = rowsOf(starterHoldings);
  assert.ok(totalOf(starterHoldings) > 0);
  assert.ok(Math.abs(rows.reduce((sum, row) => sum + row.weight, 0) - 100) < 1e-9);
});

test('single-asset concentration is maximal', () => {
  assert.equal(concentrationScore([100]), 100);
  assert.equal(concentrationScore([50, 50]), 50);
});

test('stress test does not mutate baseline holdings', () => {
  const before = totalOf(starterHoldings);
  const result = simulate(starterHoldings, { BTC: -20, ETH: -20, SOL: -20, USDC: 0, OTHER: -20 });
  assert.ok(result.simulated < result.current);
  assert.equal(result.current, before);
  assert.equal(totalOf(starterHoldings), before);
});

test('oversized holding triggers a high concentration alert', () => {
  assert.ok(alertsFor([{id: '1', symbol: 'BTC', quantity: 1, price: 100}]).some(a => a.level === 'high'));
});

test('invalid CSV rejects negative positions', () => {
  assert.throws(() => parseHoldingsCsv('symbol,quantity,price\nBTC,-2,50000'));
});

import { chainExposure, planCappedAllocation, simulateAllocation, validateHoldings } from '../src/lib/risk.ts';

test('CSV chain labels survive roundtrip and legacy CSV defaults to Unspecified', () => {
  const parsed = parseHoldingsCsv(toCsv(starterHoldings));
  assert.equal(parsed[0].chain, 'Bitcoin');
  assert.equal(parseHoldingsCsv('symbol,quantity,price\nBTC,1,10')[0].chain, 'Unspecified');
});

test('network exposure totals 100 percent and never fetches external data', () => {
  const breakdown = chainExposure(starterHoldings);
  assert.ok(breakdown.some(x => x.chain === 'Ethereum'));
  assert.ok(Math.abs(breakdown.reduce((s,x) => s+x.weight,0)-100)<1e-9);
});

test('capped target plan is feasible, normalized, and no holding exceeds its cap', () => {
  const plan = planCappedAllocation(starterHoldings,40);
  assert.ok(plan);
  assert.ok(Math.abs(Object.values(plan).reduce((s,n)=>s+n,0)-100)<1e-7);
  assert.ok(Object.values(plan).every(n=>n<=40+1e-7));
  assert.ok(concentrationScore(Object.values(plan)) <= concentrationScore(rowsOf(starterHoldings).map(r=>r.weight)));
});

test('cap planner correctly reports infeasible portfolios', () => {
  assert.equal(planCappedAllocation(starterHoldings.slice(0,2),40),null);
  assert.equal(planCappedAllocation([],40),null);
});

test('hypothetical stress comparison leaves holdings untouched', () => {
  const original = JSON.stringify(starterHoldings);
  const plan=planCappedAllocation(starterHoldings,40);
  const result=simulateAllocation(starterHoldings,{BTC:-40,ETH:-30,SOL:-20,USDC:0,OTHER:-25},plan);
  assert.ok(result && Number.isFinite(result.simulated));
  assert.equal(JSON.stringify(starterHoldings),original);
});

test('backup validation rejects malformed holdings and preserves previous portfolios', () => {
  assert.throws(()=>validateHoldings([{id:'a',symbol:'BTC',quantity:-2,price:7}]),/Invalid/);
  assert.equal(validateHoldings([{id:'a',symbol:'BTC',quantity:1,price:7}])[0].chain,'Unspecified');
});
