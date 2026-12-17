---
title: "CISA Adds 22 KEV Entries Including Several Auth-Bypass Flaws"
date: 2026-12-16
category: advisory
summary: "CISA flagged 22 actively exploited vulnerabilities, several involving improper authentication and authorization in Zyxel, Argo CD, and Next.js."
sourceName: "CISA Cybersecurity Advisories"
sourceUrl: "https://www.cisa.gov/news-events/alerts/2026/12/16/cisa-adds-22-known-exploited-vulnerabilities-catalog"
cves: ["CVE-2022-0342", "CVE-2024-37152", "CVE-2025-29927", "CVE-2023-45648", "CVE-2024-38474", "CVE-2026-58072"]
---
CISA added 22 vulnerabilities to its Known Exploited Vulnerabilities (KEV) Catalog based on evidence of active exploitation. Among them are several identity- and access-relevant flaws: CVE-2022-0342 (improper authentication in Zyxel firewalls), CVE-2024-37152 (improper authentication in Argo CD), and CVE-2025-29927 (improper authorization in Vercel Next.js), all of which could let attackers bypass access controls and reach protected resources.

Authentication and authorization bypasses are especially dangerous because they undermine the identity perimeter directly—granting unauthorized access without needing valid credentials. Internet-facing appliances like Zyxel firewalls and widely deployed frameworks like Next.js and Argo CD are attractive footholds for lateral movement toward directory services and privileged accounts.

What to take away: Prioritize patching the auth-related KEV entries, review exposure of affected appliances and apps, and monitor for anomalous access that could indicate exploitation and subsequent credential or identity abuse.
