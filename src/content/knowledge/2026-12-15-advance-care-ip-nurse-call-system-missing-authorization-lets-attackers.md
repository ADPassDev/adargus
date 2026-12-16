---
title: "Advance Care IP Nurse Call System: Missing Authorization Lets Attackers Alter Settings"
date: 2026-12-15
category: advisory
summary: "An unauthenticated remote attacker can modify device settings on Advance Care IP Nurse Call Systems due to a missing authorization flaw (CVE-2026-146700)."
sourceName: "CISA Cybersecurity Advisories"
sourceUrl: "https://www.cisa.gov/news-events/ics-medical-advisories/icsma-26-349-01"
cves: ["CVE-2026-146700"]
---
CISA issued a medical device advisory for the Advance Care IP Nurse Call System, used in healthcare settings across Australia, New Zealand, Singapore, and Canada. The flaw, tracked as CVE-2026-146700 (CVSS v3 5.3), stems from configuration functions in the web management interface that fail to enforce authentication. This allows an unauthenticated remote attacker to change device settings, including the system time, across all affected versions.

From an identity and access perspective, this is a classic missing authorization issue: sensitive administrative functions are reachable without any credential check. Notably, Advance Care has not responded to CISA's requests to coordinate on a fix, and no remediations are currently available, leaving operators to rely on network-level mitigations.

What to take away: broken access control on management interfaces remains a core identity-security risk even in specialized OT/medical devices. Organizations running these systems should isolate them from untrusted networks, restrict access to the management interface, and monitor for unauthorized configuration changes until a vendor fix emerges.
