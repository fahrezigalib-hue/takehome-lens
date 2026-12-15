"use strict";
const $ = id => document.getElementById(id);
const fmt = n => Math.round(n).toLocaleString("en-US");
const fields = ["gross","platformPct","paymentPct","fx","taxPct","costs","hours","target"];

function read() {
  const g = {};
  for (const f of fields) g[f] = Number($(f).value) || 0;
  return g;
}
function render() {
  const g = read();
  const r = TakeHome.computeGig(g);
  $("takeHome").textContent = fmt(r.takeHome);
  const v = $("verdict"); v.textContent = r.verdict; v.dataset.v = r.verdict;
  $("breakdown").innerHTML = [
    ["Gross", fmt(r.gross) + " foreign"],
    ["Platform fee", "−" + fmt(r.platformFee)],
    ["Payment fee", "−" + fmt(r.paymentFee)],
    ["Converted", fmt(r.grossLocal) + " local"],
    ["Tax reserve", "−" + fmt(r.taxReserve)],
    ["Your costs", "−" + fmt(r.costs)],
    ["Fees leak", r.leakPct.toFixed(1) + "% of gross"],
    ["Effective rate", r.perHour ? fmt(r.perHour) + " local/hour" : "add hours"]
  ].map(([k, val]) => `<li><span>${k}</span><b>${val}</b></li>`).join("");
  const need = TakeHome.grossForTarget(g, g.target);
  $("insight").textContent = isFinite(need)
    ? `To actually take home ${fmt(g.target)} local with these fees, quote at least ${fmt(need)} foreign — not ${fmt(g.gross)}.`
    : "These fees/FX make any target unreachable — check the numbers.";
  const rows = TakeHome.comparePlatforms(g.gross, g.fx, g.taxPct, g.costs, g.hours, [
    { name: "Marketplace 20%", platformPct: 20, paymentPct: 3 },
    { name: "Marketplace 10%", platformPct: 10, paymentPct: 3 },
    { name: "Direct client", platformPct: 0, paymentPct: 3 },
    { name: "App store 30%", platformPct: 30, paymentPct: 5 }
  ]);
  document.querySelector("#compare tbody").innerHTML = rows.map((x, i) =>
    `<tr class="${i === 0 ? "best" : ""}"><td>${i === 0 ? "★ " : ""}${x.name}</td><td>${x.leakPct.toFixed(1)}%</td><td>${fmt(x.takeHome)}</td><td>${fmt(x.perHour)}</td></tr>`).join("");
  try { localStorage.setItem("takehome", JSON.stringify(g)); } catch (e) {}
}
for (const f of fields) $(f).addEventListener("input", render);
document.querySelectorAll("[data-preset]").forEach(b => b.addEventListener("click", () => {
  const [p, pay] = b.dataset.preset.split(",");
  $("platformPct").value = p; $("paymentPct").value = pay; render();
}));
$("download").addEventListener("click", () => {
  const g = read();
  const blob = new Blob([TakeHome.report("my gig", g, TakeHome.computeGig(g))], { type: "text/plain" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = "takehome-report.txt"; a.click();
  URL.revokeObjectURL(a.href);
});
try {
  const saved = JSON.parse(localStorage.getItem("takehome") || "null");
  if (saved) for (const f of fields) if (saved[f] != null) $(f).value = saved[f];
} catch (e) {}
// URL params override (demo/screenshots): ?gross=200&platformPct=30...
const q = new URLSearchParams(location.search);
for (const f of fields) if (q.has(f)) $(f).value = q.get(f);
render();
