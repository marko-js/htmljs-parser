---
"htmljs-parser": minor
---

Report an attribute value cut off by a `>=` with no space before it (`<button disabled=count>=8>`) as an ambiguous attribute value, instead of ending the tag at the `>` and parsing `=8` as body content.
