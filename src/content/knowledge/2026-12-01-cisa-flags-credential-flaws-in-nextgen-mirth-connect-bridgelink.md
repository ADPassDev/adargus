---
title: "CISA Flags Credential Flaws in Nextgen Mirth Connect / BridgeLink"
date: 2026-12-01
category: advisory
summary: "Default credentials, weak password rules, and insufficiently protected credentials in Mirth Connect/BridgeLink could let attackers log in and impersonate servers."
sourceName: "CISA Cybersecurity Advisories"
sourceUrl: "https://www.cisa.gov/news-events/ics-medical-advisories/icsma-26-335-01"
cves: ["CVE-2026-128050", "CVE-2026-128061", "CVE-2026-128062"]
---
CISA issued an ICS medical advisory covering three vulnerabilities in Nextgen Healthcare Mirth Connect, Innovar Healthcare BridgeLink, and the Open Integration Engine (BridgeLink versions below 26.3.1). The flaws—use of default credentials (CVE-2026-128050, CVSS 9.8), insufficiently protected credentials (CVE-2026-128061), and weak password requirements (CVE-2026-128062)—center on identity and access weaknesses. If a fresh install keeps the default admin password, exposes its API port, and lacks Role Based Access Control, an attacker can simply log in with the known default credentials.

Successful exploitation could allow arbitrary script execution, credential harvesting, and server impersonation enabling man-in-the-middle attacks. Because these integration engines handle healthcare data flows worldwide, compromised credentials could expose sensitive patient information and broader network access.

What to take away: Default and weakly protected credentials remain a top identity risk. Organizations should change default admin passwords immediately, enforce strong password policies, restrict API exposure, and enable role-based access control to limit privileges.
