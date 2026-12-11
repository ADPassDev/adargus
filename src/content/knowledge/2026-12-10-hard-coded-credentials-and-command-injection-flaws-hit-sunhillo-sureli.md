---
title: "Hard-coded Credentials and Command Injection Flaws Hit Sunhillo Sureline"
date: 2026-12-10
category: advisory
summary: "CISA warns of critical flaws in Sunhillo Sureline, including hard-coded credentials enabling unauthenticated access and arbitrary command execution."
sourceName: "CISA Cybersecurity Advisories"
sourceUrl: "https://www.cisa.gov/news-events/ics-advisories/icsa-26-344-05"
cves: ["CVE-2026-105819", "CVE-2026-112350", "CVE-2026-112351", "CVE-2026-112352", "CVE-2026-119676", "CVE-2026-91031"]
---
CISA has published an advisory covering multiple critical vulnerabilities in Sunhillo Sureline versions before 9.1.5, carrying a CVSS score of 9.8. The flaws include use of hard-coded credentials, path traversal, OS command injection, and reliance on cookies without proper validation and integrity checks. Notably, the devices ship with a single static secret identical across all firmware builds, used to compute challenge responses in the technical support menu.

Exploitation could allow unauthenticated attackers to gain access, run arbitrary commands, and exfiltrate data from affected devices, which are deployed worldwide in transportation systems critical infrastructure.

What to take away: Hard-coded, shared credentials remain a recurring identity weakness—once the static secret is known, authentication offers no real barrier. Organizations running Sunhillo Sureline should upgrade to 9.1.5 or later and restrict network exposure of these devices.
