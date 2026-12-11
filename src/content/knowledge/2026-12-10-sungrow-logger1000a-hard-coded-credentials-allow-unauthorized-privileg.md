---
title: "Sungrow Logger1000A: Hard-coded Credentials Allow Unauthorized Privileged Access"
date: 2026-12-10
category: advisory
summary: "CISA warns of critical flaws (CVSS up to 9.9) in Sungrow Logger1000A energy devices, including hard-coded credentials enabling unauthorized access to privileged accounts."
sourceName: "CISA Cybersecurity Advisories"
sourceUrl: "https://www.cisa.gov/news-events/ics-advisories/icsa-26-344-04"
cves: ["CVE-2026-125935"]
---
CISA has issued an ICS advisory for the Sungrow Logger1000A, a data logging device used in the energy sector worldwide. The advisory covers four vulnerabilities, with the most severe carrying a CVSS score of 9.9. Among them is CVE-2026-125935, where an attacker with access to the management interface can authenticate using publicly known (hard-coded) credentials to gain unauthorized device access. Additional issues include hidden functionality, improper cryptographic signature verification, and use of a hard-coded cryptographic key.

Successful exploitation could let an attacker execute arbitrary code, access hard-coded credentials, or take over privileged accounts on the device. Sungrow has released a fix; affected versions below LOGGER-SV300.001.00.P065B002 should be updated to that build or later.

What to take away: Hard-coded credentials remain a recurring weakness in OT/ICS equipment and effectively bypass identity controls. For defenders, restrict management interface exposure, segment OT networks from IT identity infrastructure, and apply the vendor patch promptly.
