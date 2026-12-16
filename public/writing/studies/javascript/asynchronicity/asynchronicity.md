---
title: "Asynchronicity"
subtitle: "How Asynchronous JavaScript works"
tags:
  - "JavaScript"
  - "Studies"
date: "Apr 2026"
timestamp: "04/01/2026"
---

## Disclaimer

I was planning to write about Dynamic Scoping and the `this` keyword in
JavaScript, but the previous topic took me so much time that I needed days to
finish it.

Actually, I could have finished it earlier, but in the meantime, I decided to
rewrite the entire thing in Portuguese, which wasn't my first choice. I did that
because I couldn't express myself clearly in English. It was taking me hours to
write a single paragraph.

But after finishing it, I decided to return to the original plan and translated
the whole thing back into English.

That's why I got tired of writing about Scopes, so I'll need some time before
returning to the topic. I chose to shift the focus and write about
Asynchronicity, which is also a fascinating topic in JavaScript.

The study primarily draws on FrontendMasters workshops and my own research. I
highly recommend checking out their content. Will Sentance and Kyle Simpson are
both amazing instructors, and I'm very grateful to them for sharing their
knowledge and contributing so much to the developer community.

## Single-Thread JavaScript

Before diving deep into Asynchronicity, we need to understand how JavaScript
handles program execution.

Let's take this simple example and walk through it step by step:

```JavaScript
function printFoo() {
  console.log("foo");
}

printFoo();

console.log("bar");
```

1. `printFoo` is called and placed on the Call Stack.
2. The function call creates a new Execution Context.
3. The Thread weaves from the global Execution Context to the `printFoo`
   Execution Context.
4. It logs `"foo"` and finishes `printFoo`'s execution.
5. `printFoo` is popped off the Call Stack.
6. The Thread weaves to the previous Execution Context (global).
7. It logs `"bar"`.

![Single-thread behavior diagram](/writing/studies/javascript/asynchronicity/javascript-engine.png)

The Thread can only do one thing at a time; `console.log("bar")` cannot run if
`printFoo` execution hasn't finished.

### Blocking Thread

The issue with the standard Single-Thread approach is that heavy operations will
block the Thread entirely, preventing it from executing subsequent instructions.

```JavaScript
function heavyOperation() {
  for (let i = 0; i < 1000000000; i++) {
    // do something heavy
  }
}

heavyOperation();

console.log("Cannot be achieved");
```

Situations like this in the real world would freeze an entire page, preventing
the user from even scrolling. In fact, this was a thing in the past. We used to
lean on Synchronous `XMLHttpRequest`, which is now deprecated. Imagine making a
network request that takes at least 3 seconds to finish while the website is
entirely frozen.

### Possible Solutions

Back in the day, web pages were simpler. They were just HTML pages with links to
other pages. Modern applications do a lot of heavy processing in short periods
of time. So, how do we solve this Single-Thread problem?

The first thing developers would probably think of is spawning more Threads and
working with Parallelism, which consists of doing multiple things
simultaneously, as languages like Java or Golang commonly do. But JavaScript
doesn't have multi-threading, and the closest we can get is using Web Workers,
but conceptually they don't share memory with the main Thread, and they require
a lot more processing overhead.

Since JavaScript is a Single-Threaded language, it can only run on a single CPU
Core, which fits perfectly with a Concurrency strategy, a different approach
from Parallelism. Concurrency manages operations whose lifetimes overlap, and
lets us sequence their responses sensibly.

Also, JavaScript usually runs in a Web Browser or a Node.js environment, and we
can use their runtime to handle the operation in the background while the
JavaScript Engine keeps executing Synchronous code.

## Asynchronicity

By using Concurrency, operations like network requests, timers and file I/O can
be treated Asynchronously, meaning they are handled in the background while the
Thread keeps executing Synchronous code.

Asynchronicity in JavaScript has the following components:

- **Macrotask Queue / Callback Queue**: Where Callback functions from Callback
  operations are placed. I'll explain Callbacks in the next section.

- **Microtask Queue**: Where Callback functions from Promise operations are
  placed. Promises will be discussed later in this post.

- **Event Loop**: Bridges communication between the Queues and the JavaScript
  Engine.

When the operation finishes, the Browser Runtime places its Callback function
into a Queue.

The Event Loop is responsible for checking the Call Stack and the Queues'
current state, and manages the Callback functions by following Async rules:

- All Synchronous code must complete before any Asynchronous Callback function
  can be placed into the Call Stack.

- The Microtask Queue has priority over the Macrotask Queue, and if Microtask
  operations are recursive, the queue keeps processing them until it's empty.
  This leads to a blocked Macrotask Queue, described as "Starving the Callback
  Queue".

### Async Rules

What's the point of those rules?

```JavaScript
setTimeout(printHello, Math.random());
console.log("foo");
console.log("bar");
```

Operations whose duration we can't predict, like sending a Network Request or
setting a random delay with `Math.random()`, can cause a series of unexpected
behaviors if we don't follow strict rules of Asynchronicity. Without them,
`printHello` could be triggered at any point during program execution.

## Callbacks: Solving Blocking Thread

Callbacks were the first approach in Asynchronous JavaScript to solve the
blocked Thread issue.

Let's look at an example using the Timer Web API:

```JavaScript
setTimeout(function heavyOperation() {
  for (let i = 0; i < 1000000000; i++) {
    // something heavy
  }
}, 1000);

console.log("me first");
```

The setTimeout function from the Timer API seems like a built-in JavaScript
function, but it's actually a facade function that starts a timer in the Web
Browser. The setTimeout function is an Asynchronous Callback operation and
receives a Callback function as an argument.

What's happening:

1. `setTimeout` calls the Timer API with a 1000-millisecond delay.
2. It logs `"me first"`.
3. After 1 second, the Web Browser sends the `heavyOperation` to the Macrotask
   Queue.
4. The Event Loop detects an empty Call Stack, moves `heavyOperation` from the
   Macrotask Queue to the Call Stack and calls it.

![Event loop and Callback Queue diagram](/writing/studies/javascript/asynchronicity/async-components.png)

Notice that `console.log("me first")` didn't have to wait for any operation,
since the Thread is no longer blocked.

### Callback Hell

If you ever had to rely only on Callbacks, you know what Callback Hell is. But
if I ask about it, most developers will mention the Pyramid of Doom indentation
issue, which is probably one of the least relevant problems when it comes to
Callbacks.

The real Callback Hell describes issues with Inversion of Control, and code
that's non-sequential and hard to reason about.

#### Non-trustable (Inversion of Control)

Let's say you're using some third-party API, like a payment library.

```JavaScript
import { checkout } from "some-payment-library";

var info = {
  name: "John",
  price: 100,
};

function finish(success, error) {
  if (error) return; // trusting that error will be truthy

  chargeCreditCard(info);
}

checkout(finish); // trusting that checkout API will only trigger finish once
```

As you can see, we cannot be certain that `finish` will be called only once, so
we're essentially giving control of Callback management to an external entity.

#### Non-sequential & Hard to Reason About

If you've worked with pure Callbacks, you know it's a pain to reason about the
code. This is an example from one of Kyle's classes. If I have to make 3
parallel async calls and display them in order, the code becomes hard to follow.

```JavaScript
function fakeAjax(url, cb) {
  var fake_responses = {
    file1: "The first text",
    file2: "The middle text",
    file3: "The last text",
  };

  var randomDelay = (Math.round(Math.random() * 1e4) % 8000) + 1000;

  console.log("Requesting: " + url);

  setTimeout(function () {
    cb(fake_responses[url]);
  }, randomDelay);
}

function output(text) {
  console.log(text);
}

function getFile(file) {
  fakeAjax(file, function (text) {
    fileReceived(file, text);
  });
}

function fileReceived(file, text) {
  // haven't received this text yet?
  if (!responses[file]) {
    responses[file] = text;
  }

  var files = ["file1", "file2", "file3"];

  // loop through responses in order for rendering
  for (var i = 0; i < files.length; i++) {
    // response received?
    if (files[i] in responses) {
      // response needs to be rendered?
      if (responses[files[i]] !== true) {
        output(responses[files[i]]);
        responses[files[i]] = true;
      }
    }
    // can't render yet
    else {
      // not complete!
      return false;
    }
  }

  output("Complete!");
}

// hold responses in whatever order they come back
var responses = {};

// request all files at once in "parallel"
getFile("file1");
getFile("file2");
getFile("file3");
```

You see that the `fileReceived` function requires a lot of conditionals and
checks to display them in order.

## Thunks: Solving Time

Next are Thunks. Thunks are not complex, but they are incredibly powerful.
Personally, I found them mind-blowing when the concept first clicked for me. A
Thunk is a higher-order function that uses Closures to persist data.

### Synchronous Thunks

#### Lazy Thunk

```JavaScript
function createThunk(cb, ...args) {
  return function (fn) {
    fn(cb(...args)); // calls cb
  };
}

function multiplyBy2(input) {
  return input * 2;
}

var thunk = createThunk(multiplyBy2, 2);

thunk(function (output) {
  console.log(output); // 4
});

thunk(function (output) {
  console.log(output); // 4
});
```

The Thunk factory function returns another function that holds the Callback
function and its arguments. So, every time we call `thunk`, we'll get the same
value, which can be used anywhere in the program. Thunks can be Lazy or Eager.

This example refers to a Lazy Thunk, which only calls the Callback function when
`thunk()` is called.

#### Eager Thunk

An Eager Thunk triggers the Callback function when the factory function is
called.

```JavaScript
function createThunk(cb, ...args) {
  var result = cb(...args); // calls cb

  return function (fn) {
    fn(result);
  };
}

function multiplyBy2(input) {
  return input * 2;
}

var thunk = createThunk(multiplyBy2, 2);

thunk(function (output) {
  console.log(output); // 4
});

thunk(function (output) {
  console.log(output); // 4
});
```

### Async + Thunks

If we combine Asynchronicity with Thunks:

```JavaScript
// Lazy
function createLazyAsyncThunk(cb, ...args) {
  return function (fn) {
    cb(fn, ...args); // calls cb
  };
}

// Eager
function createEagerAsyncThunk(cb, ...args) {
  var result;
  var fn;

  cb(
    function (output) {
      if (fn) fn(output);
      else result = output;
    },
    ...args,
  ); // calls cb

  return function (cb) {
    if (result) cb(result);
    else fn = cb;
  };
}

// examples of Lazy and Eager
var file1 = createLazyAsyncThunk(fakeAjax, "file1");
var file2 = createEagerAsyncThunk(fakeAjax, "file2");
var file3 = createEagerAsyncThunk(fakeAjax, "file3");

file1(function (input) {
  console.log(input); // The first text
  file2(function (input) {
    console.log(input); // The middle text
    file3(function (input) {
      console.log(input); // The last text
    });
  });
});
```

This is a lot better than relying only on Callbacks. We're essentially using
pure JavaScript with Closures alone. Note that we're not solving the issues with
Callbacks, but we're making our lives easier by removing time as a complicating
factor in the program's state.

#### Eager vs Lazy

When I was learning about Thunks, I realized that Lazy Thunks are a caching
pattern. When developers first encounter Eager vs Lazy Thunks or any other
caching technique, they usually ask something like:

> So, I'll only use Eager Thunks since it's already firing the async operation
> at evaluation, instead of waiting for the thunk call, right?

It's not that simple. An Eager Thunk has a processing and memory allocation
cost. If you're not certain you're going to need to start the async operation
right away, use Lazy Thunks, otherwise, use Eager Thunks.

## Promises: Solving Inversion of Control

Then came Promises. Promises combine Async Thunks with Rules of Trust to solve
the trust problems with Callbacks.

### Rules of Trust

#### Only resolved once

A Promise can only be resolved once. Any attempt to resolve or reject it
afterwards will be ignored.

```JavaScript
var promise = new Promise(function executor(resolve) {
  resolve("first resolve");
  resolve("second resolve"); // ignored
  resolve("third resolve"); // ignored
});

promise.then(function onFulfilled(value) {
  console.log(value); // first resolve
});
```

#### **Success or error**

A Promise can only resolve or reject; the Callback functions on `.catch` won't
fire if the Promise is successful.

```JavaScript
var successPromise = new Promise(function executor(resolve) {
  resolve("resolved");
});

var errorPromise = new Promise(function executor(_, reject) {
  reject(new Error("failed"));
});

successPromise
  .then(function onFulfilled(value) {
    console.log(value); // resolved
  })
  .catch(function onRejected(err) {
    console.log(err); // never runs
  });

errorPromise
  .then(function onFulfilled(value) {
    console.log(value); // never runs
  })
  .catch(function onRejected(err) {
    console.log(err.message); // failed
  });
```

#### Messages passed / kept

Callback functions are kept in the
`[[PromiseFulfillReactions]]`,`[[PromiseRejectReactions]]` arrays and are
triggered after the Promise resolution.

```JavaScript
var promise = new Promise(function executor(resolve) {
  resolve("hello from the past");
});

setTimeout(function () {
  promise.then(function onFulfilled(value) {
    console.log(value); // hello from the past
  });
}, 3000);
```

#### Immutable once resolved

A Promise cannot be mutated after being resolved.

```JavaScript
var resolveFn;

var promise = new Promise(function executor(resolve) {
  resolveFn = resolve;
});

resolveFn("original value");
resolveFn("tampered value"); // ignored, already resolved

promise.then(function onFulfilled(value) {
  console.log(value); // original value
});
```

#### Exceptions are errors

Any exception will cause the Promise to reject.

```JavaScript

var promise = new Promise(function executor(resolve) {
  var user = null;
  console.log(user.name); // TypeError: Cannot read properties of null

  resolve("this will never run");
});

promise
  .then(function onFulfilled(value) {
    console.log(value); // never runs
  })
  .catch(function onRejected(err) {
    console.log(err.message); // Cannot read properties of null
  });
```

### Promise Chaining

Promise Chaining allows you to chain Promises by using `.then` or `.catch`
sequentially.

```JavaScript

var prom = new Promise(function executor(resolve, reject) {
  resolve("foo");
});

prom
  .then()
  .then(function onFulfilled(response) {
    return new Promise(function executor(resolve) {
      resolve("bar");
    });
  })
  .then()
  .then(function onFulfilled(response) {
    return new Promise(function executor(resolve) {
      resolve("foo");
    });
  });
```

The `then` method passes the response through the chain, returning a Promise.

#### then & catch

These methods store the Callback functions in the closure-scoped arrays
`[[PromiseFulfillReactions]]` and `[[PromiseRejectReactions]]` respectively, and
trigger them in order when the Promise resolves or rejects.

### Raw API implementation

As I was studying, I took the opportunity and tried to implement a
pseudo-Promise using only pure JavaScript. It's a single file. Take a look if
you want.

```JavaScript

function fakeAjax(cb, url) {
  var fake_responses = {
    file1: "The first text",
    file2: "The middle text",
    file3: "The last text",
  };
  var randomDelay = (Math.round(Math.random() * 1e4) % 8000) + 1000;

  console.log("Requesting: " + url);

  setTimeout(function () {
    cb(fake_responses[url]);
  }, randomDelay);
}

function MyPromise(executor) {
  var value;
  var status = "PENDING";
  var fulfilledReactions = [];
  var chain;

  executor(resolve);
  handleCallbacks();

  return {
    then,
    resolve,
  };

  function then(cb) {
    chain = MyPromise(function executor(resolve) {});

    fulfilledReactions.push(cb);

    if (value) handleCallbacks(chain);

    return chain;
  }

  function resolve(response) {
    status = "FULFILLED";
    value = response;

    handleCallbacks();
  }

  function handleCallbacks() {
    if (fulfilledReactions.length > 0) {
      fulfilledReactions.forEach(function call(callback) {
        const output = callback(value);

        if (typeof output === "object" && typeof output.then === "function") {
          output.then(function (value) {
            chain.resolve(value);
          });
          return;
        }

        chain.resolve(output);
      });
    }
  }
}

var prom = MyPromise(function executor(resolve) {
  fakeAjax(resolve, "file1");
});

prom
  .then(function (response) {
    return MyPromise(function executor(resolve) {
      resolve(response);
    });
  })
  .then(function (response) {
    console.log("hello", response);
  });
```

## Generators: Solving Non-sequential & Non-reasonable

Finally, Generators. They are an evolution of Iterators.

### Iterators

Instead of thinking about `for` loops or `.map`, which produce a final output,
we can use Closures to have fine-grained control over the data flow.

```JavaScript

function makeIterator(input) {
  var count = 0;
  var done = false;
  var value = input[count];

  return {
    next: next,
    value: value,
    done: done,
  };

  function next() {
    count++;
    value = input[count];

    if (count == input.length) {
      done = true;
    }

    return input[count];
  }
}

var arr = makeIterator(["foo", "bar", "baz"]);

console.log(arr.value); // "foo"
console.log(arr.next()); // "bar"
```

This is a simple illustration of how Iterators work, and we can go deeper than
just saving the current element of the input. We can think about saving the
current state of the function's Execution Context. This is essentially what
Generators do.

```JavaScript

function* makeGenerator() {
  var arr = ["foo", "bar", "baz"];
  yield arr[0];
  yield arr[1];
  yield arr[2];
}

var gen = makeGenerator();

gen.next(); // { value: "foo", done: false }
gen.next(); // { value: "bar", done: false }
gen.next(); // { value: "baz", done: false }
gen.next(); // { value: undefined, done: true }
```

When `next` is called for the first time, the function stops its execution on
`yield arr[0]`, and when `next` is called again, it resumes the function from
where it left off.

By combining this Pattern with Promises:

```JavaScript
function run(generator) {
  var gen = generator();

  var { value: prom } = gen.next();

  prom
    .then(function (response) {
      return gen.next(response).value;
    })
    .then(function (response) {
      return gen.next(response).value;
    })
    .then(function (response) {
      return gen.next(response).value;
    });
}

run(function* () {
  var file1 = new Promise(function executor(resolve) {
    fakeAjax(resolve, "file1");
  });

  var file2 = new Promise(function executor(resolve) {
    fakeAjax(resolve, "file2");
  });

  var file3 = new Promise(function executor(resolve) {
    fakeAjax(resolve, "file3");
  });

  console.log(yield file1);
  console.log(yield file2);
  console.log(yield file3);
});
```

This pattern seems very familiar, right? This is essentially how `async/await`
works. We manually suspend the Generator with `yield`, and Promise resolution
automatically resumes it.

## Additional Notes

### fetch: XMLHttpRequest + Promises

```JavaScript
// native fetch
var fetchResponse = fetch("https://pokeapi.co/api/v2/pokemon/ditto");

fetchResponse
  .then(function (response) {
    return response.json();
  })
  .then(function (data) {
    console.log(data);
  });

// XMLHttpRequest with Promises

function pseudoFetch() {
  var prom = new Promise(function executor(resolve) {
    var xhr = new XMLHttpRequest();

    xhr.open("GET", "https://pokeapi.co/api/v2/pokemon/ditto");
    xhr.send();

    xhr.onload = function () {
      if (xhr.status === 200) {
        var responseObj = {
          json: function () {
            return Promise.resolve(JSON.parse(xhr.response));
          },
        };
        resolve(responseObj);
      }
    };
  });

  return prom;
}

var pseudoFetchResponse = pseudoFetch("https://pokeapi.co/api/v2/pokemon/ditto");

pseudoFetchResponse
  .then(function (response) {
    return response.json();
  })
  .then(function (data) {
    console.log(data);
  });
```
