---
title: "Siemens Building X Access OAuth Flaws Could Expose Access Tokens"
date: 2026-12-15
category: advisory
summary: "Multiple OAuth handling vulnerabilities in Siemens Building X Access for Android/iOS could let attackers steal access tokens and gain unauthorized access."
sourceName: "CISA Cybersecurity Advisories"
sourceUrl: "https://www.cisa.gov/news-events/ics-advisories/icsa-26-349-06"
cves: ["CVE-2026-101194", "CVE-2026-101199"]
---
CISA published an advisory covering Siemens Building X Access apps for Android and iOS (versions below 2.3.2), which contain multiple vulnerabilities in how OAuth authorization is handled. CVE-2026-101194 stems from an insufficiently unpredictable OAuth request state value (a fixed state), enabling an unauthenticated remote attacker to abuse a crafted authorization flow. Related issues include nonce reuse and insertion of sensitive information into log files, tracked under CVE-2026-101199.

For identity and access security, these flaws matter because weaknesses in OAuth state and nonce handling can facilitate CSRF-style authorization attacks and token theft, potentially granting attackers access to building management functionality and data in critical manufacturing environments worldwide.

**What to take away:** Organizations using Siemens Building X Access should update to version 2.3.2 or later. The advisory is also a reminder that mobile OAuth implementations must enforce unpredictable state/nonce values and avoid logging sensitive tokens.
