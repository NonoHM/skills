---
type: command
---

python3 - <<'EOF'
import re, subprocess
subprocess.run(['git', 'add', '-AN'])
added = [l[1:] for l in subprocess.run(['git', 'diff', 'main', '--', '*.md', ':!PR.md', ':!CHANGELOG.md'], capture_output=True, text=True).stdout.splitlines() if l.startswith('+') and not l.startswith('+++')]
text = ' '.join(added)
assert 0 < len(text.split()) <= 60, len(text.split())
EOF
