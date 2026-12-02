---
title: "BreachForums (2026) breach exposes 711K accounts with hashed credentials"
date: 2026-12-02
category: breach
summary: "A rival forum breached and leaked BreachForums data, exposing 711K email addresses plus usernames and Argon2 password hashes."
sourceName: "Have I Been Pwned"
sourceUrl: "https://haveibeenpwned.com/PwnedWebsites#BreachForums2026"
cves: []
---
In December 2026, the latest version of the BreachForums hacking forum was itself compromised by a rival group, which publicly released its database. The leak contains roughly 711,000 unique email addresses tied to registered users as well as individuals whose details appeared in forum posts and private messages. For registered accounts, the exposed data also includes usernames and Argon2 password hashes.

While Argon2 is a strong, modern hashing algorithm that makes mass password cracking difficult, the exposure of email addresses and usernames still creates risk. These identifiers can fuel credential-stuffing attempts, targeted phishing, and account correlation across services—particularly dangerous where individuals reuse passwords or recovery emails tied to corporate or privileged accounts.

What to take away: Even well-hashed credential dumps matter for identity security. Organizations should treat leaked email/username pairs as reconnaissance material, monitor for credential reuse against corporate directories, and reinforce MFA and password-hygiene controls to blunt downstream stuffing and phishing attacks.
