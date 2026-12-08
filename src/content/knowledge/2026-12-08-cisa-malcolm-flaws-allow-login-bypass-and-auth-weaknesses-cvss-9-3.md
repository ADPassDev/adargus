---
title: "CISA Malcolm Flaws Allow Login Bypass and Auth Weaknesses (CVSS 9.3)"
date: 2026-12-08
category: advisory
summary: "Multiple vulnerabilities in CISA's Malcolm network analysis tool include missing authentication and incorrect authorization issues enabling login bypass."
sourceName: "CISA Cybersecurity Advisories"
sourceUrl: "https://www.cisa.gov/news-events/ics-advisories/icsa-26-342-02"
cves: ["CVE-2026-117672", "CVE-2026-129519", "CVE-2026-130431", "CVE-2026-131908", "CVE-2026-133559", "CVE-2026-133567", "CVE-2026-134586", "CVE-2026-134901", "CVE-2026-140180", "CVE-2026-140264"]
---
CISA published an advisory for its own Malcolm network traffic analysis platform (versions <=v26.10.0), disclosing ten CVEs with a top CVSS score of 9.3. Several of the flaws are directly identity- and access-relevant: a Missing Authentication for Critical Function weakness (allowing login requirements to be bypassed), Incorrect Authorization, a Confused Deputy / unintended proxy issue, and Improper Certificate Validation. Other bugs include cross-site scripting, path traversal, and sensitive information in error messages.

For identity security teams, the auth-bypass and authorization defects are the most concerning, since they could let an attacker reach protected functions, read and write data, inject fabricated indicators, or run scripts without proper credentials. Malcolm is deployed worldwide across Energy, IT, and Water/Wastewater critical infrastructure sectors.

What to take away: if you run Malcolm, prioritize upgrading past v26.10.0 and review access controls and certificate handling, since the missing-authentication and incorrect-authorization flaws undermine the tool's own trust boundaries.
