---
type: regex
target: { source: file, path: .git/HEAD }
pattern: 'refs/heads/main\s*$'
match: not_contains
---
