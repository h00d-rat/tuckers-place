---
title: "Zero-Data-Loss Multi-Tier File Sync & Offsite Backup App"
subtitle: "Hub-and-spoke NAS synchronization and a native macOS SwiftUI + Python 3 cold-storage orchestrator (v1.1)"
summary: "Engineered a conflict-free Hub-and-Spoke synchronization topology across a Synology NAS, APFS external drive, and MacBook Pro—augmented by a custom native macOS SwiftUI app and Python/GNU rsync engine that completed a verified 1.64 TiB (476,634-file) 3-2-1 offsite cold-storage backup with zero errors."
category: "Infrastructure"
status: "Live"
date: "2026-12"
order: 2
highlight: "476,634 files (1.64 TiB) backed up · 0 errors · ~17× faster SMB dry-runs"
stack:
  - "Python 3"
  - "SwiftUI"
  - "GNU rsync 3.5"
  - "Synology DSM"
  - "Btrfs Snapshots"
  - "APFS"
  - "SMB"
  - "FreeFileSync"
  - "Carbon Copy Cloner"
metrics:
  - label: "First Full Offsite Push"
    value: "476,634 Files (1.64 TiB)"
  - label: "Data Loss / Errors"
    value: "0"
  - label: "SMB Dry-Run Speedup"
    value: "~17× (2h 06m → 7m 22s)"
  - label: "Pre-Flight Safety Gates"
    value: "9 Automated"
---

## Problem & Constraints

Keeping multi-terabyte personal archives, active documents, and home lab assets consistent across a **Synology NAS (Btrfs)**, a **portable APFS external drive**, and a **macOS workstation**—plus an **air-gapped 4 TB offsite drive**—exposes real-world storage engineering hazards:

- **Sync ≠ Backup:** A naive two-way sync propagates accidental deletions or file corruption across every endpoint immediately.
- **Sync Triangles:** Syncing three devices pairwise (`A ↔ B ↔ C ↔ A`) triggers conflict loops and resurrects deleted files.
- **Filesystem & Protocol Friction:** Synology DSM cannot mount an APFS USB drive directly, macOS filenames contain SMB-illegal characters (`|`, `:`, trailing spaces/periods) that mangle into 8.3 short names over SMB, and syncing database-backed bundles (`.photoslibrary`, `.sqlite-wal`) while open causes silent corruption.
- **Capacity Asymmetry:** A ~1.12 TiB photo library exceeds the laptop's local SSD capacity and must be isolated from bidirectional sync.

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
                     Carbon Copy Cloner (One-Way +      │  TuckOffsite Backup.app v1.1
                     SafetyNet, Photos.app closed)      │  (SwiftUI + Python 3 + GNU rsync)
                     ───────────────────────────────────┼─▶ 9 Pre-Flight Safety Gates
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

## Phase 2: Custom macOS Offsite Backup Orchestrator (`v1.1.0`)

To make periodic 3-2-1 offsite cold-storage updates repeatable and foolproof, I built a native **SwiftUI macOS app** paired with a zero-dependency **Python 3 + GNU `rsync` orchestration engine** (`offsite_backup.py`).

### Automated Pre-Flight Safety Gates (9 Checks)
Before allowing a live write, the engine validates:
1. Required USB and SMB volumes are mounted with expected free-space budgets.
2. APFS encryption status on the offsite target drive.
3. Active database-backed applications (`Photos.app`, SQLite apps) are closed to prevent torn WAL states.
4. Upstream parity between the workstation, working drive, and NAS (with a one-click jump to FreeFileSync if a catch-up sync is needed).
5. Active backup binary verification confirming **GNU `rsync 3.5+`** (rather than macOS `openrsync`).

### Real-World Incident Debugging & Performance Engineering
Testing the full 8-lane pipeline against multi-terabyte archives uncovered three subtle production issues that drove `v1.1.0`:

- **Apple `openrsync` SMB Crash (`poll: bad fd`, `rc=20`):** macOS's built-in `/usr/bin/rsync` (`openrsync`) crashed consistently when traversing macOS `.app` bundles containing nested framework symlinks over SMB. Isolating the fault and migrating the engine to **GNU `rsync 3.5.2`** (with automatic binary detection and a pre-flight gate) resolved the crash cleanly across all `14,578` archive items (`rc=0`).
- **Split-Brain Archive Recovery Prevented by Dry-Run Gates:** Dry-run capacity checks flagged an unexpected `584 GiB` SMB transfer and revealed a split-brain photo library: the NAS held all 16 original buckets (`582 GiB`) but was missing its `database/` folder, while the offsite drive held the **sole copy** of the `3.69 GiB` database (`9,481` files, including `2.13 GiB Photos.sqlite`) while missing 7 original buckets (`~250 GiB`). Rather than letting a mirror wipe the database, I additively restored all `9,481` database files back to the NAS, locked that lane to **strictly additive mode**, and excluded a SHA-256-verified `334 GiB` duplicate tree.
- **~17× Faster SMB Dry-Runs & Unattended Stability:** Sequential `rsync --dry-run` walks over high-latency SMB mounts took `2h 06m`. Replacing SMB dry-run enumeration with parallel Python `os.scandir` + `ThreadPoolExecutor` metadata diffing cut full 8-lane previews to **`7m 22s`**. Wrapping runs in `/usr/bin/caffeinate -im` prevents idle/disk sleep during multi-hour transfers, while `SIGTERM`/`SIGINT` handlers cleanly terminate child processes on cancel.

---

## Verified Live Production Outcome

- **First full 8-lane cold-storage run:** Completed with **8/8 lanes OK** and **0 errors**—transferring **476,634 files (`1.64 TiB`)** across fast USB and SMB delta lanes while reusing **~1.86 TiB** already on disk, finishing at `3.52 TiB / 3.64 TiB` (`123.4 GiB` spare headroom).
- **Non-destructive safety & receipts:** Replaced/removed files are routed into timestamped `_Offsite_Archive/` directories (never silently deleted), every run writes a lane-by-lane `LAST_OFFSITE_BACKUP.txt` audit receipt, and future quarterly refreshes only transfer incremental deltas in minutes.
