---
title: "Zero-Trust Self-Hosted Document Vault"
subtitle: "Encrypted Paperless-ngx architecture on Proxmox VE with Tailscale ACLs and immutable 3-2-1 backups"
summary: "A defense-in-depth personal document repository designed around KVM kernel isolation, LUKS full-disk encryption, loopback-only Tailscale Serve HTTPS, hardened container parsers, and automated encrypted Restic backups with restore verification drills."
category: "Cybersecurity"
status: "Staged Blueprint"
date: "2026-12"
order: 1
highlight: "0 public ports · LUKS FDE · WORM immutable snapshots"
stack:
  - "Proxmox VE"
  - "Debian 13"
  - "LUKS FDE"
  - "Docker Compose"
  - "PostgreSQL 18"
  - "Valkey 9"
  - "Tailscale ACLs"
  - "Restic (AES-256)"
  - "Synology Btrfs"
  - "UFW / systemd"
metrics:
  - label: "Public Ports Exposed"
    value: "0"
  - label: "Encryption Layers"
    value: "4 (LUKS · TLS · Restic · DSM)"
  - label: "Backup Immutability"
    value: "14–30d Btrfs WORM"
  - label: "Automation Bundle"
    value: "13 Scripts & Configs"
---

## Problem & Threat Model

Consolidating high-sensitivity records—financial statements, insurance policies, tax returns, medical records, and identity documents—into a single searchable repository creates a high-value target. A naive self-hosted deployment introduces four classic risks:

1. **Network exposure:** Exposing web apps via router port forwarding or third-party relays opens an unnecessary public attack surface.
2. **Physical hardware theft:** Unencrypted VM disks expose PostgreSQL databases, OCR full-text indexes, and raw PDFs if a mini-PC is stolen.
3. **Parser exploitation:** Automated document pipelines (OCR, LibreOffice/Chromium conversion) process untrusted PDFs and Office formats.
4. **Ransomware or silent backup rot:** Standing read/write network mounts between an application server and a NAS allow a compromised host to wipe its own backups.

This project designs and stages a complete, reproducible **13-file deployment and verification bundle** solving all four failure modes across existing home lab hardware.

---

## Architecture & Security Boundaries

Compute and live database workloads stay strictly on local encrypted NVMe inside a dedicated KVM VM, while the Synology NAS serves exclusively as a push-only, least-privilege encrypted backup vault.

```text
[Authorized Client Devices (macOS / iOS)]
        │
        │  Tailscale WireGuard + Automatic HTTPS (443 only)
        │  Declarative Tailscale ACL (tag:paperless -> personal identity only)
        ▼
[Proxmox VE Mini-PC — Dedicated Debian 13 KVM VM (LUKS FDE)]
  • Proxmox VM Firewall + UFW (Default DROP inbound)
  • Docker Compose (isolated internal networks: backend + document-processing)
      ├─ Paperless-ngx (bound strictly to 127.0.0.1:8000, TOTP MFA, signups disabled)
      ├─ PostgreSQL 18 + Valkey 9 (healthcheck-gated startup)
      └─ Hardened Gotenberg 8 (Chromium JS disabled + /tmp allowlist) + Apache Tika
  • Tailscale Serve reverse-proxies private HTTPS -> 127.0.0.1:8000
        │
        │  Nightly systemd timer (03:15 + randomized delay)
        │  document_exporter + pg_dump -> Restic (AES-256) over SFTP (Ed25519 key)
        ▼
[Synology DS1522+ NAS — Push-Only Backup Target]
  • Hidden encrypted Btrfs shared folder with data checksums enabled
  • Dedicated SFTP-only service user (no DSM, SMB, File Station, or other shares)
  • Snapshot Replication: Daily WORM Immutable Btrfs Snapshots (14–30 day lock)
        │
        │  Nightly client-side encrypted Hyper Backup
        ▼
[Offsite Cloud Storage]  (3-2-1 resilience)
```

---

## Key Security & Engineering Decisions

### 1. Dedicated KVM VM + LUKS Over LXC Containers
Although the Proxmox host already runs lightweight LXC containers, placing a sensitive document vault in its own **Debian 13 KVM virtual machine** provides full kernel isolation and guest-level **LUKS full-disk encryption**. Database files, OCR search indexes, and cached thumbnails stay encrypted at rest.

### 2. Zero Public Attack Surface
- Paperless-ngx binds exclusively to **`127.0.0.1:8000`**—not even raw LAN HTTP is reachable.
- **Tailscale Serve** terminates valid TLS certificates privately over WireGuard, enabling secure cookies and built-in **TOTP MFA** while keeping public signups disabled (`PAPERLESS_ACCOUNT_ALLOW_SIGNUPS=false`).
- Declarative **Tailscale ACLs** tag the node (`tag:paperless`) so no other device or shared node on the tailnet can reach ports `443` or `22`.
- Both the **Proxmox hypervisor firewall** and guest **UFW** enforce default `DROP` inbound policies.

### 3. Hardened Document Processing & Secret Hygiene
- **Gotenberg 8** runs on an isolated `document-processing` Docker network with `--chromium-disable-javascript=true` and `--chromium-allow-list=file:///tmp/.*` to reduce parser attack surface.
- An on-VM provisioning script (`02-generate-secrets.sh`) generates `PAPERLESS_SECRET_KEY`, database credentials, and the Restic repository passphrase locally using `openssl rand -hex` under `umask 077` (`chmod 600`), preventing secrets from ever entering templates or shell history.

### 4. Tool-Independent Dual Backups & Tested Restore Drills
Backups are only real once tested:
- Every night, a `systemd` timer runs **`document_exporter --compare-checksums --delete`** (producing human-readable, app-independent folders of PDFs + `manifest.json`) alongside a consistent **`pg_dump`**, then encrypts and pushes both via **Restic (AES-256)** over SFTP using a pinned Ed25519 key to a restricted `paperless-svc` account.
- **Synology Immutable Btrfs Snapshots** lock backup snapshots in WORM mode so even a root compromise on the VM cannot erase historical recovery points.
- A non-destructive verification script (`04-test-restore.sh`) checks repository integrity, extracts the latest encrypted snapshot to an isolated temporary directory, verifies `manifest.json`, PDF counts, and `paperless.pgdump`, and wipes the temp directory cleanly on exit via `trap`.

---

## Deployment Bundle Artifacts

All deployment templates and operational runbooks are staged and reviewed for clean execution:

- **Infrastructure & Hardening:** `01-init-vm-security.sh` (unattended upgrades, Docker, Tailscale, Restic, UFW), Proxmox firewall guide, and `tailscale-acl.hujson`.
- **Application Stack:** Hardened `docker-compose.yml` (PostgreSQL 18 `/var/lib/postgresql` mount, Valkey 9, healthcheck ordering) and environment template.
- **Backup & Recovery:** `03-backup-to-tucknas.sh`, `04-test-restore.sh`, `paperless-backup.{service,timer}`, and Synology DSM SFTP + Immutable Snapshot checklist.
- **Information Architecture:** Standardized document taxonomy, auto-tagging rules, and a physical break-glass recovery protocol keeping master keys strictly outside the document store.
