import { h } from "https://esm.sh/preact";
import { useContext, useEffect, useRef } from "https://esm.sh/preact/compat";
import htm from "https://esm.sh/htm";
import { PlayerContext, TOTAL_DURATION } from "./provider.js";
import { useRenderTracker } from "./hooks.js";

const html = htm.bind(h);

export function Controls() {
  var { ref, count } = useRenderTracker();
  var { playing, setPlaying, setTimestamp } = useContext(PlayerContext);

  var timer = useRef();

  function handlePlayPause() {
    setPlaying(function (prev) {
      return !prev;
    });
  }

  useEffect(
    function () {
      if (playing) {
        timer.current = setInterval(function () {
          setTimestamp(function (prev) {
            return (prev + 1) % TOTAL_DURATION;
          });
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
