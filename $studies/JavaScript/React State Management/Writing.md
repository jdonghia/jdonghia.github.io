---
title: "State Management"
subtitle: "Study about state handling in JavaScript and React applications"
tags:
  - "JavaScript"
  - "Studies"
date: "Mar 2026"
timestamp: "08/17/2026"
---

## Motivation

At work, I've been refactoring some core features from our Music Streaming app.
The project was created without a solid architecture to handle complex features,
such as handling our core feature.

Overall and unfortunately, the features are built upon using as much as
`useState` and `useEffect` as possible, with many ocurrences of anti-patterns
like `useEffect` cascade hell.

```JavaScript
function MusicPlayer({ trackId }) {
  const [track, setTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(1);

  useEffect(
    function () {
      fetchTrack(trackId).then(function onTrackLoaded(data) {
        setTrack(data); // triggers Effect 2
      });
    },
    [trackId],
  );

  useEffect(
    function () {
      if (track) setIsPlaying(true); // triggers Effect 3
    },
    [track],
  );

  useEffect(
    function () {
      if (isPlaying) setVolume(0.8); // triggered by Effect 2
    },
    [isPlaying],
  );
}
```

Actually, problems with `useEffect` are so common that the official React
Documentation has a dedicated page explaining
[why you might not need a `useEffect`](https://react.dev/learn/you-might-not-need-an-effect).

In fact, React hooks are not so hard to understand, but even experienced
developers cannot reason about the code when anti-patterns like this are
present. As more stateful variables are added, more complex the state management
becomes.

### Research

So I started searching for state management solutions to find good patterns for
our project and I found the State Management at Scale in React & Next workshop
by David, in FrontendMasters. The workshop covers some good state management
practices. I'll share some of them + my own research about it.

I'll also use my work project in some examples for better explanation.

## Patterns

### Selector Pattern

Our project requires efficient solutions in terms of performance since having
hardware and software limitations. It can't be solved with basic solutions. So
we must attend the following requirements:

- Avoid re-render propagation
- Player data must be Singleton and shared across the entire application

Common solutions like Context + useState + useEffect wouldn't work for our
context. Any state change will cause re-render propagation through its children.

<ReactPlayground src="writing/studies/javascript/state-management/context"
files={["app.js", "AlbumInfo.js", "Timestamp.js", "Controls.js", "provider.js",
"hooks.js", "globals.css", "index.html"]} />

To have a good visual example, the gray blinking border means the component has
been re-rendered, but the progress bar is the only component that has to be
re-rendered. The Context approach just propagates the re-render down to it's
children without caring which piece was re-rendered.

A Music Streaming feature has a lot of updates short periods of time, and
originally, the Context API was not created to handle frequent state change.

Frequent updates are lot a huge problem in React, but since we have hardware
limitations, we needed to avoid many re-renders as possible.

You see that AlbumInfo has nothing to do with timestamp, but suffers re-renders
every time the timestamp is updated.

By using the Selector pattern is a great and straight-forward alternative over
Basic Context API approach, also only requiring vanilla React features. It is a
very common pattern across thrid-party libraries.

The Selector pattern rely on `useSyncExternalStore` hook and allow components to
select a piece of state data they would like to subscribe to it. The component
re-renders if the subscribed state changes.

<ReactPlayground src="writing/studies/javascript/state-management/selector"
files={["app.js", "AlbumInfo.js", "Timestamp.js", "Controls.js", "provider.js",
"hooks.js", "globals.css", "index.html"]} />

You see that only timestamps is re-rendered

### Third-party libraries

#### Zustand

The most common library option for state-management in React is Zustand. It is
very straight-forward and has a simple API.

```js
import { create } from "zustand";

const useStore = create(function (set) {
  return {
    count: 1,
    inc: function () {
      return set(function (state) {
        return { count: state.count + 1 };
      });
    },
  };
});

function Counter() {
  const { count, inc } = useStore();
  return (
    <div>
      <span>{count}</span>
      <button onClick={inc}>one up</button>
    </div>
  );
}
```

I found Zustand to be a great alternative for handling simple states that has to
be shared across the application. But personally speaking, I don't think it fits
well in complex event-driven architectures.

#### XState

In the workshop, David mentions State Machines as an alternative to handle
state.

I discovered XState and state machines by watching a workshop in
FrontendMasters, State Management in Scale by David.

Different from Zustand, XState was built to be a State Machine library and a
event-driven orchestrator. It requires a mind-shift and it has more complexitiy
over the traditional way of handling state in React.

![Music Player State Machine]()

Alongside State Machine, XState also provides store and selector pattern
features.

After learning more about it, I realized that it would be the best option to
handle a Music Streaming Player.

### State Machines without libraries

Honestly, I was trying to find a way to not use any library and work with pure
React/JavaScript since our hardware/software limitations, like using the
selector pattern mentioned above.

XState is a heavy library, so I was trying to push myself by implementing my own
state machine.

It is possible, in fact, to implement state machines by using the useReducer
hook, also mentioned by David in the workshop.

```js
function Player() {}
```

## XState State Machines

### States

### Transitions

- Provides single point of truth and portability

- State first
- Actors
  - Invokation
  - Spawing
- Machines
- Events
- Transitions
- Entry/exit actions
- Guards
- Compound States
- Parallel States
- History states
- Final states

- Strategies for state management
  - derived states
  - useRef over useState
  - useEffect observe state status over reducer
  - Planning states with diagrams

- useState x useReducer x XState
  - useState: delegate to element
  - useReducer: delegate to reducer (external source delegate to element)
  - useReducer + useEffect: delegate to reducer + useEffect handles external
    source
  - XState state machines: central point

- Common state mistakes
  - Prop drilling
  - a lot of unnecessary states (single stabe object)
  - no central point
  - not using hooks
  - managing complex state with useState over useReducer
  - too nested state (data flatten)

## useState x useRef

```jsx
function Timer() {
  const [timer, setTimer] = useState(null);
  const [text, setText] = useState("");

  useEffect(function () {
    setTimer(
      setTimeout(function () {
        setText("hello");
      }, 1000),
    );
  });

  return <p>{text}</p>;
}

function Timer() {
  const timer = useRef(null);
  const [text, setText] = useState("");

  useEffect(function () {
    timer.current = (
      setTimeout(function () {
        setText("hello");
      }, 1000),
    );
  });

  return <p>{text}</p>;
}
```

## Derived states

```jsx
function Component() {
  const [items, setItems] = useState(null);
  const [filteredItems, setFilteredItems] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(function () {
    (async function () {
      var response = await fetch("some-api");
      var data = await response.json();

      setItems(data);
    })();
  }, []);

  useEffect(
    function () {
      setFilteredItems(function (previous) {
        return items.filter(function (item) {
          return item.name.includes(event.target.value);
        });
      });
    },
    [search],
  );

  return (
    <ul>
      {items.map(function (item) {
        return <li key={item.id}>{item.name}</li>;
      })}
      <input
        onInput={function (event) {
          setSearch(event.target.value);
        }}
      />
    </ul>
  );
}
```

```jsx
function Component() {
  const [items, setItems] = useState(null);
  const [search, setSearch] = useState("");

  const filteredItems = items.filter(function (item) {
    return item.name.includes(search);
  });

  useEffect(function () {
    (async function () {
      var response = await fetch("some-api");
      var data = await response.json();

      setItems(data);
    })();
  }, []);

  return (
    <ul>
      {items.map(function (item) {
        return <li key={item.id}>{item.name}</li>;
      })}
      <input
        onInput={function (event) {
          setSearch(event.target.value);
        }}
      />
    </ul>
  );
}
```

```jsx
function App() {
  const [items, setItems] = useState(null);
  const [search, setSearch] = useState("");
  return (
    <div>
      <Foo search={search} setSearch={setSearch} />
      <Bar items={items} setItems={setItems} />
    </div>
  );
}

function Foo({ search, setSearch }) {
  // Doesn't use the props — just passes them down
  return <Baz search={search} setSearch={setSearch} />;
}

function Baz({ search, setSearch }) {
  // Finally consumes the props
  return (
    <input
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      placeholder="Search..."
    />
  );
}

function Bar({ items, setItems }) {
  // Doesn't use the props — just passes them down
  return <Apple items={items} setItems={setItems} />;
}

function Apple({ items, setItems }) {
  // Still doesn't use them — keeps drilling
  return <Sauce items={items} setItems={setItems} />;
}

function Sauce({ items, setItems }) {
  // Finally consumes the props
  return (
    <ul>
      {items?.map((item) => (
        <li
          key={item.id}
          onClick={() => setItems(items.filter((i) => i.id !== item.id))}
        >
          {item.name}
        </li>
      ))}
    </ul>
  );
}
```
