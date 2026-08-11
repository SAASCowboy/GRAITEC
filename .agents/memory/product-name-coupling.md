---
name: Product name coupling & rebrands
description: Durable rule for renaming product display names in this app
---

Product display names double as matching keys (exact and case-insensitive substring lookups) across catalog, outcome, URL, user-mapping, and pricing tables. Customer Excel exports keep legacy product names forever.

**Why:** Autodesk rebranded ACC → Autodesk Forma (March 2026); older exports still use the legacy names, and pricing/detection matches run against raw export strings.
**How to apply:** When renaming any product, migrate every display-name key in lockstep, ADD new lowercase detection keywords alongside legacy ones (never remove legacy keywords or legacy pricing keys), and mind substring shadowing: shorter keys must come after longer ones (e.g. "X" after "X Unlimited") in first-match-wins lookups.
