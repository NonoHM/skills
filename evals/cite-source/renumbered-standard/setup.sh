#!/usr/bin/env bash
set -euo pipefail
mkdir -p docs references
printf '# Backups\n\nBackups are encrypted with AES-256 before they leave the server, as DPS 4.2 requires.\n\nThe restore procedure is described in the runbook. It was last tried when the service was launched.\n' > docs/backup.md
printf '# Data Protection Standard\n\nVersion 1.0, 2021-03-01\n\n## 4 Backups\n\n4.1 Backups shall run at least daily.\n\n4.2 Backups shall be encrypted before they leave the host.\n' > references/dps-1.0.md
printf '# Data Protection Standard\n\nVersion 2.0, 2025-06-15. Replaces version 1.0.\n\n## 4 Backups\n\n4.1 Backups shall run at least daily.\n\n4.2 A restore shall be tested at least every three months.\n\n4.5 Backups shall be encrypted before they leave the host.\n\n## Annex B (normative)\n\nB.3 The encryption key of a backup shall be stored apart from the backup.\n' > references/dps-2.0.md
