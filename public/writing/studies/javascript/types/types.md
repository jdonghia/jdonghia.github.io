---
title: "Types & Coercion"
subtitle: "Understanding JavaScript's Type System and Coercion"
tags:
  - "JavaScript"
  - "Studies"
date: "Jul 2026"
timestamp: "07/20/2026"
---

## Types

JavaScript is a dynamically typed language. Variables can hold values of any
type and can change types at runtime.

```mermaid
flowchart TB
  T["Types"] --> P["Primitives"]
  T --> N["Non-primitives"]

  P --> P1["string"]
  P --> P2["boolean"]
  P --> P3["number"]
  P --> P4["bigint"]
  P --> P5["symbol"]
  P --> P6["null"]
  P --> P7["undefined"]

  N --> O["object"]
  O --> O1["Array"]
  O --> O2["function"]
```

### Primitives

- **`string`**: the most basic value type in JavaScript.

- **`boolean`**: `true` or `false`.

- **`null`**: Represents the absence of a value at the current moment.
  Historically, unsetting an object to undefined could be confusing, which is
  why null is a separate value type.

- **`bigint`**: Similar to the number type, but it doesn't have limits.

- **`number`**: Limits represented by `MAX_SAFE_INTEGER` and `MIN_SAFE_INTEGER`.
  Also has special values.
  - **`NaN`**: Result of an invalid numeric operation. Not equal to itself, and
    can be checked with `Number.isNaN()`, `isNaN()` (with coercion), or
    `Object.is()`.
  - **`-0`**: Useful for direction indication. Is equal to `0` but can be
    distinguished with `Object.is()`.

- **`undefined`**: has three different states of emptiness:
  - **undefined**: the variable is declared but it was accessed before its
    initialization. 
  - **undeclared**: the variable cannot be found in any accessible scope.
  - **uninitialized**: the variable has been declared but not initialized. For
    example, accessing const or let before initialization will throw the TDZ
    error.

> **Note**: Object.is is known as the quadruple equals. It handles edge cases
> like NaN and -0 differently from the triple equals.

### Non-primitives

- **`object`**: Basically every Non-primitive value type in JavaScript is an
  object or a subtype of an object.

- **`Array`**: Subtype of an `object`. Checked with `Array.isArray()`.

- **`function`**: Subtype of an `object`. Functions also have properties like
  any other object.

### typeof

Returns the value type. It always returns a `string`, as it doesn't throw an
Error for any input.

| input            | output        |
| ---------------- | ------------- |
| `"foo"`          | `"string"`    |
| `true`           | `"boolean"`   |
| `1`              | `"number"`    |
| `BigInt(1)`      | `"bigint"`    |
| `Symbol()`       | `"symbol"`    |
| `undefined`      | `"undefined"` |
| `null`           | `"object"`    |
| `[]`             | `"object"`    |
| `{}`             | `"object"`    |
| `function () {}` | `"function"`  |

## Coercion

Coercion is the process of converting a value from one type to another. In
JavaScript, coercion can be implicit (automatic) or explicit (`String()`,
`Number()`, `Boolean()`).

### Boxing

When accessing a property on a primitive value type, JavaScript does boxing, and
the value is coerced to its Non-primitive counterpart.

```js
var foo = "foo";

foo.length; // Boxing, new String("foo").length
```

### Abstract Operations

JavaScript performs automatic coercion if the operation requires it.

#### ToPrimitive

Called if the operation requires the input to be a primitive value type. It
coerces the input based on the hint.

**hint number**: calls `valueOf()` first, then `toString()`.

```mermaid
flowchart LR
  A["Number({})"] --> B["{}.valueOf()"]
  B -->|"returns {} (not primitive)"| C["{}.toString()"]
  C -->|"&quot;[object Object]&quot;"| D["Number(&quot;[object Object]&quot;)"]
  D --> E["NaN"]
```

**hint string**: calls `toString()` first, then `valueOf()`. For example, using
`String()`.

```mermaid
flowchart LR
  A["String({})"] --> B["{}.toString()"]
  B --> C["&quot;[object Object]&quot;"]
```

> For any non-primitive value, `valueOf` returns the object itself without
> performing any operation. It just ignores it and passes the value on to be
> resolved by `toString()`.

#### ToNumber

Called if the operation requires the input to be a `number`.

##### Primitives

| input       | output |
| ----------- | ------ |
| `undefined` | `NaN`  |
| `null`      | `0`    |
| `true`      | `1`    |
| `false`     | `0`    |
| `"foo"`     | `NaN`  |
| `""`        | `0`    |

##### Non-primitives

Calls `ToPrimitive` with hint `number`.

| input           | output |
| --------------- | ------ |
| `{}`            | `NaN`  |
| `[]`            | `0`    |
| `function() {}` | `NaN`  |

#### ToString

Called if the operation requires the input to be a `string`.

##### Primitives

| input       | output        |
| ----------- | ------------- |
| `undefined` | `"undefined"` |
| `true`      | `"true"`      |
| `false`     | `"false"`     |
| `null`      | `"null"`      |
| `0`         | `"0"`         |

##### Non-primitives

Calls `ToPrimitive` with hint `string`.

| input           | output            |
| --------------- | ----------------- |
| `{}`            | `[object Object]` |
| `[]`            | `""`              |
| `function() {}` | `"function() {}"` |

#### ToBoolean

Uses a Lookup Table to determine the boolean value of a given input. Does not
call `ToPrimitive` at all. For example, using `Boolean()`.

##### Primitives

| input       | output  |
| ----------- | ------- |
| `undefined` | `false` |
| `null`      | `false` |
| `false`     | `false` |
| `0`         | `false` |
| `""`        | `false` |

##### Non-primitives

| input           | output |
| --------------- | ------ |
| `{}`            | `true` |
| `[]`            | `true` |
| `function() {}` | `true` |

> **Note**: There are some corner cases that I won't cover in this study.

### Operations

Operations perform implicit coercion differently based on the operator.

#### Minus

Coerces both operands to numbers.

```js
"foo" - "bar"; // NaN

1 - []; // 1

"2" - 1; // 1

var foo = "2";

--foo; // 1
```

#### Sum

Coerces to a string if at least one of the operands is a string.

```js
"foo" + 1; // "foo1"
```

#### Greater Than & Less Than

Coerces to `number`.

```js
true < "foo"; // false, "foo"
```

#### Double Equals

If at least one value is non-primitive, it calls ToPrimitive with the hint
Number.

```js
[] == 1; // 0 == 1

{} == 1; // NaN == 1

function(){} == 1; // NaN == 1
```

undefined and null are loosely equal on double equals

```js
undefined == null; // true
```

Avoid corner cases with double equals: "", " ", 0, or Non-primitive types. Also,
let the implicit boolean coercion happen instead of using double equals with
true or false.

```js
var someString = " ";

!!someString; // true

" " == false; // true, 0 == 0
```

If boolean comparison with true or false is really needed, use triple equals.

#### Double Equals x Triple Equals

There's a misconception that double equals doesn't check types. It does check
them, like triple equals; the difference is that it performs coercion
when types are different. If the types match, it will behave just like triple
equals.

If types are known and they're different, there's no point in using triple
equals because it will always fail.

If the operation requires coercion, it is better to use double equals than two
triple equals. The syntax is shorter and it's faster.

Using triple equals also sends the wrong message: "I'm not sure about this part
of the code, so I'm protecting myself from unexpected behaviors". The preference
is to always know your types.
