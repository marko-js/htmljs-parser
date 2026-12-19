# htmljs-parser

## 5.23.0

### Minor Changes

- [#275](https://github.com/marko-js/htmljs-parser/pull/275) [`8b9688a`](https://github.com/marko-js/htmljs-parser/commit/8b9688acc3fbceebcff54c561b1ac7e66291fb8d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix a tag variable's type ending at an object type after a comma in its type arguments, tuple or function type parameters (`<let/m: Map<string, { a: number }>=…>`), which failed with "EOF reached while parsing tag variable".

## 5.22.2

### Patch Changes

- [#272](https://github.com/marko-js/htmljs-parser/pull/272) [`12bad89`](https://github.com/marko-js/htmljs-parser/commit/12bad89c2fca3f3077d1628691d061911c7c401b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix a crash on a `//` comment holding a text tag's closing tag in its open tag (`<script// a</script>`).

## 5.22.1

### Patch Changes

- [#270](https://github.com/marko-js/htmljs-parser/pull/270) [`b15246b`](https://github.com/marko-js/htmljs-parser/commit/b15246b894f0bce83880e631925a589a2328a4e3) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - An attribute value holding only a comment ends at the comment, like any other value, rather than taking in the whitespace before the `>` that ends the tag (`<div a=/* c */ >` gave the value `"/* c */ "`).

## 5.22.0

### Minor Changes

- [#268](https://github.com/marko-js/htmljs-parser/pull/268) [`f87a4c5`](https://github.com/marko-js/htmljs-parser/commit/f87a4c530945cee4c2f821a1c0d3ef83194a2455) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Report an unfinished construct at EOF in concise mode, as html mode does: unclosed tag or attribute arguments, parameters, type arguments, a method body, a `$ { … }` scriptlet or a `${…}` in a tag name were accepted silently, with a range claiming a closer past the end of the input. EOF errors now name what was being parsed (eg "attribute arguments", "tag parameters"), and the value of an `<!--->` comment is an empty range rather than an inverted one.

## 5.21.0

### Minor Changes

- [#266](https://github.com/marko-js/htmljs-parser/pull/266) [`9ebc2d6`](https://github.com/marko-js/htmljs-parser/commit/9ebc2d69221b1cf2be96d7c882209aae6f4f6e57) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix several misparses:

  - An html comment ends at the first `-->`, so `<!-- a->b -->` is one comment.
  - A `/` after a keyword that an operand follows (`return`, `typeof`, `in`, …) starts a regular expression, and `return !x` reads `!` as a prefix.
  - A text body treats a backslash-escaped quote, backtick or slash as text and skips regular expression literals (unless one would hide a placeholder or the closing tag), and a parsed string treats any escaped character as text.
  - A spaced TypeScript non-null `!` ends an unenclosed value (`<div a=x ! b>`).
  - An html mode attribute name cut off by EOF is still reported (`<div foo`).
  - An attribute value continues past leading comments (`x=/* note */ 1`).

## 5.20.0

### Minor Changes

- [#263](https://github.com/marko-js/htmljs-parser/pull/263) [`f48774c`](https://github.com/marko-js/htmljs-parser/commit/f48774c1a2500f26bdfd33e0c2f7845165c73d83) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Report code after an html comment that follows a concise `;` (eg `div; <!-- a --> span`) as an error, as after any other comment there, instead of reading it as a new line nested in the tag. More comments may still follow.

## 5.19.0

### Minor Changes

- [#261](https://github.com/marko-js/htmljs-parser/pull/261) [`1773778`](https://github.com/marko-js/htmljs-parser/commit/1773778bf73999acf65046949c5f1d1634168ba7) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Read an attribute group (`[`) at the start of a concise line as following an empty tag name, as `.class` and `|params|` are, rather than reading its first attribute as the tag name.

- [#261](https://github.com/marko-js/htmljs-parser/pull/261) [`1773778`](https://github.com/marko-js/htmljs-parser/commit/1773778bf73999acf65046949c5f1d1634168ba7) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Ignore a concise line that starts with `;`, which opened a tag with no name. As after a tag's `;`, only comments may follow it.

- [#261](https://github.com/marko-js/htmljs-parser/pull/261) [`1773778`](https://github.com/marko-js/htmljs-parser/commit/1773778bf73999acf65046949c5f1d1634168ba7) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Read a concise line starting with `-` and a word character (eg `-if`) as a tag whose name starts with `-`, as `<-if>` already is in HTML mode. A single `-` followed by anything else is still an error, and so is any single `-` within a tag that only allows text.

- [#261](https://github.com/marko-js/htmljs-parser/pull/261) [`1773778`](https://github.com/marko-js/htmljs-parser/commit/1773778bf73999acf65046949c5f1d1634168ba7) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Name an open tag that ends before its name (eg a concise line of just `,`, or `<,>`) empty, so a tag never ends without `onOpenTagName`; the compiler and editor tooling crashed on these, and `<,>` crashed the parser at the end of the template.

## 5.18.0

### Minor Changes

- [`6f82a36`](https://github.com/marko-js/htmljs-parser/commit/6f82a367c62a2dff4e01af52c72c4821db4d4b5d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Read `delete` as a prefix operator, like `typeof` and `void`, so `<div a=delete x.y/>` is one attribute value and a statement ending in `delete` continues onto the next line.

- [`6f82a36`](https://github.com/marko-js/htmljs-parser/commit/6f82a367c62a2dff4e01af52c72c4821db4d4b5d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - An empty placeholder (`${}`) now stops at its error instead of also emitting an `onPlaceholder` whose end is past the input.

- [#256](https://github.com/marko-js/htmljs-parser/pull/256) [`ac8fa1c`](https://github.com/marko-js/htmljs-parser/commit/ac8fa1c8e1b24e680e4bd41e8122bcd3c792fd65) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Export `./package.json`, so tools can read which parser version they run on with `require("htmljs-parser/package.json")`.

- [#254](https://github.com/marko-js/htmljs-parser/pull/254) [`0602e70`](https://github.com/marko-js/htmljs-parser/commit/0602e70917b11cebd66945544958af4e6a0f150c) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Read a `type`, `interface` or `declare` scriptlet as a type, as statements already are, so `$ type H = () => void` or `$ type A = B<C>` no longer swallows the next line; `$ type = x` stays JavaScript. A statement also finds its type keyword after extra whitespace (`static  type F = () => void`), and `isValidScriptlet` matches the parser.

- [#255](https://github.com/marko-js/htmljs-parser/pull/255) [`278f259`](https://github.com/marko-js/htmljs-parser/commit/278f2598ffe60894618293166b907ca1af5727ca) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - A keyword operator directly after a spread's `...` is an operator, so `<div ...new Attrs()/>` is one spread rather than `...new` plus an attribute `Attrs()`. A run of non-null assertions (`x!!`) and one after a string or template literal (`"s"!`, `` `s`! ``) now ends an unenclosed value like `x!` does.

- [`6f82a36`](https://github.com/marko-js/htmljs-parser/commit/6f82a367c62a2dff4e01af52c72c4821db4d4b5d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Treat a trailing TypeScript non-null assertion directly after an operand (`x!`, `f()!`, `a[0]!`) as postfix, so it ends an unenclosed attribute, tag variable or statement value. `<div title=x! id="a"/>` now reports two attributes rather than one value `x! id="a"`, and `<div title=x!/>` no longer fails as an unterminated regular expression.

- [`6f82a36`](https://github.com/marko-js/htmljs-parser/commit/6f82a367c62a2dff4e01af52c72c4821db4d4b5d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - End a type at a line-final `void`. A type statement such as `export type H = () => void` carried on into the next line, and a `void` return type before `{` (`function foo(): void {`) read the body as a type; `void` inside a type is now always the `void` type rather than a prefix operator.

- [`6f82a36`](https://github.com/marko-js/htmljs-parser/commit/6f82a367c62a2dff4e01af52c72c4821db4d4b5d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - `isValidStatement` now reads a statement starting with `type `, `interface ` or `declare ` as a type, as the parser does, so a multi-line type argument list is `enclosed` and a type followed by an unindented line is `invalid`.

## 5.17.1

### Patch Changes

- [#250](https://github.com/marko-js/htmljs-parser/pull/250) [`83e9907`](https://github.com/marko-js/htmljs-parser/commit/83e99070f64de535722c069e4177f00f84f5de15) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Report the comments on the lines before a comma-continued concise attr line through `onOpenTagComment`. They were skipped without an event, so consumers dropped them.

## 5.17.0

### Minor Changes

- [#248](https://github.com/marko-js/htmljs-parser/pull/248) [`430e74d`](https://github.com/marko-js/htmljs-parser/commit/430e74d6a6e4de6d2820ca96ed48ea29070654f3) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add an `onOpenTagComment` handler for a JavaScript comment that stands alone in an open tag, eg `<div /* c */ class="box">` or a `// why` line between attributes, which the parser used to consume without an event. A comment that follows a value is still part of that value. It is a separate handler from `onComment`, so a consumer only sees these comments once it handles them.

## 5.16.0

### Minor Changes

- [#246](https://github.com/marko-js/htmljs-parser/pull/246) [`402c94f`](https://github.com/marko-js/htmljs-parser/commit/402c94f224eb0e99dab492026d03d8cfd7e84a38) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Export `escapeText`, which escapes text content so the parser reads it back as the same text, for tools that print Marko source. Only a backslash run before `${` or `$!{` is changed; pass the content printed after the text as the second argument so that a backslash run ending the text does not escape a placeholder it leads into.

### Patch Changes

- [#246](https://github.com/marko-js/htmljs-parser/pull/246) [`402c94f`](https://github.com/marko-js/htmljs-parser/commit/402c94f224eb0e99dab492026d03d8cfd7e84a38) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Read an odd run of five or more backslashes before `${` or `$!{` as escapes, like a run of one or three: `\\\\\${x}` is now the text `\\${x}` rather than two backslashes and a placeholder.

## 5.15.1

### Patch Changes

- [#244](https://github.com/marko-js/htmljs-parser/pull/244) [`9d46912`](https://github.com/marko-js/htmljs-parser/commit/9d46912da3b52b28c70bdeaea76acba48409f34e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - A scriptlet's range now starts at its `$` at the root and in concise content, as it already did in an HTML body, so `onScriptlet` reports `$ var a = 1;` rather than ` var a = 1;` there. Its `value` range is unchanged.

## 5.15.0

### Minor Changes

- [#239](https://github.com/marko-js/htmljs-parser/pull/239) [`2d413ae`](https://github.com/marko-js/htmljs-parser/commit/2d413ae118200294fe76d5f867616d8abc7b781a) Thanks [@LuLaValva](https://github.com/LuLaValva)! - An `<!--` inside an open tag now reports a targeted `INVALID_HTML_COMMENT` error pointing at the comment, instead of being read as tag type arguments, as attribute type parameters, or (after a whitespace-terminated attribute value) consumed as a less-than operator. Like `</`, a `<!--` no longer continues an unenclosed attribute value, so `<div class="a" <!-- note --> id="b">` reports the comment rather than silently parsing as `class=("a" < !--note)` plus two junk attributes.

## 5.14.0

### Minor Changes

- [#236](https://github.com/marko-js/htmljs-parser/pull/236) [`39fc50b`](https://github.com/marko-js/htmljs-parser/commit/39fc50b38adde4ab00e47880d13f2048794e1805) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Support an `async` keyword before shorthand methods, eg `<button async onClick() {}>` and the default attribute form `<foo async (event) {}>`. `onAttrMethod` reports these with `async: true` and a range starting at the keyword. A shorthand method can no longer be named `async`, but an `async` that is not followed by a shorthand method is still an ordinary attribute, so `<script async src="x">` is unchanged.

## 5.13.0

### Minor Changes

- [#234](https://github.com/marko-js/htmljs-parser/pull/234) [`d67f9e6`](https://github.com/marko-js/htmljs-parser/commit/d67f9e60ee82110d7156e0c7f73374ea5e66df4a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - In HTML mode, a whitespace-preceded `>=` in an unenclosed attribute value is now parsed as a comparison operator (eg `<if=count >= 10>`), and a whitespace-preceded `>` that looks like a split comparison (eg `<if=count > 10>`) now reports an error suggesting parentheses instead of silently ending the tag.

### Patch Changes

- [#234](https://github.com/marko-js/htmljs-parser/pull/234) [`c2e874c`](https://github.com/marko-js/htmljs-parser/commit/c2e874cf53e2d9166af5f3c3999885ec5a277d1f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - In HTML mode, a "</" after a whitespace-terminated unenclosed attribute value is now treated as a close tag instead of being consumed as a less-than operator, and a close tag found before the open tag is closed reports a targeted error suggesting parentheses.

## 5.12.1

### Patch Changes

- [#227](https://github.com/marko-js/htmljs-parser/pull/227) [`a576b5c`](https://github.com/marko-js/htmljs-parser/commit/a576b5c86e1e7fe8a366784915361f50a9bdb381) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix `isValidAttrValue` (and `isValidStatement` / `isValidScriptlet`) reporting `enclosed` for a value that ends in a trailing `//` line comment (e.g. `"hello" // note`).

  A line comment with no terminating newline consumes everything that would follow it on the line, so such a value is not safe to emit verbatim. It is now classified as `valid` (needs wrapping when placed inline), matching the existing behavior for an unguarded trailing newline. A comment guarded by a group (e.g. `("hello" // c\n)`) or a self-closing block comment (`"hello" /* c */`) still classifies as `enclosed`.

## 5.12.0

### Minor Changes

- [#225](https://github.com/marko-js/htmljs-parser/pull/225) [`4d28e16`](https://github.com/marko-js/htmljs-parser/commit/4d28e1671e645642bebeae7e75e6d226f5ba0ce7) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Support comments between concise mode line attributes.

### Patch Changes

- [#224](https://github.com/marko-js/htmljs-parser/pull/224) [`aaeb3fd`](https://github.com/marko-js/htmljs-parser/commit/aaeb3fd2e3616137b5ef7c13bfe0c71a820b6686) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix a spurious "Mismatched group" error when a `>` (or other comparison) appears in the body of a statement function that declares a return type, e.g.:

  ```marko
  export function a(): b {
    return c > d;
  }
  ```

  Previously the type-parsing state from the return type annotation leaked into the function body, so a `>` was treated as a closing generic bracket. A `{` that follows a completed type now correctly ends the annotation and parses the block as a value.

## 5.11.0

### Minor Changes

- [#222](https://github.com/marko-js/htmljs-parser/pull/222) [`221d3b7`](https://github.com/marko-js/htmljs-parser/commit/221d3b71d71593f63347a01cb8a0d195377fe7b2) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Replace TypeScript enums with erasable const modules so the source runs directly under node's type stripping. The public `TagType`, `ErrorCode`, and `Validity` values keep their runtime shape and values, and their types are now the equivalent literal unions. Constant values remain fully inlined in the published bundles.

### Patch Changes

- [#223](https://github.com/marko-js/htmljs-parser/pull/223) [`3c95d7f`](https://github.com/marko-js/htmljs-parser/commit/3c95d7f088d96cea92ca034ccf1fa70c173d6a6c) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Speed up expression parsing by skipping work that provably cannot match. An
  identifier/number character is never whitespace, never a terminator (no
  `shouldTerminate` implementation matches a word character), and is not handled
  by the expression switch, so it now takes a fast path that just advances the
  position. The unary/binary operator keyword scans also bail out immediately when
  the surrounding character cannot start or end a keyword. This improves
  steady-state parsing throughput with no behavior change.

- [#220](https://github.com/marko-js/htmljs-parser/pull/220) [`85c8973`](https://github.com/marko-js/htmljs-parser/commit/85c8973693a005f925738f5f03a90a3221005b70) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Refactor parser to allow individual states to process multiple characters. This allows for eager scanning, simplifies things some, and improves performance by about 30% in realworld tempaltes.

## 5.10.2

### Patch Changes

- [#218](https://github.com/marko-js/htmljs-parser/pull/218) [`ca9ae8f`](https://github.com/marko-js/htmljs-parser/commit/ca9ae8fc1e6bb668cb9a53c39d97da5ae173f1ff) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix incorrectly skipped trailing literal whitespace in concise blocks.

## 5.10.1

### Patch Changes

- [#216](https://github.com/marko-js/htmljs-parser/pull/216) [`5d9c02c`](https://github.com/marko-js/htmljs-parser/commit/5d9c02cd6772c65c38d2c9d51ca1d3130680424a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix regression which incorrectly removed some whitespace in concise mode html blocks.

## 5.10.0

### Minor Changes

- [#213](https://github.com/marko-js/htmljs-parser/pull/213) [`f64e525`](https://github.com/marko-js/htmljs-parser/commit/f64e525d48b74458c3dc4d3948208f8fd15bf313) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add "isValidScriptlet" api.

## 5.9.0

### Minor Changes

- [#199](https://github.com/marko-js/htmljs-parser/pull/199) [`d647d74`](https://github.com/marko-js/htmljs-parser/commit/d647d74977919d6b2b7effd2be26585296c30bf3) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Remove boundary newlines and leading indent from concise mode text.

## 5.8.2

### Patch Changes

- [#209](https://github.com/marko-js/htmljs-parser/pull/209) [`ae1be31`](https://github.com/marko-js/htmljs-parser/commit/ae1be31a5046673a71a96fe7a932fbd6d01fcd9f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Expose extra information about statement and attr value validity.

## 5.8.1

### Patch Changes

- [#207](https://github.com/marko-js/htmljs-parser/pull/207) [`572cce0`](https://github.com/marko-js/htmljs-parser/commit/572cce0ed34c5505a5e54b5a690500b5ba576ae5) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Use normal enum for TagType which allows easier usage in consuming packages.

## 5.8.0

### Minor Changes

- [#204](https://github.com/marko-js/htmljs-parser/pull/204) [`9a637a3`](https://github.com/marko-js/htmljs-parser/commit/9a637a3250d239c0c03c345777d34a6af8f9c093) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add expression validator helpers.

## 5.7.4

### Patch Changes

- [#197](https://github.com/marko-js/htmljs-parser/pull/197) [`9bf68be`](https://github.com/marko-js/htmljs-parser/commit/9bf68be4fceb0798f4d7d51ff70dee40b17c6c38) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with arrow functions in type args/params.

## 5.7.3

### Patch Changes

- [#195](https://github.com/marko-js/htmljs-parser/pull/195) [`442e7cc`](https://github.com/marko-js/htmljs-parser/commit/442e7cc16a7ee5a4a6954fa3c61a44044eb4e9d1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where arrow functions content was being parsed as types.

## 5.7.2

### Patch Changes

- [#192](https://github.com/marko-js/htmljs-parser/pull/192) [`eed2eb1`](https://github.com/marko-js/htmljs-parser/commit/eed2eb1eba4a3a5275b03ec4a07bfcf7da2ac7dd) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix regression where typescript unary operators were being used in javascript contexts.

## 5.7.1

### Patch Changes

- [#190](https://github.com/marko-js/htmljs-parser/pull/190) [`aabf1f1`](https://github.com/marko-js/htmljs-parser/commit/aabf1f13061b9f4dce63e66ede79416660fec70f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix arrow function parsing in type expressions.

## 5.7.0

### Minor Changes

- [#186](https://github.com/marko-js/htmljs-parser/pull/186) [`f297f19`](https://github.com/marko-js/htmljs-parser/commit/f297f19b8f2b27d41df99d98a1fbf0801e2c96ba) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve expression parsing for typescript, especially around multi line generics.

### Patch Changes

- [#187](https://github.com/marko-js/htmljs-parser/pull/187) [`1110d1d`](https://github.com/marko-js/htmljs-parser/commit/1110d1d8ed21f92e1dfa56d8f0ca17c719c19bc5) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix regexp charset parsing issue.

## 5.6.2

### Patch Changes

- [#184](https://github.com/marko-js/htmljs-parser/pull/184) [`eb9865c`](https://github.com/marko-js/htmljs-parser/commit/eb9865c821d232a5ce0bbd0642b8ef3857c2d71c) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Avoid startText call at eof.

## 5.6.1

### Patch Changes

- [#182](https://github.com/marko-js/htmljs-parser/pull/182) [`7c4f4c3`](https://github.com/marko-js/htmljs-parser/commit/7c4f4c3a5e0205807607694614c4be1d017c7d41) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix regression caused by indented statement parsing.

## 5.6.0

### Minor Changes

- [#180](https://github.com/marko-js/htmljs-parser/pull/180) [`22bfdda`](https://github.com/marko-js/htmljs-parser/commit/22bfdda84034970787a61114e9bc20e8b9d78f17) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - When parsing statements, consume any indented content without errors.

## 5.5.4

### Patch Changes

- [#178](https://github.com/marko-js/htmljs-parser/pull/178) [`06f4716`](https://github.com/marko-js/htmljs-parser/commit/06f47161304cbb0bb80f8a8c7ed4442ff2e89b3b) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix operator-terminated comments in scriptlets

## 5.5.3

### Patch Changes

- [#175](https://github.com/marko-js/htmljs-parser/pull/175) [`4fcee24`](https://github.com/marko-js/htmljs-parser/commit/4fcee24a3fcfdf7c580dac86500906a8b20e2a1e) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Add support for `satisfies`

## 5.5.2

### Patch Changes

- [#171](https://github.com/marko-js/htmljs-parser/pull/171) [`aa98807`](https://github.com/marko-js/htmljs-parser/commit/aa98807ef3e9f2d439e499f737bfe1b7c923983a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade dependencies and configs

## 5.5.1

### Patch Changes

- [#168](https://github.com/marko-js/htmljs-parser/pull/168) [`3a696d0`](https://github.com/marko-js/htmljs-parser/commit/3a696d018d063665c36296565279881d6b05d8c6) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - When the preceding character of an expression is a quote, prefer division over regexp state. This improves parsing for inline css grid properties.

## 5.5.0

### Minor Changes

- [#164](https://github.com/marko-js/htmljs-parser/pull/164) [`13a33a3`](https://github.com/marko-js/htmljs-parser/commit/13a33a3499889b4abf3001cf505b08558e303eea) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Allow indented javascript style comments that are not under a parent tag in concise mode.

## 5.4.3

### Patch Changes

- [#161](https://github.com/marko-js/htmljs-parser/pull/161) [`be73442`](https://github.com/marko-js/htmljs-parser/commit/be734429cc67b87a21a6a0c8880da64a3475d03e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fixes a regression where the parsed text state (used by eg `script`, `style`) was not properly entering back into text for the closing quote on the string.

- [#162](https://github.com/marko-js/htmljs-parser/pull/162) [`085451c`](https://github.com/marko-js/htmljs-parser/commit/085451cc574b56ce6689f2168a9eed1bd0f0b0e6) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Always consume next character of expression if terminator was preceded by an operator.

## 5.4.2

### Patch Changes

- [#158](https://github.com/marko-js/htmljs-parser/pull/158) [`fe98530`](https://github.com/marko-js/htmljs-parser/commit/fe985307a2112ba48c1317a16481c321ba256619) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fixes an regression where string literals inside of parsed text nodes (eg `<script>`) were not properly changing the parser state. This caused issues when comment like syntax was embedded within these string literals"

## 5.4.1

### Patch Changes

- [#156](https://github.com/marko-js/htmljs-parser/pull/156) [`72b3379`](https://github.com/marko-js/htmljs-parser/commit/72b3379fb37d2c4e76976bcb4bb0312b376068a3) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix regression where the parser would continue unary keyword expressions even if the keyword was inside a word boundary. Eg `<div class=thing_new x>` would cause the parser to see the expression as `thing_` and `new x`.

## 5.4.0

### Minor Changes

- [#154](https://github.com/marko-js/htmljs-parser/pull/154) [`6b5b196`](https://github.com/marko-js/htmljs-parser/commit/6b5b1968d332078042406c62ee9be3f21e5ed687) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - In concise mode, a new line which starts with a coma will now continue attributes for the current tag.

- [#154](https://github.com/marko-js/htmljs-parser/pull/154) [`6b5b196`](https://github.com/marko-js/htmljs-parser/commit/6b5b1968d332078042406c62ee9be3f21e5ed687) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Allow a comma to follow the tag name to begin attributes.

### Patch Changes

- [#154](https://github.com/marko-js/htmljs-parser/pull/154) [`61e6966`](https://github.com/marko-js/htmljs-parser/commit/61e696631d18472978e2c5a2f4959cb852e0414f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Avoid continuing expressions after a period if after the whitespace is something that could not be an identifier.

## 5.3.0

### Minor Changes

- [#152](https://github.com/marko-js/htmljs-parser/pull/152) [`ea65c9f`](https://github.com/marko-js/htmljs-parser/commit/ea65c9fe8fac0a47122b4f3b6b811856e2ceac99) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve handling ambiguity with tag type args vs type params. Type args must now always be directly adjacent the tag name, otherwise it will become type params.

## 5.2.4

### Patch Changes

- [#150](https://github.com/marko-js/htmljs-parser/pull/150) [`0d7210b`](https://github.com/marko-js/htmljs-parser/commit/0d7210b6d77ff57b55f38d8c9ee15effbfa05603) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with tag variable not terminated on concise mode text delimiter

## 5.2.3

### Patch Changes

- [#148](https://github.com/marko-js/htmljs-parser/pull/148) [`948830e`](https://github.com/marko-js/htmljs-parser/commit/948830ef7bddf1d76cb75b6cbb14dcb79adfb115) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with semi-colon after a block scriptlet.

## 5.2.2

### Patch Changes

- [#146](https://github.com/marko-js/htmljs-parser/pull/146) [`bcfd809`](https://github.com/marko-js/htmljs-parser/commit/bcfd809fd376527e5fe624aa8418dd62fb2bf4fa) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fixes an issue where attribute names that started with a keyword (eg: `as-thing` or `instanceof-thing`) were incorrectly treated as an expression continuation.

## 5.2.1

### Patch Changes

- [#143](https://github.com/marko-js/htmljs-parser/pull/143) [`635b97c`](https://github.com/marko-js/htmljs-parser/commit/635b97c33e14e64a71b9894bc6a37988136d9fa1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where and extra character was being consumed if an escaped placeholder was at the end of a tag.

## 5.2.0

### Minor Changes

- [#141](https://github.com/marko-js/htmljs-parser/pull/141) [`81cff30`](https://github.com/marko-js/htmljs-parser/commit/81cff303caa95b7d425bbe5c3c056f369522d0e5) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add support for type parameter/argument parsing.
  This adds a new `onTagTypeParams`, `onTagTypeArgs` events and a `.typeParams` property on the `AttrMethod` range.

## 5.1.5

### Patch Changes

- [#138](https://github.com/marko-js/htmljs-parser/pull/138) [`8c34227`](https://github.com/marko-js/htmljs-parser/commit/8c342277b2c5be4899f5d973a2acdeb60ba3edd7) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fixes a parse error where division is immediately followed by enclosed code.

## 5.1.4

### Patch Changes

- [#136](https://github.com/marko-js/htmljs-parser/pull/136) [`b5fa4d0`](https://github.com/marko-js/htmljs-parser/commit/b5fa4d02599cf8ec840d70e813b08959ba0ec21d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Optimize parser constructor to avoid initializing unecessary properties.

* [#134](https://github.com/marko-js/htmljs-parser/pull/134) [`cdbc6b2`](https://github.com/marko-js/htmljs-parser/commit/cdbc6b2cfb22070f2330e7e37eb61a79e21f0c4d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve missing attribute error when the tag is immediately closed without the attribute value.

## 5.1.3

### Patch Changes

- [#132](https://github.com/marko-js/htmljs-parser/pull/132) [`59a10d5`](https://github.com/marko-js/htmljs-parser/commit/59a10d57b1c6fa273ceafe19ff814a1ae03409bf) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix regression which caused script tags with a trailing comment as the same line as the closing tag to not always parse properly.

* [#132](https://github.com/marko-js/htmljs-parser/pull/132) [`59a10d5`](https://github.com/marko-js/htmljs-parser/commit/59a10d57b1c6fa273ceafe19ff814a1ae03409bf) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Remove unecessary check for cdata inside parsed text state.

## 5.1.2

### Patch Changes

- [#130](https://github.com/marko-js/htmljs-parser/pull/130) [`ebc850f`](https://github.com/marko-js/htmljs-parser/commit/ebc850f8aa0f5ad544f11cae18998a42cf56f54b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Switch from regexp based parsing for the expression continuations. This slightly improves performance and more importantly fixes usage of the parser in safari.

## 5.1.1

### Patch Changes

- [#127](https://github.com/marko-js/htmljs-parser/pull/127) [`222b145`](https://github.com/marko-js/htmljs-parser/commit/222b145f4052596807b848116fb7f7581ddadc7c) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix regression around JS style comments in the body by requiring that they are preceded by a whitespace.

## 5.1.0

### Minor Changes

- [#125](https://github.com/marko-js/htmljs-parser/pull/125) [`725bcb3`](https://github.com/marko-js/htmljs-parser/commit/725bcb3b3efa400fb187f3eecbb7b98cdd0b19c8) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Expose some apis for generating position and location information.

## 5.0.4

### Patch Changes

- [#123](https://github.com/marko-js/htmljs-parser/pull/123) [`b8bfcd9`](https://github.com/marko-js/htmljs-parser/commit/b8bfcd95c900e9b013510499576c4f879e6365cb) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Comma will now always terminate a tag variable.

## 5.0.3

### Patch Changes

- [#121](https://github.com/marko-js/htmljs-parser/pull/121) [`b1e68a3`](https://github.com/marko-js/htmljs-parser/commit/b1e68a300e75aeb538b1045dfd20b451abd74d09) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix regression that causes incorrect expression continuations after regexps.

## 5.0.2

### Patch Changes

- [#119](https://github.com/marko-js/htmljs-parser/pull/119) [`28fde07`](https://github.com/marko-js/htmljs-parser/commit/28fde072243fc80ddb9eb263c2ef061dbd785b94) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Support JS line comments inside the open tag (previously just block comments could be used).

* [#119](https://github.com/marko-js/htmljs-parser/pull/119) [`28fde07`](https://github.com/marko-js/htmljs-parser/commit/28fde072243fc80ddb9eb263c2ef061dbd785b94) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Support JS style comments in HTML bodies (previously allowed in parsed text and concise mode).

## 5.0.1

### Patch Changes

- [#117](https://github.com/marko-js/htmljs-parser/pull/117) [`8bd3c40`](https://github.com/marko-js/htmljs-parser/commit/8bd3c4057d485d6b1e47f15bd48e333e25b9951e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with onCloseTagStart not called for text mode tags (eg style, script, textarea & html-comment).

## 5.0.0

### Major Changes

- [#114](https://github.com/marko-js/htmljs-parser/pull/114) [`14f3499`](https://github.com/marko-js/htmljs-parser/commit/14f3499cd96d45bad081823e95a2bfecb7ae1474) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Rename `onTagName` to `onOpenTagName`.
  Add a new `onOpenTagStart` event (before `onOpenTagName`).
  Split the `onCloseTag` event into three new events: `onClosetTagStart`, `onCloseTagName` & `onCloseTagEnd`).

## 4.0.0

### Major Changes

- [#112](https://github.com/marko-js/htmljs-parser/pull/112) [`2ad4628`](https://github.com/marko-js/htmljs-parser/commit/2ad462818eca5985f89c497b1f2efe2945a48730) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Switch character position offsets for newlines to be to similar to vscode. Previously the newline was counted as the first character of the line, now it is the last character of the previous line.

## 3.3.6

### Patch Changes

- [#110](https://github.com/marko-js/htmljs-parser/pull/110) [`281750a`](https://github.com/marko-js/htmljs-parser/commit/281750ab71f7415b765ddb5440477f293746fafa) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Rename publish script to release in order to avoid a double publish in the CI

## 3.3.5

### Patch Changes

- [#108](https://github.com/marko-js/htmljs-parser/pull/108) [`8a988f4`](https://github.com/marko-js/htmljs-parser/commit/8a988f48e976f7ad68494a059973176ecfd43462) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where parser would sometimes not consume enough characters and cause a bracket mismatch

## 3.3.4

### Patch Changes

- [#103](https://github.com/marko-js/htmljs-parser/pull/103) [`a4e3635`](https://github.com/marko-js/htmljs-parser/commit/a4e3635f790ebccdbacb3f432064891c7cee9b60) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fixes issue where expressions could consume an extra character when windows line endings used.

* [#103](https://github.com/marko-js/htmljs-parser/pull/103) [`1f2c9b0`](https://github.com/marko-js/htmljs-parser/commit/1f2c9b01d852ec7f735b2aa8e48a54ac67d63919) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - When parsing unenclosed expressions we look backwards for unary operators preceded by a word break. This caused a false positive when a member expression was found with the operator name, eg `input.new`. Now we ensure that these operators are not in a member expression like this.

- [#103](https://github.com/marko-js/htmljs-parser/pull/103) [`469b4bc`](https://github.com/marko-js/htmljs-parser/commit/469b4bc23fa5412bae6f2b3a701c180b1f77b812) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improves consistency with v2 of the parser by allowing expressions to span multiple lines if the line is ended with the continuation. This change also allows html attributes and grouped concise attributes to span multiple lines with a new line before _or after_ the continuation.

## 3.3.3

### Patch Changes

- [#101](https://github.com/marko-js/htmljs-parser/pull/101) [`9034f55`](https://github.com/marko-js/htmljs-parser/commit/9034f559ce8f7ca4746cd58b7750a3ba7865cabb) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Parse tag variable type as an continuable expression.

## 3.3.2

### Patch Changes

- [#99](https://github.com/marko-js/htmljs-parser/pull/99) [`b1a3008`](https://github.com/marko-js/htmljs-parser/commit/b1a300874e9b67972a5a0f82855d083109fd3361) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix expression continuations containing equals not consuming enough characters

## 3.3.1

### Patch Changes

- [#95](https://github.com/marko-js/htmljs-parser/pull/95) [`c577179`](https://github.com/marko-js/htmljs-parser/commit/c5771791c8ff799d9eb5b057eb3ec8d808b77c4c) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Switch from semantic-release to changesets
