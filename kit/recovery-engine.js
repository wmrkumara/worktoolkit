/* Financial Recovery Planner — calculation engine.
   Pure functions only: no page code, no network, no storage. Runs in the browser and in Node (tests).
   Every result is an ESTIMATE built only from the numbers the person typed. No interest rates,
   exchange rates or other assumptions are invented here. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Recovery = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const MAX_MONTHS = 600;           // simulation stops at 50 years: "never" is reported instead
  const r2 = n => Math.round(n * 100) / 100;

  /* A safe number: blank, text, negative, NaN and Infinity all become 0 (and are reported). */
  function num(x) {
    if (x === '' || x === null || x === undefined) return 0;
    const v = typeof x === 'number' ? x : parseFloat(String(x).replace(/,/g, ''));
    return Number.isFinite(v) && v > 0 ? v : 0;
  }
  const isBad = x => !(x === '' || x === null || x === undefined) &&
    !(Number.isFinite(typeof x === 'number' ? x : parseFloat(String(x).replace(/,/g, ''))) &&
      (typeof x === 'number' ? x : parseFloat(String(x).replace(/,/g, ''))) >= 0);

  /* Turn an amount per month / week / year into a monthly equivalent. */
  function toMonthly(amount, per) {
    const a = num(amount);
    if (per === 'year') return a / 12;
    if (per === 'week') return a * 52 / 12;
    return a;
  }

  /* Sum a list of {amount, per} rows (annual items become monthly). */
  function sumMonthly(rows) {
    return (rows || []).reduce((s, r) => s + toMonthly(r && r.amount, r && r.per), 0);
  }

  /* Income per month. Irregular income uses the months the person entered:
     'avg' = average of the entered months, 'low' = the lowest entered month (cautious). */
  function income(inc) {
    inc = inc || {};
    const regular = toMonthly(inc.salary, inc.salaryPer) + toMonthly(inc.other, inc.otherPer);
    const months = (inc.irregular || []).map(num).filter(v => v > 0);
    const avg = months.length ? months.reduce((a, b) => a + b, 0) / months.length : 0;
    const low = months.length ? Math.min.apply(null, months) : 0;
    const irregular = inc.irregularMode === 'low' ? low : avg;
    const total = regular + irregular;
    return { regular, irregular, total, avgIrregular: avg, lowIrregular: low, monthsEntered: months.length,
      irregularShare: total > 0 ? irregular / total : 0 };
  }

  /* Monthly rate of one debt as a fraction. Only reducing-balance debts get one. */
  function monthlyRate(d) {
    if (!d || d.rateType !== 'reducing') return null;
    if (d.rate === '' || d.rate === null || d.rate === undefined) return null;
    const r = num(d.rate);
    return d.ratePer === 'month' ? r / 100 : r / 1200;
  }

  function cleanDebts(debts) {
    return (debts || []).map((d, i) => ({
      id: i, type: d.type || 'other', name: d.name || '',
      balance: num(d.balance), minPay: num(d.minPay),
      rateType: d.rateType === 'flat' || d.rateType === 'reducing' ? d.rateType : 'unknown',
      ratePer: d.ratePer === 'month' ? 'month' : 'year',
      rate: d.rate,
      r: monthlyRate(d),
    })).filter(d => d.balance > 0 || d.minPay > 0);
  }

  /* Cash flow. Debt repayments are a separate bucket, so living costs and debt are never counted twice. */
  function cashflow(state) {
    const inc = income(state.income);
    const essentials = sumMonthly(state.essentials);
    const nonEssential = sumMonthly(state.nonEssentials);
    const debts = cleanDebts(state.debts);
    const minDebt = debts.reduce((s, d) => s + d.minPay, 0);
    const afterLiving = inc.total - essentials - nonEssential;      // before debt
    const afterDebt = afterLiving - minDebt;                         // after minimum debt payments
    return {
      income: inc, essentials, nonEssential, minDebt,
      afterLiving, afterDebt,
      essentialsCovered: inc.total >= essentials,
      essentialsAndDebtCovered: inc.total >= essentials + minDebt,
      surplus: Math.max(0, afterDebt),
    };
  }

  /* How many months savings last if income stopped: accessible savings ÷ monthly outflow. */
  function runway(accessible, outflow) {
    const s = num(accessible), o = num(outflow);
    if (o <= 0) return { months: null, status: 'none' };           // nothing to pay: runway does not apply
    return { months: s / o, status: 'finite' };
  }

  function savings(state) {
    const acc = sumMonthlyFlat(state.savings && state.savings.accessible);
    const locked = sumMonthlyFlat(state.savings && state.savings.locked);
    return { accessible: acc, locked };
  }
  function sumMonthlyFlat(rows) { return (rows || []).reduce((s, r) => s + num(r && r.amount), 0); }

  /* Emergency fund target = chosen number of months × essential spending (the person chooses the months). */
  function emergency(essentials, months, accessible, surplus) {
    const m = months === 6 ? 6 : months === 1 ? 1 : 3;
    const target = essentials * m;
    const gap = Math.max(0, target - accessible);
    return { months: m, target, gap, reached: target > 0 && gap === 0,
      monthsToBuild: gap > 0 && surplus > 0 ? Math.ceil(gap / surplus) : null };
  }

  /* Debt payoff simulation (reducing-balance debts only).
     Each month: interest is added, every debt gets its minimum, then the extra money goes to the first
     debt in the chosen order (avalanche = highest rate first, snowball = smallest balance first).
     When a debt is cleared its minimum rolls into the extra money. */
  function simulate(debts, extra, strategy) {
    let ds = debts.filter(d => d.r !== null && d.balance > 0).map(d => ({ id: d.id, bal: d.balance, min: d.minPay, r: d.r }));
    const start = ds.reduce((s, d) => s + d.bal, 0);
    if (!ds.length) return { months: 0, totalInterest: 0, paid: 0, cleared: true, stuck: false, order: [], start };
    const order = [];
    let months = 0, interest = 0, paid = 0, rolled = 0;
    while (ds.length && months < MAX_MONTHS) {
      months++;
      ds.forEach(d => { const i = d.bal * d.r; d.bal += i; interest += i; });
      let pool = Math.max(0, extra) + rolled;
      // minimums first
      ds.forEach(d => { const p = Math.min(d.min, d.bal); d.bal -= p; paid += p; });
      // extra to the target debt
      const sorted = ds.slice().sort(strategy === 'snowball'
        ? (a, b) => a.bal - b.bal || b.r - a.r
        : (a, b) => b.r - a.r || a.bal - b.bal);
      for (const d of sorted) {
        if (pool <= 0) break;
        const p = Math.min(pool, d.bal); d.bal -= p; pool -= p; paid += p;
      }
      const done = ds.filter(d => d.bal <= 0.005);
      done.forEach(d => { order.push({ id: d.id, month: months }); rolled += d.min; });
      ds = ds.filter(d => d.bal > 0.005);
    }
    const cleared = ds.length === 0;
    return { months, totalInterest: interest, paid, cleared, stuck: !cleared, order, start,
      remaining: ds.reduce((s, d) => s + d.bal, 0) };
  }

  /* Compare minimum-only, avalanche and snowball. Extra money is never planned when essentials are not covered. */
  function debtStrategies(state, cf, extraWanted) {
    const debts = cleanDebts(state.debts);
    const sim = debts.filter(d => d.r !== null && d.balance > 0);
    const flat = debts.filter(d => d.rateType === 'flat' && d.balance > 0);
    const unknown = debts.filter(d => d.rateType !== 'flat' && d.r === null && d.balance > 0);
    const canExtra = cf.essentialsCovered && cf.afterDebt > 0;
    const maxExtra = canExtra ? cf.afterDebt : 0;
    let extra = extraWanted === undefined || extraWanted === null || extraWanted === '' ? maxExtra : num(extraWanted);
    let capped = false;
    if (extra > maxExtra) { extra = maxExtra; capped = true; }
    const minOnly = simulate(debts, 0, 'avalanche');
    const avalanche = simulate(debts, extra, 'avalanche');
    const snowball = simulate(debts, extra, 'snowball');
    return { simulated: sim.length, flat, unknown, extra, maxExtra, capped, canExtra, minOnly, avalanche, snowball,
      missingMin: debts.filter(d => d.balance > 0 && d.minPay <= 0),
      belowInterest: sim.filter(d => d.minPay > 0 && d.minPay <= d.balance * d.r) };
  }

  /* Rule-based priorities. Returns ids with numbers; the page turns them into plain words (English / Sinhala).
     Order: urgent → high → next → later. These are options to consider, not licensed advice. */
  function priorities(state, cf, sv, em, ds) {
    const out = [];
    const add = (id, level, p) => out.push({ id, level, p: p || {} });
    const hasAny = cf.income.total > 0 || cf.essentials > 0 || cf.minDebt > 0 || sv.accessible > 0;
    if (!hasAny) { add('nodata', 'urgent'); return out; }
    if (cf.income.total <= 0) add('noincome', 'urgent');
    else if (!cf.essentialsCovered) add('essentialsGap', 'urgent', { gap: cf.essentials - cf.income.total });
    else if (!cf.essentialsAndDebtCovered) add('debtGap', 'urgent', { gap: cf.essentials + cf.minDebt - cf.income.total });
    else if (cf.afterDebt < 0) add('overspend', 'high', { gap: -cf.afterDebt });
    if (ds.missingMin.length) add('missingMin', 'high', { n: ds.missingMin.length });
    if (ds.belowInterest.length) add('belowInterest', 'urgent', { n: ds.belowInterest.length });
    if (ds.flat.length) add('flatRate', 'high', { n: ds.flat.length });
    if (ds.unknown.length) add('unknownRate', 'high', { n: ds.unknown.length });
    const rwy = runway(sv.accessible, cf.essentials);
    if (cf.essentials > 0 && rwy.months !== null && rwy.months < 1) add('starterFund', 'high', { months: rwy.months, target: cf.essentials });
    if (cf.income.irregularShare >= 0.3) add('irregular', 'next', { share: cf.income.irregularShare, low: cf.income.lowIrregular });
    if (cf.afterLiving < 0 && cf.nonEssential > 0) add('trimNonEss', 'high', { amount: cf.nonEssential });
    if (cf.afterDebt > 0 && cf.essentialsCovered && ds.simulated > 0) {
      add('extraDebt', 'next', { extra: ds.extra, saved: ds.minOnly.totalInterest - ds.avalanche.totalInterest });
    }
    if (cf.essentials > 0 && !em.reached) add('buildFund', 'next', { gap: em.gap, months: em.monthsToBuild, target: em.target, m: em.months });
    if (sv.locked > 0 && cf.minDebt > 0) add('lockedAssets', 'later', { amount: sv.locked });
    if (!out.length || out.every(o => o.level === 'later')) add('onTrack', 'next');
    const rank = { urgent: 0, high: 1, next: 2, later: 3 };
    return out.map((o, i) => ({ o, i })).sort((a, b) => rank[a.o.level] - rank[b.o.level] || a.i - b.i).map(x => x.o);
  }

  /* 30-day plan: one list of action ids per week, picked from the situation. */
  function plan30(pr) {
    const has = id => pr.some(p => p.id === id);
    const w1 = ['list', 'statements'], w2 = [], w3 = [], w4 = ['review'];
    if (has('essentialsGap') || has('debtGap') || has('noincome') || has('belowInterest')) w1.push('contactLenders');
    if (has('flatRate') || has('unknownRate') || has('missingMin')) w2.push('askLender');
    if (has('trimNonEss') || has('overspend')) w2.push('trim');
    if (has('starterFund') || has('buildFund')) w3.push('autoSave');
    if (has('extraDebt')) w3.push('extraToTarget');
    if (has('irregular')) w3.push('lowMonth');
    if (!w2.length) w2.push('trackSpend');
    if (!w3.length) w3.push('trackSpend2');
    return [w1, w2, w3, w4];
  }

  /* Everything in one call. */
  function analyze(state, opts) {
    opts = opts || {};
    const cf = cashflow(state);
    const sv = savings(state);
    const runEss = runway(sv.accessible, cf.essentials);
    const runAll = runway(sv.accessible, cf.essentials + cf.minDebt);
    const em = emergency(cf.essentials, state.emergencyMonths, sv.accessible, cf.surplus);
    const ds = debtStrategies(state, cf, opts.extra);
    const pr = priorities(state, cf, sv, em, ds);
    return { cf, sv, runEss, runAll, em, ds, priorities: pr, plan: plan30(pr) };
  }

  return { num, isBad, toMonthly, sumMonthly, income, cleanDebts, cashflow, runway, savings, emergency,
    simulate, debtStrategies, priorities, plan30, analyze, r2 };
});
