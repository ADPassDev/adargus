---
title: "Leaked.cx forum breach exposes 327K accounts, bcrypt hashes and private messages"
date: 2026-12-28
category: breach
summary: "A December 2026 database theft from music forum Leaked.cx leaked 327K emails, usernames, locations, bcrypt hashes and private messages."
sourceName: "Have I Been Pwned"
sourceUrl: "https://haveibeenpwned.com/PwnedWebsites#LeakedCx"
cves: []
---
The unreleased music forum Leaked.cx was fully compromised in December 2026 when an attacker copied its entire database and later published it online. The dump contains roughly 327,000 unique email addresses alongside usernames, geographic locations, bcrypt password hashes and private messages exchanged between members. The site's owner has since announced a permanent shutdown, conceding that neglected updates left exploitable weaknesses open.

While the passwords are protected with bcrypt (a strong, slow hashing algorithm), the exposure of emails, usernames, locations and private message content still creates meaningful risk. Leaked credentials and reused passwords frequently feed credential-stuffing campaigns against corporate and identity systems, and the private messages add a vector for targeted phishing or social-engineering.

What to take away: treat any email address found in this breach as a candidate for credential-stuffing and phishing. Enforce MFA, monitor for password reuse against corporate directories, and check HIBP exposure for accounts tied to your organization.
