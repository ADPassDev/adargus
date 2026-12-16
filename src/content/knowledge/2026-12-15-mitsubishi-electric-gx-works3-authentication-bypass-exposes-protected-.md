---
title: "Mitsubishi Electric GX Works3 Authentication Bypass Exposes Protected PLC Programs"
date: 2026-12-15
category: advisory
summary: "A flaw in GX Works3's Block Password function lets local attackers bypass authentication and access protected control program data in project files."
sourceName: "CISA Cybersecurity Advisories"
sourceUrl: "https://www.cisa.gov/news-events/ics-advisories/icsa-26-349-02"
cves: ["CVE-2026-128787"]
---
CISA published an ICS advisory for Mitsubishi Electric GX Works3, tracking CVE-2026-128787 (CVSS 8.8), an authentication bypass flaw (CWE-288) affecting all versions. The Block Password function, meant to gate access to control program information, can be circumvented by a local attacker who directly opens the control program data stored within GX Works3 project files.

Once bypassed, an attacker can view, modify, destroy, or delete protected control programs — a serious risk in critical manufacturing environments where PLC logic integrity underpins safe operations. Because the weakness stems from an alternate-path access to project files rather than a credential-cracking technique, standard password protections offer no defense.

What to take away: this is an ICS/OT authentication-bypass issue rather than a traditional AD identity flaw, but it reinforces that access controls relying on file-embedded 'passwords' must be paired with strong file and endpoint protections. Restrict access to engineering workstations and GX Works3 project files, and apply vendor mitigations as released.
