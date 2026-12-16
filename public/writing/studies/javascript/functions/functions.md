---
title: "Functions"
subtitle: "General concepts about functions in JavaScript"
tags:
  - "JavaScript"
  - "Studies"
date: "Jun 2026"
timestamp: "06/16/2026"
---

## Definitions

Functions in JavaScript are objects, which is why they can be stored, passed,
and returned like any other value.

**First-class citizens**: Can be passed as an argument, returned from functions,
etc.

```js
function sayHi() {
  console.log("hi");
}

function callTwice(fn) {
  fn();
  fn();
}

callTwice(sayHi); // hi  hi
```

**Passed by sharing**: the variable holds a reference to the function object,
and that reference is copied when assigned or passed. Both names then point to
the same object, so mutating its properties is visible through either one.

```js
function greet() {
  return "hi";
}

var alias = greet;
alias.language = "english";

console.log(greet.language); // "english"
```

**Parameter**: a placeholder that receives an argument. Ex: `person`

**Argument**: the actual value assigned to the parameter. Ex: `John, Maria`

```js
function greet(person) {
  console.log("hello, " + person);
}

greet("John"); // hello, John
greet("Maria"); // hello, Maria
```

**Higher-Order Functions**: Either receive or return a function.

**Callback Functions**: Passed/returned to be called later.

```js
function foo(func) {
  return func;
}

function bar() {
  console.log("hello");
}

var func = foo(bar);

func(); // hello
```

---

## Function Declaration

The most common statement for creating functions:

```js
function bar() {}
```

**Hoisting**: Function declarations are hoisted and initialized. I personally
like Hoisting because it lets me keep my functions after the return statement.

```js
function greet() {
  return buildMessage("hello");

  function buildMessage(word) {
    return word + "!";
  }
}

greet(); // "hello!"
```

**Hybrid Scoping**: If declared in a block scope, they can also be called in the
function scope.

```js
function bar() {
  {
    // block scoping
    function foo() {
      console.log("bar");
    }
  }

  foo(); // function scope
}
```

> **Note**: `"strict mode"` makes functions attach to block scope instead.

## Function Expression

If the statement does not start with `function`, then it is a function
expression.

```js
var foo = function bar() {};

(function bar() {});

(function IIFE() {})();
```

Also, if the function expression has a name, it is read-only and can only be
called inside its own scope.

```js
var foo = function bar() {
  bar = 42;
  console.log(bar); // still the function, not 42
};

foo();
console.log(typeof bar); // "undefined", bar isn't visible outside
```

> **Note**: Named functions are always preferred over anonymous functions.
> There's no good reason not to name them. Naming them provides readability,
> self-documentation, and easier debugging.

### Arrow Functions

Arrow functions are anonymous, so the explanation above also applies to them.
There are other reasons to use them, like resolving `this` lexically. I'll cover
more about arrow functions in the Dynamic Scoping article.

```js
var user = {
  name: "john",
  greetBuggy() {
    setTimeout(function () {
      console.log("hi, " + this.name);
    }, 100);
  },
  greetFixed() {
    setTimeout(() => {
      console.log("hi, " + this.name);
    }, 100);
  },
};

user.greetFixed(); // hi, john
user.greetBuggy(); // some unexpected behavior
```

> **Note**: `this` can point to different entities or have unexpected behaviors
> based in the runtime environment (Node, Browser, etc.) or if `"strict mode"`
> is enabled.

## Closures

Closures are strictly related to functions. They allow data to persist even when
the function's Execution Context finishes.

```js
function makeGreeter(name) {
  return greet;

  function greet() {
    console.log("hello, " + name);
  }
}

var greetJohn = makeGreeter("John"); // makeGreeter's E.C. is gone here

greetJohn(); // "hello, John" name lives in greet's backpack
```

A better illustration:

![Execution Context](/writing/studies/javascript/functions/closure.png)

Before resolving lexically, the Engine will search for the `greet` reference in
the hidden function's `[[scope]]` property. The colloquial term is the
"function's backpack".

This is known as _Closing Over Variable Environment_ or C.O.V.E. _Variable
Environment_ is the technical term for the function's Local Memory; it is also
called State.

The backpack stores the persisted data. The technical term is P.L.S.S.R.D
(Persistent Lexical Static Scope Referenced Defined).

## Patterns

There are many different and useful patterns that rely on these JavaScript
features:

### Immediately Invoked Function Expressions

Function expressions can produce IIFEs. There are different applications for
IIFEs, and they can be called alongside their definition, preventing unexpected
calls.

```js
(function init() {
  console.log("app started");
})();

init(); // init is not defined
```

### Factory

Each createCounter invocation creates a new Closure "backpack".

```js
function createCounter() {
  var count = 0;

  return {
    increment,
    get,
  };

  function increment() {
    count++;
  }

  function get() {
    return count;
  }
}

var a = createCounter();
var b = createCounter();

a.increment();
a.increment();
b.increment();

console.log(a.get()); // 2
console.log(b.get()); // 1, independent state
```

### Singleton

Combining the IIFE and Factory patterns to create a single instance of a logger.

```js
var logger = (function createLogger() {
  var logs = [];

  return {
    log,
    history,
  };

  function log(message) {
    logs.push(message);
    console.log(message);
  }

  function history() {
    return logs.slice();
  }
})();

logger.log("started");
logger.log("ready");
console.log(logger.history()); // ["started", "ready"]

// createLogger isn't bound to anything; only one logger can ever exist
```

### Module

Modules are useful for encapsulation and keeping identifiers private by relying
on Closure. Roughly speaking, ES Modules are built upon the Module pattern.

The example below combines the earlier patterns. The factory function is wrapped
in an IIFE and returns an object with private state via Closure.

```js
var counter = (function () {
  var count = 0;

  return {
    increment,
    decrement,
    get,
  };

  function increment() {
    count++;
  }

  function decrement() {
    count--;
  }

  function get() {
    return count;
  }
})();

counter.increment();
counter.increment();
counter.decrement();
console.log(counter.get()); // 1

console.log(counter.count); // undefined, private
counter.count = 99;
console.log(counter.get()); // still 1
```
