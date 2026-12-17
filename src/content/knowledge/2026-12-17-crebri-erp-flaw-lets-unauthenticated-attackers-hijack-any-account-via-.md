---
title: "Crebri ERP flaw lets unauthenticated attackers hijack any account via password reset"
date: 2026-12-17
category: advisory
summary: "A critical weak password-recovery flaw in all Crebri Technologies ERP versions allows account takeover with no fix planned."
sourceName: "CISA Cybersecurity Advisories"
sourceUrl: "https://www.cisa.gov/news-events/ics-advisories/icsa-26-351-01"
cves: ["CVE-2026-147536"]
---
CISA has issued an ICS advisory for a critical vulnerability (CVE-2026-147536, CVSS 9.8) affecting all versions of Crebri Technologies ERP, used in the critical manufacturing sector worldwide. The flaw stems from a weak password recovery mechanism (CWE-640): an unauthenticated attacker can access the password reset token for any user, reset that user's password, and take over the account.

This is a pure identity/access security issue—the authentication recovery path is broken in a way that gives attackers full control over accounts without needing any credentials. Account takeover in an ERP platform can expose sensitive business and operational data and enable downstream privilege abuse. Notably, the vendor has not responded to CISA and no fix is planned, leaving affected organizations without a patch path.

What to take away: Because no vendor remediation is forthcoming, defenders should treat any internet-exposed Crebri ERP instance as high-risk, restrict access, monitor for suspicious password-reset and login activity, and consider compensating controls or migration away from the product.
