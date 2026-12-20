---
title: "Nestlé Entra ID directory leaked, exposing ~1M employee and guest accounts"
date: 2026-12-20
category: breach
summary: "Extortion group The Cabal published Nestlé's Microsoft Entra ID directory, exposing nearly 1M accounts with emails, names, job titles and more."
sourceName: "Have I Been Pwned"
sourceUrl: "https://haveibeenpwned.com/PwnedWebsites#Nestle"
cves: []
---
Nestlé suffered a breach in December 2026 in which the extortion group The Cabal published a copy of the company's Microsoft Entra ID (Azure AD) directory. The dump contained roughly 1 million employee and external guest accounts, including over 1M unique email addresses, names, job titles, phone numbers, employers, and geographic locations. Nestlé acknowledged the exposure covered employees as well as some consumer and partner data.

The leak of a full cloud identity directory is particularly significant because it maps an organization's internal structure — who works where, in what roles, and how to reach them. This is prime material for targeted phishing, business email compromise, and social engineering against both employees and the many external guest identities present in the tenant.

What to take away: Entra ID guest accounts and directory metadata are a high-value target; organizations should audit guest access, minimize directory attributes exposed to all users, and treat any directory exposure as a precursor to identity-focused follow-on attacks.
