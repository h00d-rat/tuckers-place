---
title: "Zero-Data-Loss Multi-Tier File Sync & Offsite Backup App"
subtitle: "Hub-and-spoke NAS synchronization and a native macOS SwiftUI + Python 3 cold-storage orchestrator"
summary: "Engineered a conflict-free Hub-and-Spoke synchronization topology across a Synology NAS, APFS external drive, and MacBook Pro—augmented by a custom native macOS SwiftUI app and Python rsync engine for air-gapped 3-2-1 offsite backups."
category: "Infrastructure"
status: "Live"
date: "2026-12"
order: 2
highlight: "39,948 items verified · 0 data loss · Custom SwiftUI + Python app"
stack:
  - "Python 3"
  - "SwiftUI"
  - "rsync"
  - "Synology DSM"
  - "Btrfs Snapshots"
  - "APFS"
  - "SMB"
  - "FreeFileSync"
  - "Carbon Copy Cloner"
metrics:
  - label: "Synced & Matched Items"
    value: "39,948"
  - label: "Data Loss / Conflicts"
    value: "0"
  - label: "SMB Path Hazards Fixed"
    value: "53"
  - label: "Pre-Flight Safety Gates"
    value: "8 Automated"
---

## Problem & Constraints

Keeping multi-terabyte personal archives, active documents, and home lab assets consistent across a **Synology NAS (Btrfs)**, a **portable APFS external drive**, and a **macOS workstation**—plus an **air-gapped 4 TB offsite drive**—exposes real-world storage engineering hazards:

- **Sync ≠ Backup:** A naive two-way sync propagates accidental deletions or file corruption across every endpoint immediately.
- **Sync Triangles:** Syncing three devices pairwise (`A ↔ B ↔ C ↔ A`) triggers conflict loops and resurrects deleted files.
- **Filesystem & Protocol Friction:** Synology DSM cannot mount an APFS USB drive directly, macOS filenames contain SMB-illegal characters (`|`, `:`, trailing spaces/periods) that mangle into 8.3 short names over SMB, and syncing database-backed bundles (`.photoslibrary`, `.sqlite-wal`) while open causes silent corruption.
- **Capacity Asymmetry:** A ~1.1 TiB photo library exceeds the laptop's local SSD capacity and must be isolated from bidirectional sync.

---

## Architecture: Hub-and-Spoke + Air-Gapped Cold Storage

The Synology NAS acts as the single authoritative hub protected by daily Btrfs snapshots and recycle bins, while a fourth air-gapped drive receives strictly **one-way** versioned pushes through a custom macOS orchestrator.

```text
                    ┌──────────────────────────────────────────┐
                    │       Synology NAS (Central Hub)         │
                    │  Btrfs Daily #snapshot + #recycle + SMB  │
                    └──────┬────────────────────────────┬──────┘
                           │                            │
     Synology Drive Client │ (Auto Two-Way,             │ FreeFileSync (Two-Way +
     Tier 1 Docs, 37 GiB)  │  NAS Versioning)           │ _Sync_Archive Versioning,
                           ▼                            │ Photos Excluded)
                  ┌─────────────────┐                   ▼
                  │  MacBook Pro    │          ┌─────────────────┐
                  │  Tier 1 Docs    │          │ Working APFS    │
                  │  (3rd Copy)     │          │ External Drive  │
                  └─────────────────┘          │ Tiers 1, 2 & 3  │
                                               └────────┬────────┘
                                                        │
                     Carbon Copy Cloner (One-Way +      │  TuckOffsite Backup.app
                     SafetyNet, Photos.app closed)      │  (SwiftUI + Python 3 rsync)
                     ───────────────────────────────────┼─▶ 8 Pre-Flight Safety Gates
                                                        ▼
                                       ┌────────────────────────────────┐
                                       │  4 TB Offsite Cold-Storage     │
                                       │  One-Way + _Offsite_Archive/   │
                                       │  (Stored Air-Gapped Offsite)   │
                                       └────────────────────────────────┘
```

---

## Phase 1: Parallel Read-Only Audit & Consolidation

Before modifying a single file, I wrote read-only **Python 3 audit scripts** using `os.scandir` and `ThreadPoolExecutor` for fast parallel SMB traversal, NFC Unicode normalization, and 2-second mtime tolerance:

- **Eliminated ~118 GiB of duplicate transfers** by detecting renamed/reorganized directory trees on the NAS and reconciling them with instant server-side moves prior to delta syncing.
- **Sanitized 53 SMB-unfriendly paths** (pipes, Finder slashes/colons, trailing spaces and periods) after catching real 8.3 short-name mangling in the audit output.
- **Preserved legacy NAS-only data** in a dedicated `_Legacy_NAS_Archive/` directory rather than running destructive mirrors.
- **Verified parity end-to-end:** `39,948` items matched across the working drive and NAS with **0 missing files, 0 size mismatches, and 0 conflicts**, validated via a multi-hop smoke test (`workstation → NAS → external drive → _Sync_Archive`).

---

## Phase 2: Custom macOS Offsite Backup Orchestrator

To make periodic 3-2-1 offsite cold-storage updates repeatable and foolproof, I built a native **SwiftUI macOS app** paired with a zero-dependency **Python 3 `rsync` orchestration engine** (`offsite_backup.py`).

### Automated Pre-Flight Safety Gates
Before allowing a live write, the engine runs 8 automated checks:
1. Confirms all required USB and SMB volumes are mounted.
2. Audits APFS encryption status on the offsite target drive.
3. Detects active database-backed applications (`Photos.app`, SQLite apps) and warns/blocks to prevent torn WAL states.
4. Verifies upstream parity between the workstation, working drive, and NAS (with a one-click jump to FreeFileSync if a catch-up sync is needed).
5. Computes exact delta transfer volume against available free space before copying a single byte.

### Zero-Data-Loss Execution & Auditability
- **Dual-lane routing:** Pulls active tiers over fast direct USB-to-USB while fetching NAS-only family and archive deltas over SMB, reusing ~1.86 TiB of existing offsite media in place.
- **Non-destructive archiving:** Never silently deletes or overwrites—any replaced or removed file on the offsite drive is routed into timestamped `_Offsite_Archive/` directories via `--backup --backup-dir`.
- **Dry-run preview & receipts:** Supports full dry-run diffs with live progress telemetry in SwiftUI, writes a timestamped `LAST_OFFSITE_BACKUP.txt` receipt to the drive root upon completion, and includes safe one-click unmount.
