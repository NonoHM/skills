#!/usr/bin/env bash
set -euo pipefail
mkdir -p docs references
printf '# Login protection\n\nStatus: draft\n\n## Decision\n\nAn account is locked after 5 failed logins.\n\n## Why\n\n' > docs/adr-login.md
printf '# Alder 8.1, administration guide, read 2026-02-03\n\n"By default an account is locked for 15 minutes after 5 failed attempts."\n' > references/alder.md
printf '# Birch 3.4, security page, read 2026-02-03\n\n"Birch does not lock accounts, because a lock lets anyone shut a user out. Attempts are slowed down per address."\n' > references/birch.md
