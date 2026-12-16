import { h, render } from "https://esm.sh/preact";
import {
  useSyncExternalStore,
  useRef,
  useContext,
  useEffect,
  createContext,
} from "https://esm.sh/preact/compat";
import htm from "https://esm.sh/htm";

const html = htm.bind(h);

var PlayerContext = createContext(null);

function PlayerProvider({ children }) {
  var data = {
    playlist: "foo",
    timestamp: 0,
    playing: false,
  };

  var player = useStoreData(data);

  return html`<${PlayerContext} value=${player}>${children}</${PlayerContext}>`;
}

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

function useRenderTracker() {
  var ref = useRef();
  var count = useRef(0);
  ++count.current;

  useEffect(function () {
    if (ref.current) {
      ref.current.animate(
        [
          { backgroundColor: "#fde68a", borderColor: "#f59e0b" },
          { backgroundColor: "transparent", borderColor: "#d1d5db" },
        ],
        { duration: 700, easing: "ease-out" },
      );
    }
  });

  return { ref: ref, count: count.current };
}

var boxStyle = {
  border: "2px solid #d1d5db",
  borderRadius: "8px",
  padding: "12px",
  margin: "8px",
  fontFamily: "system-ui, sans-serif",
};

var labelStyle = {
  fontSize: "12px",
  color: "#6b7280",
  marginBottom: "6px",
};

function App() {
  var { ref, count } = useRenderTracker();

  return html`
    <div ref=${ref} style=${boxStyle}>
      <div style=${labelStyle}>App (no subscription) — renders: ${count}</div>
      <${PlayerProvider}>
        <${Controls} />
        <${PlayState} />
        <${Timestamp} />
      </${PlayerProvider}>
    </div>
  `;
}

function Timestamp() {
  var { ref, count } = useRenderTracker();
  var timestamp = useSelector(PlayerContext, function (snapshot) {
    return snapshot.timestamp;
  });

  return html`
    <div ref=${ref} style=${boxStyle}>
      <div style=${labelStyle}>
        Timestamp (selects \`timestamp\`) — renders: ${count}
      </div>
      <div style=${{ fontSize: "20px" }}>${timestamp}</div>
    </div>
  `;
}

function PlayState() {
  var { ref, count } = useRenderTracker();
  var playing = useSelector(PlayerContext, function (snapshot) {
    return snapshot.playing;
  });

  return html`
    <div ref=${ref} style=${boxStyle}>
      <div style=${labelStyle}>
        PlayState (selects \`playing\`) — renders: ${count}
      </div>
      <div style=${{ fontSize: "20px" }}>${playing ? "▶ playing" : "⏸ paused"}</div>
    </div>
  `;
}

function Controls() {
  var { ref, count } = useRenderTracker();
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

  return html`
    <div ref=${ref} style=${boxStyle}>
      <div style=${labelStyle}>
        Controls (selects \`playing\`) — renders: ${count}
      </div>
      <button onClick=${handlePlayPause}>Play/Pause</button>
    </div>
  `;
}

render(html`<${App} />`, document.body);
