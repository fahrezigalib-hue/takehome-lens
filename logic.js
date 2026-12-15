// TakeHome Lens — pure logic, no DOM. Works in browser and Node tests.
(function (root) {
  "use strict";
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Number(v) || 0));

  // One gig: gross in foreign currency, fees %, FX to local, tax reserve %, costs, hours.
  function computeGig(g) {
    const gross = Math.max(0, Number(g.gross) || 0);
    const platformPct = clamp(g.platformPct, 0, 90);
    const paymentPct = clamp(g.paymentPct, 0, 50);
    const fx = Math.max(0, Number(g.fx) || 0); // local units per 1 foreign unit
    const taxPct = clamp(g.taxPct, 0, 90);
    const costs = Math.max(0, Number(g.costs) || 0); // local currency
    const hours = Math.max(0, Number(g.hours) || 0);

    const platformFee = gross * platformPct / 100;
    const afterPlatform = gross - platformFee;
    const paymentFee = afterPlatform * paymentPct / 100;
    const netForeign = afterPlatform - paymentFee;
    const grossLocal = netForeign * fx;
    const taxReserve = grossLocal * taxPct / 100;
    const takeHome = grossLocal - taxReserve - costs;
    const leakPct = gross > 0 ? (1 - netForeign / gross) * 100 : 0;
    const perHour = hours > 0 ? takeHome / hours : 0;
    const verdict = takeHome <= 0 ? "LOSS" : leakPct >= 25 ? "LEAKY" : leakPct >= 12 ? "OK" : "LEAN";
    return { gross, platformFee, paymentFee, netForeign, grossLocal, taxReserve, costs, takeHome, leakPct, perHour, verdict };
  }

  // Gross (foreign) needed so takeHome hits targetLocal, given same fee/fx/tax/costs.
  function grossForTarget(g, targetLocal) {
    const platformPct = clamp(g.platformPct, 0, 90) / 100;
    const paymentPct = clamp(g.paymentPct, 0, 50) / 100;
    const taxPct = clamp(g.taxPct, 0, 90) / 100;
    const fx = Math.max(0, Number(g.fx) || 0);
    const costs = Math.max(0, Number(g.costs) || 0);
    const keep = (1 - platformPct) * (1 - paymentPct) * fx * (1 - taxPct);
    if (keep <= 0) return Infinity;
    return (Math.max(0, Number(targetLocal) || 0) + costs) / keep;
  }

  // Rank platform scenarios for the same gross; returns sorted copy, best takeHome first.
  function comparePlatforms(gross, fx, taxPct, costs, hours, platforms) {
    return platforms
      .map(p => ({ name: p.name, ...computeGig({ gross, fx, taxPct, costs, hours, platformPct: p.platformPct, paymentPct: p.paymentPct }) }))
      .sort((a, b) => b.takeHome - a.takeHome);
  }

  function report(name, g, r) {
    const f = n => Math.round(n).toLocaleString("en-US");
    return [
      `TakeHome Lens — ${name}`,
      `Gross: ${f(r.gross)}  Platform fee: -${f(r.platformFee)}  Payment fee: -${f(r.paymentFee)}`,
      `Net foreign: ${f(r.netForeign)}  x FX ${g.fx} = ${f(r.grossLocal)} local`,
      `Tax reserve: -${f(r.taxReserve)}  Costs: -${f(r.costs)}`,
      `TAKE-HOME: ${f(r.takeHome)} local (${r.verdict}, fees leak ${r.leakPct.toFixed(1)}%)`,
      r.perHour ? `Effective rate: ${f(r.perHour)} local/hour over ${g.hours}h` : "",
      `Estimate only — not tax advice. Check your local tax rules.`
    ].filter(Boolean).join("\n");
  }

  const api = { computeGig, grossForTarget, comparePlatforms, report, clamp };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.TakeHome = api;
})(typeof window !== "undefined" ? window : globalThis);
