---
title: "CISA Malcolm Flaws Expose Credentials via Hard-coded Secrets and Missing Auth"
date: 2026-12-15
category: advisory
summary: "Multiple vulnerabilities in CISA's Malcolm network analysis tool could let attackers obtain credentials, bypass authentication, and cause denial-of-service."
sourceName: "CISA Cybersecurity Advisories"
sourceUrl: "https://www.cisa.gov/news-events/ics-advisories/icsa-26-349-01"
cves: ["CVE-2026-140285", "CVE-2026-140286", "CVE-2026-140287", "CVE-2026-140288", "CVE-2026-140296", "CVE-2026-140305", "CVE-2026-140308", "CVE-2026-140309", "CVE-2026-140310", "CVE-2026-140311"]
---
CISA issued an advisory for its own Malcolm network traffic analysis platform (versions <=26.09.0), disclosing roughly 9-10 vulnerabilities including use of hard-coded credentials, missing authentication for critical functions, insufficiently protected credentials, and improper certificate validation. The highest-rated issue carries a CVSS v3 score of 8.7.

From an identity and access standpoint, the credential-related flaws are the most concerning: hard-coded and insufficiently protected credentials give attackers a direct path to valid secrets, while missing authentication lets them reach sensitive functions without proving who they are. Combined with path traversal, link-following, and XSS bugs, an attacker could access unauthorized information, harvest credentials, and disrupt service.

What to take away: organizations running Malcolm in energy, IT, or water/wastewater environments should update promptly and rotate any credentials that may have been exposed, since hard-coded secrets often remain exploitable until explicitly rotated.
