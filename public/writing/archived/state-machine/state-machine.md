```js
function useStoreData(store) {
  var subscribers = [];

  function subscribe(cb) {
    subscribers.push(cb);

    return function () {
      subscribers = subscribers.filter(function (sub) {
        return sub !== cb;
      });
    };
  }

  function set(input) {
    store = {
      ...store,
      ...input,
    };

    subscribers.forEach(function (cb) {
      cb();
    });
  }

  function get() {
    return store;
  }

  return {
    subscribe,
    get,
    set,
  };
}

function useSelector(Context, selector) {
  var store = useContext(Context);

  return useSyncExternalStore(store.subscribe, function () {
    return selector(store.get());
  });
}
```

```jsx
var PlayerContext = createContext(null);

function PlayerProvider({ children }) {
  var data = {
    playlist: "foo",
    timestamp: 0,
    playing: false,
  };

  var player = useStoreData(data);

  return <PlayerContext value={player}>{children}</PlayerContext>;
}

function App() {
  return (
    <PlayerProvider>
      <Controls />
      <Timestamp />
    </PlayerProvider>
  );
}

function Timestamp() {
  var timestamp = useSelector(PlayerContext, function (snapshot) {
    return snapshot.timestamp;
  });

  return <div>{timestamp}</div>;
}

function Controls() {
  var store = useContext(PlayerContext);

  var playing = useSelector(PlayerContext, function (snapshot) {
    return snapshot.playing;
  });

  var timestamp = useRef(0);
  var timer = useRef();

  function handlePlayPause() {
    if (playing) store.set({ playing: false });
    else store.set({ playing: true });
  }

  useEffect(
    function () {
      if (playing) {
        timer.current = setInterval(function () {
          store.set({ timestamp: timestamp.current++ });
        }, 1000);
      } else {
        clearInterval(timer.current);
      }

      return function () {
        clearInterval(timer.current);
      };
    },
    [playing],
  );

  return <button onClick={handlePlayPause}>Play/Pause</button>;
}
```
