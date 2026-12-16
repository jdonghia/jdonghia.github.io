---
title: "Handling State"
subtitle: "Study about state management in React applications"
tags:
  - "React"
  - "Studies"
date: "Jun 2026"
timestamp: "06/17/2026"
---

## Motivation

At work, I've been refactoring some core features from our app. The project was
created without a solid architecture to handle complex features. Unfortunately,
those features are built using as much `useState` and `useEffect` as possible.
In fact, problems like these are so common that the official React Documentation
has a dedicated page on
[why you might not need a `useEffect`](https://react.dev/learn/you-might-not-need-an-effect).

Even experienced developers cannot reason about the code when incidental
complexity is present. The more stateful data is added, the more complex the
state management becomes, and performance issues come along with it.

I decided to start searching for solutions for our project. Working with React,
we were looking for performance-focused solutions because of hardware and
software limitations:

- Avoid re-render propagation as much as possible
- Solid architecture for complex state management
- Easy to scale and maintain
- Stateful data shared across the entire application in a single instance

The goal was to find something that could fit these requirements. I'll share my
research.

## Performance

Usually, when we talk about performance in React, we're mostly talking about UI
rendering. The truth is, re-renders are natural in React applications. The
framework already applies the best optimization techniques to make rendering as
cheap as possible. Also, the Web Browser's Render Engine paints content on the
screen every 16.6ms, so if a component takes less than this to paint, there's no
need to overengineer.

Still, it's important to understand how things work and apply best practices to
prevent bigger problems in the future.

### Anatomy of re-render

React propagates a re-render to a component when:

- Parent has changed
- Props have changed
- State has changed
- Context has changed

Overall, it's all about stateful data being changed.

```mermaid
flowchart TD
    App --> Page
    App --> Player["Player Context"]
    Player -.-> Controls
    Player -.-> Progress["Progress Bar"]
    Player -.-> Note["state has changed<br/>re-render propagates"]

    classDef changed stroke-dasharray: 5 5
    classDef note fill:transparent,stroke:transparent
    class Player,Controls,Progress changed
    class Note note
```

### React Fiber

**React Fiber** is the core architecture for performance optimization in React.
It handles operations in a smarter way, by deferring tasks to work Synchronously
or Asynchronously. Rather than relying on the native JavaScript Call Stack,
Fiber reimplements the stack as its own interruptible structure, where each unit
of work is a "fiber". It cooperates with the Event Loop so rendering can be
paused and resumed instead of running to completion synchronously.

> **Note**: I'm going to cover React Fiber in depth in a future study.

#### Lanes of priority

There are 6 lanes of priority in React Fiber, from highest to lowest priority.

- `SyncLane`: Immediate
- `InputContinuousLane`: User actions, clicks, keypresses, dragging, scrolling.
- `DefaultLane`: The normal course of business.
- `TransitionLane`: Stuff explicitly put into a lower priority lane.
- `RetryLane`: Failed stuff that we’re waiting to retry.
- `IdleLane`: The lowest priority work.

### Solutions

Known solutions to performance issues in React applications:

- **`useTransition` / `useDeferredValue`**: Roughly speaking, `useTransition`
  and `useDeferredValue` allow us to place expensive processing into the
  `TransitionLane`, separating high-priority tasks from low-priority tasks.

- **Memoization**: `useCallback`, `useMemo`, and `React.memo` are the best-known
  features to prevent re-renders, but they won't prevent re-render propagation
  if stateful data changes, unlike the Selector pattern, which I'll cover later
  on.

- **`useOptimistic`**: Allows the user to have an immediate response to their
  action, instead of making them wait for a server response, for example. We're
  not solving a performance issue here, but sometimes UX/UI can solve it
  temporarily.

- **React Compiler**: the newest feature to optimize React applications. In most
  cases, it adds a new compilation step that wraps your code with `useMemo`,
  `useCallback`, and `React.memo` without you having to declare them explicitly.
  But if it's uncertain, the React Compiler will not try to optimize, to prevent
  unexpected behaviors.

## State Management

State management and performance are related, but they're not the same thing. In
fact, good state management practices can prevent performance issues, but state
management is more about having a solid architecture that provides things like:

- Testability
- Maintainability
- Scalability
- Prevention of unexpected behaviors

> **Personal Note**: I'll not cover things like `useActionState`, URL state
> management and undo & redo events for now.

### Basic Context usage

The most common pattern for sharing data across the application, usually
combined with the `useState` and `useEffect` hooks.

<ReactPlayground
src="writing/studies/javascript/handling-state/playground/context"
files={["app.js", "AlbumInfo.js", "Timestamp.js", "Controls.js", "provider.js",
"hooks.js", "globals.css", "index.html"]} />

> Note: The gray blinking bar means the component has been re-rendered

But there are some caveats. Context cannot prevent re-render propagation. Even
if a single piece of stateful data changes (Timestamp in this case), the Context
will re-render. As you can see in the Music Player example, every component is
being re-rendered because the Timestamp is changing.

Originally, the Context API was not created to handle frequent state changes.
But as I mentioned in the performance section, re-renders are not bad. If you
feel the frequent re-render updates are slowing down the application, there are
better patterns to use, like the Selector pattern.

### Selector

To solve re-render propagation, the **Selector pattern** is a great alternative
to the Context approach. It only requires vanilla React features and is very
common across third-party libraries.

<ReactPlayground
src="writing/studies/javascript/handling-state/playground/selector"
files={["app.js", "AlbumInfo.js", "Timestamp.js", "Controls.js", "provider.js",
"hooks.js", "globals.css", "index.html"]} />

The Selector pattern relies on the `useSyncExternalStore` hook and allows
components to select a piece of state data they would like to subscribe to. The
component re-renders if the subscribed state changes.

This is great if you want to wrap features around a Provider without splitting
them into different Contexts, keeping it centralized in a single place. In this
case, each piece of the Music Player can subscribe to its data without being
re-rendered as a side effect.

> **What about `useMemo`, `useCallback` and `React.memo`?**
>
> `React.memo` skips a re-render when props are unchanged; `useMemo` and
> `useCallback` cache a value or a function reference so work isn't repeated and
> identities stay stable, which only avoids re-renders when those values feed a
> memoized child. But none of them allow subscription to a specific piece of
> state. If features are wrapped in a Provider and a single piece of stateful
> data changes, all its children will be re-rendered through propagation.

### Prop Drilling vs. Pushing State Down

```mermaid
flowchart TD
    App["App<br/>owns volume &amp; track"]
    Player["Player<br/>passes down"]
    Controls["Controls<br/>passes down"]
    VolumeSlider["VolumeSlider<br/>uses volume"]
    AlbumInfo["AlbumInfo<br/>uses track"]

    App -->|"volume, setVolume"| Player
    Player -->|"volume, setVolume"| Controls
    Controls -->|"volume, setVolume"| VolumeSlider
    App -->|"track, setTrack"| Player
    Player -->|"track, setTrack"| AlbumInfo

    classDef rerender stroke-dasharray: 5 5
    classDef note fill:transparent,stroke:transparent
    class App,Player,Controls,VolumeSlider,AlbumInfo rerender
    class Note note
```

Prop drilling will cause the whole component tree to re-render. If you're prop
drilling just to pass props down to children, prefer to push state down as much
as possible.

```mermaid
flowchart TD
    App["App"]
    Player["Player"]
    Controls["Controls"]
    VolumeSlider["VolumeSlider<br/>owns volume"]
    AlbumInfo["AlbumInfo<br/>owns track"]

    App --> Player
    Player --> Controls
    Controls --> VolumeSlider
    Player --> AlbumInfo

    classDef rerender stroke-dasharray: 5 5
    classDef note fill:transparent,stroke:transparent
    class VolumeSlider,AlbumInfo rerender
    class Note note
```

If many child components are using the props, it's usually better to move the
state to Context.

```mermaid
flowchart TD
    App["App"]
    Provider["PlayerProvider<br/>owns volume &amp; track"]
    Player["Player"]
    Controls["Controls"]
    VolumeSlider["VolumeSlider<br/>reads volume"]
    AlbumInfo["AlbumInfo<br/>reads track"]

    App --> Provider
    Provider --> Player
    Player --> Controls
    Controls --> VolumeSlider
    Player --> AlbumInfo

    Provider -. volume .-> VolumeSlider
    Provider -. track .-> AlbumInfo

    classDef rerender stroke-dasharray: 5 5
    classDef note fill:transparent,stroke:transparent
    class VolumeSlider,AlbumInfo rerender
    class Note note
```

### useState vs. useRef

Sometimes data doesn't need to make the component re-render. In this case, it is
better to use `useRef` over `useState`.

```jsx
const [timer, setTimer] = useState(null); // re-render on change

useEffect(() => {
  const id = setInterval(() => {
    // do something
  }, 1000);

  setTimer(id); // re-render on change

  return () => clearInterval(id);
}, []);

const timerRef = useRef(null); // no re-render on change

useEffect(() => {
  const id = setInterval(() => {
    // do something
  }, 1000);

  timerRef.current = id; // no re-render on change

  return () => clearInterval(id);
}, []);
```

### Deriving from state

Sometimes it is possible to reduce the number of `useState` calls and derive
data from another state.

```jsx
function Playlist({ tracks }) {
  const [search, setSearch] = useState("");
  const [filtered, setFiltered] = useState(tracks);

  // redundant state, re-synced on every change
  useEffect(() => {
    setFiltered(tracks.filter((t) => t.title.includes(search)));
  }, [tracks, search]);

  return <List tracks={filtered} />;
}

function Playlist({ tracks }) {
  const [search, setSearch] = useState("");

  // derived on render from tracks + search
  const filtered = tracks.filter((t) => t.title.includes(search));

  return <List tracks={filtered} />;
}
```

### Centralizing state

Another approach is to see if stateful data shares logic, so it can be combined
into a single state that updates together.

```js
// scattered: related values, updated separately
const [track, setTrack] = useState(null);
const [isPlaying, setIsPlaying] = useState(false);
const [volume, setVolume] = useState(1);

// centralized: one object, one update
const [player, setPlayer] = useState({
  track: null,
  isPlaying: false,
  volume: 1,
});

function play() {
  setPlayer((prev) => ({ ...prev, isPlaying: true }));
}
```

### Flattening data

If state is too nested, it's usually preferred to flatten it.

```js
// nested: updating the artist means spreading three levels
const [player, setPlayer] = useState({
  status: "paused",
  track: { id: null, title: null, artist: { id: null, name: null } },
});

// flattened: entities by id; player just references them
const [player, setPlayer] = useState({ status: "paused", trackId: null });
const [tracks, setTracks] = useState({}); // { [id]: track }
const [artists, setArtists] = useState({}); // { [id]: artist }
```

### State Machines

If a component's state is too complex, we can use an event-driven approach with
**State Machines**. Each state only reacts to the events it knows about, so
invalid transitions can't happen. A minimal machine is just a map of
`state → event → next state`:

```js
const machine = {
  paused: { PLAY: "playing" },
  playing: { PAUSE: "paused" },
};

function Player() {
  const [status, setStatus] = useState("paused");

  const send = (event) => setStatus((s) => machine[s][event] ?? s);
}
```

#### useReducer

It's preferred to implement a State Machine using the `useReducer` hook over
`useState` to handle complex data flow.

```js
function Player() {
  const [state, dispatch] = useReducer(reducer, initialState);
}

function reducer(state, action) {
  // switch (action.type) {
  switch (state.status) {
    case "PLAYING":
      switch (action.type) {
        case "PAUSE":
          return { ...state, status: "PAUSED" };
      }

    case "PAUSED":
      switch (action.type) {
        case "PLAY":
          return { ...state, status: "PLAYING" };
      }
  }
}

function App() {
  return (
    <Player>
      <button onClick={() => dispatch({ type: "PLAY" })}>Play</button>
      <button onClick={() => dispatch({ type: "PAUSE" })}>Pause</button>
    </Player>
  );
}
```

Usually it's better to switch over the state than the action type. It prevents
unexpected access to events that the current state doesn't handle.

#### useEffect + State Machines

If access to an external source is required, like making a Network Request, we
can combine `useEffect` with State Machines.

```js
function Player() {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(
    function () {
      if (state.status === "LOADING_PLAYLIST") {
        (async function () {
          const response = await fetchPlaylist();
          const data = await response.json();

          dispatch({ type: "PLAYLIST_LOADED", payload: data });
        })();
      }

      if (state.status === "LOADING_TRACK") {
        (async function () {
          const response = await fetchTrack();
          const data = await response.json();

          dispatch({ type: "TRACK_LOADED", payload: data });
        })();
      }
    },
    [state.status],
  );
}
```

#### useState vs. useReducer vs. useReducer + useEffect

- **`useState`**: Good for simple states. The "smart" logic is delegated to the
  component.

- **`useReducer`**: Good for complex states. The "smart" logic is delegated to
  the reducer. The component will call the reducer through an action.

- **`useReducer` + `useEffect`**: If you need to access external sources, the
  subscription pattern in `useEffect` combined with a reducer is a good
  approach. You can also move the reducer + `useEffect` logic to a hook, and the
  component just calls it declaratively.

## Third-party libraries

Third-party libraries usually combine these patterns and make them more
declarative, reducing the complexity you'd have to handle without a library.

There are other libraries like Jotai, Redux, etc. In the end, they want to
achieve the same goal, and I personally don't like to overthink third-party
libraries.

### Zustand

The most common library option for state management in React is Zustand. It is
very straightforward and has a simple API.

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

Zustand basically achieves what Context does, with a declarative style plus some
other features (the Selector pattern, etc.).

It also helps you avoid wrapping the App in many Providers, and means less code
to maintain.

```js
function App() {
  return (
    <ProviderA>
      <ProviderB>
        <ProviderC>
          <ProviderD>
            <Component />
          </ProviderD>
        </ProviderC>
      </ProviderB>
    </ProviderA>
  );
}
```

Personally speaking, I think it's good for simple state management, but it
doesn't fit well in complex architectures.

### XState

XState is a library that orchestrates State Machines. It supports React and has
many features. You don't need XState to implement State Machines, but the
library provides a declarative style for building them.

But there are some caveats. It requires a mindset shift and has more complexity
than the traditional way of handling state in React, so the learning curve is
steep.

```js
const playerMachine = createMachine({
  id: "player",
  initial: "paused",
  states: {
    paused: {
      on: { PLAY: "playing" },
    },
    playing: {
      on: { PAUSE: "paused" },
    },
  },
});

function Player() {
  const [state, send] = useMachine(playerMachine);

  return (
    <div>
      <span>{state.value}</span>
      <button onClick={() => send("PLAY")}>Play</button>
      <button onClick={() => send("PAUSE")}>Pause</button>
    </div>
  );
}
```

XState provides a visual representation of State Machines in State Diagram form
through XState Studio (Stately), and you can also get a live runtime preview of
your State Machine with XState Visualizer.

![State Machine in Stately](/writing/studies/javascript/handling-state/assets/stately.png)

## Diagrams

Speaking of diagrams, they can help a lot with modeling complex state
management. There are several open-source tools to build diagrams, but I
personally like to use MermaidJS, which is a simple and declarative way to do
it.

### State Diagram

```mermaid
stateDiagram-v2
    state preferences {
        state repeat {
            state "disabled" as repeat_disabled
            state "track" as repeat_track
            state "playlist" as repeat_playlist
            [*] --> repeat_disabled
            repeat_disabled --> repeat_track: TOGGLE_REPEAT / toggleRepeatTrackMode
            repeat_track --> repeat_playlist: TOGGLE_REPEAT / toggleRepeatPlaylistMode
            repeat_playlist --> repeat_disabled: TOGGLE_REPEAT / disableRepeatMode
        }
        --
        state shuffle {
            state "disabled" as shuffle_disabled
            state "enable" as shuffle_enable
            [*] --> shuffle_disabled
            shuffle_disabled --> shuffle_enable: TOGGLE_SHUFFLE / backupOriginalExecutionList, shuffleExecutionList
            shuffle_enable --> shuffle_disabled: TOGGLE_SHUFFLE / unshuffleExecutionList
        }
    }
```

### Sequence Diagram

```mermaid
sequenceDiagram
    actor User
    participant Machine as Player Machine
    participant API
    participant Shaka as Shaka Player

    User->>Machine: INITIALIZE
    Machine->>Shaka: setupShakaPlayer

    User->>Machine: LOAD_PLAYLIST
    Machine->>API: fetchPlaylistTracks
    API-->>Machine: tracks
    Machine->>Shaka: loadTrack
    Shaka-->>Machine: loaded
    Machine-->>User: track-ready

    User->>Machine: PAUSE_TRACK
    Machine->>Shaka: pauseTrack
    User->>Machine: PLAY_TRACK
    Machine->>Shaka: playTrack

    User->>Machine: NEXT_TRACK
    Machine->>Shaka: loadTrack
```

### Entity Relationship Diagram

```mermaid
erDiagram
    PLAYLIST ||--o{ TRACK : contains
    TRACK }o--|| ARTIST : "performed by"

    PLAYLIST {
        string id
        boolean favorite
    }
    TRACK {
        string id
        string mpdId
        int index
    }
    ARTIST {
        string id
        string name
    }
```
