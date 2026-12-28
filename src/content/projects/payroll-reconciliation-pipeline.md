---
title: "Automated Payroll Reconciliation & Audit Pipeline"
subtitle: "Python data pipeline, zero-dependency offline audit dashboard, and scheduled workflow monitoring"
summary: "Built a deterministic Python reconciliation pipeline and single-file offline HTML/SVG audit dashboard spanning 59 bi-weekly pay cycles (3,040+ logged hours), paired with automated twice-daily inbox monitoring for incoming statements and audit updates."
category: "Automation & AI"
status: "Active"
date: "2026-12"
order: 3
highlight: "59 pay cycles · 3,040+ hrs audited · 0 runtime dependencies"
stack:
  - "Python 3"
  - "HTML5 / CSS3"
  - "Vanilla JavaScript"
  - "Inline SVG"
  - "JSON / CSV"
  - "Scheduled Automation"
  - "AI-Assisted Parsing"
metrics:
  - label: "Audited Pay Cycles"
    value: "59"
  - label: "Hours Reconciled"
    value: "3,040+"
  - label: "External CDN Deps"
    value: "0 (Offline Bundle)"
  - label: "Monitoring Schedule"
    value: "2× Daily Automated"
---

> **Privacy Note:** All employer names, case identifiers, personal figures, and private document links are omitted here; this case study focuses purely on the data pipeline, software architecture, and audit engineering patterns.

---

## Problem

Auditing multi-year payroll accuracy across shifting wage tiers requires reconciling two inconsistent data sources: exported bi-weekly **shift-scheduling spreadsheets (`.xlsx`)** and **PDF pay statements**. Doing this manually in ad-hoc spreadsheets breaks down quickly:

- Missing or delayed source statements can contaminate cumulative totals if mixed with verified rows.
- Cloud-hosted dashboards or JS frameworks break when handed off as archival evidence packets or reviewed offline.
- Tracking ongoing correspondence and new pay-cycle statements manually creates blind spots.

---

## System Architecture

```text
[Timesheet Exports (.xlsx)] + [Pay Statements (.pdf)]
                      │
                      │  AI-Assisted Extraction + Deterministic Python Verification
                      ▼
       [Structured Baseline Schema (cycles.json)]
                      │
                      │  Python Static Compiler (build_dashboard.py)
                      ▼
     [Single-File Offline HTML5 Audit Dashboard]
       • Zero external JS/CSS/font/CDN calls
       • Inline SVG variance charts (Per-Cycle & Annual)
       • Filterable ledger + Period Detail inspection modal
       • Isolated "Research Queue" for unverified records
       • localStorage persistence + Undo + JSON/CSV export + @media print
                      │
                      ├──▶ Cloud Document Archive & Summary Sync
                      └──▶ Twice-Daily Automated Email Monitor (Inbound Statements & Replies)
```

---

## Key Engineering Decisions

### 1. Strict Audit Defensibility via Research Queue Isolation
Any pay cycle with a missing or unverified source PDF is explicitly quarantined in a dedicated **Research Queue** tab rather than estimated or blended into primary KPIs. Every aggregate variance figure remains 100% traceable to verified primary documents.

### 2. Zero-Dependency Offline Compilation
Instead of bundling a heavy SPA framework or relying on external charting CDNs, a Python build script compiles the validated JSON ledger into a **single self-contained HTML file**:
- Renders interactive per-cycle and annual variance charts using **custom inline SVG** (including dynamic x-axis label collision spacing).
- Uses system typography with `font-variant-numeric: tabular-nums` for crisp column alignment across hours and currency deltas.
- Works identically offline from local disk and prints directly to clean PDF audit packets via `@media print` stylesheets.

### 3. Resilient Client-Side Inspection & Portability
- Autosaves interactive additions or edits to `localStorage` wrapped in defensive `try/catch` blocks, paired with one-click baseline restoration, row deletion undo toasts, full `.json` backup/import, and `.csv` snapshot exports.
- Enables rapid inspection by year, status (`Underpaid`, `Overpaid`, `Exact`, `Adjustment`), and drill-down modal views for individual cycles.

### 4. AI-Assisted Extraction Paired with Deterministic Math
LLMs are effective for accelerating unstructured document triage and extracting fields from inconsistent PDF statements, but **never trusted as the source of truth for arithmetic**. Every extracted value is normalized into strict JSON and reconciled deterministically in Python, while a scheduled twice-daily automation monitors incoming email threads for newly issued statements and correspondence updates.
