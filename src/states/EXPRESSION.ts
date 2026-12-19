import {
  isIndentCode,
  isLineCode,
  isWhitespaceCode,
  isWordCode,
  matchesCloseAngleBracket,
  matchesCloseCurlyBrace,
  matchesCloseParen,
  matchesPipe,
  type Meta,
  Parser,
  STATE,
  type StateDefinition,
} from "../internal.ts";
import * as CODE from "../util/codes.ts";
import * as ErrorCode from "../util/error-code.ts";
import * as ATTR_STAGE from "./attr-stage.ts";
import * as TAG_STAGE from "./tag-stage.ts";

export interface ExpressionMeta extends Meta {
  groupStack: number[];
  operators: boolean;
  wasComment: boolean;
  hadUnguardedNewline: boolean;
  inType: boolean;
  forceType: boolean;
  ternaryDepth: number;
  terminatedByEOL: boolean;
  terminatedByWhitespace: boolean;
  consumeIndentedContent: boolean;
  shouldTerminate(
    code: number,
    data: string,
    pos: number,
    expression: ExpressionMeta,
  ): boolean;
}

// Never terminate early by default.
const shouldTerminate = () => false;

const unaryKeywords = [
  "async",
  "await",
  "class",
  "function",
  "new",
  "typeof",
] as const;

// Only JavaScript has `delete` and `void` operators; in a type `void` is the
// `void` type. `return`, `throw` and `yield` are left out: JavaScript allows
// no line break after them, so they never continue an expression.
const jsUnaryKeywords = [...unaryKeywords, "delete", "void"] as const;

const tsUnaryKeywords = [
  ...unaryKeywords,
  "asserts",
  "infer",
  "is",
  "keyof",
  "readonly",
  "unique",
] as const;

export const binaryKeywords = [
  "as",
  "extends",
  "instanceof", // Note: instanceof must be checked before `in`
  "in",
  "satisfies",
] as const;

// Keywords an operand follows, so a "/" after one starts a regular expression
// (`return /x/`) and a "!" after one is the prefix operator (`return !x`).
const operandKeywords = [
  "await",
  "case",
  "delete",
  "do",
  "else",
  "in",
  "instanceof",
  "new",
  "return",
  "throw",
  "typeof",
  "void",
  "yield",
] as const;

export const EXPRESSION: StateDefinition<ExpressionMeta> = {
  name: "EXPRESSION",

  enter(parent, start) {
    return {
      state: EXPRESSION as StateDefinition,
      parent,
      start,
      end: start,
      groupStack: [],
      shouldTerminate,
      operators: false,
      wasComment: false,
      hadUnguardedNewline: false,
      inType: false,
      forceType: false,
      ternaryDepth: 0,
      terminatedByEOL: false,
      terminatedByWhitespace: false,
      consumeIndentedContent: false,
    };
  },

  exit() {},

  parse(data, maxPos, expression) {
    while (this.pos < maxPos) {
      const code = data.charCodeAt(this.pos);

      // EOL handling
      if (code === CODE.NEWLINE || code === CODE.CARRIAGE_RETURN) {
        const len =
          code === CODE.CARRIAGE_RETURN &&
          data.charCodeAt(this.pos + 1) === CODE.NEWLINE
            ? 2
            : 1;

        const prevPos = this.pos;
        if (
          !expression.groupStack.length &&
          (expression.terminatedByEOL || expression.terminatedByWhitespace) &&
          (expression.wasComment ||
            !checkForOperators(this, expression, true)) &&
          !(
            expression.consumeIndentedContent &&
            isIndentCode(data.charCodeAt(prevPos + len))
          ) &&
          // In html mode a newline after only comments does not end the
          // value when one follows.
          !(
            expression.terminatedByWhitespace &&
            !this.isConcise &&
            valueFollowsComments(this, expression, prevPos)
          )
        ) {
          // Don't advance past the newline.
          this.exitState();
          return;
        }

        expression.wasComment = false;
        if (!expression.groupStack.length)
          expression.hadUnguardedNewline = true;
        // checkForOperators may have advanced pos; only advance by len if it didn't
        if (this.pos === prevPos) this.pos += len;
        continue;
      }

      // Fast path: an identifier/number character is never whitespace, never
      // a terminator (no `shouldTerminate` implementation matches a word
      // character), and is not handled by the switch below, so it just
      // advances. Short-circuiting here skips the termination checks and the
      // switch dispatch for the bulk of expression content.
      if (isWordCode(code)) {
        this.pos++;
        continue;
      }

      // Termination checks (no groupStack)
      if (!expression.groupStack.length) {
        if (expression.terminatedByWhitespace && isWhitespaceCode(code)) {
          if (!checkForOperators(this, expression, false)) {
            if (valueFollowsComments(this, expression, this.pos)) {
              // Skip the whole run so the comments are scanned once; the EOL
              // branch handles a newline.
              do this.pos++;
              while (isIndentCode(data.charCodeAt(this.pos)));
              continue;
            }
            this.exitState();
            return;
          }
          // checkForOperators already advanced this.pos
          continue;
        }

        if (expression.shouldTerminate(code, data, this.pos, expression)) {
          let wasExpression = false;
          if (expression.operators) {
            const prevNonWhitespacePos = lookBehindWhile(
              isWhitespaceCode,
              data,
              this.pos - 1,
            );
            if (prevNonWhitespacePos > expression.start) {
              wasExpression =
                lookBehindForOperator(
                  expression,
                  data,
                  prevNonWhitespacePos,
                ) !== -1;
            }
          }

          if (!wasExpression) {
            this.exitState();
            return;
          }
        }
      }

      switch (code) {
        case CODE.DOUBLE_QUOTE:
          this.enterState(STATE.STRING);
          this.pos++; // skip "
          return;
        case CODE.SINGLE_QUOTE:
          this.enterState(STATE.STRING).quoteCharCode = code;
          this.pos++; // skip '
          return;
        case CODE.BACKTICK:
          this.enterState(STATE.TEMPLATE_STRING);
          this.pos++; // skip `
          return;
        case CODE.QUESTION:
          if (expression.operators && !expression.groupStack.length) {
            expression.ternaryDepth++;
            this.pos++; // skip ?
            this.consumeWhitespace();
            continue;
          }
          this.pos++;
          break;
        case CODE.COLON:
          if (expression.operators && !expression.groupStack.length) {
            if (expression.ternaryDepth) {
              expression.ternaryDepth--;
            } else {
              expression.inType = true;
            }
            this.pos++; // skip :
            this.consumeWhitespace();
            continue;
          }
          this.pos++;
          break;
        case CODE.EQUAL:
          if (expression.operators) {
            if (data.charCodeAt(this.pos + 1) === CODE.CLOSE_ANGLE_BRACKET) {
              if (
                expression.inType &&
                !expression.forceType &&
                this.getPreviousNonWhitespaceCharCode() !== CODE.CLOSE_PAREN
              ) {
                expression.inType = false;
              }
              this.pos++; // skip =, outer iteration handles >
            } else if (
              !(expression.forceType || expression.groupStack.length)
            ) {
              expression.inType = false;
            }
            this.pos++; // skip = (or the char after =>)
            this.consumeWhitespace();
            continue;
          }
          this.pos++;
          break;
        case CODE.FORWARD_SLASH:
          switch (data.charCodeAt(this.pos + 1)) {
            case CODE.FORWARD_SLASH:
              this.enterState(STATE.JS_COMMENT_LINE);
              this.pos += 2; // skip //
              return;
            case CODE.ASTERISK:
              this.enterState(STATE.JS_COMMENT_BLOCK);
              this.pos += 2; // skip /*
              return;
            default:
              if (!isRegExpStart(data, this.pos)) {
                this.pos++;
                this.consumeWhitespace();
                continue;
              } else {
                this.enterState(STATE.REGULAR_EXPRESSION);
                this.pos++; // skip /, REGULAR_EXPRESSION starts after
                return;
              }
          }
        case CODE.OPEN_PAREN:
          expression.groupStack.push(CODE.CLOSE_PAREN);
          this.pos++;
          break;
        case CODE.OPEN_SQUARE_BRACKET:
          expression.groupStack.push(CODE.CLOSE_SQUARE_BRACKET);
          this.pos++;
          break;
        case CODE.OPEN_CURLY_BRACE:
          // Inside a group of a type (`Map<K, { a: K }>`), a `{` after a comma
          // is an object type rather than the end of the type.
          if (
            expression.inType &&
            !expression.forceType &&
            !expression.groupStack.length
          ) {
            const prevPos = lookBehindWhile(
              isWhitespaceCode,
              data,
              this.pos - 1,
            );
            if (lookBehindForOperator(expression, data, prevPos) === -1) {
              expression.inType = false;
            }
          }
          expression.groupStack.push(CODE.CLOSE_CURLY_BRACE);
          this.pos++;
          break;
        case CODE.OPEN_ANGLE_BRACKET:
          if (expression.inType) {
            expression.groupStack.push(CODE.CLOSE_ANGLE_BRACKET);
            this.pos++;
          } else if (expression.operators && !expression.groupStack.length) {
            this.pos++;
            this.consumeWhitespace();
            continue;
          } else {
            this.pos++;
          }
          break;

        case CODE.CLOSE_PAREN:
        case CODE.CLOSE_SQUARE_BRACKET:
        case CODE.CLOSE_CURLY_BRACE:
        case CODE.CLOSE_ANGLE_BRACKET: {
          if (code === CODE.CLOSE_ANGLE_BRACKET) {
            if (
              !expression.inType ||
              data.charCodeAt(this.pos - 1) === CODE.EQUAL
            ) {
              this.pos++;
              break;
            }
          }

          if (!expression.groupStack.length) {
            return this.emitError(
              expression,
              ErrorCode.INVALID_EXPRESSION,
              'Mismatched group. A closing "' +
                String.fromCharCode(code) +
                '" character was found but it is not matched with a corresponding opening character.',
            );
          }

          const expectedCode = expression.groupStack.pop()!;
          if (expectedCode !== code) {
            return this.emitError(
              expression,
              ErrorCode.INVALID_EXPRESSION,
              'Mismatched group. A "' +
                String.fromCharCode(code) +
                '" character was found when "' +
                String.fromCharCode(expectedCode) +
                '" was expected.',
            );
          }

          this.pos++;
          break;
        }

        default:
          this.pos++;
          break;
      }
    }

    // EOF
    if (
      !expression.groupStack.length &&
      (this.isConcise || expression.terminatedByEOL) &&
      // One that a closer ends (`(…)`, `{…}`, `<…>`, `|…|`, `${…}`) is
      // unfinished at EOF, in concise mode too.
      !isEndedByCloser(expression)
    ) {
      this.exitState();
      return;
    }

    const { parent } = expression;

    switch (parent.state) {
      case STATE.ATTRIBUTE: {
        const attr = parent as STATE.AttrMeta;
        if (attr.stage === ATTR_STAGE.NAME) {
          if (!expression.groupStack.length) {
            // Report the name, eg one still being typed in `<div foo`, and
            // let the attribute report the EOF.
            this.exitState();
            return;
          }

          return this.emitError(
            expression,
            ErrorCode.MALFORMED_OPEN_TAG,
            'EOF reached while parsing attribute name for the "' +
              this.read(this.activeTag!.tagName) +
              '" tag',
          );
        }

        return this.emitError(
          expression,
          ErrorCode.MALFORMED_OPEN_TAG,
          `EOF reached while parsing attribute ${
            attrParts[attr.stage]
          } for the ${
            attr.spread
              ? "..."
              : attr.name
                ? `"${this.read(attr.name)}"`
                : "default"
          } attribute`,
        );
      }

      case STATE.OPEN_TAG:
        return this.emitError(
          expression,
          ErrorCode.MALFORMED_OPEN_TAG,
          `EOF reached while parsing ${
            tagParts[(parent as STATE.OpenTagMeta).stage]
          } for the "${this.read(this.activeTag!.tagName)}" tag`,
        );

      case STATE.INLINE_SCRIPT:
        return this.emitError(
          expression,
          ErrorCode.INVALID_EXPRESSION,
          "EOF reached while parsing scriptlet",
        );

      case STATE.TAG_NAME:
        return this.emitError(
          expression,
          ErrorCode.MALFORMED_OPEN_TAG,
          "EOF reached while parsing tag name",
        );

      case STATE.PLACEHOLDER:
        return this.emitError(
          expression,
          ErrorCode.MALFORMED_PLACEHOLDER,
          "EOF reached while parsing placeholder",
        );
    }

    return this.emitError(
      expression,
      ErrorCode.INVALID_EXPRESSION,
      "EOF reached while parsing expression",
    );
  },

  return(child, expression) {
    if (child.state === STATE.JS_COMMENT_LINE) {
      expression.wasComment = true;
      // A line comment that runs to the end of the input (rather than being
      // terminated by a newline or a closing tag) consumes everything that
      // would follow it on the line, exactly like an unguarded newline. Flag
      // it as unguarded so the value is not classified as `enclosed` (safe to
      // inline verbatim) by the validation helpers — otherwise emitting it
      // bare would comment out whatever comes next.
      if (this.pos === this.maxPos && !expression.groupStack.length) {
        expression.hadUnguardedNewline = true;
      }
    }
  },
};

function checkForOperators(
  parser: Parser,
  expression: ExpressionMeta,
  eol: boolean,
) {
  if (!expression.operators) return false;

  const { pos, data } = parser;
  if (lookBehindForOperator(expression, data, pos) !== -1) {
    parser.consumeWhitespace();
    return true;
  }

  const terminatedByEOL = expression.terminatedByEOL || parser.isConcise;
  if (!(terminatedByEOL && eol)) {
    const nextNonSpace = lookAheadWhile(
      terminatedByEOL ? isIndentCode : isWhitespaceCode,
      data,
      pos + 1,
    );

    // A "</" close tag (html mode) or a "<!--" html comment is markup rather
    // than a less-than operator, which lookAheadForOperator would otherwise
    // continue across.
    if (data.charCodeAt(nextNonSpace) === CODE.OPEN_ANGLE_BRACKET) {
      if (
        !parser.isConcise &&
        data.charCodeAt(nextNonSpace + 1) === CODE.FORWARD_SLASH
      ) {
        return false;
      }

      if (parser.lookAheadFor("!--", nextNonSpace + 1)) {
        return false;
      }
    }

    if (
      !expression.shouldTerminate(
        data.charCodeAt(nextNonSpace),
        data,
        nextNonSpace,
        expression,
      )
    ) {
      const lookAheadPos = lookAheadForOperator(expression, data, nextNonSpace);
      if (lookAheadPos !== -1) {
        parser.pos = lookAheadPos;
        return true;
      }
    }
  }

  return false;
}

function lookBehindForOperator(
  expression: ExpressionMeta,
  data: string,
  pos: number,
): number {
  const curPos = pos - 1;
  const code = data.charCodeAt(curPos);

  switch (code) {
    case CODE.AMPERSAND:
    case CODE.ASTERISK:
    case CODE.CARET:
    case CODE.COLON:
    case CODE.EQUAL:
    case CODE.OPEN_ANGLE_BRACKET:
    case CODE.PERCENT:
    case CODE.PIPE:
    case CODE.QUESTION:
    case CODE.TILDE:
      return curPos;

    case CODE.EXCLAMATION: {
      // After an operand, `!` is a TypeScript non-null assertion (postfix),
      // as is each `!` of a run after one (`x!!`), spaced or not (`x !`);
      // after an operator or keyword (`typeof!a`, `a in !b`, `return !a`) it
      // is the prefix `!`.
      let operandEnd = curPos - 1;
      while (data.charCodeAt(operandEnd) === CODE.EXCLAMATION) operandEnd--;
      operandEnd = lookBehindWhile(isWhitespaceCode, data, operandEnd) - 1;
      const operandCode = data.charCodeAt(operandEnd);
      switch (operandCode) {
        case CODE.CLOSE_PAREN:
        case CODE.CLOSE_SQUARE_BRACKET:
        case CODE.DOUBLE_QUOTE:
        case CODE.SINGLE_QUOTE:
        case CODE.BACKTICK:
          return -1;
        default:
          return isWordCode(operandCode) &&
            lookBehindForOperator(expression, data, operandEnd + 1) === -1 &&
            !endsWithOperandKeyword(data, operandEnd)
            ? -1
            : curPos;
      }
    }

    case CODE.CLOSE_ANGLE_BRACKET:
      return data.charCodeAt(curPos - 1) === CODE.EQUAL
        ? curPos - 1
        : expression.inType
          ? -1
          : curPos;

    case CODE.PERIOD: {
      // Only matches `.` followed by something that could be an identifier.
      const nextPos = lookAheadWhile(isWhitespaceCode, data, pos);
      return isWordCode(data.charCodeAt(nextPos)) ? nextPos : -1;
    }

    // special case -- and ++
    case CODE.PLUS:
    case CODE.HYPHEN: {
      if (data.charCodeAt(curPos - 1) === code) {
        // Check if we should continue for another reason.
        // eg "typeof++ x"
        return lookBehindForOperator(
          expression,
          data,
          lookBehindWhile(isWhitespaceCode, data, curPos - 2),
        );
      }

      return curPos;
    }

    default: {
      // Every unary keyword ends in a lowercase letter; if the character
      // before `pos` is not one, no keyword can match.
      if (code < CODE.LOWER_A || code > CODE.LOWER_Z) return -1;

      return lookBehindForKeyword(
        expression,
        data,
        curPos,
        expression.inType ? tsUnaryKeywords : jsUnaryKeywords,
      );
    }
  }
}

function lookAheadForOperator(
  expression: ExpressionMeta,
  data: string,
  pos: number,
): number {
  switch (data.charCodeAt(pos)) {
    case CODE.AMPERSAND:
    case CODE.ASTERISK:
    case CODE.CARET:
    case CODE.EXCLAMATION:
    case CODE.OPEN_ANGLE_BRACKET:
    case CODE.PERCENT:
    case CODE.PIPE:
    case CODE.TILDE:
    case CODE.PLUS:
    case CODE.HYPHEN:
      return pos + 1;

    case CODE.FORWARD_SLASH:
    case CODE.OPEN_CURLY_BRACE:
    case CODE.OPEN_PAREN:
    case CODE.CLOSE_ANGLE_BRACKET:
    case CODE.QUESTION:
    case CODE.COLON:
    case CODE.EQUAL:
      return pos; // defers to base expression state to track block groups.

    case CODE.PERIOD: {
      // Only matches `.` followed by something that could be an identifier.
      const nextPos = lookAheadWhile(isWhitespaceCode, data, pos + 1);
      return isWordCode(data.charCodeAt(nextPos)) ? nextPos : -1;
    }

    default: {
      // Every binary keyword starts with a lowercase letter; if the character
      // at `pos` is not one, no keyword can match.
      const startCode = data.charCodeAt(pos);
      if (startCode < CODE.LOWER_A || startCode > CODE.LOWER_Z) return -1;

      for (const keyword of binaryKeywords) {
        const keywordPos = lookAheadFor(data, pos, keyword);
        if (keywordPos === -1) continue;
        if (!isWhitespaceCode(data.charCodeAt(keywordPos + 1))) break;

        // skip any whitespace after the operator;
        // there must be an operand before the end of the input.
        const nextPos = lookAheadWhile(isWhitespaceCode, data, keywordPos + 2);
        if (nextPos === data.length) break;

        // finally check that this is not followed by a terminator.
        switch (data.charCodeAt(nextPos)) {
          case CODE.COLON:
          case CODE.COMMA:
          case CODE.EQUAL:
          case CODE.FORWARD_SLASH:
          case CODE.CLOSE_ANGLE_BRACKET:
          case CODE.SEMICOLON:
            break;
          default:
            if (
              !expression.inType &&
              (keyword === "as" || keyword === "satisfies")
            ) {
              expression.inType = true;
              if (!(expression.ternaryDepth || expression.groupStack.length)) {
                expression.forceType = true;
              }
            }
            return nextPos;
        }
      }

      return -1;
    }
  }
}

// What an unfinished attribute or open tag expression is, by its stage.
const attrParts: Record<ATTR_STAGE.AttrStage, string> = {
  [ATTR_STAGE.UNKNOWN]: "value",
  [ATTR_STAGE.NAME]: "name",
  [ATTR_STAGE.VALUE]: "value",
  [ATTR_STAGE.ARGUMENT]: "arguments",
  [ATTR_STAGE.TYPE_PARAMS]: "type parameters",
  [ATTR_STAGE.BLOCK]: "method body",
};
const tagParts: Record<TAG_STAGE.TagStage, string> = {
  [TAG_STAGE.UNKNOWN]: "expression",
  [TAG_STAGE.VAR]: "tag variable",
  [TAG_STAGE.ARGUMENT]: "tag arguments",
  [TAG_STAGE.TYPES]: "tag types",
  [TAG_STAGE.PARAMS]: "tag parameters",
  [TAG_STAGE.ATTR_GROUP]: "expression",
};

function isEndedByCloser(expression: ExpressionMeta) {
  switch (expression.shouldTerminate) {
    case matchesCloseAngleBracket:
    case matchesCloseCurlyBrace:
    case matchesCloseParen:
    case matchesPipe:
      return true;
    default:
      return false;
  }
}

/**
 * Whether a "/" at `pos` (not a comment) starts a regular expression rather
 * than a division, judged by what precedes it.
 */
export function isRegExpStart(data: string, pos: number) {
  const prevPos = lookBehindWhile(isWhitespaceCode, data, pos - 1) - 1;
  const code = data.charCodeAt(prevPos);
  return isWordCode(code)
    ? endsWithOperandKeyword(data, prevPos)
    : !canFollowDivision(code);
}

// Whether the expression holds only comments before the whitespace at `pos`
// and a value follows that whitespace, eg `x=/* note */ 1`, which it then
// continues to. Where nothing follows (`a=/* c */ >`) it ends before the
// whitespace, as any value does.
function valueFollowsComments(
  parser: Parser,
  expression: ExpressionMeta,
  pos: number,
) {
  const { data } = parser;
  if (
    data.charCodeAt(expression.start) !== CODE.FORWARD_SLASH ||
    !isOnlyComments(data, expression.start, pos)
  ) {
    return false;
  }

  const next = lookAheadWhile(
    parser.isConcise ? isIndentCode : isWhitespaceCode,
    data,
    pos,
  );
  const code = data.charCodeAt(next);
  return (
    next < parser.maxPos &&
    !isLineCode(code) &&
    !expression.shouldTerminate(code, data, next, expression)
  );
}

// Whether the range holds nothing but comments (and whitespace).
function isOnlyComments(data: string, start: number, end: number) {
  let pos = start;
  while (pos < end) {
    const code = data.charCodeAt(pos);
    if (isWhitespaceCode(code)) {
      pos++;
    } else if (code !== CODE.FORWARD_SLASH) {
      return false;
    } else if (data.charCodeAt(pos + 1) === CODE.ASTERISK) {
      const close = data.indexOf("*/", pos + 2);
      if (close === -1) return false;
      pos = close + 2;
    } else if (data.charCodeAt(pos + 1) === CODE.FORWARD_SLASH) {
      pos += 2;
      while (pos < end && !isLineCode(data.charCodeAt(pos))) pos++;
    } else {
      return false;
    }
  }

  return true;
}

// Whether a whole operand keyword ends at `pos`; one after a "." is a
// property name.
function endsWithOperandKeyword(data: string, pos: number) {
  const code = data.charCodeAt(pos);
  if (code < CODE.LOWER_A || code > CODE.LOWER_Z) return false;

  for (const keyword of operandKeywords) {
    const start = lookBehindFor(data, pos, keyword);
    if (start !== -1 && !isWordOrPeriodCode(data.charCodeAt(start - 1))) {
      return true;
    }
  }
  return false;
}

function canFollowDivision(code: number) {
  switch (code) {
    case CODE.BACKTICK:
    case CODE.SINGLE_QUOTE:
    case CODE.DOUBLE_QUOTE:
    case CODE.PERCENT:
    case CODE.CLOSE_PAREN:
    case CODE.PERIOD:
    case CODE.OPEN_ANGLE_BRACKET:
    case CODE.CLOSE_SQUARE_BRACKET:
    case CODE.CLOSE_CURLY_BRACE:
      return true;
    default:
      return false;
  }
}

function isWordOrPeriodCode(code: number) {
  return code === CODE.PERIOD || isWordCode(code);
}

function lookAheadWhile(
  match: (code: number) => boolean,
  data: string,
  pos: number,
) {
  const max = data.length;
  for (let i = pos; i < max; i++) {
    if (!match(data.charCodeAt(i))) return i;
  }

  return max;
}

function lookBehindWhile(
  match: (code: number) => boolean,
  data: string,
  pos: number,
) {
  let i = pos;

  do {
    if (!match(data.charCodeAt(i))) {
      return i + 1;
    }
  } while (i--);

  return 0;
}

// Returns where a whole keyword ending at `pos` starts, or -1. A keyword that
// starts the expression is whole even after a `.` (a spread's `...new x`).
function lookBehindForKeyword(
  expression: ExpressionMeta,
  data: string,
  pos: number,
  keywords: readonly string[],
) {
  for (const keyword of keywords) {
    const keywordPos = lookBehindFor(data, pos, keyword);
    if (keywordPos !== -1) {
      return keywordPos < expression.start ||
        (keywordPos > expression.start &&
          isWordOrPeriodCode(data.charCodeAt(keywordPos - 1)))
        ? -1
        : keywordPos;
    }
  }
  return -1;
}

function lookBehindFor(data: string, pos: number, str: string) {
  let i = str.length;
  const endPos = pos - i + 1;
  if (endPos < 0) return -1;

  while (i--) {
    if (data.charCodeAt(endPos + i) !== str.charCodeAt(i)) {
      return -1;
    }
  }

  return endPos;
}

function lookAheadFor(data: string, pos: number, str: string) {
  let i = str.length;
  const endPos = pos + i;
  if (endPos > data.length) return -1;

  while (i--) {
    if (data.charCodeAt(pos + i) !== str.charCodeAt(i)) {
      return -1;
    }
  }

  return endPos - 1;
}
