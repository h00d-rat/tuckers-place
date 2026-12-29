export interface FocusArea {
  title: string;
  tag: string;
  description: string;
  skills: string[];
}

export interface LabNode {
  name: string;
  hardware: string;
  role: string;
  controls: string;
}

export const SITE = {
  // Personalize these anytime in one place
  name: 'Kevin Emami',
  siteName: 'tuckers.place',
  domain: 'https://tuckers.place',
  title: 'Kevin Emami — Network Engineering, Cybersecurity & Applied AI',
  description:
    'Minimalist engineering portfolio and home lab showcase covering network infrastructure, security hardening, zero-data-loss storage systems, and Python/AI automation.',
  status: 'Open to Junior Roles · Network Engineering · Cybersecurity · AI',
  headline: 'Building resilient infrastructure, hardened systems, and practical automation.',
  intro:
    'I design, harden, and automate home lab infrastructure and data workflows—focusing on zero-trust networking, verifiable backups, and deterministic Python tooling. Targeting junior Network Engineering, Cybersecurity, and applied AI roles.',
  location: 'North Carolina, US',
  links: {
    github: 'https://github.com/h00d-rat',
    email: 'hi@tuckers.place', // iCloud+ Custom Email Domain (SPF + DKIM + DMARC p=reject)
    linkedin: 'https://www.linkedin.com/in/kemami1',
    resume: '/Kevin-Emami-Resume.pdf', // Public portfolio PDF (no street address or phone)
  },
} as const;

export const FOCUS_AREAS: FocusArea[] = [
  {
    title: 'Network & Systems Engineering',
    tag: 'Infrastructure',
    description:
      'Virtualization, Ubiquiti UniFi VLAN segmentation, private overlay networking, firewall policy design, and multi-tier storage topologies built for uptime and clean recovery.',
    skills: ['Ubiquiti UniFi / VLANs', 'Proxmox VE', 'Tailscale / WireGuard', 'UFW & Firewalling', 'DNSSEC / DMARC', 'Synology Btrfs'],
  },
  {
    title: 'Cybersecurity & Hardening',
    tag: 'Security',
    description:
      'Defense-in-depth architecture eliminating public attack surfaces through encryption at rest, least-privilege isolation, and automated restore drills.',
    skills: ['Zero-Trust ACLs', 'LUKS FDE', 'TLS / CSP / HSTS', 'Docker Hardening', 'Immutable Snapshots', 'Restic AES-256'],
  },
  {
    title: 'Automation & Applied AI',
    tag: 'Automation & AI',
    description:
      'Deterministic Python pipelines, native macOS operational tooling, scheduled monitoring workflows, and AI-assisted systems engineering.',
    skills: ['Python 3', 'SwiftUI', 'Data Reconciliation', 'Parallel Auditing', 'Workflow Automation', 'LLM Tooling'],
  },
];

export const LAB_NODES: LabNode[] = [
  {
    name: 'Network & VLAN Edge',
    hardware: 'Ubiquiti UniFi Network Stack · Custom VLANs & VPN',
    role: 'Segmented LAN architecture isolating IoT devices from core compute, storage, and management subnets, paired with VPN remote access.',
    controls: 'Inter-VLAN firewall rules, IoT network isolation, zero public router port forwards.',
  },
  {
    name: 'Compute Hypervisor',
    hardware: 'Proxmox VE Mini-PC · Intel N150 (4-core) · 16 GB RAM · 500 GB NVMe',
    role: 'Isolated KVM virtual machines (LUKS full-disk encrypted), segmented LXC containers, and self-hosted Docker stacks managed via Portainer.',
    controls: 'Datacenter & per-VM firewall (default DROP), QEMU Guest Agent, unattended security upgrades, automated TLS monitoring.',
  },
  {
    name: 'Central Storage Hub',
    hardware: 'Synology DS1522+ · DSM 7.4 · Btrfs · 10GbE NIC',
    role: 'Authoritative multi-tier file hub, encrypted backup target, and snapshot vault with QuickConnect disabled.',
    controls: 'Btrfs data checksums, scheduled WORM Immutable Snapshots, least-privilege SFTP-only service accounts.',
  },
  {
    name: 'Private Overlay Network',
    hardware: 'Tailscale WireGuard Mesh + Tailscale Serve',
    role: 'Zero-exposure remote ingress with automatic HTTPS certificates—no router port forwarding or public admin interfaces.',
    controls: 'Declarative tag-based ACLs (tag:paperless), loopback-only service binding (127.0.0.1), MFA enforcement.',
  },
  {
    name: '3-2-1 Offsite Tier',
    hardware: '4 TB APFS Cold-Storage Drive + Encrypted Cloud Replication',
    role: 'Air-gapped physical safe copy orchestrated via custom SwiftUI/Python tooling plus nightly client-side encrypted cloud backups.',
    controls: '9 automated pre-flight checks (incl. GNU rsync engine), parallel dry-run validation, non-destructive timestamped archive versioning.',
  },
];
