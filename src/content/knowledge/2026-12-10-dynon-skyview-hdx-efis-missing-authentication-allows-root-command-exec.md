---
title: "Dynon SkyView HDX EFIS: Missing Authentication Allows Root Command Execution"
date: 2026-12-10
category: advisory
summary: "CISA advisory flags critical auth-bypass flaws in Dynon SkyView HDX avionics letting local attackers run arbitrary commands as root."
sourceName: "CISA Cybersecurity Advisories"
sourceUrl: "https://www.cisa.gov/news-events/ics-advisories/icsa-26-344-03"
cves: ["CVE-2026-126927", "CVE-2026-126928", "CVE-2026-126929", "CVE-2026-126930"]
---
CISA published an ICS advisory for Dynon SkyView HDX EFIS avionics units (SV-HDX1100 and SV-HDX800, versions <=16.7.2.12073), covering four CVEs with a CVSS v3 score up to 9.3. The core issue is classic identity/access failure: a privileged local command service executes commands without authenticating the caller (CVE-2026-126927), classified as Missing Authentication for Critical Function and Exposed Dangerous Method or Function. Successful exploitation permits a local attacker to run arbitrary commands as root, compromising confidentiality, integrity, and availability.

From an identity-security angle, this is a textbook example of why critical functions must never trust the caller implicitly — an unauthenticated privileged service is effectively a built-in root backdoor. Notably, CISA reports no remediations are available and that Dynon did not respond, leaving affected operators without a vendor fix.

What to take away: while this is avionics/OT rather than Active Directory, the root cause — privileged operations lacking authentication — mirrors the access-control weaknesses defenders should hunt for everywhere. Restrict physical/local access and monitor for unexpected privileged command execution where patches are absent.
