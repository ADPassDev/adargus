---
title: "DPS Telecom NetGuardian832-G5 Hit by 16 Flaws Including Auth Bypass and Hardcoded Keys"
date: 2026-12-17
category: advisory
summary: "CISA warns of 16 vulnerabilities in DPS Telecom NetGuardian832-G5 remote monitoring units, several enabling authentication bypass and full device takeover."
sourceName: "CISA Cybersecurity Advisories"
sourceUrl: "https://www.cisa.gov/news-events/ics-advisories/icsa-26-351-02"
cves: ["CVE-2026-134590", "CVE-2026-134906", "CVE-2026-134911", "CVE-2026-140328", "CVE-2026-140438", "CVE-2026-140439", "CVE-2026-141678", "CVE-2026-144494", "CVE-2026-144495", "CVE-2026-146742", "CVE-2026-146745", "CVE-2026-146852", "CVE-2026-147462", "CVE-2026-147468", "CVE-2026-147469", "CVE-2026-149190"]
---
CISA published an ICS advisory covering 16 vulnerabilities in the DPS Telecom NetGuardian832-G5, a remote telemetry/monitoring device used in communications and energy critical infrastructure worldwide. Affected versions span v5.0B through v5.6I.0093, with the most severe issues rated CVSS v3 9.8. Successful exploitation could give an attacker full control of the device.

Several of the flaws are directly identity- and credential-relevant: plaintext storage of a password, authentication bypass by spoofing, missing authentication for critical functions, cleartext transmission of sensitive information, use of a broken cryptographic algorithm, and a hard-coded cryptographic key. These weaknesses undermine trust in the device's access controls and could let attackers impersonate legitimate users or extract stored secrets.

What to take away: devices with hardcoded keys and weak auth are prime footholds into OT and connected networks. Organizations running NetGuardian832-G5 units should apply vendor fixes, segment these devices off flat networks, and rotate any credentials that may have been exposed in plaintext or protected by broken crypto.
