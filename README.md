# regwatch-cli

Zero-dependency Node.js CLI to track **competitor pricing pages, legal Terms of Service, and changelogs** with structured price deltas, line diffs, webhooks/Slack alerts, and **RFC 3161 proof** via [RegWatch](https://regwatch.creasework.com) (Creasework).

## Quick Start

```bash
# 1. Mint a free API key
node regwatch.js free-key
export REGWATCH_API_KEY="YOUR_KEY"

# 2. One-shot extraction of pricing amounts & SHA-256 fingerprint
node regwatch.js extract https://example.com/pricing

# 3. Monitor a competitor pricing page with Slack alerts
node regwatch.js add https://example.com/pricing \
  --kind pricing --cadence 60 --label "Competitor Pricing" \
  --slack https://hooks.slack.com/services/...

# 4. List watches, trigger manual check, inspect diffs
node regwatch.js list
node regwatch.js check <watch_id>
node regwatch.js diffs <watch_id>
node regwatch.js rm <watch_id>
```

*(Or link globally with `npm link` to run `regwatch ...` directly.)*

## Pricing (EUR — 2 Months Free on Annual)

| Plan | Monthly *(FOUNDING20 × 3 mo)* | Annual | Included |
| :--- | ---: | ---: | :--- |
| **Free** | €0 | €0 | **1 weekly watch** + **15 extracts/mo** (no signup) |
| **Solo** | **€7.20/mo** *(reg. €9)* | €90/yr | **3 pages**, daily checks + **300 extracts/mo** |
| **Starter** | **€23.20/mo** *(reg. €29)* | €290/yr | **10 pages**, daily checks, Slack/Discord/Webhook alerts |
| **Pro** *(Most Popular)* | **€63.20/mo** *(reg. €79)* | €790/yr | **50 pages**, hourly checks + **RFC 3161 proof** |
| **Agency** | **€159.20/mo** *(reg. €199)* | €1,990/yr | **250 pages**, 15-min checks + RFC 3161 proof |

**Plans (instant API key after checkout):** [Solo €7.20/mo](https://regwatch.creasework.com/pricing?ref=github) · [Starter €23.20/mo](https://regwatch.creasework.com/pricing?ref=github) · [**Pro €63.20/mo**](https://regwatch.creasework.com/pricing?ref=github) · [Agency €159.20/mo](https://regwatch.creasework.com/pricing?ref=github) · [All plans & live demo](https://regwatch.creasework.com/pricing)

## Support & License

MIT © [Creasework](https://creasework.com) · [regwatch.creasework.com](https://regwatch.creasework.com) · `hello@creasework.com`

> **Founding Member rate:** 20% off first 3 months auto-applied at checkout via `FOUNDING20`.
