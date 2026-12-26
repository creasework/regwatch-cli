#!/usr/bin/env node
'use strict';
// Zero-dependency CLI for RegWatch (Creasework — https://regwatch.creasework.com).
// Monitors competitor pricing pages, legal ToS & changelogs with structured price deltas & RFC 3161 proof.
// Hosted on OVHcloud Canada — zero third-party LLM calls.

const DEFAULT_BASE = 'https://regwatch.creasework.com';
const PRICING_URL = `${DEFAULT_BASE}/pricing?ref=github`;
const SUITE_PRICING_URL = 'https://creasework.com/pricing/';

function parseArgs(argv) {
  const pos = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
        flags[k] = next;
        i++;
      } else {
        flags[k] = true;
      }
    } else {
      pos.push(a);
    }
  }
  return { pos, flags };
}

function requireKey(flags) {
  const k = String(flags['api-key'] || process.env.REGWATCH_API_KEY || '').trim();
  if (!k) {
    console.error('Missing API key. Pass --api-key KEY or set REGWATCH_API_KEY.');
    console.error('Free key (15 extracts/mo, no signup): regwatch free-key');
    console.error(`Solo €7.20/mo (3 daily watches + 300 extracts, FOUNDING20): ${PRICING_URL}`);
    console.error(`Builder Pass €23.20/mo (all 7 APIs / 83 MCP tools, 7/7 instant): ${SUITE_PRICING_URL}`);
    process.exit(1);
  }
  return k;
}

function printHttpError(status, body, label) {
  let msg = body.slice(0, 240);
  try {
    const j = JSON.parse(body);
    if (j && (j.error || j.message)) msg = j.error || j.message;
  } catch {}
  console.error(`Error (${label}, HTTP ${status}): ${msg}`);
  if (status === 401 || status === 402 || status === 429) {
    console.error(`Upgrade (FOUNDING20 -20% × 3 mo): Solo €7.20/mo / Pro ${PRICING_URL} | Builder Pass €23.20/mo (7/7 instant) ${SUITE_PRICING_URL}`);
  }
}

async function apiJson(base, path, opts = {}) {
  const res = await fetch(`${base}${path}`, {
    ...opts,
    signal: AbortSignal.timeout(30000),
  });
  const text = await res.text();
  if (!res.ok) {
    printHttpError(res.status, text, path);
    process.exit(1);
  }
  try { return JSON.parse(text); } catch { return { raw: text }; }
}

function usage() {
  console.log(`regwatch-cli — Competitor Pricing, ToS & Webpage Change Monitor (Creasework)

Usage:
  regwatch free-key                                     Mint a free API key (15 extracts/mo)
  regwatch extract <url> [--json]                       One-shot price & fingerprint extraction
  regwatch add <url> [--kind pricing|legal|changelog|general] [--cadence 60]
               [--label "..."] [--webhook URL] [--slack URL] [--email ADDR]
  regwatch list [--json]                                List active watches
  regwatch check <watch_id> [--json]                    Trigger immediate check
  regwatch diffs <watch_id> [--json]                    View diff & price delta history
  regwatch rm <watch_id>                                Delete a watch
  regwatch account                                      Check quota & active plan

Env:
  REGWATCH_API_KEY   Your RegWatch API key
  REGWATCH_BASE_URL  Override API base URL (default ${DEFAULT_BASE})

Plans (FOUNDING20 -20% × 3 mo auto-applied; 2 mo free annual):
  Solo    €7.20/mo  (reg. €9,  3 daily watches + 300 extracts) ${PRICING_URL}
  Starter €23.20/mo (reg. €29, 10 daily watches)               ${PRICING_URL}
  Pro     €63.20/mo (reg. €79, 50 hourly watches + RFC 3161)   ${PRICING_URL}
  Builder €23.20/mo (all 7 APIs / 83 MCP tools, 7/7 instant)   ${SUITE_PRICING_URL}`);
}

async function main() {
  const { pos, flags } = parseArgs(process.argv.slice(2));
  const cmd = pos[0];
  const base = String(flags.base || process.env.REGWATCH_BASE_URL || DEFAULT_BASE).replace(/\/+$/, '');

  if (!cmd || cmd === 'help' || flags.help || flags.h) {
    usage();
    return;
  }

  if (cmd === 'free-key') {
    const data = await apiJson(base, '/v1/keys/free', { method: 'POST' });
    console.log(JSON.stringify(data, null, 2));
    return;
  }

  const apiKey = requireKey(flags);
  const authHeaders = {
    'Authorization': `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
  };

  if (cmd === 'account') {
    console.log(JSON.stringify(await apiJson(base, '/v1/account', { headers: authHeaders }), null, 2));
    return;
  }

  if (cmd === 'extract') {
    const url = pos[1];
    if (!url) { console.error('Usage: regwatch extract <url>'); process.exit(1); }
    const data = await apiJson(base, '/v1/extract', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ url }),
    });
    console.log(JSON.stringify(data, null, 2));
    return;
  }

  if (cmd === 'add') {
    const url = pos[1];
    if (!url) { console.error('Usage: regwatch add <url> [--kind pricing|legal|changelog|general] [--cadence 60]'); process.exit(1); }
    const payload = { url };
    if (flags.kind) payload.kind = String(flags.kind);
    if (flags.cadence) payload.cadence_min = Number(flags.cadence);
    if (flags.label) payload.label = String(flags.label);
    if (flags.webhook) payload.webhook_url = String(flags.webhook);
    if (flags.slack) payload.slack_webhook_url = String(flags.slack);
    if (flags.email) payload.alert_email = String(flags.email);
    const data = await apiJson(base, '/v1/watches', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify(payload),
    });
    console.log(JSON.stringify(data, null, 2));
    return;
  }

  if (cmd === 'list') {
    const data = await apiJson(base, '/v1/watches', { headers: authHeaders });
    if (flags.json) {
      console.log(JSON.stringify(data, null, 2));
      return;
    }
    const items = Array.isArray(data) ? data : (data.watches || data.items || []);
    if (!items.length) {
      console.log('No watches yet. Add one with: regwatch add https://example.com/pricing --kind pricing');
      return;
    }
    for (const w of items) {
      console.log(`${w.id}\t[${w.kind || 'general'}]\t${w.cadence_min || '—'}m\t${w.status || 'active'}\t${w.url}`);
    }
    return;
  }

  if (cmd === 'check') {
    const id = pos[1];
    if (!id) { console.error('Usage: regwatch check <watch_id>'); process.exit(1); }
    const data = await apiJson(base, `/v1/watches/${encodeURIComponent(id)}/check`, {
      method: 'POST',
      headers: authHeaders,
    });
    console.log(JSON.stringify(data, null, 2));
    return;
  }

  if (cmd === 'diffs') {
    const id = pos[1];
    if (!id) { console.error('Usage: regwatch diffs <watch_id>'); process.exit(1); }
    const data = await apiJson(base, `/v1/watches/${encodeURIComponent(id)}/diffs`, { headers: authHeaders });
    console.log(JSON.stringify(data, null, 2));
    return;
  }

  if (cmd === 'rm' || cmd === 'delete') {
    const id = pos[1];
    if (!id) { console.error('Usage: regwatch rm <watch_id>'); process.exit(1); }
    const data = await apiJson(base, `/v1/watches/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders,
    });
    console.log(JSON.stringify(data, null, 2));
    return;
  }

  console.error(`Unknown command: ${cmd}`);
  usage();
  process.exit(1);
}

main().catch(err => {
  console.error(`Fatal: ${err && err.message ? err.message : String(err)}`);
  process.exit(1);
});
