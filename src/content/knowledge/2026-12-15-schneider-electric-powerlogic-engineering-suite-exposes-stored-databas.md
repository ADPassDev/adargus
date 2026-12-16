---
title: "Schneider Electric PowerLogic Engineering Suite Exposes Stored Database Credentials"
date: 2026-12-15
category: advisory
summary: "A flaw in Schneider's PowerLogic Engineering Suite lets a local low-privileged user recover poorly protected database credentials."
sourceName: "CISA Cybersecurity Advisories"
sourceUrl: "https://www.cisa.gov/news-events/ics-advisories/icsa-26-349-05"
cves: ["CVE-2026-132613"]
---
CISA published an ICS advisory for Schneider Electric's PowerLogic Engineering Suite (PLES), configuration software used across critical manufacturing and energy environments. The issue, tracked as CVE-2026-132613 (CWE-522: Insufficiently Protected Credentials, CVSS 7.3), allows a local low-privileged user to recover sensitive database credentials because stored credentials are not adequately protected.

For identity teams, this is a classic credential-at-rest exposure: a user with only limited local access could harvest database credentials and leverage them for unauthorized access to or modification of application data. In OT/ICS settings, recovered credentials can become a pivot point for lateral movement or escalation. Affected versions are PLES prior to 2.36.3; upgrading to 2.36.3 and later addresses the flaw.

What to take away: treat recoverable credentials in engineering tools as a privilege-escalation risk, apply the vendor remediation, and rotate any database credentials that may have been exposed on affected systems.
