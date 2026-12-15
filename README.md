# TakeHome Lens

A $500 gig is never $500. TakeHome Lens stacks platform fee, payment/withdrawal fee,
exchange rate, tax reserve, and your own costs — in the order they actually hit — to show
a freelancer's real take-home, fee leak %, effective hourly rate, and the gross quote
needed to hit a target take-home. It also ranks the same gig across marketplace / direct /
app-store routes.

Fully offline static app. No account, no tracking, no dependencies. Estimate only — not tax advice.

## Run
Open `index.html` in any browser (or serve the folder: `python3 -m http.server`).

## Test
`node tests/logic.test.js` — 10 tests (fee stacking, conversion, verdicts,
quote-for-target round-trip, platform ranking, hostile-input clamping).

## Built for
Syntax Hacks 2026 (Devpost), solo, Indonesia. Built with an AI coding agent (Muse), disclosed.
MIT license.
