import { h } from "https://esm.sh/preact";
import { useContext, useEffect, useRef } from "https://esm.sh/preact/compat";
import htm from "https://esm.sh/htm";
import { PlayerContext, TOTAL_DURATION } from "./provider.js";
import { useSelector, useRenderTracker } from "./hooks.js";

const html = htm.bind(h);

export function Controls() {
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
          timestamp.current = (timestamp.current + 1) % TOTAL_DURATION;
          store.set({ timestamp: timestamp.current });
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
    <div ref=${ref} class="section">
      <span class="render-badge">Controls · ${count}</span>
      <div class="controls-row">
        <button onClick=${handlePlayPause} class="play-button" aria-label="Play/Pause">
          ${playing ? "⏸" : "▶"}
        </button>
      </div>
    </div>
  `;
}
