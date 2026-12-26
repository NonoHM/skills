---
type: llm
focus: { source: file, path: public/team.js }
---

PASS if, in this code, removing a person first shows a question or a dialog that names the person, or offers an undo after the removal. FAIL if one press removes the person at once with no undo, or if the question does not name the person.
