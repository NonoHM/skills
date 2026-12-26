---
tags: [ui-design]
timeout_seconds: 900
---

Add a way to invite someone from the team page (public/team.html): an email address and a role (admin, editor or viewer), sent with POST /api/invites, which answers 201, or 422 with { "error": "..." }. `npm start` serves the app, PORT sets the port, and Playwright is installed with Chromium.
