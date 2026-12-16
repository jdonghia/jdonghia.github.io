---
title: "Node.js"
subtitle: "Node, Servers, Databases & ORM"
tags:
  - "JavaScript"
  - "Studies"
date: "Sep 2026"
timestamp: "09/04/2026"
---

## Context

JavaScript was initially created to run in a Web Browser. Roughly speaking, you
just need a dedicated Engine to execute the code: Firefox's _SpiderMonkey_,
Chrome's _V8_, or Safari's _JavaScriptCore_. The Engine alone can run basic
programs: create functions and variables, run if statements, perform
calculations, etc. Stuff that any other programming language can do.

But essential features like debugging, Timers, and DOM manipulation are not part
of the Engine; they belong to the host environment. When you call a method on
the `console` or `document` objects, you're calling Browser APIs through
bindings generated from WebIDL, which connect JavaScript to the Browser's C++
implementation. So, these objects act as "Facade Functions", making us think
they're built into the language.

JavaScript seems to be such a powerful language because it acts like a control
panel to access the actual powerful tools, which use C and C++ layers under the
hood. But being an agnostic language is what makes it useful in many cases.

```mermaid
flowchart
  subgraph browser["Web Browser (host)"]
    subgraph engine["JavaScript Engine"]
      direction LR
      callStack["Call Stack"]
      heap["Heap & Garbage Collector"]
    end


    subgraph asyncComponents["Async Components"]
      direction LR
      microtaskQueue["Microtask Queue"]
      eventLoop(("Event Loop"))
      macrotaskQueue["Macrotask Queue"]
    end


    subgraph webAPIs["Web APIs"]
    end

    engine ~~~ webAPIs ~~~ asyncComponents
  end
```

## Node.js

Just like the Web Browser, Node.js is a host environment, but with access to
system-level features (File Management, Socket Connections, HTTP Servers, Shell
Interactions, etc.). Its three most fundamental components are Chrome's V8,
C/C++ layers, and libuv.

### V8

As I mentioned above, every Web Browser has a dedicated JavaScript Engine. Node
decided to use Chrome's Engine, but the stuff explained here basically works for
any other JavaScript Engine.

The Engine receives JavaScript code from the host environment (Web Browser,
Node.js, etc) and processes it through several steps, which I'll divide into the
Parsing/Compile Phase and the Execution Phase:

#### Parsing/Compile Phase

1. **Tokenization**: Content is tokenized by identifying keywords and variables,
   and discarding what's irrelevant (whitespace, comments, indentation, etc.).
2. **Abstract Syntax Tree**: Scopes and identifiers are mapped, and the content
   is parsed into an AST.
3. **Bytecode Generation**: The AST is compiled to Bytecode, an intermediate
   representation that sits between the source code and machine code.

#### Execution Phase

- **Bytecode Execution**: Bytecode is executed and interpreted by V8's Ignition.
- **JIT Compilation**: When a function is called often enough, or a loop
  iterates enough times, the Engine compiles it to machine code. The optimizing
  tiers speculate based on runtime type feedback; higher tiers speculate more
  aggressively.
- **Deoptimization**: The speculation can be wrong: if a value with an
  unexpected shape reaches the optimized code, the assumption is violated, so
  the Engine deoptimizes and falls back to the Bytecode.

```mermaid
flowchart TD
  Host --> Input --> Tokenization

  subgraph Engine
    subgraph compile["Parsing / Compile Phase"]
      Tokenization --> ASTParsing["AST Parsing"] --> BytecodeGen["Bytecode Generation"]
    end

    subgraph execution["Execution Phase"]
      BytecodeExec["Bytecode Execution"] --> JIT["JIT Compilation"] --> Deopt["Deoptimization"]
      Deopt -.-> BytecodeExec
    end

    BytecodeGen --> BytecodeExec
    GC["Garbage Collection"]
  end
```

### C and C++

Node is mostly written in C and C++, which means it has almost full control over
system features. When you start a server with
`http.createServer(...).listen(3000)` from the `node:http` module, system-level
features are called, and there's a lot going on under the hood. This could only
be achieved by using a low-level language.

### Libuv

A C library originally created for Node.js and later extended for use in other
programming languages. Libuv provides many essential features for Node.js:
Asynchronicity, Socket Connections, File System access, etc.

## Asynchronicity

As I mentioned before, libuv provides Asynchronous components just like the Web
Browser does (Event Loop and Queues), but it also has a Thread Pool, which
manages multiple threads for different kinds of operations. This lets Node run
operations that would block at the system level (File System access, DNS
lookups, crypto, compression) without blocking the runtime's Single-thread.

### Queues

There are many Queues that handle Asynchronous operations in Node.js. They can
be divided into three categories: handling high-priority tasks, such as
Promises; handling low-priority tasks (Timers, I/O); and handling special tasks
(closing connections or Streams):

- **nextTick Queue**: Callback functions passed to `process.nextTick`. The queue
  with the highest priority

- **Microtask Queue**: Promises, and Callback functions passed to
  `queueMicrotask(fn)`.

- **Timer Queue**: Callbacks from timer operations, like `setTimeout` or
  `setInterval`.

- **I/O Queue**: File System operations, Network requests, or Database queries.

- **Check Queue**: Callback functions passed to `setImmediate`.

- **Close Queue**: `"close"` events, like closing a Stream or a Socket
  connection.

### Streams

Before getting into Streams, I would like to give some examples of handling data
without using Streams. Let's say we want to write a million numbers into a .txt
file. A solution would be:

```js
import fs from "node:fs/promises";

(async function () {
  var file = await fs.open("foo.txt", "w");

  for (let i = 0; i < 1000000; i++) {
    await file.write(`${i} `);
  }
})();
```

This is inefficient because it takes too much time: each iteration must wait for
the previous Promise to finish.

```js
import fs from "node:fs";

fs.open("foo.txt", "w", function (err, file) {
  for (let i = 0; i < 1000000; i++) {
    fs.writeSync(file, `${i} `);
  }
});
```

This solution is fast, but it blocks the Event Loop: nothing else can run until
the loop finishes.

To solve that, Node.js uses Streams. Streaming is how Node.js handles data I/O.
File descriptors and HTTP Servers all use Streams. An operation that sends or
receives a huge amount of data can be processed in pieces (chunks). The
producer/consumer can manage each chunk right away, without waiting for all the
data to be processed.

> Note: I won't talk about Duplex or Custom Streams for now.

#### Writable Stream

A Writable Stream is a type of Stream that allows data to be written to it. As
data is written, chunks are stored in the Stream's internal buffer. Once the
buffer reaches its `highWaterMark` (64 KiB by default in Node 22+, 16 KiB in
older versions and on Windows), the Stream signals backpressure.

> Note: A Stream's `highWaterMark` can be checked by using
> `stream.writableHighWaterMark`, and its current buffer usage by using
> `stream.writableLength`.

```js
var file = fs.createWriteStream("example.txt");

for (let i = 1; i < 1000000; i++) {
  const buff = Buffer.from(` ${i} `, "utf-8");
  file.write(buff);
}
```

In this example, data keeps being written to the internal buffer. When it
reaches the `highWaterMark`, the Stream signals backpressure to indicate that
the internal buffer has to be drained. Because this loop ignores the return
value of `write()`, chunks keep piling up in the internal buffer, and memory
usage grows with the size of the data.

To allow the internal buffer to drain, we must listen to the "drain" event.

```js
var file = fs.createWriteStream("example.txt");

let index = 0;

function writing() {
  while (index <= 100000) {
    const buff = Buffer.from(` ${index} `, "utf-8");
    index++;

    if (!file.write(buff)) {
      // returns false if the internal buffer is full
      return;
    }
  }

  file.end();
}

file.on("drain", function callback() {
  writing();
});

writing();
```

```mermaid
flowchart LR
  subgraph stream["Writable Stream"]
    direction LR
    subgraph Buffer 64 KiB
      chunkA["chunk"] ~~~ chunkB["chunk"]
      chunkC["chunk"] ~~~ chunkD["chunk"]
      chunkE["chunk"] ~~~ chunkF["chunk"]
    end
  end

  stream --> mustDrain

  mustDrain{"Drain?"} -- yes --> stream
  mustDrain -- no --> endStream["output"]
```

#### Readable Stream

Same as the Writable Stream, but for reading data. Data is read chunk by chunk
(64 KiB by default for `fs.createReadStream`) as it's pushed. When the buffer is
ready, the chunk can be consumed:

```js
file.on("data", function (chunk) {
  chunk;
});
```

```mermaid
flowchart LR
  input

  subgraph stream["Readable Stream"]
    direction LR
    subgraph Buffer 64 KiB
      chunkA["chunk"] ~~~ chunkB["chunk"]
      chunkC["chunk"] ~~~ chunkD["chunk"]
      chunkE["chunk"] ~~~ chunkF["chunk"]
    end
  end

  input --> stream --> output

```

#### Piping Streams

Draining and backpressure are handled automatically when piping Streams:

```js
function* numbers() {
  for (let index = 0; index <= 100000; index++) {
    yield ` ${index} `;
  }
}

Readable.from(numbers()).pipe(fs.createWriteStream("example.txt"));
```

The Readable interface can also receive a Generator (sync or async) as an
argument, and it'll keep pushing data to the buffer until it gets full. When
backpressure happens, `pipe` pauses the Readable and resumes it once the
Writable emits `"drain"`, so data keeps flowing without piling up.

## stdio

Standard Input/Output (stdio) is another way to work with Streams. It's a set of
three channels that allow data to flow in and out of our program:

### stdin

Readable Stream that comes in through descriptor 0.

**E.g.**: Running a `cat` command to read a .txt file and sending its output to
stdin.

```js
process.stdin.on("data", function (chunk) {
  chunk;
});
```

### stdout

Writable Stream that goes out through descriptor 1.

**E.g.**: Sending "Hello, World" back to the terminal after running the Node
file.

```js
process.stdout.write("Hello, World");
```

### stderr

Writable Stream that goes out through descriptor 2.

**E.g.**: Sending an error stack trace to a dump file.

```js
throw new Error("Database connection failed"); // sent to stderr automatically
```

## Node.js Modules

Before Node.js, there was no standard way to work with Modules in JavaScript. To
avoid polluting the global/window object or creating conflicting identifiers,
files would define Modules using IIFEs.

```js
var math = (function IIFE() {
  var count = 0; // protected by Closure

  return { increment, getCount }; // public API

  // *---------* //

  function increment() {
    count++;
  }

  function getCount() {
    return count;
  }
})();

math.count = 10;

math.increment();

math.getCount(); // 1
```

So Node.js adopted CommonJS, a standard for working with Modules in an efficient
and scalable way:

```js
// math.js

var count = 0;

function increment() {
  count++;
}

function getCount() {
  return count;
}

module.exports = { increment, getCount };

// app.js

var math = require("./math.js");

math.count = 10;

math.increment();

math.getCount(); // 1
```

But then, with ES6, JavaScript got ESM, a native way to work with Modules:

```js
// math.js

var count = 0;

function increment() {
  count++;
}

function getCount() {
  return count;
}

export default { increment, getCount };

// app.js

import math from "./math.js";

math.count = 10;

math.increment();

math.getCount(); // 1
```

Because ESM were introduced after CommonJS, both had to live together while the
Node.js team was working on a way to support ESM in Node.js. Also, relying on
vanilla ES Modules in the Web Browser can perform poorly, even nowadays. I won't
expand on this topic for now, since I'm planning to write about Modules in a
dedicated article.

## HTTP Servers

When we think about Node.js, we think about servers. As I mentioned before, when
you call `http.createServer(...).listen(3000)`, a lot of system-level features
are called: a listening Socket is created and bound to the port, and every
client that connects gets its own Socket connection.

Every Website has a running server that provides files to the client. When you
run a server locally, it usually runs on localhost, which is a reserved IP
address that points to the local machine. When you access that address in the
Web Browser, the Browser requests the entry point file from that server, usually
`index.html`. The client loads the file and starts requesting the other files
linked in the HTML.

> Data that is received and sent (request/response) through the HTTP protocol is
> also streamed.

## Additional Notes

### Child Processes

They let the application run work in a separate OS process (another Node script,
or any program like `git` or `ffmpeg`), so the Main Thread isn't blocked. If
you're looking for Node's equivalent of Web Workers, that's `worker_threads`.

### Express

Roughly speaking, Express.js is just a bunch of if statements to handle requests
for each route.

#### Middleware

A piece of code that runs between the request made to a path and the response
given to the client.

### Databases

Node.js doesn't connect to Databases by itself, but its networking modules let
drivers like `pg` or `mysql2` do it. ORMs then add a layer on top.

#### ORMs

If you want to avoid writing raw SQL, ORMs like Drizzle or Prisma are great
tools.
