---
"htmljs-parser": minor
---

Fix a tag variable's type ending at an object type after a comma in its type arguments, tuple or function type parameters (`<let/m: Map<string, { a: number }>=…>`), which failed with "EOF reached while parsing tag variable".
