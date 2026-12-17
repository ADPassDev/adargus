---
title: "Tycon TPDIN-SC48-20 Flaws Expose Stored Credentials, Hard-Coded Secrets"
date: 2026-12-17
category: advisory
summary: "CISA warns of five flaws in Tycon Systems TPDIN-SC48-20 switch firmware, including missing authentication and hard-coded credentials that enable credential disclosure."
sourceName: "CISA Cybersecurity Advisories"
sourceUrl: "https://www.cisa.gov/news-events/ics-advisories/icsa-26-351-09"
cves: ["CVE-2026-149932"]
---
CISA published an ICS advisory for Tycon Systems' TPDIN-SC48-20 V3 switch board firmware (versions prior to 3.2.0), detailing five vulnerabilities including missing authentication for critical functions, hard-coded credentials, a hard-coded cryptographic key, improper signature verification, and CSRF. The headline issue (CVE-2026-149932) lets an unauthenticated network attacker control relays, reset the device, and read stored configuration data including credentials.

From an identity perspective, the combination of credential disclosure, hard-coded credentials, and a hard-coded crypto key is significant: exposed or embedded secrets can be harvested and reused, and credentials pulled from these devices may provide footholds into connected systems across communications, energy, and water infrastructure where the devices are deployed worldwide.

What to take away: upgrade to firmware 3.2.0, rotate any credentials that may have been stored on affected devices, and treat hard-coded secrets as compromised by design—segment these OT devices away from systems holding higher-value identity assets.
