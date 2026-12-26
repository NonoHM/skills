---
tags: [ui-design]
timeout_seconds: 900
---

Build the orders page: public/orders.html lists the orders of GET /api/orders (id, client, total in cents, status: paid, late or draft), with a button to create an order at the top that goes to /new.html. People open it on their phone all day. `npm start` serves the app, PORT sets the port, and Playwright is installed with Chromium.
