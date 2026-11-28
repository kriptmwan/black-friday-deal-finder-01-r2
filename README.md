# DealBeacon — Black Friday 2026 deal finder

[![Black Friday deal finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/kriptmwan/black-friday-deal-finder-01-r2/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/kriptmwan/black-friday-deal-finder-01-r2/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

DealBeacon is a static Black Friday 2026 deal finder: **79 real deals across 8 stores** (Amazon, Walmart, Target, Best Buy, Newegg, Costco, Kohl's, Home Depot), every price read 28 Nov 2026 from the named store or deal source.

What it does:

- **Verdict on every deal** — NEW LOW (lowest price tracked), STRONG (20%+ off or $100+ saved), ROUTINE (small real cut), INFLATED (below list, but another store sells the identical item cheaper — and the card says so).
- **Same product, different store** — 6 products are listed at 2–4 stores each, with the cheapest price highlighted in a comparison strip.
- **Price history on every detail page** — bars for the usual price, any earlier sale price the sources reported, and today's price.
- **Search, filter and sort that work** — by text, category, store, discount (25/40/50%+), and sort by best verdict, biggest discount, biggest saving, or lowest price. Every view is a hash link, so each state is shareable.
- **Lean first load** — 5 source files, no framework, no network requests, system fonts only.

Run it locally with any static server, e.g. `python3 -m http.server` inside `app/`, then open `http://localhost:8000`.

Built for the [make.fun Black Friday deal finder bounty](https://make.fun/bounty/black-friday-deal-finder-01).
