---
title: "Hard-coded Credentials in Tenda HG15 Allow Full Admin/Root Takeover"
date: 2026-12-17
category: advisory
summary: "CISA warns of hard-coded super-user and admin credentials plus hidden telnet in Tenda HG15 routers, enabling full device compromise (CVSS 9.8)."
sourceName: "CISA Cybersecurity Advisories"
sourceUrl: "https://www.cisa.gov/news-events/ics-advisories/icsa-26-351-07"
cves: ["CVE-2026-134905", "CVE-2026-146410"]
---
CISA has published an ICS advisory for the Tenda HG15 AX1500 Wi-Fi VoIP XPON ONT (versions <=4.0.0-260302), flagging two critical vulnerabilities. CVE-2026-134905 covers hard-coded default credentials—including both super-user and administrator accounts—that let an attacker authenticate to the web management interface. CVE-2026-146410 relates to hidden functionality, namely a root-owned telnet service. Combined, they carry a CVSS score of 9.8.

An attacker who knows or guesses the baked-in credentials can gain full administrative control, modify firewall rules, and reach the exposed telnet service for root-level access. Because these devices are deployed worldwide across communications and IT infrastructure, exposed units represent an easy foothold for network pivoting and credential-based abuse.

From an identity standpoint, hard-coded credentials are a persistent class of weakness: they cannot be changed by end users and effectively serve as universal backdoor accounts. What to take away: identify and segment any Tenda HG15 devices, block telnet exposure to untrusted networks, and treat unmanaged edge devices as potential pivot points into identity infrastructure.
