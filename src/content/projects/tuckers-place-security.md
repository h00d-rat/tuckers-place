---
title: "Hardened Edge Portfolio & Zero-Third-Party Security"
subtitle: "Static Astro 7 site on Cloudflare Workers with TLS 1.2+, strict CSP, DNSSEC, enforced DMARC p=reject, and GitHub supply-chain controls"
summary: "Built, audited, and hardened tuckers.place as a publicly verifiable edge security reference: ~88 KiB zero-JS static build on Cloudflare Workers Static Assets, Full (Strict) TLS 1.2+/1.3, HSTS, zero-third-party CSP via edge Transform Rules, aligned iCloud+ email with DMARC p=reject, and hardened GitHub repository controls."
category: "Cybersecurity"
status: "Live"
date: "2026-12"
order: 4
highlight: "TLS 1.2+ · Zero-3rd-Party CSP · DMARC p=reject · 0 exposed origin IPs"
stack:
  - "Cloudflare Workers"
  - "Astro 7"
  - "TLS 1.2 / 1.3"
  - "HSTS"
  - "CSP"
  - "DNSSEC"
  - "SPF / DKIM / DMARC"
  - "GitHub Rulesets"
  - "Dependabot"
metrics:
  - label: "Exposed Origin IPs"
    value: "0 (Edge Static)"
  - label: "Third-Party CSP Origins"
    value: "0 (Strictly 'self')"
  - label: "DMARC Enforcement"
    value: "p=reject; sp=reject"
  - label: "Live Console / CSP Errors"
    value: "0 Verified"
repoUrl: "https://github.com/h00d-rat/tuckers-place"
liveUrl: "https://tuckers.place"
---

## Goal & Threat Model

Rather than hosting a portfolio on a home lab server (exposing a residential IP and coupling recruiter uptime to home hardware maintenance), I built **`tuckers.place`** as a minimal, **publicly verifiable security artifact**. Every transport, DNS, email, and HTTP header control described here is live and directly inspectable.

Key goals:
- **Zero origin attack surface:** No origin servers, no exposed home IP, no server-side runtime/CMS, and no third-party CDN scripts or trackers.
- **Cryptographic transport & DNS integrity:** Enforce modern TLS, HSTS, and DNSSEC across the apex and `www` subdomain.
- **Anti-spoofing email authentication:** Support real two-way email on `hi@tuckers.place` with aligned SPF, DKIM, and strict DMARC rejection.
- **Repository & supply-chain hygiene:** Protect source history, monitor dependencies automatically, and eliminate unused public attack surfaces.

---

## Architecture & Security Layers

```text
[Visitor Browser]
        │  HTTPS Only (TLS 1.2 / 1.3 · HSTS 6 mo + includeSubDomains)
        ▼
[Cloudflare Global Edge — tuckers.place & www.tuckers.place]
  • DNSSEC Active (ECDSAP256SHA256) · SSL Mode: Full (Strict)
  • Managed Free WAF + L7 DDoS Mitigation · workers.dev Subdomain Disabled
  • Response Header Transform Rule:
      CSP (zero 3rd-party origins) · X-Frame-Options: DENY · nosniff
      Referrer-Policy · Permissions-Policy · COOP · CORP
        │
        ▼
[Cloudflare Workers Static Assets — ~88 KiB Astro 7 Build]
  • 0 backend servers · 0 exposed origin IPs · Custom HTTP 404 handling

[Email Plane — hi@tuckers.place]
  • iCloud+ Custom Email Domain (MX -> mx01/mx02.mail.icloud.com)
  • Aligned SPF (include:icloud.com) + DKIM (sig1._domainkey)
  • Enforced DMARC: v=DMARC1; p=reject; sp=reject; adkim=r; aspf=r; pct=100
```

---

## Security Controls Implemented

### 1. Account, Transport & DNS Hardening
- **Account Access:** Enforced 2FA on the Cloudflare Super Administrator account and disabled the default `workers.dev` / preview subdomains on the production Worker so no duplicate shadow hostname exists.
- **TLS & HSTS:** Raised `min_tls_version` from legacy `1.0` to **`1.2`** (with `TLS 1.3`, `Always Use HTTPS`, and `Full (Strict)` active) and configured **HSTS** (`max-age=15552000; includeSubDomains` + `nosniff`).
- **DNSSEC:** Active (`ECDSAP256SHA256`) on `tuckers.place`.

### 2. Edge Security Headers & Live CSP Verification
Created a Cloudflare Zone Response Header Transform Ruleset (`http_response_headers_transform`) injecting strict browser defenses on every response:
- **`Content-Security-Policy`:** `default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; object-src 'none'; upgrade-insecure-requests`
- **`X-Frame-Options: DENY`**, **`X-Content-Type-Options: nosniff`**, **`Referrer-Policy: strict-origin-when-cross-origin`**, **`Permissions-Policy`** (disabling camera, mic, geolocation, USB, sensors, payment), **`Cross-Origin-Opener-Policy: same-origin`**, and **`Cross-Origin-Resource-Policy: same-origin`**.

**Real-World CSP Catch:** Live browser verification immediately flagged one blocked external script under the new CSP. Auditing the Cloudflare RUM API traced it to an auto-injected **Cloudflare Web Analytics** beacon (`static.cloudflareinsights.com/beacon.min.js`) that had been accidentally enabled. Deleting the Web Analytics site, purging Cloudflare’s edge cache to clear the cached HTML snippet, and re-verifying confirmed **0 console errors, 0 CSP violations, and 0 third-party network requests**.

### 3. Two-Way Authenticated Email (`DMARC p=reject`)
- Migrated `tuckers.place` from receive-only forwarding to **iCloud+ Custom Email Domain** (cleanly disabling Cloudflare Email Routing and stripping conflicting MX/SPF/DKIM records) so replies sent from `hi@tuckers.place` are natively DKIM-signed and SPF-aligned.
- After end-to-end delivery verification, tightened `_dmarc.tuckers.place` from `p=quarantine` to **`p=reject; sp=reject`** to block spoofing across both the apex domain and all subdomains.

### 4. GitHub Repository & Supply-Chain Hardening
- Enabled **Secret Scanning**, **Push Protection**, **Dependabot Vulnerability Alerts**, and **Dependabot Automated Security Updates**.
- Added an active Repository Ruleset (`Protect main history`) blocking branch deletion and non-fast-forward force-pushes on `main`.
- Disabled unused public surfaces (**GitHub Actions**, **Wiki**, **Projects**, **Issues**) and configured privacy-safe GitHub noreply commit authorship (`users.noreply.github.com`) so no personal email appears in Git history.

---

## Verify Live Yourself

Every control on this site can be inspected directly from a terminal:

```bash
# Inspect live TLS & edge HTTP security headers
curl -sI https://tuckers.place

# Inspect enforced DMARC, SPF, and DKIM email authentication records
dig +short TXT _dmarc.tuckers.place
dig +short TXT tuckers.place
dig +short CNAME sig1._domainkey.tuckers.place
```
