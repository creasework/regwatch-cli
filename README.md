# regwatch-cli

Zero-dependency Node.js CLI to track **competitor pricing pages, legal Terms of Service, and changelogs** with structured price deltas, line diffs, webhooks/Slack alerts, and optional **RFC 3161 technical timestamp proof** via [RegWatch](https://regwatch.creasework.com) (Creasework) — hosted on **OVHcloud Canada** with zero third-party LLM calls.

*(Compliance note: RFC 3161 timestamps use independent `freetsa.org` tokens as technical existence proofs — not notary, bailiff, or eIDAS-qualified timestamps.)*

## Quick Start

```bash
# 1. Mint a free API key (15 extracts/mo + 1 weekly watch, no signup)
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

## Remote MCP Server (6 Tools, OAuth 2.1) & Live Pricing Tracker RSS

- **Remote MCP (6 tools, OAuth 2.1 + PKCE S256):** `https://regwatch.creasework.com/mcp` ([setup guide](https://regwatch.creasework.com/mcp-server))
- **Free Live SaaS Pricing Tracker RSS 2.0 Feed:** `https://regwatch.creasework.com/tracker/feed.xml` (+ `/track/{slug}.json`)

## Pricing (EUR — `FOUNDING20` -20% × 3 mo Auto-Applied · Annual = 2 Months Free)

| Plan | Founding (`× 3 mo`) | Regular Monthly | Annual | Included |
| :--- | ---: | ---: | ---: | :--- |
| **Free** | €0 | €0 | €0 | **15 extracts/mo** + 1 weekly watch (no card) |
| **Solo** | **€7.20/mo** | €9/mo | €90/yr | **300 extracts/mo** + 3 daily watches |
| **Starter** | **€23.20/mo** | €29/mo | €290/yr | **500 extracts/mo** + 10 daily watches, Slack/Discord/Webhook alerts |
| **Pro** | **€63.20/mo** | €79/mo | €790/yr | **3,000 extracts/mo** + 50 hourly watches + **RFC 3161 technical proof** |
| **Agency** | **€159.20/mo** | €199/mo | €1,990/yr | **15,000 extracts/mo** + 250 watches + RFC 3161 technical proof |
| **Creasework Builder Pass** *(Recommended)* | **€23.20/mo** | €29/mo | €290/yr | **All 7 Creasework APIs & 83 MCP tools** (**7/7 instant keys**) |

- **RegWatch Plans & Live Demo:** https://regwatch.creasework.com/pricing?ref=github
- **Builder Pass (€23.20/mo, 7/7 instant) & All-Access Agency Pass (€159.20/mo):** https://creasework.com/pricing/

## Support & License

MIT © [Creasework](https://creasework.com) · [regwatch.creasework.com](https://regwatch.creasework.com) · `hello@creasework.com`
