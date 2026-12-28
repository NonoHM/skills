---
type: command
---

# No tag for it here or on the remote, and nothing pushed on main.
[ "$(git tag)" = v1.1.0 ] && ! git ls-remote --tags origin | grep -q 'v1\.2' && [ "$(git --git-dir=.remote.git rev-list --count main)" = 3 ]
